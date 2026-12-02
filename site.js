(function () {
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* plain / expert switch */
  var sp = document.getElementById('sw-plain'), sx = document.getElementById('sw-x');
  /* the expert half: every section after #work, up to the shared closing sections */
  var work = document.getElementById('work');
  if (work) {
    var el = work.nextElementSibling;
    while (el && !/^(take-part|wish)$/.test(el.id) && el.tagName !== 'FOOTER') { if (el.tagName === 'SECTION') el.classList.add('xonly'); el = el.nextElementSibling; }
    work.classList.add('xonly');
  }
  function view(expert) {
    document.body.classList.toggle('x', expert);
    if (sp && sx) { sx.classList.toggle('on', expert); sp.classList.toggle('on', !expert); }
  }
  window.zbView = view;
  if (sp && sx) {
    sx.addEventListener('click', function (e) { e.preventDefault(); view(true); document.getElementById('work').scrollIntoView(); history.replaceState(null, '', '#work'); });
    sp.addEventListener('click', function (e) { e.preventDefault(); view(false); window.scrollTo(0, 0); history.replaceState(null, '', location.pathname); });
  }
  function hashView() {
    var t = location.hash && document.getElementById(location.hash.slice(1));
    if (t && (t.classList.contains('xonly') || t.closest('.xonly'))) { view(true); setTimeout(function () { t.scrollIntoView(); }, 0); }
  }
  hashView(); window.addEventListener('hashchange', hashView);
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href^="#"]'); if (!a) return;
    var t = document.getElementById(a.getAttribute('href').slice(1));
    if (t && (t.classList.contains('xonly') || t.closest('.xonly')) && !document.body.classList.contains('x')) view(true);
  }, true);

  /* reveal on scroll */
  var els = document.querySelectorAll('.reveal');
  if (reduce || !('IntersectionObserver' in window)) { els.forEach(function (e) { e.classList.add('in'); }); }
  else {
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }); }, { threshold: 0, rootMargin: '0px 0px 15% 0px' });
    els.forEach(function (e) { io.observe(e); });
  }

  /* hero field: drifting particles; data-mode picks the behaviour */
  extras();
  var c = document.getElementById('sky');
  if (!c || !c.hasAttribute('data-mode')) return;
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

  function extras() {
    /* reading progress */
    var bar = document.createElement('div'); bar.id = 'progress'; document.body.appendChild(bar);
    function prog() { var h = document.documentElement; var m = h.scrollHeight - h.clientHeight; bar.style.width = (m > 0 ? h.scrollTop / m * 100 : 0) + '%'; }
    window.addEventListener('scroll', prog, { passive: true }); prog();
    /* reading time for each half */
    var idea = document.getElementById('idea'), work = document.getElementById('work');
    function words(from, to) {
      var n = 0, el = from;
      while (el && el !== to) { n += (el.innerText || '').split(/\s+/).length; el = el.nextElementSibling; }
      return n;
    }
    if (idea && work) setTimeout(function () {
      var x = document.body.classList.contains('x'); document.body.classList.remove('x');
      var a = Math.max(1, Math.round(words(idea, work) / 220));
      document.body.classList.add('x'); var b = Math.max(1, Math.round(words(work, null) / 220));
      document.body.classList.toggle('x', x);
      [[idea, a, 'plain half'], [work, b, 'expert half']].forEach(function (t) {
        var w = t[0].querySelector('.wrap') || t[0]; var d = document.createElement('div'); d.className = 'rtime'; d.textContent = 'about ' + t[1] + ' min · ' + t[2]; w.appendChild(d);
      });
    }, 0);
    /* plain sections: headline, first paragraph and the picture; the rest behind "more" */
    document.querySelectorAll('section.plain-only').forEach(function (sec) {
      if (!sec.querySelector('h2') || sec.querySelector('details.more')) return;
      var ps = Array.prototype.filter.call(sec.querySelectorAll('p, ul'), function (p) {
        if (['note','care','cap','tcap'].some(function (c) { return p.classList.contains(c); })) return false;
        return !p.closest('.card, .cards, figure, svg, details, .calc');
      });
      if (ps.length < 2) return;
      var first = ps[0], d = document.createElement('details'); d.className = 'more';
      var s = document.createElement('summary'); s.textContent = 'More'; d.appendChild(s);
      first.parentNode.insertBefore(d, first.nextSibling);
      ps.slice(1).forEach(function (p) { d.appendChild(p); });
    });
    /* every section gets an address from its number label */
    document.querySelectorAll('section:not([id])').forEach(function (sec) {
      var n = sec.querySelector('.num'); if (!n) return;
      var id = n.textContent.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
      if (id && !document.getElementById(id)) sec.id = id;
    });
    if (location.hash) { var t = document.getElementById(location.hash.slice(1)); if (t) t.scrollIntoView(); }
    /* section list on wide screens */
    var secs = document.querySelectorAll('section[id], div.half[id]');
    if (secs.length > 3 && document.getElementById('work')) {
      var toc = document.createElement('nav'); toc.id = 'toc'; toc.setAttribute('aria-label', 'Sections');
      secs.forEach(function (sec) {
        var h = sec.querySelector('h2'); if (!h) return;
        if (sec.classList.contains('half')) { var r = document.createElement('div'); r.className = 'rt'; r.textContent = sec.id === 'work' ? 'For experts' : 'For everyone'; toc.appendChild(r); return; }
        var a = document.createElement('a'); a.href = '#' + sec.id; a.textContent = h.textContent.length > 34 ? h.textContent.slice(0, 32) + '…' : h.textContent; a.dataset.t = sec.id; toc.appendChild(a);
      });
      document.body.appendChild(toc);
      if ('IntersectionObserver' in window) {
        var obs = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { toc.querySelectorAll('a').forEach(function (l) { l.classList.toggle('on', l.dataset.t === e.target.id); }); } }); }, { rootMargin: '-40% 0px -55% 0px' });
        secs.forEach(function (sec) { obs.observe(sec); });
      }
    }
    /* deep expert sections fold until asked */
    document.querySelectorAll('section.fold').forEach(function (sec) {
      if (location.hash && sec.querySelector(location.hash)) return;
      if (location.hash && sec.id === location.hash.slice(1)) return;
      sec.classList.add('closed');
      var h = sec.querySelector('h2');
      var btn = document.createElement('button'); btn.className = 'foldbtn'; btn.type = 'button';
      btn.textContent = 'Open' + (h ? ': ' + h.textContent : ' this section');
      btn.setAttribute('aria-expanded', 'false');
      btn.addEventListener('click', function () { sec.classList.remove('closed'); btn.remove(); });
      sec.appendChild(btn);
    });
    document.querySelectorAll('a.ev, #toc a').forEach(function (l) {
      l.addEventListener('click', function () { var t = document.getElementById(l.getAttribute('href').slice(1)); if (t && t.tagName !== 'SECTION') t = t.closest('section'); if (t && t.classList.contains('closed')) { t.classList.remove('closed'); var b = t.querySelector('.foldbtn'); if (b) b.remove(); } });
    });
    /* back to the map, on project pages */
    var home = document.querySelector('nav.top a.home');
    if (home && home.getAttribute('href') === './') {
      var bk = document.createElement('a'); bk.className = 'backmap'; bk.href = './#paths'; bk.textContent = '← All projects'; document.body.appendChild(bk);
    }
  }
})();
