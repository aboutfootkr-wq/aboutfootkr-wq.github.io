/* ==========================================================================
   ABOUT FOOT — cookie consent banner + retargeting / analytics pixel loader

   - Stores the visitor's choice in localStorage ("essential" | "all").
   - Shows a bottom banner until a choice is saved.
   - Footer "쿠키 설정 변경" links ([data-cookie-settings]) reopen the banner.
   - Pixels are loaded ONLY when the choice is "all" AND the matching ID in
     window.ABOUTFOOT_CONFIG.pixels is a non-empty string. With no IDs set,
     no external request is ever made.
   - Pixels supported: Meta Pixel, GA4, Google Ads, Kakao Moment, Naver
     Premium Log Analytics (wcslog).
   ========================================================================== */
(function () {
  'use strict';

  var KEY = 'af_cookie_consent_v1';
  var CFG = window.ABOUTFOOT_CONFIG || {};
  var isEn = (document.documentElement.lang || 'ko').toLowerCase().indexOf('en') === 0;

  var T = isEn ? {
    title: 'Cookies',
    body: 'Essential cookies are needed for the site to work and stay secure. Marketing and analytics cookies (remarketing, visit statistics) are used only if you allow them. The site works the same either way.',
    essential: 'Essential cookies only',
    all: 'Allow marketing & analytics cookies',
    currentLabel: 'Current setting: ',
    curEssential: 'Essential cookies only',
    curAll: 'Marketing & analytics cookies allowed',
    curNone: 'Not chosen yet'
  } : {
    title: '쿠키 사용 안내',
    body: '필수 쿠키는 사이트 이용과 보안에 필요합니다. 맞춤형 광고·분석 쿠키(광고 리타기팅·방문 분석)는 동의하실 때만 사용하며, 거부해도 사이트의 모든 내용을 똑같이 보실 수 있습니다.',
    essential: '필수 쿠키만 허용',
    all: '맞춤형 광고·분석 쿠키 허용',
    currentLabel: '현재 설정: ',
    curEssential: '필수 쿠키만 허용',
    curAll: '맞춤형 광고·분석 쿠키 허용',
    curNone: '아직 선택 전'
  };

  /* ------------------------------------------------------------- storage */
  function readConsent() {
    try {
      var raw = localStorage.getItem(KEY);
      if (!raw) return null;
      var j = JSON.parse(raw);
      if (j && (j.value === 'essential' || j.value === 'all')) return j;
      return null;
    } catch (e) { return null; }
  }
  function saveConsent(value) {
    var record = { value: value, ts: new Date().toISOString(), version: 1 };
    try { localStorage.setItem(KEY, JSON.stringify(record)); } catch (e) {}
    try {
      document.dispatchEvent(new CustomEvent('aboutfoot:consent', { detail: record }));
    } catch (e) {}
    return record;
  }
  function consentValue() {
    var c = readConsent();
    return c ? c.value : null;
  }

  /* ------------------------------------------------------------- banner */
  var banner = null;

  function currentLabelText() {
    var v = consentValue();
    if (v === 'all') return T.curAll;
    if (v === 'essential') return T.curEssential;
    return T.curNone;
  }

  function buildBanner() {
    if (banner) return;
    banner = document.createElement('div');
    banner.className = 'af-consent-banner';
    banner.setAttribute('role', 'region');
    banner.setAttribute('aria-label', T.title);
    banner.hidden = true;
    banner.innerHTML =
      '<p class="af-consent-title">' + T.title + '</p>' +
      '<p class="af-consent-text">' + T.body + '</p>' +
      '<p class="af-consent-current" hidden></p>' +
      '<div class="af-consent-actions">' +
        '<button type="button" class="af-consent-btn af-consent-btn--ghost" data-consent="essential">' + T.essential + '</button>' +
        '<button type="button" class="af-consent-btn af-consent-btn--teal" data-consent="all">' + T.all + '</button>' +
      '</div>';
    document.body.appendChild(banner);

    banner.addEventListener('click', function (e) {
      var btn = e.target && e.target.closest ? e.target.closest('[data-consent]') : null;
      if (!btn) return;
      choose(btn.getAttribute('data-consent'));
    });
  }

  function showBanner(withCurrent) {
    buildBanner();
    var cur = banner.querySelector('.af-consent-current');
    var v = consentValue();
    if (withCurrent) {
      cur.textContent = T.currentLabel + currentLabelText();
      cur.hidden = false;
    } else {
      cur.hidden = true;
    }
    banner.querySelectorAll('[data-consent]').forEach(function (b) {
      b.classList.toggle('is-current', b.getAttribute('data-consent') === v);
    });
    banner.hidden = false;
    requestAnimationFrame(function () {
      requestAnimationFrame(function () { banner.classList.add('is-open'); });
    });
  }

  function hideBanner() {
    if (!banner) return;
    banner.classList.remove('is-open');
    setTimeout(function () { if (banner) banner.hidden = true; }, 220);
  }

  function choose(value) {
    if (value !== 'essential' && value !== 'all') return;
    var prev = consentValue();
    saveConsent(value);
    hideBanner();
    if (value === 'all') {
      loadPixels();
    } else if (prev === 'all' && value === 'essential') {
      // Pixels already injected on this page cannot be un-run; reload so the
      // next page view starts clean without any marketing scripts.
      setTimeout(function () { location.reload(); }, 60);
    }
  }

  /* ------------------------------------------------------------- pixels */
  var pixelsLoaded = false;

  function clean(id) {
    return typeof id === 'string' ? id.trim() : '';
  }

  function loadGtag(p) {
    var ga4 = clean(p.ga4MeasurementId);
    var ads = clean(p.googleAdsId);
    if (!ga4 && !ads) return;
    if (window.__afGtagLoaded) return;
    window.__afGtagLoaded = true;
    window.dataLayer = window.dataLayer || [];
    window.gtag = window.gtag || function () { window.dataLayer.push(arguments); };
    window.gtag('js', new Date());
    var s = document.createElement('script');
    s.async = true;
    s.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(ga4 || ads);
    document.head.appendChild(s);
    if (ga4) window.gtag('config', ga4);
    if (ads) window.gtag('config', ads);
  }

  function loadMeta(id) {
    if (window.fbq) {
      window.fbq('init', id);
      window.fbq('track', 'PageView');
      return;
    }
    /* Standard Meta Pixel loader (only executed when an ID is configured) */
    !function (f, b, e, v, n, t, s) {
      if (f.fbq) return;
      n = f.fbq = function () {
        n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments);
      };
      if (!f._fbq) f._fbq = n;
      n.push = n; n.loaded = !0; n.version = '2.0'; n.queue = [];
      t = b.createElement(e); t.async = !0; t.src = v;
      s = b.getElementsByTagName(e)[0]; s.parentNode.insertBefore(t, s);
    }(window, document, 'script', 'https://connect.facebook.net/en_US/fbevents.js');
    window.fbq('init', id);
    window.fbq('track', 'PageView');
  }

  function loadKakao(id) {
    if (window.kakaoPixel) {
      try { window.kakaoPixel(id).pageView(); } catch (e) {}
      return;
    }
    var s = document.createElement('script');
    s.async = true;
    s.src = 'https://t1.daumcdn.net/kas/static/kp.js';
    s.onload = function () {
      if (window.kakaoPixel) {
        try { window.kakaoPixel(id).pageView(); } catch (e) {}
      }
    };
    document.head.appendChild(s);
  }

  function loadNaver(id) {
    window.wcs_add = window.wcs_add || {};
    window.wcs_add['wa'] = id;
    var s = document.createElement('script');
    s.async = true;
    s.src = 'https://wcs.naver.net/wcslog.js';
    s.onload = function () {
      if (typeof window.wcs_do === 'function') {
        try { window.wcs_do(); } catch (e) {}
      }
    };
    document.head.appendChild(s);
  }

  function loadPixels() {
    if (pixelsLoaded) return;
    if (consentValue() !== 'all') return;
    pixelsLoaded = true;
    var p = CFG.pixels || {};
    var meta = clean(p.metaPixelId);
    var ga4 = clean(p.ga4MeasurementId);
    var ads = clean(p.googleAdsId);
    var kakao = clean(p.kakaoPixelId);
    var naver = clean(p.naverPixelId);

    if (ga4 || ads) loadGtag(p);
    if (meta) loadMeta(meta);
    if (kakao) loadKakao(kakao);
    if (naver) loadNaver(naver);
  }

  /* --------------------------------------------------------------- init */
  function init() {
    buildBanner();
    var c = readConsent();
    if (c) {
      if (c.value === 'all') loadPixels();
    } else {
      setTimeout(function () { showBanner(false); }, 500);
    }

    document.addEventListener('click', function (e) {
      var trigger = e.target && e.target.closest ? e.target.closest('[data-cookie-settings]') : null;
      if (!trigger) return;
      e.preventDefault();
      showBanner(true);
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

  /* small public API */
  window.ABOUTFOOT_CONSENT = {
    get: consentValue,
    set: choose,
    open: function () { showBanner(true); },
    close: hideBanner
  };
  window.ABOUTFOOT_TRACKING = { loadPixels: loadPixels };
})();
