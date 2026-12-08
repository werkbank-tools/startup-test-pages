/* Werkbank language layer (EN/DE flip). One file for every page that includes it.
   Order: 1) link (?lang=de|en)  2) a /de/ path in the link  3) the visitor's own earlier flip (localStorage 'werkbankLang')
          4) browser language  5) the page default (<html data-default-lang> or the page's own <html lang>).
   Content: elements with data-l="en" or data-l="de" are shown only in that language (CSS below);
            elements with data-en / data-de attributes get their text swapped;
            other text is translated from the embedded dictionary (WB_I18N) below: exact text-node match,
            then exact match ignoring surrounding spaces, then pattern rules for numbers/dates.
   Results: pages listen for the 'wb:lang' event and re-render. Regions marked data-wb-srclang keep their
            source language (printed German receipts/estimates); the layer adds an English/German gloss
            under them when the UI language differs (data-wb-gloss).
   Links: internal links get ?lang=<current> so the next page opens in the same language.
   Nothing is sent anywhere; the choice stays in this browser. */
(function () {
  var CFG = window.WB_LANG_CFG || {};
  var KEY = 'werkbankLang';
  var root = document.documentElement;
  var I18N = window.WB_I18N || { en: {}, de: {} };   /* I18N.en: German source -> English; I18N.de: English source -> German */
  var SRC = CFG.src || root.getAttribute('data-src-lang') || '';
  function norm(v) { v = String(v || '').toLowerCase(); return v === 'de' || v === 'en' ? v : ''; }
  if (!SRC) {
    if (/(^|\/)de(\/|$)/.test(location.pathname)) SRC = 'de';
    else if (/(^|\/)us(\/|$)/.test(location.pathname)) SRC = 'en';
    else SRC = norm(root.getAttribute('lang')) || 'en';
  }
  function fromLink() { var m = location.search.match(/[?&]lang=(de|en)\b/i); return m ? m[1].toLowerCase() : ''; }
  function fromPath() { return /(^|\/)de(\/|$)/.test(location.pathname) ? 'de' : ''; }
  function fromFlip() { try { return norm(localStorage.getItem(KEY)); } catch (e) { return ''; } }
  function fromBrowser() {
    var l = (navigator.languages && navigator.languages[0]) || navigator.language || '';
    l = String(l).toLowerCase();
    if (!l) return '';
    return l.indexOf('de') === 0 ? 'de' : 'en';
  }
  var lang = fromLink() || fromPath() || fromFlip() || fromBrowser() || norm(root.getAttribute('data-default-lang')) || SRC;
  root.lang = lang;
  var st = document.createElement('style');
  st.textContent = 'html[lang=de] [data-l=en],html[lang=en] [data-l=de]{display:none!important}' +
    '.wb-lang-switch{display:inline-flex;background:var(--black,#121417);border:2px solid var(--stahl,#333A44);border-radius:6px;overflow:hidden;vertical-align:middle;flex:none}' +
    '.wb-lang-btn{background:transparent;color:var(--zink,#A9B1BC);border:none;padding:6px 12px;font:800 12px/1.2 inherit;font-weight:800;cursor:pointer;min-height:32px}' +
    '.wb-lang-btn.active{background:var(--orange,#F28C28);color:var(--rost,#16120D)}' +
    '.wb-lang-bar{display:flex;justify-content:flex-end;padding:10px 16px 0;max-width:1100px;margin:0 auto}' +
    '.wb-gloss{font-size:.92em;opacity:.85;font-style:italic;margin:8px 0 0}' +
    'html[lang=de] [data-wb-uilang=en],html[lang=en] [data-wb-uilang=de]{display:none!important}' +
    '[data-wb-bilingual]{display:none!important}' +
    '@media print{.wb-lang-switch,.wb-lang-bar,.wb-gloss{display:none!important}}';
  (document.head || root).appendChild(st);

  /* ---------- dictionary ---------- */
  var dictCache = {};
  function dict(target) {
    if (dictCache[target]) return dictCache[target];
    var d = I18N[target] || {}, exact = {}, trimmed = {};
    for (var k in d) {
      if (!Object.prototype.hasOwnProperty.call(d, k)) continue;
      exact[k] = d[k];
      var t = k.trim();
      if (!(t in trimmed)) trimmed[t] = d[k];
    }
    return (dictCache[target] = { exact: exact, trimmed: trimmed });
  }
  var PATTERNS = window.WB_I18N_PATTERNS || [];
  var LISTS = window.WB_I18N_LISTS || [];
  function lookupPlain(text, target) {
    var D = dict(target);
    if (Object.prototype.hasOwnProperty.call(D.exact, text)) return D.exact[text];
    var t = text.trim();
    if (Object.prototype.hasOwnProperty.call(D.trimmed, t)) return D.trimmed[t];
    return null;
  }
  function lookup(text, target) {
    if (!text || !/[A-Za-zÄÖÜäöüß]/.test(text)) return null;
    var D = dict(target);
    if (Object.prototype.hasOwnProperty.call(D.exact, text)) return D.exact[text];
    var m = text.match(/^(\s*)([\s\S]*?)(\s*)$/);
    var core = m[2];
    if (Object.prototype.hasOwnProperty.call(D.trimmed, core)) return m[1] + D.trimmed[core] + m[3];
    /* "Noch offen: A, B, C." -> translate the prefix and each listed item */
    for (var j = 0; j < LISTS.length; j++) {
      var L = LISTS[j];
      if (L.to !== target || core.indexOf(L.prefix) !== 0) continue;
      var rest = core.slice(L.prefix.length);
      var tail = '';
      var tm = rest.match(/\.\s*$/); if (tm) { tail = tm[0]; rest = rest.slice(0, rest.length - tail.length); }
      var parts = rest.split(/,\s+/).map(function (x) { var r = lookupPlain(x, target); return r != null ? r.trim() : x; });
      return m[1] + L.out + parts.join(', ') + tail + m[3];
    }
    for (var i = 0; i < PATTERNS.length; i++) {
      var p = PATTERNS[i];
      if (p.to !== target) continue;
      var r = core.match(new RegExp(p.re));
      if (r) {
        var out = p.out;
        if (p.map) { for (var g in p.map) { var rep = lookup(r[+g], target); if (rep != null) r[+g] = rep.trim(); } }
        return m[1] + out.replace(/\$(\d)/g, function (_, n) { return r[+n]; }) + m[3];
      }
    }
    return null;
  }

  var SKIP_TAGS = { SCRIPT: 1, STYLE: 1, NOSCRIPT: 1, SVG: 1, TEXTAREA: 1, CODE: 1, PRE: 1 };
  var origText = typeof WeakMap === 'function' ? new WeakMap() : null;
  var origAttr = typeof WeakMap === 'function' ? new WeakMap() : null;
  var ATTRS = ['placeholder', 'title', 'aria-label', 'alt'];

  /* elements that already carry both languages (data-en/data-de, data-l) are handled by the swap / CSS */
  var BI_SEL = '[data-wb-srclang],[data-l],[data-en][data-de]';
  var biCache = typeof WeakMap === 'function' ? new WeakMap() : null;
  function isBi(el) {
    /* el or an ancestor (below <html>) has both-language attributes */
    if (!el || el === root) return false;
    if (biCache && biCache.has(el)) return biCache.get(el);
    var r = false;
    if (el.matches && el.matches(BI_SEL)) r = true;
    else r = isBi(el.parentElement);
    if (biCache) biCache.set(el, r);
    return r;
  }
  /* Paired bilingual content: a block with lang="de"/"en" whose parent also holds a block in the other
     language (side by side, e.g. character posts, About, links page). Both stay as written.
     A block written in only one language (e.g. the "Für SI-Agenten" note) is translated with the page. */
  var pairCache = typeof WeakMap === 'function' ? new WeakMap() : null;
  function subtreeLangs(n, set) {
    if (n.nodeType !== 1 || n === root) return set;
    if (n.hasAttribute('lang') && !n.hasAttribute('data-wb-bilingual')) { var l = norm(n.getAttribute('lang')); if (l) set[l] = 1; }
    for (var c = n.firstElementChild; c; c = c.nextElementSibling) subtreeLangs(c, set);
    return set;
  }
  function isPaired(block) {
    if (pairCache && pairCache.has(block)) return pairCache.get(block);
    var par = block.parentElement;
    var r = false;
    if (par && par !== root) {
      var set = {};
      for (var c = par.firstElementChild; c; c = c.nextElementSibling) subtreeLangs(c, set);
      r = !!(set.de && set.en);
    }
    if (pairCache) pairCache.set(block, r);
    return r;
  }
  function fixedLang(el) {
    var p = el;
    while (p && p !== root && p.nodeType === 1) {
      if (p.hasAttribute('lang')) {
        var l = norm(p.getAttribute('lang'));
        if (l && isPaired(p)) return l;
      }
      p = p.parentElement;
    }
    return '';
  }
  function keepRegion(el) {
    if (!el) return false;
    if (el.closest && el.closest('[data-wb-srclang],[data-l]')) return true;
    if (isBi(el)) return true;
    if (fixedLang(el)) return true;
    return false;
  }
  function translateTextNode(n, target) {
    var par = n.parentElement;
    if (!par || SKIP_TAGS[par.tagName] || par.closest('script,style,noscript,svg,textarea')) return;
    if (keepRegion(par)) {
      if (origText && origText.has(n)) n.nodeValue = origText.get(n);
      return;
    }
    var orig = origText && origText.has(n) ? origText.get(n) : n.nodeValue;
    /* translate whenever the dictionary has this text for the target language (a page can mix German and English text) */
    var tr = lookup(orig, target);
    if (tr != null) { if (origText && !origText.has(n)) origText.set(n, orig); if (n.nodeValue !== tr) n.nodeValue = tr; }
    else if (n.nodeValue !== orig) n.nodeValue = orig;
  }
  function translateAttrs(el, target) {
    if (keepRegion(el.parentElement) && !el.hasAttribute('data-wb-srclang-ok')) return;
    var store = origAttr ? (origAttr.get(el) || {}) : {};
    for (var i = 0; i < ATTRS.length; i++) {
      var a = ATTRS[i];
      if (!el.hasAttribute(a) && !(a in store)) continue;
      var orig = (a in store) ? store[a] : el.getAttribute(a);
      var tr = lookup(orig, target);
      if (tr != null) { store[a] = orig; if (el.getAttribute(a) !== tr) el.setAttribute(a, tr); }
    }
    if (el.tagName === 'INPUT' && /^(button|submit|reset)$/i.test(el.getAttribute('type') || '')) {
      var o = ('value' in store) ? store.value : el.getAttribute('value');
      var t2 = lookup(o, target); if (t2 != null) { store.value = o; el.setAttribute('value', t2); }
      else if ('value' in store && o != null) { el.setAttribute('value', o); }
    }
    if (origAttr) origAttr.set(el, store);
  }
  function fixSelects() {
    /* options without a value attribute use their text as value; pin the source text so logic and
       printed documents keep the source-language value when the visible label is translated */
    document.querySelectorAll('option:not([value])').forEach(function (o) {
      if (!o.hasAttribute('data-wb-pinned')) { o.setAttribute('value', o.textContent); o.setAttribute('data-wb-pinned', '1'); }
    });
  }
  function walk(target) {
    if (!document.body) return;
    var w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, null);
    var n, list = [];
    while ((n = w.nextNode())) list.push(n);
    for (var i = 0; i < list.length; i++) translateTextNode(list[i], target);
    document.querySelectorAll('[placeholder],[title],[aria-label],[alt],input[type=button],input[type=submit]').forEach(function (el) { translateAttrs(el, target); });
    /* <title> */
    var tEl = document.querySelector('title');
    if (tEl && !root.getAttribute('data-title-' + target)) {
      var to = origText && origText.has(tEl) ? origText.get(tEl) : tEl.textContent;
      var tt = lookup(to, target);
      if (tt != null) { if (origText && !origText.has(tEl)) origText.set(tEl, to); tEl.textContent = tt; }
      else if (origText && origText.has(tEl)) tEl.textContent = to;
    }
  }

  /* ---------- links carry the language ---------- */
  function isInternal(a) {
    var h = a.getAttribute('href');
    if (!h || /^(mailto:|tel:|javascript:|#)/i.test(h)) return false;
    if (/^https?:\/\//i.test(h)) return /^https?:\/\/werkbank-tools\.github\.io(\/|$)/i.test(h);
    return !/^[a-z]+:/i.test(h);
  }
  function rewriteLinks() {
    document.querySelectorAll('a[href]').forEach(function (a) {
      if (!isInternal(a) || a.hasAttribute('data-wb-nolang')) return;
      var h = a.getAttribute('href');
      var hash = '', q = '';
      var hi = h.indexOf('#'); if (hi >= 0) { hash = h.slice(hi); h = h.slice(0, hi); }
      var qi = h.indexOf('?'); if (qi >= 0) { q = h.slice(qi + 1); h = h.slice(0, qi); }
      if (/\.(md|txt|xml|json|png|jpg|pdf|zip)$/i.test(h)) return;
      var params = q ? q.split('&').filter(function (p) { return p && !/^lang=/i.test(p); }) : [];
      /* a link that itself names a language (hreflang / lang on the <a>, e.g. the footer "Deutsch" link) keeps its own */
      var own = norm(a.getAttribute('hreflang')) || norm(a.getAttribute('lang')) || '';
      params.push('lang=' + (own || lang));
      a.setAttribute('href', h + '?' + params.join('&') + hash);
    });
  }

  /* ---------- toggle ---------- */
  function ensureToggle() {
    if (document.querySelector('.wb-lang-btn,#btnEn')) return;
    var box = document.createElement('div');
    box.className = 'wb-lang-switch lang-switch';
    box.setAttribute('role', 'group');
    box.setAttribute('aria-label', 'Language / Sprache');
    box.innerHTML = '<button type="button" class="lang-btn wb-lang-btn" data-set-lang="en">EN</button><button type="button" class="lang-btn wb-lang-btn" data-set-lang="de">DE</button>';
    var nav = document.querySelector('header nav, .topbar, header .wrap, header');
    if (nav) {
      box.style.marginLeft = '12px';
      nav.appendChild(box);
    }
    else {
      var bar = document.createElement('div');
      bar.className = 'wb-lang-bar noprint';
      bar.appendChild(box);
      document.body.insertBefore(bar, document.body.firstChild);
    }
  }

  function swap() {
    document.querySelectorAll('[data-en][data-de]').forEach(function (el) {
      if (el.children.length && !el.hasAttribute('data-wb-force-text')) return; /* keep child markup (spans) */
      el.textContent = el.getAttribute(lang === 'de' ? 'data-de' : 'data-en');
    });
    document.querySelectorAll('[data-ph-en]').forEach(function (el) {
      el.setAttribute('placeholder', el.getAttribute(lang === 'de' ? 'data-ph-de' : 'data-ph-en'));
    });
    document.querySelectorAll('.wb-lang-btn,#btnEn,#btnDe').forEach(function (b) {
      var set_ = b.getAttribute('data-set-lang') || (b.id === 'btnDe' ? 'de' : 'en');
      var on = set_ === lang;
      b.classList.toggle('active', on);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    var t = root.getAttribute('data-title-' + lang); if (t) document.title = t;
    fixSelects();
    walk(lang);
    glosses();
    rewriteLinks();
  }
  /* printed German documents / letters keep their source language; explain that in the UI language */
  var GLOSS = {
    de: {
      en: 'The document below stays in German: it is the German form or letter itself, with the official German field names.',
      de: 'Das Dokument unten bleibt auf Englisch: Es ist die englische Vorlage selbst.'
    }
  };
  function glosses() {
    document.querySelectorAll('[data-wb-srclang]').forEach(function (el) {
      var sl = norm(el.getAttribute('data-wb-srclang')) || SRC;
      var nx = el.nextElementSibling;
      var g = (nx && nx.classList && nx.classList.contains('wb-gloss')) ? nx : null;
      if (lang === sl) { if (g) g.hidden = true; return; }
      if (!g) {
        g = document.createElement('p');
        g.className = 'wb-gloss noprint';
        el.parentNode.insertBefore(g, el.nextSibling);
      }
      if (el.hasAttribute('data-wb-nogloss')) { if (g) g.remove(); return; }
      var custom = el.getAttribute('data-wb-gloss-' + lang) || '';
      g.textContent = custom || (sl === 'de'
        ? 'The document below stays in German: it is the German form or letter itself, with the official German field names.'
        : 'Das Dokument unten bleibt auf Englisch: Es ist die englische Vorlage selbst.');
      g.setAttribute('lang', lang);
      g.hidden = false;
    });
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
    src: function () { return SRC; },
    lookup: lookup,
    /* t({en:'..', de:'..'}) or t('en text','de text') */
    t: function (a, b) { if (typeof a === 'object' && a) return lang === 'de' ? (a.de != null ? a.de : a.en) : a.en; return lang === 'de' ? b : a; },
    resultLang: function () { return CFG.resultLang === 'de' || CFG.resultLang === 'en' ? CFG.resultLang : lang; }
  };

  /* re-translate dynamic content (tool results, option lists) */
  var pending = false;
  function schedule() {
    if (pending) return; pending = true;
    setTimeout(function () { pending = false; obs.disconnect(); fixSelects(); walk(lang); glosses(); rewriteLinks(); observe(); }, 30);
  }
  var obs = typeof MutationObserver === 'function' ? new MutationObserver(function (muts) {
    for (var i = 0; i < muts.length; i++) {
      var m = muts[i];
      if (m.type === 'childList' && (m.addedNodes.length)) { schedule(); return; }
      if (m.type === 'characterData') { schedule(); return; }
    }
  }) : null;
  function observe() { if (obs && document.body) obs.observe(document.body, { childList: true, subtree: true, characterData: true }); }

  function init() {
    ensureToggle();
    document.querySelectorAll('.wb-lang-btn,#btnEn,#btnDe').forEach(function (b) {
      if (b.hasAttribute('data-wb-bound')) return;
      b.setAttribute('data-wb-bound', '1');
      b.addEventListener('click', function () { set(b.getAttribute('data-set-lang') || (b.id === 'btnDe' ? 'de' : 'en'), true); });
    });
    swap();
    observe();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
