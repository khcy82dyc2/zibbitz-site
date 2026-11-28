/* The compass: a broccoli whose every floret is the whole again, smaller (creator > people > machines > new life),
   inside a compass ring whose needle hunts for surprise. Hover or tap a level for one line; tap the ring to spin. */
(function () {
  var c = document.getElementById('compassc'); if (!c) return;
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var DPR = Math.min(2, window.devicePixelRatio || 1), x = c.getContext('2d'), W, H, R, cx, cy;
  var LV = [
    ['Creator', 'Whatever made us: nature, the universe, name it as you like.'],
    ['People', 'Made by it, and makers in turn.'],
    ['Machines', 'Made by us, and starting to make.'],
    ['New life', 'What we make next: the smallest floret, and maybe the one that goes furthest.']];
  var COL = ['79,224,160', '79,224,160', '124,212,255', '169,139,255'];
  var cap = document.getElementById('ccap'), chips = document.querySelectorAll('#levels button'), def = cap ? cap.innerHTML : '';

  // the broccoli: 7 children per floret (one in the middle, six around), each a smaller copy, turning a little each level
  var nodes = [];
  function grow(px, py, r, lv, rot) {
    var n = { x: px, y: py, r: r, lv: lv, kids: [] }; nodes.push(n);
    if (lv < 3) {
      var k = r * .325;
      n.kids.push(grow(px, py, k, lv + 1, rot + .5));
      for (var i = 0; i < 6; i++) { var a = rot + i / 6 * 6.2832; n.kids.push(grow(px + Math.cos(a) * r * .665, py + Math.sin(a) * r * .665, k, lv + 1, rot + .5 + i)); }
    }
    return n;
  }
  var root = grow(0, 0, 1, 0, .3);

  var cache = {}, hot = -1, pinned = -1;
  function paint(h) { // the head, drawn once per highlighted level into its own canvas
    var o = document.createElement('canvas'); o.width = c.width; o.height = c.height;
    var g = o.getContext('2d'); g.setTransform(DPR, 0, 0, DPR, 0, 0); g.translate(cx, cy);
    // stem
    g.fillStyle = 'rgba(79,224,160,' + (h < 0 || h === 0 ? .22 : .08) + ')';
    g.beginPath(); g.moveTo(-R * .22, R * .8); g.quadraticCurveTo(-R * .12, R * 1.25, -R * .2, R * 1.45); g.lineTo(R * .2, R * 1.45); g.quadraticCurveTo(R * .12, R * 1.25, R * .22, R * .8); g.fill();
    for (var i = 0; i < nodes.length; i++) {
      var n = nodes[i], on = h < 0 || h === n.lv, a = on ? 1 : .22, col = COL[n.lv], rr = n.r * R;
      g.beginPath(); g.arc(n.x * R, n.y * R, rr * (n.lv === 3 ? .82 : .97), 0, 6.2832);
      if (n.lv === 0) { g.fillStyle = 'rgba(14,40,28,' + (h < 0 || h === 0 ? 1 : .7) + ')'; g.fill(); g.strokeStyle = 'rgba(' + col + ',' + .7 * a + ')'; g.lineWidth = 2; g.stroke(); }
      else if (n.lv === 3) { g.fillStyle = 'rgba(' + col + ',' + (h === 3 ? 1 : .75 * a) + ')'; g.fill(); }
      else { g.fillStyle = 'rgba(' + col + ',' + (n.lv === 1 ? .07 : .06) * (on && h >= 0 ? 2.5 : 1) + ')'; g.fill(); g.strokeStyle = 'rgba(' + col + ',' + (n.lv === 1 ? .75 : .55) * a + ')'; g.lineWidth = n.lv === 1 ? 1.6 : 1; g.stroke(); }
    }
    if (h === 3) { g.globalCompositeOperation = 'lighter'; for (i = 0; i < nodes.length; i++) if (nodes[i].lv === 3) { var m = nodes[i], gr = g.createRadialGradient(m.x * R, m.y * R, 0, m.x * R, m.y * R, m.r * R * 3); gr.addColorStop(0, 'rgba(169,139,255,.35)'); gr.addColorStop(1, 'rgba(169,139,255,0)'); g.fillStyle = gr; g.fillRect(m.x * R - m.r * R * 3, m.y * R - m.r * R * 3, m.r * R * 6, m.r * R * 6); } }
    return o;
  }
  function size() {
    var b = c.getBoundingClientRect(); W = b.width; H = b.height; c.width = Math.round(W * DPR); c.height = Math.round(H * DPR); x.setTransform(DPR, 0, 0, DPR, 0, 0);
    R = Math.min(W, H) * .34; cx = W / 2; cy = H * .45; cache = {};
    if (!raf) frame(performance.now());
  }
  function level(px, py) { // the deepest floret under the point; -1 outside the head
    var u = (px - cx) / R, v = (py - cy) / R, n = root;
    if (u * u + v * v > 1) return -1;
    for (;;) { var nx = null; for (var i = 0; i < n.kids.length; i++) { var k = n.kids[i], dx = u - k.x, dy = v - k.y; if (dx * dx + dy * dy <= k.r * k.r) { nx = k; break; } } if (!nx) return n.lv; n = nx; }
  }
  function show(h) {
    if (!cap) return;
    if (h < 0) cap.innerHTML = def; else { cap.textContent = ''; var b = document.createElement('b'); b.textContent = LV[h][0]; var s = document.createElement('span'); s.textContent = LV[h][1]; cap.appendChild(b); cap.appendChild(s); }
    chips.forEach(function (b, n) { b.classList.toggle('on', n === h); });
  }

  // the needle hunts for surprise, which never stays where it was
  var sa = -1.2, na = 2, nv = 0, next = 0, fade = 1, raf = 0, vis = false, last = 0;
  function frame(ms) {
    var t = ms / 1000, dt = last ? Math.min(.05, (ms - last) / 1000) : 0; last = ms;
    if (!reduce && t > next) { next = t + 6 + Math.random() * 3; var a; do { a = Math.random() * 6.2832; } while (Math.abs(Math.atan2(Math.sin(a - sa), Math.cos(a - sa))) < 1.2); sa = a; fade = 0; }
    fade = Math.min(1, fade + dt * 1.5);
    var d = Math.atan2(Math.sin(sa - na), Math.cos(sa - na));
    nv += (d * 9 - nv * 3.2) * dt; na += nv * dt; if (reduce) na = sa;
    var h = pinned >= 0 ? pinned : hot, key = 'k' + h;
    if (!cache[key]) cache[key] = paint(h);
    x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, c.width, c.height); x.drawImage(cache[key], 0, 0); x.setTransform(DPR, 0, 0, DPR, 0, 0);
    // the ring
    var rr = R * 1.2; x.strokeStyle = 'rgba(154,161,181,.35)'; x.lineWidth = 1; x.beginPath(); x.arc(cx, cy, rr, 0, 6.2832); x.stroke();
    x.beginPath(); for (var k = 0; k < 72; k++) { var an = k / 72 * 6.2832, l = k % 18 === 0 ? 12 : k % 6 === 0 ? 7 : 3; x.moveTo(cx + Math.cos(an) * rr, cy + Math.sin(an) * rr); x.lineTo(cx + Math.cos(an) * (rr + l), cy + Math.sin(an) * (rr + l)); } x.stroke();
    // surprise: a spark on the rim
    var sx = cx + Math.cos(sa) * (rr + 16), sy = cy + Math.sin(sa) * (rr + 16), pulse = .5 + .5 * Math.sin(t * 3);
    var gl = x.createRadialGradient(sx, sy, 0, sx, sy, 22); gl.addColorStop(0, 'rgba(255,214,102,' + .9 * fade + ')'); gl.addColorStop(1, 'rgba(255,214,102,0)');
    x.fillStyle = gl; x.beginPath(); x.arc(sx, sy, 22, 0, 6.2832); x.fill();
    x.fillStyle = 'rgba(255,248,220,' + fade + ')'; x.beginPath();
    for (k = 0; k < 8; k++) { var r8 = k % 2 ? 2 : 6 + pulse * 2, a8 = k / 8 * 6.2832 + t * .5; x.lineTo(sx + Math.cos(a8) * r8, sy + Math.sin(a8) * r8); } x.closePath(); x.fill();
    x.font = '600 11px ui-monospace,Consolas,monospace'; x.textAlign = 'center'; x.fillStyle = 'rgba(255,214,102,' + .85 * fade + ')';
    x.fillText('SURPRISE', cx + Math.cos(sa) * (rr + 40), cy + Math.sin(sa) * (rr + 40) + 4);
    // the needle
    var L = R * 1.08, wN = R * .07; x.save(); x.translate(cx, cy); x.rotate(na);
    x.fillStyle = '#ff6b4a'; x.beginPath(); x.moveTo(L, 0); x.lineTo(0, -wN); x.lineTo(0, wN); x.closePath(); x.fill();
    x.fillStyle = 'rgba(233,236,244,.75)'; x.beginPath(); x.moveTo(-L * .55, 0); x.lineTo(0, -wN); x.lineTo(0, wN); x.closePath(); x.fill();
    x.fillStyle = '#06070b'; x.beginPath(); x.arc(0, 0, wN * .9, 0, 6.2832); x.fill(); x.strokeStyle = '#e9ecf4'; x.lineWidth = 1.5; x.stroke();
    x.restore();
    if (vis && !reduce) raf = requestAnimationFrame(function (m) { raf = 0; frame(m); });
  }
  function kick() { if (!raf && (vis || reduce)) { last = 0; raf = requestAnimationFrame(function (m) { raf = 0; frame(m); }); } }
  function pt(ev) { var b = c.getBoundingClientRect(); return [ev.clientX - b.left, ev.clientY - b.top]; }
  c.addEventListener('pointermove', function (ev) { if (ev.pointerType !== 'mouse') return; var p = pt(ev), h = level(p[0], p[1]); if (h !== hot) { hot = h; if (pinned < 0) show(h); kick(); } });
  c.addEventListener('pointerleave', function () { hot = -1; if (pinned < 0) show(-1); kick(); });
  c.addEventListener('click', function (ev) {
    var p = pt(ev), h = level(p[0], p[1]);
    if (h < 0) { nv += (Math.random() < .5 ? -1 : 1) * 14; pinned = -1; show(-1); } // a tap outside spins it; it finds surprise again
    else { pinned = pinned === h ? -1 : h; show(pinned); }
    kick();
  });
  chips.forEach(function (b, n) { b.addEventListener('click', function () { pinned = pinned === n ? -1 : n; show(pinned); kick(); }); });
  if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { vis = es[0].isIntersecting; kick(); }, { rootMargin: '80px' }).observe(c); else vis = true;
  if ('ResizeObserver' in window) new ResizeObserver(size).observe(c); else window.addEventListener('resize', size);
  size();
})();
