// Seasonal Christmas layer: greeting strip, Santa hat on the logo, lights under the nav and light snowfall.
// Runs only from 1 December to 6 January. Preview outside the season with ?xmas=1, force off with ?xmas=0.
// Load this before translations.js so the greeting gets translated like the rest of the page.
(function () {
  var params = new URLSearchParams(location.search);
  var now = new Date();
  var month = now.getMonth(); // 0 = January, 11 = December
  var inSeason = month === 11 || (month === 0 && now.getDate() <= 6);
  if (params.get('xmas') === '1') inSeason = true;
  if (params.get('xmas') === '0') inSeason = false;
  if (!inSeason) return;

  document.documentElement.classList.add('xmas');

  var nav = document.getElementById('site-nav');
  var DISMISS_KEY = 'branch_xmas_banner_' + (month === 0 ? now.getFullYear() - 1 : now.getFullYear());

  // 1. Greeting strip (first child of the fixed nav, so it never covers content)
  var dismissed = false;
  try { dismissed = localStorage.getItem(DISMISS_KEY) === '1'; } catch (e) {}
  if (nav && !dismissed) {
    var banner = document.createElement('div');
    banner.className = 'xmas-banner';
    banner.setAttribute('role', 'region');
    banner.setAttribute('aria-label', 'Kerstgroet');
    banner.innerHTML =
      '<i class="fa-solid fa-gift" aria-hidden="true"></i>' +
      '<span data-i18n="xmas_banner">Fijne feestdagen van het Branch-team!<span class="xmas-more"> Start het nieuwe jaar met een <a href="gratis-website.html">gratis website</a>.</span></span>' +
      '<button type="button" class="xmas-banner-close" aria-label="Sluiten"><i class="fa-solid fa-xmark" aria-hidden="true"></i></button>';
    nav.insertBefore(banner, nav.firstChild);
    // Accessible labels follow the language switch (translations.js sets <html lang>)
    var labelFor = function () {
      var en = document.documentElement.lang === 'en';
      banner.setAttribute('aria-label', en ? 'Holiday greeting' : 'Kerstgroet');
      banner.querySelector('.xmas-banner-close').setAttribute('aria-label', en ? 'Close' : 'Sluiten');
    };
    new MutationObserver(labelFor).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
    banner.querySelector('.xmas-banner-close').addEventListener('click', function () {
      banner.remove();
      try { localStorage.setItem(DISMISS_KEY, '1'); } catch (e) {}
    });
  }

  // 2. Santa hat on the wordmark
  var logo = nav && nav.querySelector('a[href="index.html"].font-black');
  if (logo) {
    logo.insertAdjacentHTML('beforeend',
      '<svg class="xmas-hat" viewBox="0 0 26 22" aria-hidden="true" focusable="false">' +
        '<path d="M3 17 C5 8 11 2 19 3 C22 3.5 23 6 22 9 C20 7 17 7 15 9 C17 12 19 15 20 17 Z" fill="#D7263D"/>' +
        '<rect x="1.5" y="15.5" width="20" height="5" rx="2.5" fill="#fff" stroke="#C9D3E3" stroke-width="0.8"/>' +
        '<circle cx="22" cy="9.5" r="3" fill="#fff" stroke="#C9D3E3" stroke-width="0.8"/>' +
      '</svg>');
  }

  // 3. Snowfall (skipped for reduced motion; paused when the tab is hidden)
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  var canvas = document.createElement('canvas');
  canvas.className = 'xmas-snow';
  canvas.setAttribute('aria-hidden', 'true');
  document.body.appendChild(canvas);
  var ctx = canvas.getContext('2d');
  if (!ctx) return;

  // One pre-drawn flake: white with a faint blue edge, so it shows on dark and light sections
  var sprite = document.createElement('canvas');
  sprite.width = sprite.height = 16;
  var s = sprite.getContext('2d');
  var g = s.createRadialGradient(8, 8, 0, 8, 8, 8);
  g.addColorStop(0, 'rgba(230,239,252,1)');
  g.addColorStop(0.5, 'rgba(200,218,244,0.95)');
  g.addColorStop(0.8, 'rgba(150,180,225,0.4)');
  g.addColorStop(1, 'rgba(150,180,225,0)');
  s.fillStyle = g;
  s.fillRect(0, 0, 16, 16);

  var flakes = [], w = 0, h = 0, dpr = 1, raf = null, last = 0;

  function makeFlake(randomY) {
    var r = 1.5 + Math.random() * 3;
    return {
      x: Math.random() * w,
      y: randomY ? Math.random() * h : -10,
      r: r,
      vy: 18 + r * 9 + Math.random() * 12,   // px per second
      sway: 10 + Math.random() * 20,
      phase: Math.random() * Math.PI * 2,
      alpha: 0.5 + Math.random() * 0.45
    };
  }

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = window.innerWidth; h = window.innerHeight;
    canvas.width = w * dpr; canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    var target = Math.round(Math.min(70, Math.max(25, w / 22)));
    while (flakes.length < target) flakes.push(makeFlake(true));
    flakes.length = target;
  }

  function frame(t) {
    var dt = last ? Math.min((t - last) / 1000, 0.05) : 0;
    last = t;
    ctx.clearRect(0, 0, w, h);
    for (var i = 0; i < flakes.length; i++) {
      var f = flakes[i];
      f.y += f.vy * dt;
      f.phase += dt * 0.8;
      var x = f.x + Math.sin(f.phase) * f.sway;
      if (f.y > h + 10) { flakes[i] = makeFlake(false); continue; }
      ctx.globalAlpha = f.alpha;
      ctx.drawImage(sprite, x - f.r * 2, f.y - f.r * 2, f.r * 4, f.r * 4);
    }
    ctx.globalAlpha = 1;
    raf = requestAnimationFrame(frame);
  }

  function start() { if (!raf) { last = 0; raf = requestAnimationFrame(frame); } }
  function stop() { if (raf) { cancelAnimationFrame(raf); raf = null; } }

  resize();
  window.addEventListener('resize', resize);
  document.addEventListener('visibilitychange', function () { document.hidden ? stop() : start(); });
  start();
})();
