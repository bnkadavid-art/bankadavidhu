/*
 * Cookie consent + Google Tag Manager (GTM-T9HL8CG8).
 *
 * Nothing is loaded from Google until the visitor clicks "Elfogadom".
 * The choice is kept in localStorage ("consent-analytics": granted | denied).
 * Google Consent Mode v2 defaults are all "denied"; accepting grants analytics_storage only.
 * A "Süti-beállítások" link is added to the footer so the choice can be changed later.
 * Styles: css/consent.css. Without JavaScript nothing is tracked and no banner is needed.
 */
(function () {
  var GTM_ID = 'GTM-T9HL8CG8';
  var KEY = 'consent-analytics';

  window.dataLayer = window.dataLayer || [];
  function gtag() { window.dataLayer.push(arguments); }
  window.gtag = window.gtag || gtag;

  gtag('consent', 'default', {
    ad_storage: 'denied',
    ad_user_data: 'denied',
    ad_personalization: 'denied',
    analytics_storage: 'denied'
  });

  function read() {
    try { return localStorage.getItem(KEY); } catch (e) { return null; }
  }
  function save(value) {
    try { localStorage.setItem(KEY, value); } catch (e) { /* private mode: ask again next time */ }
  }

  var loaded = false;
  function loadGtm() {
    if (loaded) return;
    loaded = true;
    gtag('consent', 'update', { analytics_storage: 'granted' });
    window.dataLayer.push({ 'gtm.start': new Date().getTime(), event: 'gtm.js' });
    var s = document.createElement('script');
    s.async = true;
    s.src = 'https://www.googletagmanager.com/gtm.js?id=' + GTM_ID;
    document.head.appendChild(s);
  }

  function clearGaCookies() {
    var host = location.hostname;
    var domains = ['', host, '.' + host, '.' + host.replace(/^www\./, '')];
    document.cookie.split(';').forEach(function (c) {
      var name = c.split('=')[0].trim();
      if (!/^_ga|^_gid$|^_gat/.test(name)) return;
      domains.forEach(function (d) {
        document.cookie = name + '=; Max-Age=0; path=/' + (d ? '; domain=' + d : '');
      });
    });
  }

  var banner;
  function hideBanner() {
    if (banner) { banner.remove(); banner = null; }
  }

  function choose(value) {
    var before = read();
    save(value);
    hideBanner();
    if (value === 'granted') {
      loadGtm();
    } else if (before === 'granted' || loaded) {
      // GTM can't be unloaded: drop its cookies and reload without it.
      gtag('consent', 'update', { analytics_storage: 'denied' });
      clearGaCookies();
      location.reload();
    }
  }

  function showBanner() {
    if (banner) return;
    banner = document.createElement('div');
    banner.className = 'consent';
    banner.setAttribute('role', 'region');
    banner.setAttribute('aria-label', 'Süti-beállítások');
    banner.innerHTML =
      '<p>Sütiket csak a hozzájárulásoddal használunk: a Google Analytics segít megérteni, ' +
      'hogyan használják a látogatók az oldalt. Részletek az ' +
      '<a href="/adatkezeles/">Adatkezelési tájékoztatóban</a>.</p>' +
      '<div class="consent-actions">' +
      '<button type="button" data-choice="denied">Elutasítom</button>' +
      '<button type="button" data-choice="granted">Elfogadom</button>' +
      '</div>';
    banner.addEventListener('click', function (e) {
      var btn = e.target.closest('button[data-choice]');
      if (btn) choose(btn.getAttribute('data-choice'));
    });
    document.body.appendChild(banner);
  }

  function addSettingsLink() {
    var holder = document.querySelector('footer .legal, footer nav');
    if (!holder) return;
    var a = document.createElement('a');
    a.href = '#';
    a.textContent = 'Süti-beállítások';
    a.addEventListener('click', function (e) {
      e.preventDefault();
      showBanner();
      var first = banner && banner.querySelector('button');
      if (first) first.focus();
    });
    holder.appendChild(a);
  }

  var choice = read();
  if (choice === 'granted') loadGtm();

  function init() {
    addSettingsLink();
    if (choice !== 'granted' && choice !== 'denied') showBanner();
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
