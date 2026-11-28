(function () {
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* plain / expert switch */
  var sp = document.getElementById('sw-plain'), sx = document.getElementById('sw-x');
  if (sp && sx) {
    sx.addEventListener('click', function () { document.body.classList.add('x'); sx.classList.add('on'); sp.classList.remove('on'); });
    sp.addEventListener('click', function () { document.body.classList.remove('x'); sp.classList.add('on'); sx.classList.remove('on'); });
  }

  /* reveal on scroll */
  var els = document.querySelectorAll('.reveal');
  if (reduce || !('IntersectionObserver' in window)) { els.forEach(function (e) { e.classList.add('in'); }); }
  else {
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }); }, { threshold: .12 });
    els.forEach(function (e) { io.observe(e); });
  }

  /* hero field: drifting particles; data-mode picks the behaviour */
  var c = document.getElementById('sky');
  if (!c) return;
  var x = c.getContext('2d'), W, H, dpr = Math.min(2, window.devicePixelRatio || 1);
  var mode = c.getAttribute('data-mode') || 'drift', hue = c.getAttribute('data-hue') || '124,212,255';
  var P = [];
  function size() { W = c.clientWidth; H = c.clientHeight; c.width = W * dpr; c.height = H * dpr; x.setTransform(dpr, 0, 0, dpr, 0, 0); }
  function seed() {
    P = [];
    var n = Math.min(260, Math.floor(W * H / 6000));
    for (var i = 0; i < n; i++) P.push({ x: Math.random() * W, y: Math.random() * H, vx: (Math.random() - .5) * .3, vy: (Math.random() - .5) * .3, r: Math.random() * 1.6 + .4, k: Math.random() });
  }
  function frame(t) {
    x.clearRect(0, 0, W, H);
    var g = x.createRadialGradient(W * .68, H * .45, 10, W * .68, H * .45, W * .6);
    g.addColorStop(0, 'rgba(' + hue + ',.08)'); g.addColorStop(1, 'rgba(6,7,11,0)');
    x.fillStyle = g; x.fillRect(0, 0, W, H);
    for (var i = 0; i < P.length; i++) {
      var p = P[i];
      if (mode === 'melt') { // a grid that loosens: particles pulled to lattice points, the pull fading over time
        var gx = Math.round(p.x / 46) * 46, gy = Math.round(p.y / 46) * 46, pull = .5 + .5 * Math.cos(t / 5200 + p.k * 6);
        p.vx += (gx - p.x) * .0016 * pull + (Math.random() - .5) * .05 * (1 - pull);
        p.vy += (gy - p.y) * .0016 * pull + (Math.random() - .5) * .05 * (1 - pull);
        p.vx *= .97; p.vy *= .97;
      } else if (mode === 'air') { // slow rising motes
        p.vy = -.15 - p.k * .25; p.vx = Math.sin(t / 2000 + p.k * 9) * .2;
      } else if (mode === 'wave') { // a swell
        p.vx = .25 + p.k * .2; p.vy = Math.sin(t / 900 + p.x / 90) * .35;
      }
      p.x += p.vx; p.y += p.vy;
      if (p.x < -10) p.x = W + 10; if (p.x > W + 10) p.x = -10; if (p.y < -10) p.y = H + 10; if (p.y > H + 10) p.y = -10;
      x.fillStyle = 'rgba(' + hue + ',' + (.25 + .45 * p.k) + ')';
      x.beginPath(); x.arc(p.x, p.y, p.r, 0, 7); x.fill();
    }
    if (mode === 'melt') {
      x.strokeStyle = 'rgba(' + hue + ',.06)'; x.lineWidth = 1;
      for (var a = 0; a < P.length; a += 3) for (var b = a + 1; b < Math.min(P.length, a + 12); b++) {
        var dx = P[a].x - P[b].x, dy = P[a].y - P[b].y;
        if (dx * dx + dy * dy < 2400) { x.beginPath(); x.moveTo(P[a].x, P[a].y); x.lineTo(P[b].x, P[b].y); x.stroke(); }
      }
    }
    if (!reduce) requestAnimationFrame(frame);
  }
  size(); seed(); window.addEventListener('resize', function () { size(); seed(); }); requestAnimationFrame(frame);
})();
