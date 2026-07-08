#!/usr/bin/env python3
"""
build_presentation.py — Turn the final curation into something a photographer can SEE.

The visual design of this page is produced by applying the **frontend-design** skill
(see ../SKILL.md at the project root): a distinctive, production-grade interface rather
than generic output. The chosen direction here is an *exhibition catalogue* — warm paper,
a characterful serif display (Fraunces), an archival mono for catalogue labels, restrained
oxblood accent, film-grain atmosphere, and a staggered fade-up on load. Images dominate;
the chrome is a frame. If you restyle this page, re-read ../SKILL.md and commit to a clear
aesthetic direction — don't drift back to defaults.

Reads:
  curator/work/manifest.json   (to find each image_id's prepped file)
  curator/output/curation.json (the orchestrator's final plan — schema in ../CLAUDE.md)

Writes:
  curator/output/presentation.html   self-contained: images AND the PDF are embedded, so
                                      the page opens anywhere and its Download-PDF button
                                      works even if the file is moved or shared on its own.
  curator/output/curation.pdf         the same catalogue, print-designed, for download.

By default it then opens the page in Google Chrome.

Usage:
  python3 curator/scripts/build_presentation.py
  python3 curator/scripts/build_presentation.py --no-pdf      # HTML only
  python3 curator/scripts/build_presentation.py --no-open     # don't launch the browser
Requires: macOS. PDF + auto-open use Google Chrome if installed; otherwise the HTML still
works and you can Save-as-PDF from any browser (Cmd+P).
"""

import argparse
import base64
import datetime
import html
import json
import os
import subprocess
import sys

CURATOR_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

CHROME_CANDIDATES = [
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
    "/Applications/Chromium.app/Contents/MacOS/Chromium",
    "/Applications/Brave Browser.app/Contents/MacOS/Brave Browser",
    "/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge",
]
PDF_PLACEHOLDER = "__PDF_HREF__"


def build_image_index(manifest):
    """Map image_id -> absolute path to its prepped file."""
    index = {}
    for batch in manifest.get("batches", []):
        for iid in batch.get("images", []):
            index[iid] = os.path.join(CURATOR_DIR, batch["dir"], iid)
    return index


def data_uri(path):
    if not path or not os.path.isfile(path):
        return None
    with open(path, "rb") as f:
        return "data:image/jpeg;base64," + base64.b64encode(f.read()).decode()


def esc(s):
    return html.escape(str(s)) if s is not None else ""


def figure(index, item, missing, plate, delay_ms):
    """One catalogue plate: the photo + an exhibition-label caption."""
    iid = item.get("image_id", "")
    role = (item.get("role") or "quiet").lower()
    note = item.get("note") or item.get("reason") or ""
    uri = data_uri(index.get(iid))
    span = "hero" if role == "hero" else "quiet"
    if uri is None:
        missing.append(iid)
        media = f'<div class="ph">missing<br>{esc(iid)}</div>'
    else:
        media = f'<img loading="lazy" src="{uri}" alt="{esc(iid)}">'
    note_html = f'<span class="note">{esc(note)}</span>' if note else ""
    return (
        f'<figure class="fig {span}" style="--d:{delay_ms}ms">'
        f'<div class="frame">{media}</div>'
        f'<figcaption>'
        f'<span class="label"><b class="plate">{esc(plate)}</b>'
        f'<span class="cid">{esc(iid)}</span>'
        f'<span class="role {role}">{role.upper()}</span></span>'
        f'{note_html}'
        f'</figcaption></figure>'
    )


def render_html(plan, index):
    missing = []
    title = plan.get("title") or "Curation Plan"
    featured = plan.get("featured") or []
    galleries = plan.get("galleries") or []
    cut = plan.get("cut") or []
    assum = plan.get("assumptions") or []

    kept_ids = {it.get("image_id") for g in galleries for it in (g.get("sequence") or [])}
    kept, ncut = len(kept_ids), len(cut)
    lede = (f"{kept + ncut} considered &nbsp;·&nbsp; {kept} selected across "
            f"{len(galleries)} galleries &nbsp;·&nbsp; {ncut} cut")
    today = datetime.date.today().strftime("%d %b %Y").upper()

    d = [0]  # running animation-delay counter (mutable for closure)

    def fig(item, plate):
        delay = min(d[0], 11) * 55
        d[0] += 1
        return figure(index, item, missing, plate, delay)

    p = [HEAD_OPEN, FONTS, f"<title>{esc(title)}</title>", STYLE, BODY_OPEN]

    # Sticky action bar — descriptive text + Download PDF button (hidden in print)
    p.append(
        '<div class="bar">'
        '<span class="bar-id">CURATION DOSSIER</span>'
        '<div class="bar-right">'
        '<span class="bar-note">Your edit, sequenced for review — '
        'download the PDF to share or print.</span>'
        f'<a class="btn" href="{PDF_PLACEHOLDER}" download="curation.pdf">'
        '<span class="arw">&#8595;</span> Download&nbsp;PDF</a>'
        '</div></div>'
    )

    p.append('<main>')
    p.append(
        '<header class="masthead">'
        f'<p class="eyebrow">CURATION DOSSIER &nbsp;·&nbsp; {today}</p>'
        f'<h1>{esc(title)}</h1>'
        f'<p class="lede">{lede}</p>'
        '</header>'
    )

    if featured:
        p.append('<section class="gallery featured">')
        p.append('<div class="ghead"><h2>Featured / Homepage</h2>'
                 f'<span class="meta">{len(featured)} images — the hook</span></div>')
        p.append('<div class="grid">')
        p += [fig(it, f"F{i+1:02d}") for i, it in enumerate(featured)]
        p.append('</div></section>')

    for g in galleries:
        seq = g.get("sequence") or []
        d[0] = 0  # restart the stagger each gallery
        p.append('<section class="gallery">')
        sub = f'grouped by {esc(g.get("axis"))} · ' if g.get("axis") else ""
        p.append(f'<div class="ghead"><h2>{esc(g.get("name", "Gallery"))}</h2>'
                 f'<span class="meta">{sub}{len(seq)} images</span></div>')
        if g.get("rationale"):
            p.append(f'<p class="rationale">{esc(g["rationale"])}</p>')
        p.append('<div class="grid">')
        p += [fig(it, f"{i+1:02d}") for i, it in enumerate(seq)]
        p.append('</div></section>')

    if cut:
        p.append('<section class="ledger"><div class="ghead"><h2>Cut</h2>'
                 f'<span class="meta">{len(cut)} removed</span></div><ul>')
        for c in cut:
            p.append(f'<li><span class="cid">{esc(c.get("image_id"))}</span>'
                     f'<span>{esc(c.get("reason"))}</span></li>')
        p.append('</ul></section>')

    if assum:
        p.append('<section class="ledger"><div class="ghead"><h2>Assumptions</h2></div><ul>')
        p += [f'<li><span></span><span>{esc(a)}</span></li>' for a in assum]
        p.append('</ul></section>')

    p.append('<footer class="colophon">Generated by the photo-curation pipeline · '
             'design via the frontend-design skill</footer>')
    p.append('</main></body></html>')
    return "\n".join(p), missing


def to_pdf(html_path, pdf_path):
    chrome = next((c for c in CHROME_CANDIDATES if os.path.isfile(c)), None)
    if not chrome:
        return None
    for headless in ("--headless=new", "--headless"):
        cmd = [chrome, headless, "--disable-gpu", "--no-pdf-header-footer",
               "--virtual-time-budget=12000", f"--print-to-pdf={pdf_path}",
               f"file://{html_path}"]
        r = subprocess.run(cmd, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        if r.returncode == 0 and os.path.isfile(pdf_path):
            return os.path.basename(chrome)
    return None


def open_in_browser(html_path):
    chrome = next((c for c in CHROME_CANDIDATES if os.path.isfile(c)), None)
    try:
        if chrome:
            subprocess.run(["open", "-a", chrome, html_path], check=False)
            return os.path.basename(chrome)
        subprocess.run(["open", html_path], check=False)
        return "default browser"
    except Exception:
        return None


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--work", default=os.path.join(CURATOR_DIR, "work"))
    ap.add_argument("--output", default=os.path.join(CURATOR_DIR, "output"))
    ap.add_argument("--no-pdf", action="store_true", help="Skip PDF, write HTML only.")
    ap.add_argument("--no-open", action="store_true", help="Don't open a browser.")
    args = ap.parse_args()

    manifest_path = os.path.join(args.work, "manifest.json")
    plan_path = os.path.join(args.output, "curation.json")
    for pth in (manifest_path, plan_path):
        if not os.path.isfile(pth):
            sys.exit(f"Required file missing: {pth}")

    with open(manifest_path) as f:
        manifest = json.load(f)
    with open(plan_path) as f:
        plan = json.load(f)

    index = build_image_index(manifest)
    doc, missing = render_html(plan, index)

    os.makedirs(args.output, exist_ok=True)
    html_path = os.path.join(args.output, "presentation.html")
    pdf_path = os.path.join(args.output, "curation.pdf")

    # Pass 1: write HTML with a placeholder href so Chrome can render it to PDF.
    with open(html_path, "w") as f:
        f.write(doc.replace(PDF_PLACEHOLDER, "curation.pdf"))
    print(f"HTML  -> {html_path}")
    if missing:
        print(f"  ! {len(missing)} image ids had no prepped file: {missing}")

    pdf_href = "curation.pdf"  # fallback if PDF can't be made
    if not args.no_pdf:
        used = to_pdf(html_path, pdf_path)
        if used:
            print(f"PDF   -> {pdf_path}  (via {used})")
            with open(pdf_path, "rb") as f:
                pdf_href = "data:application/pdf;base64," + base64.b64encode(f.read()).decode()
        else:
            print("PDF   -> skipped: no headless browser found.\n"
                  "        Open presentation.html and Cmd+P → Save as PDF.")

    # Pass 2: re-write HTML with the real download href (PDF embedded → fully portable).
    with open(html_path, "w") as f:
        f.write(doc.replace(PDF_PLACEHOLDER, pdf_href))

    if not args.no_open:
        who = open_in_browser(html_path)
        if who:
            print(f"OPEN  -> {who}")


# ----- design (frontend-design skill: exhibition-catalogue direction) -------------------

HEAD_OPEN = '<!doctype html><html lang="en"><head><meta charset="utf-8">' \
            '<meta name="viewport" content="width=device-width, initial-scale=1">'

FONTS = (
    '<link rel="preconnect" href="https://fonts.googleapis.com">'
    '<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>'
    '<link href="https://fonts.googleapis.com/css2?'
    'family=Fraunces:opsz,wght@9..144,300;9..144,400;9..144,500&'
    'family=Spectral:ital,wght@0,300;0,400;1,300;1,400&'
    'family=IBM+Plex+Mono:wght@400;500&display=swap" rel="stylesheet">'
)

STYLE = """<style>
  :root{
    --paper:#f4f0e8; --panel:#efe9df; --ink:#1c1916; --muted:#8c8478;
    --line:#ddd5c6; --accent:#9c3b2e; --accent-soft:#b5563f;
    --display:'Fraunces',Georgia,serif; --body:'Spectral',Georgia,serif;
    --mono:'IBM Plex Mono',ui-monospace,monospace;
  }
  *{box-sizing:border-box;}
  html{scroll-behavior:smooth;}
  body{
    margin:0; background:var(--paper); color:var(--ink); font-family:var(--body);
    font-weight:400; -webkit-font-smoothing:antialiased; text-rendering:optimizeLegibility;
    -webkit-print-color-adjust:exact; print-color-adjust:exact;
  }
  /* film-grain atmosphere */
  body::after{
    content:""; position:fixed; inset:0; pointer-events:none; z-index:50; opacity:.05;
    background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='120' height='120'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E");
  }
  main{max-width:1160px; margin:0 auto; padding:0 56px 120px;}

  /* sticky action bar */
  .bar{
    position:sticky; top:0; z-index:60; display:flex; align-items:center;
    justify-content:space-between; gap:24px;
    padding:14px 56px; background:rgba(244,240,232,.82);
    backdrop-filter:saturate(140%) blur(10px); border-bottom:1px solid var(--line);
  }
  .bar-id{font-family:var(--mono); font-size:11px; letter-spacing:.34em; color:var(--muted);}
  .bar-right{display:flex; align-items:center; gap:22px;}
  .bar-note{font-style:italic; font-size:14px; color:var(--muted);}
  .btn{
    display:inline-flex; align-items:center; gap:9px; text-decoration:none;
    font-family:var(--mono); font-size:12px; letter-spacing:.12em; text-transform:uppercase;
    color:var(--paper); background:var(--accent); padding:11px 18px;
    transition:background .25s ease, transform .25s ease;
  }
  .btn:hover{background:var(--ink); transform:translateY(-1px);}
  .btn .arw{font-size:14px; line-height:1;}

  /* masthead */
  .masthead{padding:88px 0 24px; border-bottom:1px solid var(--ink);}
  .eyebrow{font-family:var(--mono); font-size:11px; letter-spacing:.34em;
    color:var(--accent); margin:0 0 26px;}
  h1{font-family:var(--display); font-weight:300; font-size:clamp(34px,5vw,62px);
    line-height:1.04; letter-spacing:-.01em; margin:0; max-width:18ch;}
  .lede{font-family:var(--mono); font-size:12.5px; letter-spacing:.04em; color:var(--muted);
    margin:28px 0 0;}

  /* sections */
  .gallery, .ledger{padding:64px 0 8px;}
  .ghead{display:flex; align-items:baseline; justify-content:space-between; gap:20px;
    padding-bottom:18px; border-bottom:1px solid var(--line); margin-bottom:34px;}
  h2{font-family:var(--display); font-weight:400; font-size:clamp(22px,3vw,34px);
    letter-spacing:-.01em; margin:0;}
  .meta{font-family:var(--mono); font-size:11px; letter-spacing:.18em; text-transform:uppercase;
    color:var(--muted); white-space:nowrap;}
  .rationale{font-style:italic; font-size:17px; line-height:1.55; color:#5c554b;
    max-width:62ch; margin:-14px 0 36px;}

  /* image grid — hero full-width shows the peaks; quiet half-width gives rest */
  .grid{display:grid; grid-template-columns:repeat(2,1fr); gap:48px 40px; align-items:start;}
  .fig{margin:0; break-inside:avoid; animation:rise .8s cubic-bezier(.2,.7,.2,1) both;
    animation-delay:var(--d,0ms);}
  .fig.hero{grid-column:1 / -1;}
  .frame{overflow:hidden; background:var(--panel);
    box-shadow:0 1px 0 rgba(28,25,22,.04), 0 24px 48px -28px rgba(28,25,22,.45);}
  .fig img{width:100%; height:auto; display:block;}
  .fig.hero .frame{box-shadow:0 1px 0 rgba(28,25,22,.05), 0 40px 80px -40px rgba(28,25,22,.55);}
  .ph{aspect-ratio:3/2; display:flex; align-items:center; justify-content:center;
    color:#b3a;  font-size:12px; text-align:center; font-family:var(--mono);}
  figcaption{display:flex; flex-direction:column; gap:7px; margin-top:14px;}
  .label{display:flex; align-items:center; gap:12px;}
  .plate{font-family:var(--mono); font-weight:500; font-size:12px; color:var(--ink);
    letter-spacing:.06em;}
  .cid{font-family:var(--mono); font-size:11.5px; letter-spacing:.05em; color:var(--muted);}
  .role{font-family:var(--mono); font-size:9.5px; letter-spacing:.22em; padding:3px 8px;
    border:1px solid var(--line);}
  .role.hero{color:var(--paper); background:var(--accent); border-color:var(--accent);}
  .role.quiet,.role.connector{color:var(--muted);}
  .note{font-style:italic; font-size:14.5px; line-height:1.5; color:#5c554b; max-width:54ch;}

  /* ledgers */
  .ledger ul{list-style:none; margin:0; padding:0;}
  .ledger li{display:grid; grid-template-columns:120px 1fr; gap:20px;
    padding:13px 0; border-bottom:1px solid var(--line); font-size:14.5px; color:#5c554b;}
  .ledger .cid{padding-top:2px;}

  .colophon{margin-top:80px; padding-top:22px; border-top:1px solid var(--line);
    font-family:var(--mono); font-size:10.5px; letter-spacing:.16em; text-transform:uppercase;
    color:var(--muted); text-align:center;}

  @keyframes rise{from{opacity:0; transform:translateY(16px);} to{opacity:1; transform:none;}}
  @media (prefers-reduced-motion:reduce){.fig{animation:none;}}

  /* PRINT / PDF — drop the chrome, keep the catalogue */
  @media print{
    @page{margin:16mm;}
    body{background:#fff;}
    body::after, .bar{display:none !important;}
    main{max-width:none; padding:0;}
    .masthead{padding-top:0;}
    .gallery{break-before:page; padding-top:8px;}
    .featured{break-before:avoid;}
    .fig{animation:none;}
    .frame{box-shadow:none;}
  }
</style>"""

BODY_OPEN = "</head><body>"


if __name__ == "__main__":
    main()
