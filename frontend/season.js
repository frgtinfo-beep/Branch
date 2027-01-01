// Seasonal layer for branch.nu, in the new site style.
// Christmas: 1 to 30 December (greeting strip, Santa hat on the wordmark, lights under the menu, candy stripe on the footer).
// New Year: 31 December to 6 January (New Year slogan in the strip, lights). Off the rest of the year.
// Preview: ?season=xmas or ?season=ny, force off with ?season=off.
(function () {
  var q = new URLSearchParams(location.search).get('season');
  var now = new Date(), m = now.getMonth(), d = now.getDate();
  var mode = (m === 11 && d <= 30) ? 'xmas' : ((m === 11 && d === 31) || (m === 0 && d <= 6)) ? 'ny' : '';
  if (q === 'xmas' || q === 'ny') mode = q;
  if (q === 'off') mode = '';
  if (!mode) return;

  var root = document.documentElement, en = root.lang === 'en';
  var year = m === 11 ? now.getFullYear() + 1 : now.getFullYear();
  root.classList.add('season', 'season-' + mode);

  // 1. Greeting strip above the header; closing it is remembered for this season
  var key = 'branch_season_' + mode + '_' + year;
  var closed = false;
  try { closed = localStorage.getItem(key) === '1'; } catch (e) {}
  var header = document.querySelector('header');
  if (header && !closed) {
    var text = mode === 'xmas'
      ? (en ? 'Happy holidays from the Branch team! <a href="/en/free-website.html">Start the new year with a free website</a>.'
            : 'Fijne feestdagen van het Branch-team! <a href="/gratis-website.html">Begin het nieuwe jaar met een gratis website</a>.')
      : (en ? 'Happy New Year! <b>' + year + ': found, called, booked.</b> <a href="/en/appointment.html">Book a free call</a>'
            : 'Gelukkig nieuwjaar! <b>' + year + ': gevonden, gebeld, geboekt.</b> <a href="/afspraak.html">Plan een gratis gesprek</a>');
    var strip = document.createElement('div');
    strip.className = 'ss-strip';
    strip.setAttribute('role', 'region');
    strip.setAttribute('aria-label', mode === 'xmas' ? (en ? 'Holiday greeting' : 'Kerstgroet') : (en ? 'New Year greeting' : 'Nieuwjaarsgroet'));
    strip.innerHTML = '<p>' + text + '</p><button type="button" class="ss-x" aria-label="' + (en ? 'Close' : 'Sluiten') + '">' +
      '<svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true"><path d="M2 2l10 10M12 2L2 12" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg></button>';
    header.parentNode.insertBefore(strip, header);
    strip.querySelector('.ss-x').addEventListener('click', function () {
      strip.remove();
      try { localStorage.setItem(key, '1'); } catch (e) {}
    });
  }

  // 2. Santa hat on the wordmark (Christmas only)
  var logo = mode === 'xmas' && document.querySelector('header .logo');
  if (logo) {
    logo.insertAdjacentHTML('beforeend',
      '<svg class="ss-hat" viewBox="0 0 26 22" aria-hidden="true" focusable="false">' +
      '<path d="M3 17 C5 8 11 2 19 3 C22 3.5 23 6 22 9 C20 7 17 7 15 9 C17 12 19 15 20 17 Z" fill="#c8102e"/>' +
      '<rect x="1.5" y="15.5" width="20" height="5" rx="2.5" fill="#fff" stroke="#c9ced2" stroke-width=".8"/>' +
      '<circle cx="22" cy="9.5" r="3" fill="#fff" stroke="#c9ced2" stroke-width=".8"/></svg>');
  }

})();
