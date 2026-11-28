/* The centre piece: one scene, one slider. The people around the centre are the human form of each age, and they
   morph as it moves: hunched figures round a fire (blood), straighter ones round a shrine's light (belief), upright
   ones round a coin (money), today's walkers circling a core of many small lights (AI). Then the body stops changing:
   the wish-makers stand still and let small lights go from cupped hands into the centre (wish). Last, the whole
   circle lifts off from Earth into the stars, its centre opening (beyond). Pauses off screen; still under reduced motion. */
(function () {
  var c = document.getElementById('centrec'), range = document.getElementById('era');
  if (!c || !range) return;
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var DPR = Math.min(2, window.devicePixelRatio || 1), x = c.getContext('2d'), W = 0, H = 0, GA = 2.39996;
  function lerp(a, b, t) { return a + (b - a) * t; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ease(t) { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }
  function at(arr, v) { var k = Math.min(arr.length - 2, Math.floor(v)); return lerp(arr[k], arr[k + 1], ease(v - k)); } // morph between stops
  var MAX = 5;
  var CAPS = [
    ['Blood', 'A few of us round a fire, holding on to our own.'],
    ['Belief', 'One story, and strangers become kin.'],
    ['Money', "A market of strangers: you're worth what you make."],
    ['AI', 'All of us, connected: a tool, not a being, and it runs on what we live.'],
    ['Wish', 'The body stops changing. Want it, say it, get it.'],
    ['Beyond', 'A far-off guess: somewhere none of us has been, together.']];

  /* the people: a sunflower of places around the centre */
  var small = Math.min(window.innerWidth, 900) < 600;
  var NMAX = small ? 48 : 72, COUNTS = [7, 18, 38, NMAX, NMAX, NMAX], ppl = [], i, j;
  for (i = 0; i < NMAX; i++) ppl.push({ a: i * GA, r: .32 + .68 * Math.sqrt((i + 1) / NMAX), nb: [], far: -1, flash: 0, ph: Math.random() * 6.28, wish: Math.random() * 3 });
  for (i = 0; i < NMAX; i++) {
    var p = ppl[i], ds = [];
    for (j = 0; j < i; j++) { var q = ppl[j], dx = Math.cos(p.a) * p.r - Math.cos(q.a) * q.r, dy = Math.sin(p.a) * p.r - Math.sin(q.a) * q.r; ds.push([dx * dx + dy * dy, j]); }
    ds.sort(function (a, b) { return a[0] - b[0]; });
    p.nb = ds.slice(0, 3).map(function (d) { return d[1]; });
    if (i > 2) p.far = Math.floor(Math.random() * i);
  }
  var packets = []; for (i = 0; i < 40; i++) packets.push({ on: false });
  var stars = []; for (i = 0; i < 120; i++) stars.push([Math.random(), Math.random(), Math.random()]);

  /* one figure: feet at (0,0), up is -y, facing +x.
     p: 0 hunched .. 1 upright; walk: 0 still .. 1 striding; cup: 0 arms down .. 1 hands cupped before the chest.
     Returns the point between the hands. */
  function ik(ax, ay, bx, by, l1, l2, bend) {
    var dx = bx - ax, dy = by - ay, d = Math.min(Math.hypot(dx, dy), l1 + l2 - .001), a = Math.atan2(dy, dx);
    var cc = clamp((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1), k = a + bend * Math.acos(cc);
    return [ax + Math.cos(k) * l1, ay + Math.sin(k) * l1];
  }
  function fig(s, p, ph, walk, cup) {
    var th = s * .24, sh = s * .23, hipY = -lerp(.3, .47, p) * s;
    var tor = lerp(1.3, .04, p), tl = s * lerp(.33, .3, p), shX = Math.sin(tor) * tl, shY = hipY - Math.cos(tor) * tl;
    var stride = s * .2 * walk;
    x.beginPath();
    for (var leg = 0; leg < 2; leg++) {
      var phi = ph + leg * Math.PI, fx = Math.sin(phi) * stride + (1 - p) * s * .05 * (leg ? -1 : 1), fy = -Math.max(0, Math.cos(phi)) * s * .05 * walk;
      var kn = ik(0, hipY, fx, fy, th, sh, -1); x.moveTo(0, hipY); x.lineTo(kn[0], kn[1]); x.lineTo(fx + s * .05, fy);
    }
    var hx = shX + s * .17, hy = shY - s * .13; // offering: hands up and forward
    for (var arm = 0; arm < 2; arm++) {
      var phA = ph + arm * Math.PI + Math.PI, la = s * lerp(.25, .16, p), e = ease(p * 1.3 - .2);
      var tx = lerp(shX + s * .08 + (arm ? -1 : 1) * s * .05, shX + Math.sin(phA) * s * .13 * walk, e);   // hunched: knuckles to the ground
      var ty = lerp(-s * .03, shY + s * .3, e);
      tx = lerp(tx, hx + (arm ? -.035 : .035) * s, cup); ty = lerp(ty, hy, cup);
      var el = ik(shX, shY, tx, ty, s * .17, la, 1); x.moveTo(shX, shY); x.lineTo(el[0], el[1]); x.lineTo(tx, ty);
    }
    x.moveTo(0, hipY); x.lineTo(shX, shY); x.stroke();
    var hd = tor * .8 + (1 - p) * .3;
    x.beginPath(); x.arc(shX + Math.sin(hd) * s * .1, shY - Math.cos(hd) * s * .1, s * .075, 0, 7); x.fill();
    return [hx, hy - s * .09];
  }

  /* the centre, morphing: fire, a shrine's light, a coin, a core of many lights */
  function ball(cx, cy, r, t, n) {
    for (var d = 0; d < n; d++) {
      var th = d * GA + t * (.3 + (d % 5) * .08), rr = r * Math.sqrt((d + .5) / n), z = .5 + .5 * Math.sin(d + t * 1.5);
      x.fillStyle = d % 3 ? 'rgba(124,212,255,' + (.5 + .5 * z) + ')' : 'rgba(255,214,102,' + (.5 + .5 * z) + ')';
      x.beginPath(); x.arc(cx + Math.cos(th) * rr, cy + Math.sin(th) * rr * .92, Math.max(1, r * .055) * (1 + z * .6), 0, 7); x.fill();
    }
  }
  function centre(cx, cy, s, v, t) {
    var w = [0, 1, 2, 3].map(function (k) { return k === 3 ? clamp(v - 2, 0, 1) : Math.max(0, 1 - Math.abs(v - k)); });
    var hue = v < 1.5 ? '255,150,80' : v < 2.5 ? '255,214,102' : '124,212,255', gr = s * (4 + clamp(v - 3, 0, 2) * 1.5);
    var g = x.createRadialGradient(cx, cy, 0, cx, cy, gr); g.addColorStop(0, 'rgba(' + hue + ',.38)'); g.addColorStop(1, 'rgba(' + hue + ',0)');
    x.fillStyle = g; x.beginPath(); x.arc(cx, cy, gr, 0, 7); x.fill();
    if (w[0]) { x.globalAlpha = w[0];
      x.fillStyle = '#5a3a26'; x.fillRect(cx - s * 1.1, cy + s * .45, s * 2.2, s * .22);
      for (var f = 0; f < 3; f++) { var hh = s * (1.6 - f * .35) * (1 + .12 * Math.sin(t * 7 + f * 2)), ww = s * (.9 - f * .2); x.fillStyle = ['#ff5a3c', '#ff9a3c', '#ffe08a'][f];
        x.beginPath(); x.moveTo(cx - ww, cy + s * .5); x.quadraticCurveTo(cx - ww, cy - hh * .3, cx + Math.sin(t * 5 + f) * s * .15, cy - hh); x.quadraticCurveTo(cx + ww, cy - hh * .3, cx + ww, cy + s * .5); x.closePath(); x.fill(); } }
    if (w[1]) { x.globalAlpha = w[1]; // a shrine: a stone with a light above it
      x.fillStyle = '#8a8070'; x.beginPath(); x.moveTo(cx - s * .9, cy + s * .7); x.lineTo(cx - s * .6, cy - s * .1); x.lineTo(cx + s * .6, cy - s * .1); x.lineTo(cx + s * .9, cy + s * .7); x.fill();
      x.strokeStyle = '#ffe9a8'; x.lineWidth = Math.max(1.5, s * .12); x.lineCap = 'round'; x.beginPath();
      for (var k = 0; k < 12; k++) { var an = k / 12 * 6.283 + t * .2, r1 = s * .7, r2 = s * (k % 2 ? 1 : 1.25); x.moveTo(cx + Math.cos(an) * r1, cy - s * .9 + Math.sin(an) * r1); x.lineTo(cx + Math.cos(an) * r2, cy - s * .9 + Math.sin(an) * r2); } x.stroke();
      x.fillStyle = '#fff1c4'; x.beginPath(); x.arc(cx, cy - s * .9, s * .5, 0, 7); x.fill(); }
    if (w[2]) { x.globalAlpha = w[2] * (1 - w[3] * .9); var sq = Math.abs(Math.cos(t * .9)) * .7 + .3;
      x.save(); x.translate(cx, cy); x.scale(sq, 1); x.fillStyle = '#ffcf55'; x.beginPath(); x.arc(0, 0, s * 1.25, 0, 7); x.fill();
      x.strokeStyle = '#a77a12'; x.lineWidth = Math.max(1, s * .1); x.beginPath(); x.arc(0, 0, s * .98, 0, 7); x.stroke();
      x.fillStyle = '#06070b'; x.fillRect(-s * .32, -s * .32, s * .64, s * .64); x.restore(); }
    if (w[3]) { x.globalAlpha = w[3]; ball(cx, cy, s * (1.7 + clamp(v - 3, 0, 1) * .4), t, 46); }
    var open = clamp(v - 4, 0, 1); // beyond: the centre opens
    if (open) { x.globalAlpha = open; x.strokeStyle = 'rgba(255,240,200,.8)'; x.lineWidth = 1.5; x.beginPath(); x.arc(cx, cy, s * (2.4 + open * 1.2 + Math.sin(t * 1.4) * .15), -1.3 + open * .2, 4.2 - open * .2); x.stroke(); }
    x.globalAlpha = 1;
  }

  var orbit = 0;
  function scene(v, t, dt) {
    var n = Math.round(at(COUNTS, v)), pose = at([0, .45, .8, 1, 1, 1], v), walk = at([0, 0, .15, 1, 0, 0], v), cup = at([0, 0, 0, 0, 1, 1], v);
    var voy = ease(v - 4), lift = voy;
    if (!reduce) orbit += dt * .06 * walk;
    if (voy > 0) { // stars, and Earth falling away below
      for (var s = 0; s < stars.length; s++) { var st = stars[s]; x.fillStyle = 'rgba(233,236,244,' + voy * (.3 + .6 * (.5 + .5 * Math.sin(t * 2 + st[2] * 9))) + ')'; x.fillRect(st[0] * W, st[1] * H, 1.5, 1.5); }
      var er = W * 1.6, ey = er + H * (.86 + .08 * voy);
      var eg = x.createRadialGradient(W / 2, ey, er * .9, W / 2, ey, er); eg.addColorStop(0, 'rgba(58,86,224,' + .5 * voy + ')'); eg.addColorStop(1, 'rgba(124,212,255,' + .6 * voy + ')');
      x.fillStyle = eg; x.beginPath(); x.arc(W / 2, ey, er, 0, 7); x.fill();
    }
    var cx = W / 2, cy = H * lerp(.52, .44, lift) - Math.sin(t * .8) * 3 * lift;
    var close = at([1, 1, 1, 1, 1.6, 1], v); // at Wish the view moves in close
    var reach = .32 + .68 * Math.sqrt(n / NMAX), Z = Math.min(W, H * 1.15) * .43 / reach * (1 - .25 * lift) * close, FL = .78;
    var S = clamp(Z * .16, 20, small ? 56 : 96) * (1 - .1 * lift) * at([1.3, 1.1, 1, 1, 1, 1], v);
    // places, feet on the ground, flattened a little as if seen from slightly above
    for (var i = 0; i < n; i++) { var p = ppl[i], a = p.a + orbit; p.fx = cx + Math.cos(a) * p.r * Z; p.fy = cy + S * .45 + Math.sin(a) * p.r * Z * FL; p.hx = p.fx; p.hy = p.fy - S * .55; p.ang = a; }
    var tie = at([.9, .3, .55, .8, .6, .5], v), kn = Math.round(at([3, 1, 2, 3, 2, 2], v)), tangle = at([0, 0, .1, 1, .5, .3], v);
    // spokes to the centre
    x.lineWidth = 1; x.strokeStyle = 'rgba(160,190,255,' + clamp(.5 / Math.sqrt(n / 7), .07, .5) + ')'; x.beginPath();
    for (i = 0; i < n; i++) { x.moveTo(cx, cy); x.lineTo(ppl[i].hx, ppl[i].hy); } x.stroke();
    // ties between people, then the tangle
    x.strokeStyle = 'rgba(169,139,255,' + tie * .5 + ')'; x.beginPath();
    for (i = 1; i < n; i++) { var A = ppl[i]; for (var m = 0; m < Math.min(kn, A.nb.length); m++) { var B = ppl[A.nb[m]]; x.moveTo(A.hx, A.hy); x.lineTo(B.hx, B.hy); } } x.stroke();
    if (tangle > .02) { x.strokeStyle = 'rgba(124,212,255,' + tangle * .3 + ')'; x.beginPath();
      for (i = 3; i < n; i++) { var F = ppl[ppl[i].far], A2 = ppl[i]; x.moveTo(A2.hx, A2.hy); x.quadraticCurveTo(cx + (A2.hx + F.hx - 2 * cx) * .15, cy + (A2.hy + F.hy - 2 * cy) * .15, F.hx, F.hy); } x.stroke(); }
    // knowledge in flight: in to the centre (gold), out to someone else (blue); fades as wishing takes over
    var flow = at([.3, .5, .7, 1, .3, .2], v), want = Math.round(packets.length * flow * Math.min(1, n / 30) + 2);
    for (i = 0; i < packets.length; i++) {
      var k = packets[i];
      if (!k.on) { if (i < want && Math.random() < .06) { k.on = true; k.s = Math.floor(Math.random() * n); k.d = Math.floor(Math.random() * n); k.u = 0; k.sp = .5 + Math.random() * .6; } else continue; }
      k.u += dt * k.sp;
      if (k.s >= n || k.d >= n) { k.on = false; continue; }
      var src = ppl[k.s], dst = ppl[k.d], px, py;
      if (k.u < 1) { px = lerp(src.hx, cx, ease(k.u)); py = lerp(src.hy, cy, ease(k.u)); x.fillStyle = '#ffd666'; }
      else if (k.u < 2) { px = lerp(cx, dst.hx, ease(k.u - 1)); py = lerp(cy, dst.hy, ease(k.u - 1)); x.fillStyle = '#7cd4ff'; }
      else { dst.flash = 1; k.on = false; continue; }
      x.beginPath(); x.arc(px, py, 2.4, 0, 7); x.fill();
    }
    // the people, back to front, each facing the centre (or the way they walk)
    var order = ppl.slice(0, n).sort(function (a, b) { return a.fy - b.fy; });
    var behind = order.filter(function (p) { return p.fy < cy + S * .45; }), front = order.filter(function (p) { return p.fy >= cy + S * .45; });
    function draw(list) {
      x.lineCap = 'round'; x.lineJoin = 'round';
      for (var i = 0; i < list.length; i++) {
        var p = list[i], fl = p.flash; p.flash = Math.max(0, fl - dt * 1.5);
        var face = walk > .5 ? (-Math.sin(p.ang) >= 0 ? 1 : -1) : (p.fx <= cx ? 1 : -1);
        var depth = .72 + .28 * clamp((p.fy - (cy - Z * FL)) / (2 * Z * FL), 0, 1), s = S * depth;
        var tone = lerp(0, 1, pose), r = Math.round(lerp(196, 214, tone)), g = Math.round(lerp(176, 222, tone)), b = Math.round(lerp(150, 244, tone));
        if (fl > 0) { r = g = b = 255; }
        x.strokeStyle = x.fillStyle = 'rgba(' + r + ',' + g + ',' + b + ',' + (.55 + .4 * depth) + ')'; x.lineWidth = Math.max(1.6, s * lerp(.055, .085, pose));
        x.save(); x.translate(p.fx, p.fy); x.scale(face, 1);
        var bob = (1 - pose) * Math.sin(t * 1.5 + p.ph) * s * .01;
        x.translate(0, bob);
        var hand = fig(s, pose, reduce ? p.ph : t * 3.4 + p.ph, walk, cup);
        x.restore();
        if (cup > .05) { // a small light gathers in the raised hands, then is let go into the centre
          var hxw = p.fx + face * hand[0], hyw = p.fy + hand[1], u = reduce ? .2 : (t * .28 + p.wish) % 1, hold = clamp(u / .35, 0, 1), lw = ease((u - .35) / .65);
          var mx = (hxw + cx) / 2, my = Math.min(hyw, cy) - Z * .18, bx = (1 - lw) * (1 - lw) * hxw + 2 * (1 - lw) * lw * mx + lw * lw * cx, by = (1 - lw) * (1 - lw) * hyw + 2 * (1 - lw) * lw * my + lw * lw * cy;
          var orb = Math.max(1.5, s * .07) * (u < .35 ? hold : 1 - lw * .5);
          var og = x.createRadialGradient(bx, by, 0, bx, by, orb * 3); og.addColorStop(0, 'rgba(255,236,170,' + cup + ')'); og.addColorStop(1, 'rgba(255,214,102,0)');
          x.fillStyle = og; x.beginPath(); x.arc(bx, by, orb * 3, 0, 7); x.fill();
          x.fillStyle = 'rgba(255,250,225,' + cup + ')'; x.beginPath(); x.arc(bx, by, orb * .7, 0, 7); x.fill();
        }
      }
    }
    draw(behind);
    centre(cx, cy, clamp(S * .42, 11, 26), v, t);
    draw(front);
  }

  /* ---------- the slider ---------- */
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
        var nv = Math.min(MAX, v + dt / 2.4);
        if (Math.floor(nv) > Math.floor(v) || nv >= MAX) { nv = Math.min(MAX, Math.floor(nv)); dwell = nv >= MAX ? 5 : 2.8; }
        v = nv;
      }
      range.value = v;
    }
    caption();
    x.clearRect(0, 0, W, H);
    scene(v, t, dt);
  }
  function loop(ms) { raf = 0; draw(ms); if (vis && !reduce) raf = requestAnimationFrame(loop); }
  function kick() { if (reduce) { draw(performance.now()); return; } if (!raf && vis) { last = 0; raf = requestAnimationFrame(loop); } }
  function size() { var b = c.getBoundingClientRect(); W = b.width; H = b.height; c.width = Math.round(W * DPR); c.height = Math.round(H * DPR); x.setTransform(DPR, 0, 0, DPR, 0, 0); if (!raf) draw(performance.now()); }
  range.addEventListener('input', function () { auto = false; target = null; v = +range.value; kick(); });
  chips.forEach(function (b, n) { b.addEventListener('click', function () { auto = false; if (reduce) { v = n; range.value = v; } else target = n; kick(); }); });
  if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { vis = es[0].isIntersecting; kick(); }, { rootMargin: '80px' }).observe(c); else vis = true;
  if ('ResizeObserver' in window) new ResizeObserver(size).observe(c); else window.addEventListener('resize', size);
  range.value = v; size(); kick();
  window.zbCentre = function (nv) { auto = false; target = null; v = nv; range.value = v; draw(performance.now()); kick(); }; // for checks
})();
