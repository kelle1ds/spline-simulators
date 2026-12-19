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

  window.SplineCore = { knots, span, spanD, coxDeBoor, bernstein, binom, deCasteljau, bezierPoint, split, elevate, hull, PALETTE, fmt, f3, layout, grabRadius, nearest };
})();
