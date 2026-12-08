/* Werkbank language layer (EN/DE flip). One file for every page that includes it.
   Order: 1) link (?lang=de|en)  2) the visitor's own earlier flip (localStorage 'werkbankLang', same key as the home page)
          3) browser language  4) the page default (<html data-default-lang>).
   Content: elements with data-l="en" or data-l="de" are shown only in that language (CSS below);
            elements with data-en / data-de attributes get their text swapped.
   Results: pages listen for the 'wb:lang' event and re-render. To change the approach site-wide, edit only this file.
   Nothing is sent anywhere; the choice stays in this browser. */
(function () {
  var CFG = window.WB_LANG_CFG || {};
  var KEY = 'werkbankLang';
  var root = document.documentElement;
  function norm(v) { v = String(v || '').toLowerCase(); return v === 'de' || v === 'en' ? v : ''; }
  function fromLink() { var m = location.search.match(/[?&]lang=(de|en)\b/i); return m ? m[1].toLowerCase() : ''; }
  function fromFlip() { try { return norm(localStorage.getItem(KEY)); } catch (e) { return ''; } }
  function fromBrowser() {
    var l = (navigator.languages && navigator.languages[0]) || navigator.language || '';
    l = String(l).toLowerCase();
    if (!l) return '';
    return l.indexOf('de') === 0 ? 'de' : 'en';
  }
  var lang = fromLink() || fromFlip() || fromBrowser() || norm(root.getAttribute('data-default-lang')) || 'en';
  root.lang = lang;
  var st = document.createElement('style');
  st.textContent = 'html[lang=de] [data-l=en],html[lang=en] [data-l=de]{display:none!important}';
  (document.head || root).appendChild(st);

  function swap() {
    document.querySelectorAll('[data-en][data-de]').forEach(function (el) {
      el.textContent = el.getAttribute(lang === 'de' ? 'data-de' : 'data-en');
    });
    document.querySelectorAll('[data-ph-en]').forEach(function (el) {
      el.setAttribute('placeholder', el.getAttribute(lang === 'de' ? 'data-ph-de' : 'data-ph-en'));
    });
    document.querySelectorAll('.wb-lang-btn').forEach(function (b) {
      var on = b.getAttribute('data-set-lang') === lang;
      b.classList.toggle('active', on);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    var t = root.getAttribute('data-title-' + lang); if (t) document.title = t;
  }
  function set(l, remember) {
    l = norm(l) || 'en';
    lang = l; root.lang = l;
    if (remember) {
      try { localStorage.setItem(KEY, l); } catch (e) {}
      try { var u = new URL(location.href); u.searchParams.set('lang', l); history.replaceState(null, '', u.toString()); } catch (e) {}
    }
    swap();
    try { document.dispatchEvent(new CustomEvent('wb:lang', { detail: { lang: l } })); } catch (e) {}
  }
  window.WBLang = {
    get: function () { return lang; },
    set: set,
    /* t({en:'..', de:'..'}) or t('en text','de text') */
    t: function (a, b) { if (typeof a === 'object' && a) return lang === 'de' ? (a.de != null ? a.de : a.en) : a.en; return lang === 'de' ? b : a; },
    resultLang: function () { return CFG.resultLang === 'de' || CFG.resultLang === 'en' ? CFG.resultLang : lang; }
  };
  function init() {
    document.querySelectorAll('.wb-lang-btn').forEach(function (b) {
      b.addEventListener('click', function () { set(b.getAttribute('data-set-lang'), true); });
    });
    swap();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
