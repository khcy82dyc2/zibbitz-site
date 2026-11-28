/* The centre piece: one slider through the ages. Little people around a centre that carries what we know
   (blood, belief, money, AI); then the march of ages, whose next figure keeps the same body, stops walking and
   wishes, while the line bends into a circle round the centre; then the circle lifts off (voyaging, a far guess).
   Pauses off screen; one still frame under reduced motion. */
(function () {
  var c = document.getElementById('centrec'), range = document.getElementById('era');
  if (!c || !range) return;
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var DPR = Math.min(2, window.devicePixelRatio || 1), x = c.getContext('2d'), W = 0, H = 0, GA = 2.39996;
  function lerp(a, b, t) { return a + (b - a) * t; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ease(t) { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }
  var MAX = 5;
  var CAPS = [
    ['Blood', 'Family and survival held us together.'],
    ['Belief', 'Then one story bound strangers.'],
    ['Money', "Then money. Production: you're worth what you make."],
    ['AI', "Now AI: a tool, not a being. All of us, connected. What it lacks isn't power; it's life, the calls we make by living."],
    ['Wish', "Every step changed the body. The next one doesn't: it stops walking, and wishes. Want it, describe it, get it."],
    ['Beyond', 'A far-off guess: voyaging, a shared adventure again.']];

  /* ---------- the web ---------- */
  var small = Math.min(window.innerWidth, 900) < 600;
  var NMAX = small ? 170 : 260, COUNTS = [7, 28, 80, NMAX], ppl = [], i, j;
  for (i = 0; i < NMAX; i++) ppl.push({ a: i * GA, r: .12 + .88 * Math.sqrt((i + 1) / NMAX) * (.9 + .2 * Math.random()), nb: [], far: -1, flash: 0 });
  for (i = 0; i < NMAX; i++) {
    var p = ppl[i], ds = [];
    for (j = 0; j < i; j++) { var q = ppl[j], dx = Math.cos(p.a) * p.r - Math.cos(q.a) * q.r, dy = Math.sin(p.a) * p.r - Math.sin(q.a) * q.r; ds.push([dx * dx + dy * dy, j]); }
    ds.sort(function (a, b) { return a[0] - b[0]; });
    p.nb = ds.slice(0, 3).map(function (d) { return d[1]; });
    if (i > 3) p.far = Math.floor(Math.random() * i);
  }
  var packets = []; for (i = 0; i < 90; i++) packets.push({ on: false });
  function count(v) { var k = Math.min(2, Math.floor(v)), f = ease(v - k); return Math.round(lerp(COUNTS[k], COUNTS[k + 1], f)); }

  function ball(cx, cy, r, t, n) { // the AI centre: many small lights, all of ours
    for (var d = 0; d < n; d++) {
      var th = d * GA + t * (.3 + (d % 5) * .08), rr = r * Math.sqrt((d + .5) / n), z = .5 + .5 * Math.sin(d + t * 1.5);
      x.fillStyle = d % 3 ? 'rgba(124,212,255,' + (.5 + .5 * z) + ')' : 'rgba(255,214,102,' + (.5 + .5 * z) + ')';
      x.beginPath(); x.arc(cx + Math.cos(th) * rr, cy + Math.sin(th) * rr * .92, Math.max(1, r * .055) * (1 + z * .6), 0, 7); x.fill();
    }
  }
  function glyph(cx, cy, s, v, t) {
    var w = [0, 1, 2, 3].map(function (k) { return Math.max(0, 1 - Math.abs(v - k)); });
    var hue = v < 1.5 ? '255,150,80' : v < 2.5 ? '255,214,102' : '124,212,255';
    var g = x.createRadialGradient(cx, cy, 0, cx, cy, s * 4); g.addColorStop(0, 'rgba(' + hue + ',.35)'); g.addColorStop(1, 'rgba(' + hue + ',0)');
    x.fillStyle = g; x.beginPath(); x.arc(cx, cy, s * 4, 0, 7); x.fill();
    var base = x.globalAlpha;
    if (w[0]) { x.globalAlpha = base * w[0];
      for (var f = 0; f < 3; f++) { var hh = s * (1.6 - f * .35) * (1 + .12 * Math.sin(t * 7 + f * 2)), ww = s * (.9 - f * .2); x.fillStyle = ['#ff5a3c', '#ff9a3c', '#ffe08a'][f];
        x.beginPath(); x.moveTo(cx - ww, cy + s * .6); x.quadraticCurveTo(cx - ww, cy - hh * .3, cx + Math.sin(t * 5 + f) * s * .15, cy - hh); x.quadraticCurveTo(cx + ww, cy - hh * .3, cx + ww, cy + s * .6); x.closePath(); x.fill(); } }
    if (w[1]) { x.globalAlpha = base * w[1]; x.strokeStyle = '#ffe9a8'; x.lineWidth = Math.max(1.5, s * .14); x.lineCap = 'round';
      x.beginPath(); for (var k = 0; k < 12; k++) { var an = k / 12 * 6.283 + t * .2, r1 = s * 1.05, r2 = s * (k % 2 ? 1.45 : 1.8); x.moveTo(cx + Math.cos(an) * r1, cy + Math.sin(an) * r1); x.lineTo(cx + Math.cos(an) * r2, cy + Math.sin(an) * r2); } x.stroke();
      x.fillStyle = '#fff1c4'; x.beginPath(); x.arc(cx, cy, s * .8, 0, 7); x.fill(); }
    if (w[2]) { x.globalAlpha = base * w[2]; var sq = Math.abs(Math.cos(t * .9)) * .7 + .3;
      x.save(); x.translate(cx, cy); x.scale(sq, 1); x.fillStyle = '#ffcf55'; x.beginPath(); x.arc(0, 0, s * 1.25, 0, 7); x.fill();
      x.strokeStyle = '#a77a12'; x.lineWidth = Math.max(1, s * .1); x.beginPath(); x.arc(0, 0, s * .98, 0, 7); x.stroke();
      x.fillStyle = '#06070b'; x.fillRect(-s * .32, -s * .32, s * .64, s * .64); x.restore(); }
    if (w[3]) { x.globalAlpha = base * w[3]; ball(cx, cy, s * 1.7, t, 46); }
    x.globalAlpha = base;
  }

  function web(v, t, dt) {
    var n = count(v), cx = W / 2, cy = H / 2;
    var reach = .12 + .88 * Math.sqrt(n / NMAX) * 1.05, Z = Math.min(W, H) * .44 / reach;
    var tie = clamp(1 - v, 0, 1) * .9 + clamp(v - 1.6, 0, 1.4) * .5 + .12;
    x.lineWidth = 1; x.strokeStyle = 'rgba(160,190,255,' + clamp(.55 / Math.sqrt(n / 7), .05, .55) + ')'; x.beginPath();
    for (var i = 0; i < n; i++) { var p = ppl[i]; p.x = cx + Math.cos(p.a) * p.r * Z; p.y = cy + Math.sin(p.a) * p.r * Z; x.moveTo(cx, cy); x.lineTo(p.x, p.y); }
    x.stroke();
    x.strokeStyle = 'rgba(169,139,255,' + clamp(tie * .5, 0, .45) + ')'; x.beginPath();
    var kn = v < 1 ? 3 : v < 2 ? 1 : 2 + (v > 2.6 ? 1 : 0);
    for (i = 1; i < n; i++) { var a = ppl[i]; for (var m = 0; m < Math.min(kn, a.nb.length); m++) { var b = ppl[a.nb[m]]; x.moveTo(a.x, a.y); x.lineTo(b.x, b.y); } }
    x.stroke();
    var tangle = clamp(v - 2.2, 0, .8);
    if (tangle > 0) { x.strokeStyle = 'rgba(124,212,255,' + tangle * .22 + ')'; x.beginPath();
      for (i = 4; i < n; i++) { var f = ppl[ppl[i].far], a2 = ppl[i]; x.moveTo(a2.x, a2.y); x.quadraticCurveTo(cx + (a2.x + f.x - 2 * cx) * .15, cy + (a2.y + f.y - 2 * cy) * .15, f.x, f.y); }
      x.stroke(); }
    var life = clamp(1 - Math.abs(v - 3) * 2, 0, 1); // at AI, what flows in is life: bigger gold sparks
    var want = Math.min(packets.length, Math.round(3 + n * .3));
    for (i = 0; i < packets.length; i++) {
      var k = packets[i];
      if (!k.on) { if (i < want && Math.random() < .08) { k.on = true; k.s = Math.floor(Math.random() * n); k.d = Math.floor(Math.random() * n); k.u = 0; k.sp = .5 + Math.random() * .6; } else continue; }
      k.u += dt * k.sp;
      if (k.s >= n || k.d >= n) { k.on = false; continue; }
      var src = ppl[k.s], dst = ppl[k.d], px, py, rr = 2.2;
      if (k.u < 1) { px = lerp(src.x, cx, ease(k.u)); py = lerp(src.y, cy, ease(k.u)); x.fillStyle = '#ffd666'; rr += life * 1.4; }
      else if (k.u < 2) { px = lerp(cx, dst.x, ease(k.u - 1)); py = lerp(cy, dst.y, ease(k.u - 1)); x.fillStyle = '#7cd4ff'; }
      else { dst.flash = 1; k.on = false; continue; }
      x.beginPath(); x.arc(px, py, rr, 0, 7); x.fill();
    }
    var ps = clamp(Z * .022, 1.6, 4.2);
    for (i = 0; i < n; i++) {
      var q = ppl[i], fl = q.flash; q.flash = Math.max(0, fl - dt * 1.5);
      x.fillStyle = fl > 0 ? '#fff' : 'rgba(233,236,244,.85)';
      x.beginPath(); x.arc(q.x, q.y - ps * 1.1, ps * (1 + fl * .6), 0, 7); x.moveTo(q.x + ps * 1.15, q.y + ps * 1.3); x.arc(q.x, q.y + ps * 1.3, ps * 1.15, Math.PI, 0); x.fill();
    }
    glyph(cx, cy, clamp(Math.min(W, H) * .045, 10, 22), v, t);
  }

  /* ---------- the march ---------- */
  function ik(ax, ay, bx, by, l1, l2, bend) {
    var dx = bx - ax, dy = by - ay, d = Math.min(Math.hypot(dx, dy), l1 + l2 - .001), a = Math.atan2(dy, dx);
    var cc = clamp((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1), k = a + bend * Math.acos(cc);
    return [ax + Math.cos(k) * l1, ay + Math.sin(k) * l1];
  }
  // one figure: ground at local (0,0), up is -y, facing +x; p 0 ape .. 1 upright. Returns the reaching hand.
  function fig(s, p, ph, still, raise) {
    var walk = 1 - still, th = s * .24, sh = s * .23, hipY = -lerp(.33, .47, p) * s;
    var tor = lerp(1.1, .04, p), tl = s * lerp(.27, .3, p), shX = Math.sin(tor) * tl, shY = hipY - Math.cos(tor) * tl;
    var stride = s * lerp(.16, .2, p) * walk, out = null;
    x.beginPath();
    for (var leg = 0; leg < 2; leg++) {
      var phi = ph + leg * Math.PI, fx = Math.sin(phi) * stride, fy = -Math.max(0, Math.cos(phi)) * s * .05 * walk;
      var kn = ik(0, hipY, fx, fy, th, sh, -1); x.moveTo(0, hipY); x.lineTo(kn[0], kn[1]); x.lineTo(fx + s * .05, fy);
    }
    for (var arm = 0; arm < 2; arm++) {
      var phA = ph + arm * Math.PI + Math.PI, la = s * lerp(.25, .16, p), e = ease(p * 1.3 - .2);
      var tx = lerp(shX + s * .05 + Math.sin(phA) * s * .12 * walk, shX + Math.sin(phA) * s * .13 * walk, e);
      var ty = lerp(-s * .04, shY + s * .3, e);
      if (arm === 0 && raise > 0) { tx = lerp(tx, shX + s * .26, raise); ty = lerp(ty, shY - s * .195, raise); out = [tx, ty]; }
      var el = ik(shX, shY, tx, ty, s * .17, la, arm === 0 && raise > .5 ? -1 : 1); x.moveTo(shX, shY); x.lineTo(el[0], el[1]); x.lineTo(tx, ty);
    }
    x.moveTo(0, hipY); x.lineTo(shX, shY); x.stroke();
    var hd = tor * .8 + (1 - p) * .3;
    x.beginPath(); x.arc(shX + Math.sin(hd) * s * .1, shY - Math.cos(hd) * s * .1, s * .07, 0, 7); x.fill();
    return out;
  }
  var POS = [0, .3, .62, .9], stars = [];
  for (i = 0; i < 120; i++) stars.push([Math.random(), Math.random(), Math.random()]);

  function march(u, others, voy, t) {
    // u: 0..1 the walk (come, stop, reach, bend); others: who joins; voy: the lift-off
    var D = Math.min(W / 6, H / 3.05), S = D * .8;
    var come = ease(u / .25), stop = ease((u - .25) / .2), raise = ease((u - .35) / .15), m = ease((u - .5) / .5);
    var K = Math.max(1e-6, m * .9 * Math.PI / (4 * D)), Ax = lerp(W / 2 + 2 * D, W / 2, m), Ay = lerp(H * .66, H - D * .14, m);
    var Cx = Ax, Cy = Ay - 1 / K;
    if (voy > 0) { // stars, and the ground falling away as the circle lifts
      for (var s = 0; s < stars.length; s++) { var st = stars[s]; x.fillStyle = 'rgba(233,236,244,' + voy * (.3 + .6 * (.5 + .5 * Math.sin(t * 2 + st[2] * 9))) + ')'; x.fillRect(st[0] * W, st[1] * H, 1.5, 1.5); }
      var er = W * 1.6, ey = er + H * (.86 + .08 * voy);
      var eg = x.createRadialGradient(W / 2, ey, er * .9, W / 2, ey, er); eg.addColorStop(0, 'rgba(58,86,224,' + .5 * voy + ')'); eg.addColorStop(1, 'rgba(124,212,255,' + .6 * voy + ')');
      x.fillStyle = eg; x.beginPath(); x.arc(W / 2, ey, er, 0, 7); x.fill();
      var sc = 1 - .45 * voy; x.save(); x.translate(lerp(Cx, W / 2, voy), lerp(Cy, H * .42, voy) - Math.sin(t * .8) * 3 * voy); x.scale(sc, sc); x.translate(-Cx, -Cy);
    }
    function place(o) { var ph = o * K; return [Ax + Math.sin(ph) / K, Ay - (1 - Math.cos(ph)) / K, -ph]; }
    x.strokeStyle = 'rgba(154,161,181,.45)'; x.lineWidth = 1.5; x.beginPath();
    var span = lerp(5.2, Math.PI / (K * D) + .1, m);
    for (var o = -span; o <= span + .001; o += .05) { var q = place(o * D); o === -span ? x.moveTo(q[0], q[1]) : x.lineTo(q[0], q[1]); }
    x.stroke();
    var cs = Math.max(8, D * .16), cg = clamp(m * 1.4, 0, 1);
    if (Cy > -cs * 6 && cg > 0) {
      var g = x.createRadialGradient(Cx, Cy, 0, Cx, Cy, cs * 5); g.addColorStop(0, 'rgba(124,212,255,' + .45 * cg + ')'); g.addColorStop(1, 'rgba(124,212,255,0)');
      x.fillStyle = g; x.beginPath(); x.arc(Cx, Cy, cs * 5, 0, 7); x.fill();
      var ga = x.globalAlpha; x.globalAlpha = ga * cg; ball(Cx, Cy, cs * 1.1, t, 30); x.globalAlpha = ga;
    }
    x.lineCap = 'round'; x.lineJoin = 'round';
    var walkPh = reduce ? 1 : t * 3.2, LW = Math.max(2, S * .075);
    function thread(hx, hy, alpha, k) {
      x.strokeStyle = 'rgba(255,214,102,' + alpha + ')'; x.lineWidth = 1.4; x.beginPath(); x.moveTo(hx, hy);
      var mx = (hx + Cx) / 2 + Math.sin(t * 1.3 + k) * D * .08, my = (hy + Cy) / 2; x.quadraticCurveTo(mx, my, Cx, Cy); x.stroke();
      var w = (t * .35 + k * .37) % 1, bx = (1 - w) * (1 - w) * hx + 2 * (1 - w) * w * mx + w * w * Cx, by = (1 - w) * (1 - w) * hy + 2 * (1 - w) * w * my + w * w * Cy;
      x.fillStyle = 'rgba(255,240,190,' + alpha + ')'; x.beginPath(); x.arc(bx, by, 2.2, 0, 7); x.fill();
    }
    function at(o, draw) { // draw a figure at arc offset o; its hand comes back in the frame the threads are drawn in
      var q = place(o), outer = x.getTransform(); x.save(); x.translate(q[0], q[1]); x.rotate(q[2]); x.lineWidth = LW;
      var h = draw(), res = null;
      if (h) { var tr = x.getTransform(), dx = tr.a * h[0] + tr.c * h[1] + tr.e, dy = tr.b * h[0] + tr.d * h[1] + tr.f, inv = outer.inverse(); res = [inv.a * dx + inv.c * dy + inv.e, inv.b * dx + inv.d * dy + inv.f]; }
      x.restore(); return res;
    }
    for (var n = 0; n < 4; n++) {
      x.strokeStyle = x.fillStyle = 'rgba(' + [190, 170, 150, 200][n] + ',' + [180, 185, 195, 214][n] + ',' + [170, 190, 210, 244][n] + ',' + lerp(.92, .4, m) + ')';
      at((n - 4) * D, function () { return fig(S, POS[n], walkPh + n * 1.7, 0, 0); });
    }
    if (come > 0) {
      x.strokeStyle = x.fillStyle = 'rgba(255,236,190,' + come + ')';
      var hand = at(0, function () { return fig(S, 1, walkPh, stop, raise); });
      if (hand && m > 0) thread(hand[0], hand[1], clamp(m * 1.5, 0, .95), 0);
    }
    if (others > 0) for (var e = 1; e <= 4; e++) {
      x.strokeStyle = x.fillStyle = 'rgba(124,212,255,' + others * .6 + ')';
      var hh = at(e * D, function () { return fig(S, 1, 0, 1, 1); });
      if (hh) thread(hh[0], hh[1], others * .5, e);
    }
    if (voy > 0) x.restore();
  }

  /* ---------- one slider ---------- */
  var v = reduce ? 4 : 0, auto = !reduce, target = null, dwell = 0, vis = false, raf = 0, last = 0;
  var chips = document.querySelectorAll('#eras button'), cap = document.getElementById('ecap'), shown = -1;
  function caption() {
    var k = Math.round(clamp(v, 0, MAX));
    if (k !== shown) { shown = k; cap.querySelector('b').textContent = CAPS[k][0]; cap.querySelector('span').textContent = CAPS[k][1]; cap.classList.remove('in'); void cap.offsetWidth; cap.classList.add('in'); }
    chips.forEach(function (b, n) { b.classList.toggle('on', n === k); });
  }
  function draw(ms) {
    var t = ms / 1000, dt = last ? Math.min(.05, (ms - last) / 1000) : 0; last = ms;
    if (target !== null) { var d = target - v, st = dt * 1.6 * Math.max(.4, Math.abs(d)); if (Math.abs(d) <= st) { v = target; target = null; } else v += (d > 0 ? 1 : -1) * st; range.value = v; }
    else if (auto) {
      if (dwell > 0) { dwell -= dt; if (dwell <= 0 && v >= MAX) v = 0; }
      else {
        var nv = Math.min(MAX, v + dt * (v > 3.2 && v < 4 ? .35 : 1) / 2.2);
        if (Math.floor(nv) > Math.floor(v) || nv >= MAX) { nv = Math.min(MAX, Math.floor(nv)); dwell = nv >= MAX ? 5 : 2.6; }
        v = nv;
      }
      range.value = v;
    }
    caption();
    x.clearRect(0, 0, W, H);
    var mix = ease((v - 3.25) / .4); // the web gives way to the march
    if (mix < 1) { x.globalAlpha = 1 - mix; web(Math.min(v, 3), t, dt); x.globalAlpha = 1; }
    if (mix > 0) { x.globalAlpha = mix; march(clamp((v - 3.3) / .7, 0, 1), ease((v - 4.05) / .45), ease((v - 4.45) / .55), t); x.globalAlpha = 1; }
  }
  function loop(ms) { raf = 0; draw(ms); if (vis && !reduce) raf = requestAnimationFrame(loop); }
  function kick() { if (reduce) { draw(performance.now()); return; } if (!raf && vis) { last = 0; raf = requestAnimationFrame(loop); } }
  function size() { var b = c.getBoundingClientRect(); W = b.width; H = b.height; c.width = Math.round(W * DPR); c.height = Math.round(H * DPR); x.setTransform(DPR, 0, 0, DPR, 0, 0); if (!raf) draw(performance.now()); }
  range.addEventListener('input', function () { auto = false; target = null; v = +range.value; kick(); });
  chips.forEach(function (b, n) { b.addEventListener('click', function () { auto = false; if (reduce) { v = n; range.value = v; } else target = n; kick(); }); });
  if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { vis = es[0].isIntersecting; kick(); }, { rootMargin: '80px' }).observe(c); else vis = true;
  if ('ResizeObserver' in window) new ResizeObserver(size).observe(c); else window.addEventListener('resize', size);
  range.value = v; size(); kick();
  window.zbCentre = function (nv) { auto = false; target = null; v = nv; range.value = v; kick(); }; // for checks
})();
