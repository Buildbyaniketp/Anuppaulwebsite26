# UI Output Workflow — MANDATORY

Whenever producing output for any web page or UI component, follow this loop without skipping steps:

1. **Analyze the reference** — study the provided screenshot or URL in full detail: layout, spacing, typography, color, interactive states, and responsive behavior.
2. **Implement** — write the markup/styles/components.
3. **Compare** — place the implementation side-by-side with the reference. Check every element: alignment, font size/weight, color values, spacing, proportions.
4. **Identify deltas** — list every visible difference, no matter how small.
5. **Iterate** — fix all deltas identified in step 4.
6. **Repeat steps 3–5** until no visible differences remain (pixel-perfect match).

Do not report a UI task as complete until the loop confirms a pixel-perfect match. If no reference is provided, state that explicitly and ask for one before proceeding.
