# B-spline basis simulator

A free, interactive teaching tool for B-splines. Students choose 2–10 control points, drag them, set the degree (1–4) and the knot vector, and watch:

- the curve and each control point's weight at a parameter value t
- the basis functions N<sub>i,p</sub>(t), with draggable knots
- the de Boor algorithm, animated cut by cut
- the Cox–de Boor recursion, step by step, with the numbers filled in
- NURBS weights and an exact circle

The page also has a "For instructors" section with seven exercises (answers hidden until opened) and an APA reference list.

The whole simulator is one file, `index.html`. It needs no server, build step or installation: open it in any browser.

## Files

| File | What it is |
|---|---|
| `index.html` | The simulator |
| `favicon.svg` | The small icon shown on the browser tab |
| `og-image.png` | The preview picture shown when the link is posted on social media, Slack, Discord or a learning management system |
| `README.md` | This file |
| `LICENSE.md` | The license (CC BY 4.0) |

## Before you publish: two edits to `index.html`

Open `index.html` in a text editor (Notepad works) and use Find and Replace:

1. Replace **`Your name`** with your name. It appears in 2 places: the author tag near the top and the credit line at the bottom. Do the same in the first line of `LICENSE.md`.
2. Replace **`YOUR-GITHUB-USERNAME`** with your GitHub username. It appears in 4 places near the top. These tell search engines and social sites the page's address and where to find the preview picture.

If you name the repository something other than `bspline-simulator`, also replace `bspline-simulator` in those 4 addresses.

## Publish on GitHub Pages (free, no software needed)

1. Create a free account at [github.com](https://github.com) if you don't have one.
2. Click **+** (top right) → **New repository**.
   - Repository name: `bspline-simulator`
   - Visibility: **Public**
   - Click **Create repository**.
3. On the new repository's page, click **uploading an existing file**. Drag in `index.html`, `favicon.svg`, `og-image.png`, `README.md` and `LICENSE.md`, then click **Commit changes**.
4. Go to **Settings** → **Pages**. Under **Build and deployment**, set **Source** to **Deploy from a branch**, choose branch **main** and folder **/ (root)**, and click **Save**.
5. After a minute or two, the page is live at
   `https://YOUR-GITHUB-USERNAME.github.io/bspline-simulator/`
   (Settings → Pages shows the exact address once it is ready.)

To update the site later, upload the changed file again on the repository page; GitHub Pages republishes it automatically within a few minutes.

## Turn on visitor counting (optional, free)

The page includes [GoatCounter](https://www.goatcounter.com), switched off. GoatCounter uses no cookies, so no consent banner is needed.

1. Sign up at goatcounter.com and choose a code, for example `bsplines` (your dashboard will be `bsplines.goatcounter.com`).
2. Near the end of `index.html`, change
   `const GOATCOUNTER_CODE='';`
   to
   `const GOATCOUNTER_CODE='bsplines';` (using your code).
3. Upload `index.html` to the repository again.

## Help people find it

- Add the site to [Google Search Console](https://search.google.com/search-console) and [Bing Webmaster Tools](https://www.bing.com/webmasters) so it is indexed.
- Test the link preview by pasting the address into a Slack or Discord message, or into LinkedIn's [Post Inspector](https://www.linkedin.com/post-inspector/).
- Send it to instructors who teach computer graphics, CAD/CAGD or numerical analysis, and list it in open-educational-resource collections such as MERLOT and OER Commons.

## License

The simulator is licensed under the [Creative Commons Attribution 4.0 International License (CC BY 4.0)](https://creativecommons.org/licenses/by/4.0/). See `LICENSE.md`.
