# Spline and Surface Simulators

Free, interactive teaching tools for spline curves. Students drag control points and step through the algorithm behind every curve, one calculation at a time.

| Simulator | Folder | Covers |
|---|---|---|
| Parametric curves | `parametric/` | Circle, ellipse, sine wave, wavy circle, Lissajous curve, cycloid, gear involute, parabolic mirror with light rays, helix, conical spiral, spherical helix, Viviani curve, torus knots and torus wireframe in a 3D view; general and numeric parametric equations, tangent vectors, arc length, implicit forms, isoparms |
| Bézier curves | `bezier/` | Up to 8 control points on an x–y grid, Bernstein polynomials, de Casteljau algorithm, Bernstein recursion, splitting, degree elevation, convex hull; a Rational option with weights, rational de Casteljau and conic examples (parabola, ellipse, hyperbola, quarter circle, semicircle) |
| B-splines | `bspline/` | Knot vectors, basis functions, Cox–de Boor recursion, de Boor algorithm, knot insertion, degree elevation, local control, NURBS weights |
| B-spline equations | `bspline-equations/` | Editable knot vector, the curve equation evaluated live step by step, piecewise polynomials in t or a local parameter, smoothness at each knot |
| NURBS | `nurbs/` | Weights, rational basis functions, homogeneous coordinates in 3D, conic sections, exact circles, rational de Boor algorithm, knot insertion |
| Curve continuity | `continuity/` | Two Bézier curves joined with G0, G1, C1, G2 or G3 continuity (beta-constraints), curvature combs, curvature and dκ/ds graphs, osculating circle, zebra stripes |
| Surfaces | `surfaces/` | Bézier patches and B-spline surfaces of degree 2, 3 or 4 in 3D (WebGL), tensor-product construction, G0/G1/C1/G2/G3 seams, zebra stripes, mean and Gaussian curvature maps, cross-section curvature graph |
| Surface alignment | `alignment/` | A new multi-span B-spline surface aligned to an existing one with G0 to G3: which rows of control points move, span widths, adding spans or a best fit when spans do not line up, seam tolerances, zebra stripes and curvature maps |
| Applications: NACA airfoil | `airfoil/` | NACA 4-digit airfoils fitted with separate B-splines, or Bézier curves of degree 3 to 7, for the upper and lower profiles, G0/G1/G2 joins at the nose, point spacing, fit error, a chord length setting (mm, cm, m, in or ft), and control points to download and span equations to copy into CAD |
| Applications: cam design | `cam/` | Plate cam with a roller follower: rise and return as B-splines joined to the dwells with C0 to C3 continuity, cubic, 3-4-5 and 4-5-6-7 polynomial motions as special cases, velocity, acceleration and jerk, pressure angle, undercutting, cam profile points (ASC) and pitch curve equations for CAD |
| Applications: bottle design | `bottle/` | Bottle, vase or glass as a revolved B-spline or Bézier (degree 3 to 7) profile with a straight neck (G0 to G2 join): exact volume, fill line, scaling to a target capacity, inside surface area (the wall is added outward in CAD), profile points (ASC) and span equations for CAD |
| Applications: ergonomic handle | `handle/` | Tool handle from two palm curves and a finger curve, or a screwdriver handle from one profile revolved about its axis, as B-splines or Bézier curves of degree 3 to 7: G0 to G2 join at the palm swell, curvature comb, reflection stripes on a 3D view, girth and length sized to a hand, curve, control and section points (ASC) and equations for CAD |
| Applications: car body side profile | `car/` | Hood, windshield, roof and rear as four joined curves, single-span Bézier of degree 3 to 7 or B-splines of degree 3 to 5: G0 to G2 at each join, curvature comb, reflection stripes on a 3D view, wheelbase, length, height, head room and rear slope, curve and control points (ASC) and equations for CAD |

Each simulator ends with classroom exercises (answers hidden until opened) and an APA reference list.

Live site: https://spline-simulator.com/ (also served, as a backup copy, at https://kelle1ds.github.io/spline-simulators/)

## Files

```
index.html            home page: the learning path and links to every simulator
og-image.png          preview picture for the home page
assets/
  style.css           shared look: colours, fonts, buttons, navigation bar
  spline-core.js      shared maths: knot vectors, Cox–de Boor, Bernstein, de Casteljau,
                      splitting, degree elevation, convex hull
  favicon.svg         the browser-tab icon
parametric/
  index.html          the parametric curve simulator
  og-image.png        its preview picture
bezier/
  index.html          the Bézier simulator
  og-image.png        its preview picture
bspline/
  index.html          the B-spline simulator
  og-image.png        its preview picture
bspline-equations/
  index.html          the B-spline equation simulator
  og-image.png        its preview picture
nurbs/
  index.html          the NURBS simulator
  og-image.png        its preview picture
continuity/
  index.html          the curve continuity simulator
  og-image.png        its preview picture
surfaces/
  index.html          the surface simulator
  og-image.png        its preview picture (made from index.html?og)
alignment/
  index.html          the surface alignment simulator
  og-image.png        its preview picture (made from index.html?og)
airfoil/
  index.html          the NACA airfoil simulator
  og-image.png        its preview picture
cam/
  index.html          the cam design simulator
  og-image.png        its preview picture
bottle/
  index.html          the bottle design simulator
  og-image.png        its preview picture
handle/
  index.html          the ergonomic handle simulator
  og-image.png        its preview picture
car/
  index.html          the car body side profile simulator
  og-image.png        its preview picture
applications/
  index.html          the Applications page: cards for the airfoil, the cam, the bottle, the handle and the car
README.md             this file
LICENSE.md            the license (CC BY 4.0)
```

Every page is plain HTML, CSS and JavaScript: no server, build step or installation. The pages load `assets/` by relative path, so the folder structure must stay as it is.

## Author and addresses

Author: David Kelley, School of Engineering and Technology, Central Michigan University (credit line and author tag on every page, and `LICENSE.md`).

The page addresses in the `<head>` of each `index.html` (canonical link and social-preview tags), `sitemap.xml` and `robots.txt` use the domain `https://spline-simulator.com/`. If the domain changes, replace it in those files.

## Publish on GitHub Pages (free, no software needed)

1. Sign in at [github.com](https://github.com) as `kelle1ds`.
2. Click **+** (top right) → **New repository**.
   - Repository name: `spline-simulators`
   - Visibility: **Public**
   - Click **Create repository**.
3. On the new repository's page, click **uploading an existing file**. Drag in the **contents** of the `spline-site` folder: `index.html`, `og-image.png`, `README.md`, `LICENSE.md` and the fifteen folders `assets`, `parametric`, `bezier`, `bspline`, `bspline-equations`, `nurbs`, `continuity`, `surfaces`, `alignment`, `airfoil`, `cam`, `bottle`, `handle`, `car` and `applications`. Dragging the folders keeps their structure. Click **Commit changes**.
4. Go to **Settings** → **Pages**. Under **Build and deployment**, set **Source** to **Deploy from a branch**, choose branch **main** and folder **/ (root)**, and click **Save**.
5. After a minute or two, the site is live at
   `https://kelle1ds.github.io/spline-simulators/`

To update a page later, open its folder on the repository page, click **Add file → Upload files**, and upload the changed file. GitHub Pages republishes within a few minutes, and Hostinger picks up the change from GitHub for spline-simulator.com.

When you change `assets/style.css` or `assets/spline-core.js`, raise the `?v=2` after their names in every `index.html` (to `?v=3` and so on). That makes browsers fetch the new copy instead of using an old one they saved.

## Adding a new simulator

1. Make a folder, for example `interpolation/`, with an `index.html` that links `../assets/style.css` and `../assets/spline-core.js`.
2. Copy the navigation bar (`<nav class="top">…</nav>`) from another simulator and mark the new page with `aria-current="page"`.
3. Add a link to it in the navigation bar of every page, and a card for it on the home page.
4. Add a 1200 × 630 `og-image.png` to the new folder.

## Visitor counting

Every page counts visits with [GoatCounter](https://www.goatcounter.com) under the code `kelle1ds`; see the numbers at https://kelle1ds.goatcounter.com. It uses no cookies, so no consent banner is needed, and it does not run inside claude.ai.

To switch it off, change `const GOATCOUNTER_CODE='kelle1ds';` to `const GOATCOUNTER_CODE='';` near the end of each `index.html` and upload the changed files.

## Help people find it

- Add the site to [Google Search Console](https://search.google.com/search-console) and [Bing Webmaster Tools](https://www.bing.com/webmasters).
- Test the link previews by pasting an address into Slack, Discord or LinkedIn's [Post Inspector](https://www.linkedin.com/post-inspector/).
- Send it to instructors who teach computer graphics, CAD/CAGD or numerical analysis, and list it in open-educational-resource collections such as MERLOT and OER Commons.

## License

Licensed under the [Creative Commons Attribution 4.0 International License (CC BY 4.0)](https://creativecommons.org/licenses/by/4.0/). See `LICENSE.md`.
