/* Shared spline mathematics for every simulator on the site.
   Plain script: it defines window.SplineCore. Points are [x, y] arrays. */
(function () {
  /* ---------- B-splines ---------- */

  // Knot vector for n+1 control points of degree p: "clamped" (end knots repeated p+1 times) or "uniform".
  const knots = (n, p, kind) => {
    const m = n + p + 1, U = [];
    for (let j = 0; j <= m; j++) U.push(kind === 'uniform' ? j / m : j <= p ? 0 : j >= m - p ? 1 : (j - p) / (m - 2 * p));
    return U;
  };

  // Last non-empty knot span [u_i, u_i+1) whose start is <= t, over the whole knot vector.
  const span = (t, U) => {
    const m = U.length - 1; let s = -1;
    for (let i = 0; i < m; i++) if (U[i] < U[i + 1] && t >= U[i]) s = i;
    return s;
  };

  // The same, restricted to the curve's domain [u_p, u_m-p].
  const spanD = (t, U, p) => {
    const m = U.length - 1; let s = -1;
    for (let i = p; i < m - p; i++) if (U[i] < U[i + 1] && t >= U[i]) s = i;
    if (s < 0) for (let i = p; i < m - p; i++) if (U[i] < U[i + 1]) { s = i; break; }
    return s;
  };

  // Cox–de Boor recursion: T[k][i] = N_i,k(t) for k = 0..P, with span s switched on at degree 0. 0/0 counts as 0.
  const coxDeBoor = (t, U, P, s) => {
    const m = U.length - 1, T = [[]];
    for (let i = 0; i < m; i++) T[0][i] = i === s ? 1 : 0;
    for (let k = 1; k <= P; k++) {
      T[k] = [];
      for (let i = 0; i < m - k; i++) {
        const d1 = U[i + k] - U[i], d2 = U[i + k + 1] - U[i + 1];
        T[k][i] = (d1 ? (t - U[i]) / d1 * T[k - 1][i] : 0) + (d2 ? (U[i + k + 1] - t) / d2 * T[k - 1][i + 1] : 0);
      }
    }
    return T;
  };

  /* ---------- Bézier curves ---------- */

  // Bernstein recursion: T[k][i] = B_i,k(t) for k = 0..n, i = 0..k.
  // B_i,k = (1 - t) B_i,k-1 + t B_i-1,k-1, with B_0,0 = 1 and out-of-range terms 0.
  const bernstein = (t, n) => {
    const T = [[1]];
    for (let k = 1; k <= n; k++) {
      T[k] = [];
      for (let i = 0; i <= k; i++) T[k][i] = (i <= k - 1 ? (1 - t) * T[k - 1][i] : 0) + (i >= 1 ? t * T[k - 1][i - 1] : 0);
    }
    return T;
  };

  const binom = (n, k) => { let r = 1; for (let j = 1; j <= k; j++) r = r * (n - k + j) / j; return r; };

  // de Casteljau: L[r][i] = b_i^r for r = 0..n, i = 0..n-r. L[n][0] is the curve point.
  const deCasteljau = (P, t) => {
    const L = [P.map(q => q.slice())];
    for (let r = 1; r < P.length; r++) {
      L[r] = [];
      for (let i = 0; i < P.length - r; i++) {
        const a = L[r - 1][i], b = L[r - 1][i + 1];
        L[r][i] = [(1 - t) * a[0] + t * b[0], (1 - t) * a[1] + t * b[1]];
      }
    }
    return L;
  };

  const bezierPoint = (P, t) => { const n = P.length - 1, B = bernstein(t, n)[n]; let x = 0, y = 0; P.forEach((q, i) => { x += B[i] * q[0]; y += B[i] * q[1]; }); return [x, y]; };

  // Split at t: the left half's control points are the first point of every de Casteljau level, the right half's the last.
  const split = (P, t) => {
    const L = deCasteljau(P, t), n = P.length - 1;
    return { left: L.map(l => l[0]), right: L.map(l => l[l.length - 1]).reverse(), levels: L, n };
  };

  // Degree elevation: n+1 points -> n+2 points describing exactly the same curve.
  const elevate = P => {
    const n = P.length - 1, Q = [P[0].slice()];
    for (let i = 1; i <= n; i++) { const a = i / (n + 1); Q.push([a * P[i - 1][0] + (1 - a) * P[i][0], a * P[i - 1][1] + (1 - a) * P[i][1]]); }
    Q.push(P[n].slice());
    return Q;
  };

  // Convex hull (monotone chain), for drawing the convex-hull property.
  const hull = P => {
    const p = P.map(q => q.slice()).sort((a, b) => a[0] - b[0] || a[1] - b[1]);
    if (p.length < 3) return p;
    const cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
    const lo = [], up = [];
    for (const q of p) { while (lo.length > 1 && cr(lo[lo.length - 2], lo[lo.length - 1], q) <= 0) lo.pop(); lo.push(q); }
    for (const q of p.slice().reverse()) { while (up.length > 1 && cr(up[up.length - 2], up[up.length - 1], q) <= 0) up.pop(); up.push(q); }
    return lo.slice(0, -1).concat(up.slice(0, -1));
  };

  /* ---------- shared helpers ---------- */
  const PALETTE = ['#3a6ee8', '#f08a24', '#13a89e', '#8e5bd8', '#d8463b', '#1fa5d6', '#8c9a1f', '#a0652b', '#d6a400', '#64748f', '#c2410c'];
  const fmt = v => String(+v.toFixed(3));
  const f3 = v => (Math.abs(v) < 5e-10 ? 0 : v).toFixed(3);
  const layout = n => Array.from({ length: n }, (_, i) => [+(.07 + .86 * i / (n - 1)).toFixed(4), i % 2 ? .25 : .75]);

  /* Grab radius in pixels: a fingertip needs a much bigger target than a mouse. */
  const grabRadius = e => e && e.pointerType === 'touch' ? 32 : e && e.pointerType === 'pen' ? 22 : 16;
  /* Index of the screen point nearest (px, py) within r pixels, or -1. pts are [sx, sy]. */
  const nearest = (pts, px, py, r) => { let best = -1, bd = r; pts.forEach((q, i) => { const d = Math.hypot(q[0] - px, q[1] - py); if (d < bd) { bd = d; best = i } }); return best; };

  /* Cartesian plane. R = {x0, x1, y0, y1} is a rectangle of the x-y plane drawn at one scale (square grid cells)
     inside an SVG. Points are stored normalized: nx from 0 to 1 left to right, ny from 0 to 1 top to bottom.
     X, Y map normalized points to pixels; WX, WY map plane coordinates; ix, iy invert X, Y; toW gives plane coordinates.
     z is how many times larger than R0 the visible rectangle R is (zooming out, about the centre); normalized
     coordinates always refer to R0, so points beyond it run below 0 or above 1. */
  const ZMAX = 4;
  const plane = (sv, R0, z = 1) => {
    const X0 = R0.x1 - R0.x0, Y0 = R0.y1 - R0.y0, ex = X0 * (z - 1) / 2, ey = Y0 * (z - 1) / 2;
    const R = { x0: R0.x0 - ex, x1: R0.x1 + ex, y0: R0.y0 - ey, y1: R0.y1 + ey };
    const lim = (q, k) => q.map(v => Math.max(.5 - k / 2, Math.min(.5 + k / 2, v)));
    const W = sv.clientWidth, H = sv.clientHeight, L = 40, Rt = 18, T = 22, B = 34, XR = R.x1 - R.x0, YR = R.y1 - R.y0;
    const u = Math.max(1, Math.min((W - L - Rt) / XR, (H - T - B) / YR));
    const ox = L + ((W - L - Rt) - u * XR) / 2, oy = T + ((H - T - B) - u * YR) / 2;
    const WX = x => ox + (x - R.x0) * u, WY = y => oy + (R.y1 - y) * u, bx = WX(R0.x0), by = WY(R0.y1);
    return { W, H, u, R, X: nx => bx + nx * X0 * u, Y: ny => by + ny * Y0 * u,
      ix: px => (px - bx) / (X0 * u), iy: py => (py - by) / (Y0 * u), WX, WY,
      toW: q => [R0.x0 + q[0] * X0, R0.y1 - q[1] * Y0],
      /* Keep a normalized point inside the visible rectangle. */
      lim: q => lim(q, z),
      /* Snap a normalized point to the nearest multiple of st in plane coordinates. */
      snap: (q, st) => { const x = Math.round((R0.x0 + q[0] * X0) / st) * st, y = Math.round((R0.y1 - q[1] * Y0) / st) * st;
        return lim([+((x - R0.x0) / X0).toFixed(6), +((R0.y1 - y) / Y0).toFixed(6)], ZMAX); } };
  };
  /* Zoom buttons (minus, percentage, plus) in the control row under a picture. o = {out, in, reset, label, atMin, atMax};
     returns a function that refreshes the percentage and the disabled buttons. */
  const zoomBar = (sv, o) => {
    let row = sv.nextElementSibling;
    if (!row || !row.classList.contains('tr')) { row = document.createElement('div'); row.className = 'tr'; sv.after(row); }
    const b = document.createElement('div'); b.className = 'zoombar'; b.setAttribute('role', 'group'); b.setAttribute('aria-label', 'Zoom');
    b.innerHTML = '<span class="hint">Zoom</span><button type="button" aria-label="Zoom out" title="Zoom out">\u2212</button><button type="button" class="zl" title="Back to 100%"></button><button type="button" aria-label="Zoom in" title="Zoom in">+</button>';
    row.append(b);
    const [m, l, p] = b.querySelectorAll('button');
    const show = () => { l.textContent = o.label(); l.setAttribute('aria-label', 'Zoom ' + o.label() + ', back to 100%'); m.disabled = o.atMin(); p.disabled = o.atMax(); };
    m.addEventListener('click', () => { o.out(); show(); }); p.addEventListener('click', () => { o.in(); show(); }); l.addEventListener('click', () => { o.reset(); show(); });
    show(); return show;
  };
  /* Zoom state for a plane: .z is the factor to pass to plane(). fit(pts) zooms out just far enough to show every
     normalized point; it never zooms in and does not redraw. */
  const zoomer = (sv, redraw) => {
    const Z = [1, 1.5, 2, 3, ZMAX]; let i = 0, show = null;
    const go = k => { i = Math.max(0, Math.min(Z.length - 1, k)); redraw(); };
    show = zoomBar(sv, { out: () => go(i + 1), in: () => go(i - 1), reset: () => go(0), label: () => Math.round(100 / Z[i]) + '%', atMin: () => i === Z.length - 1, atMax: () => i === 0 });
    return { get z() { return Z[i]; },
      fit: pts => { const need = Math.max(0, ...pts.flat().map(v => Math.abs(v - .5) * 2)); while (i < Z.length - 1 && Z[i] < need - 1e-6) i++; show(); } };
  };
  /* Grid for a plane: lines every step / 2, darker every step, axes with arrows (through the origin when it is inside),
     and numbers every step (every 2 steps when the cells are small). id names the arrow marker; it must be unique on the page. */
  const grid = (m, id, step = 1) => {
    const { WX, WY, R, u } = m;
    while (u * step < 20) step *= Math.round(step / 10 ** Math.floor(Math.log10(step) + 1e-9)) === 2 ? 2.5 : 2; // 1, 2, 5, 10 when zoomed out
    const hs = step / 2, e = 1e-9, num = v => String(+v.toFixed(6)).replace('-', '\u2212');
    const ax = R.x0 <= 0 && R.x1 >= 0 ? 0 : R.x0, ay = R.y0 <= 0 && R.y1 >= 0 ? 0 : R.y0;
    let h = `<defs><marker id="${id}" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" class="gah"/></marker></defs>`;
    for (let q = Math.ceil(R.x0 / hs - e); q * hs <= R.x1 + e; q++) h += `<line class="${q % 2 ? 'gmn' : 'gmj'}" x1="${WX(q * hs)}" x2="${WX(q * hs)}" y1="${WY(R.y0)}" y2="${WY(R.y1)}"/>`;
    for (let q = Math.ceil(R.y0 / hs - e); q * hs <= R.y1 + e; q++) h += `<line class="${q % 2 ? 'gmn' : 'gmj'}" x1="${WX(R.x0)}" x2="${WX(R.x1)}" y1="${WY(q * hs)}" y2="${WY(q * hs)}"/>`;
    h += `<line class="gax" x1="${WX(R.x0)}" y1="${WY(ay)}" x2="${WX(R.x1) + 12}" y2="${WY(ay)}" marker-end="url(#${id})"/><line class="gax" x1="${WX(ax)}" y1="${WY(R.y0)}" x2="${WX(ax)}" y2="${WY(R.y1) - 12}" marker-end="url(#${id})"/>`;
    const ls = u * step < 30 ? 2 * step : step;
    for (let q = Math.ceil(R.x0 / ls - e); q * ls <= R.x1 + e; q++) { const v = q * ls; if (Math.abs(v - ax) < e && ax !== R.x0) continue; h += `<text class="gtx" x="${WX(v)}" y="${WY(ay) + 18}" text-anchor="middle">${num(v)}</text>`; }
    for (let q = Math.ceil(R.y0 / ls - e); q * ls <= R.y1 + e; q++) { const v = q * ls; if (Math.abs(v - ay) < e) continue; h += `<text class="gtx" x="${WX(ax) - 8}" y="${WY(v) + 4}" text-anchor="end">${num(v)}</text>`; }
    if (ax !== R.x0 && ay !== R.y0) h += `<text class="gtx" x="${WX(0) - 7}" y="${WY(0) + 17}" text-anchor="end">0</text>`;
    h += `<text class="gnm" x="${WX(R.x1) - 4}" y="${WY(ay) - 7}" text-anchor="end">x</text><text class="gnm" x="${WX(ax) + 9}" y="${WY(R.y1) + 4}">y</text>`;
    return h;
  };

  /* Settings shared between pages for one browser session. sessionStorage carries them from page to page
     in a tab (and through a reload); a BroadcastChannel keeps pages open in other tabs in step, and a newly
     opened page asks the open ones for the latest. Nothing outlives the browser session.
     share(key, seed, apply): seed is this page's current value, apply(v) takes a newer value from elsewhere
     (it is called before share returns if one is stored). Returns push(v): call it whenever the value may
     have changed; it only sends when it really did. */
  const share = (key, seed, apply) => {
    let last = JSON.stringify(seed), ts = 0, ss = null, ch = null;
    try { ss = window.sessionStorage; } catch (e) {}
    try { ch = new BroadcastChannel(key); } catch (e) {}
    const keep = d => { try { if (ss) ss.setItem(key, JSON.stringify(d)); } catch (e) {} };
    const take = d => { if (!d || !d.v || !(d.ts > ts)) return; ts = d.ts; last = JSON.stringify(d.v); keep(d); apply(d.v); };
    if (ch) ch.onmessage = e => { const m = e.data; if (!m) return; if (m.ask) { if (ts) ch.postMessage({ ts, v: JSON.parse(last) }); } else take(m); };
    let d = null;
    try { d = JSON.parse(ss ? ss.getItem(key) : 'null'); } catch (e) {}
    take(d);
    if (ch) ch.postMessage({ ask: 1 });
    return v => { const s = JSON.stringify(v); if (s === last) return; last = s; ts = Math.max(Date.now(), ts + 1); const m = { ts, v }; keep(m); if (ch) ch.postMessage(m); };
  };

  window.SplineCore = { knots, span, spanD, coxDeBoor, bernstein, binom, deCasteljau, bezierPoint, split, elevate, hull, PALETTE, fmt, f3, layout, grabRadius, nearest, plane, grid, zoomBar, zoomer, share };
})();
