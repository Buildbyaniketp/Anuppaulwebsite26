# WordPress (Headless CMS) — Local Setup

This folder holds everything for the WordPress side of the site. WordPress runs
**only as a content editor**; the Next.js site reads from it over a small REST API.

You do the steps marked **[You]** (installing apps / clicking in wp-admin).
Claude does the steps marked **[Code]** (the plugin + the Next.js wiring).

---

## 1. Install Local **[You]**

1. Download **Local** (free): https://localwp.com → install the Mac app.
2. Open Local → **Create a new site**.
   - Site name: `anup-portfolio` (this gives the URL `http://anup-portfolio.local`).
   - Environment: **Preferred** (default PHP + MySQL — bundled, won't touch your Anaconda MySQL).
   - Username/password: anything you'll remember (this is the wp-admin login).
3. When it finishes, click **WP Admin** to confirm you can log in.
4. Tell Claude the exact **Site URL** Local shows (e.g. `http://anup-portfolio.local`).
   That becomes `WORDPRESS_API_URL` for the Next.js side.

> Local sites are off by default — press **Start site** in Local whenever you want to edit content.

---

## 2. Install the Pods plugin **[You]**

In **WP Admin → Plugins → Add New**:
1. Search **“Pods - Custom Content Types and Fields”** → **Install** → **Activate**.
2. That's it for now — Claude's plugin (next step) defines the content structure;
   you'll use Pods' screens to actually add images/text.

---

## 3. Install the project plugin **[Code, then You activate]**

Claude maintains a plugin at `wordpress/plugins/anup-portfolio-cms/` in this repo
(version-controlled — this is the “functions directory” for all custom backend logic).

To load it into Local:
1. In Local, click **Go to site folder** → open `app/public/wp-content/plugins/`.
2. Copy (or symlink) the `anup-portfolio-cms` folder from this repo into there.
   - Symlink (recommended, stays in sync with git) — Claude will give you the exact
     one-line command once your site path is known.
3. **WP Admin → Plugins** → activate **Anup Portfolio CMS**.

---

## 4. What Claude builds against this

- A **Category** content type (one per work category) with an ordered image gallery.
- **Settings** screens for the About page, footer/nav, homepage carousel, and a
  **Header Scripts** box (where you'll paste analytics later).
- Small REST endpoints under `/wp-json/anup/v1/...` that the Next.js site reads.
- A save hook that pings the live site so edits appear within seconds.

---

## 5. Point the save hook at the live site **[You]**

For edits to refresh the deployed site, the plugin needs to know the Next.js
revalidate endpoint and a shared secret. Set them either way:

- **Easiest — wp-admin:** **Settings → Portfolio Revalidation**, then fill in:
  - **Revalidate URL:** `https://anuppaulwebsite26.vercel.app/api/revalidate`
  - **Shared secret:** the same random string set as `REVALIDATE_SECRET` in Vercel.
- **Or in `wp-config.php`** (takes precedence; the admin fields then show read-only):
  ```php
  define( 'APC_REVALIDATE_URL', 'https://anuppaulwebsite26.vercel.app/api/revalidate' );
  define( 'APC_REVALIDATE_SECRET', 'the-same-secret-as-vercel' );
  ```

Without this, edits still appear on the live site within an hour (the frontend's
hourly safety-net revalidate); with it, within seconds.

---

## Handy URLs (once the site is running)

- Site / admin: `http://anup-portfolio.local/wp-admin`
- REST sanity check (after the plugin is active):
  `http://anup-portfolio.local/wp-json/anup/v1/categories`
