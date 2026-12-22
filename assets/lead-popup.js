/* ==========================================================================
   ABOUT FOOT — exit-intent inquiry / event popup
   - Desktop: cursor leaves through the top of the viewport (after 8s on page)
   - Mobile : ~45s dwell, or a quick upward scroll gesture
   - Also opens from any [data-lead-open] button (header / mobile menu / footer)
   - Auto show once per session (sessionStorage); closing suppresses auto show
     for 7 days (localStorage). Manual buttons always open.
   - Honest submit: posts to ABOUTFOOT_CONFIG.leadFormEndpoint when set.
     While it is empty, nothing is faked — the visitor gets the written message
     with a copy button plus tel:/mailto: links.
   ========================================================================== */
(function () {
  'use strict';

  var CFG = window.ABOUTFOOT_CONFIG || {};
  var SESSION_KEY = 'af_lead_auto_shown_v1';
  var DISMISS_KEY = 'af_lead_dismissed_until_v1';
  var DISMISS_DAYS = 7;
  var MIN_DWELL_MS = 8000;   // exit intent arms after 8s
  var MOBILE_DWELL_MS = 45000;

  var isEn = (document.documentElement.lang || 'ko').toLowerCase().indexOf('en') === 0;

  var T = isEn ? {
    kicker: 'Sincerely dedicated to feet · About Foot',
    title: 'Leave a question before you go',
    sub: 'Ask anything — or sign up for events and news. We reply by phone, text or email.',
    close: 'Close',
    name: 'Name',
    contact: 'Contact',
    contactHint: 'phone or email',
    contactPh: '010-0000-0000 or name@email.com',
    interest: 'What is it about?',
    interests: [
      ['changwon', 'Changwon foot care booking'],
      ['academy', 'About Foot Academy course'],
      ['cosmetics', 'Foot cosmetics · wholesale'],
      ['event', 'Events & news']
    ],
    message: 'Your question',
    optional: 'optional',
    messagePh: 'Anything you would like to ask or tell us.',
    consent: '<b>[Required] Consent to collection and use of personal information</b> — Items: name, contact, topic, message / Purpose: answering inquiries, booking and event news / Retention: destroyed within 3 years after the purpose is met. You may refuse; in that case we cannot reply online.',
    errName: 'Please enter your name.',
    errContact: 'Please enter a phone number or email address.',
    errConsent: 'Please tick the consent box to continue.',
    submit: 'Send my question',
    sending: 'Sending…',
    foot: 'Phone booking',
    footAfter: '· Your details are used only to answer your inquiry and send event news.',
    notConnected: 'Online automatic receipt is not connected yet. Copy the message below and send it by phone, text or email — nothing has been submitted automatically.',
    failFallbackNote: 'The message could not be sent. Copy it below and send it by phone, text or email.',
    copied: 'Copied. Paste it into a text message, messenger or email to send it.',
    copyFail: 'Please select the text and copy it manually.',
    copyBtn: 'Copy the message',
    copiedBtn: 'Copied ✓',
    mailBtn: 'Send by email',
    telBtn: 'Call',
    contactLine: 'Contact',
    sentOk: 'Received. We will get back to you at the contact you left.',
    sentFail: 'The message could not be sent. Please try again shortly, or call 055-256-7396.'
  } : {
    kicker: '발에 진심, 어바웃풋',
    title: '궁금한 점, 남기고 가세요',
    sub: '궁금한 점을 적어 주시면 전화·문자·이메일로 답변드립니다. 이벤트·소식 응모도 함께 하실 수 있어요.',
    close: '닫기',
    name: '이름',
    contact: '연락처',
    contactHint: '휴대폰 또는 이메일',
    contactPh: '010-0000-0000 또는 이메일',
    interest: '관심 분야',
    interests: [
      ['changwon', '창원 발 관리 예약'],
      ['academy', '아카데미 과정'],
      ['cosmetics', '발 화장품 · 도매'],
      ['event', '이벤트 · 소식 응모']
    ],
    message: '궁금한 점',
    optional: '선택',
    messagePh: '궁금한 점이나 남기고 싶은 말씀을 적어 주세요.',
    consent: '<b>[필수] 개인정보 수집·이용 동의</b> — 수집 항목: 이름, 연락처, 관심 분야, 문의 내용 / 목적: 문의·예약 안내, 이벤트·소식 전달 / 보관 기간: 목적 달성 후 3년 이내 파기. 동의를 거부하실 수 있으며, 이 경우 온라인 접수가 어렵습니다.',
    errName: '이름을 적어 주세요.',
    errContact: '연락처(휴대폰 또는 이메일)를 적어 주세요.',
    errConsent: '개인정보 수집·이용에 동의해 주세요.',
    submit: '궁금한 점 남기기',
    sending: '보내는 중…',
    foot: '전화 예약',
    footAfter: '· 남겨 주신 내용은 문의 응대와 이벤트 소식 전달에만 사용합니다.',
    notConnected: '온라인 자동 접수는 아직 연결 전입니다. 아래 내용을 복사해서 전화·문자·이메일로 보내 주세요. (자동으로 접수된 것은 아닙니다.)',
    failFallbackNote: '전송에 실패했습니다. 아래 내용을 복사해서 전화·문자·이메일로 보내 주세요.',
    copied: '내용이 복사되었습니다. 문자·메신저·이메일에 붙여넣어 보내 주세요.',
    copyFail: '내용을 선택한 뒤 직접 복사해 주세요.',
    copyBtn: '내용 복사',
    copiedBtn: '복사됨 ✓',
    mailBtn: '이메일로 보내기',
    telBtn: '전화하기',
    contactLine: '연락처',
    sentOk: '접수되었습니다. 남겨 주신 연락처로 답변드리겠습니다.',
    sentFail: '전송에 실패했습니다. 잠시 후 다시 시도하시거나 055-256-7396으로 전화 주세요.'
  };

  function cfgPhone() { return CFG.phone || '055-256-7396'; }
  function cfgPhoneIntl() { return CFG.phoneIntl || '+82552567396'; }
  function cfgEmail() { return CFG.email || 'aboutfoot.kr@gmail.com'; }

  function storageGet(store, key) {
    try { return window[store].getItem(key); } catch (e) { return null; }
  }
  function storageSet(store, key, val) {
    try { window[store].setItem(key, val); } catch (e) { /* private mode */ }
  }

  function autoAlreadyShown() { return storageGet('sessionStorage', SESSION_KEY) === '1'; }
  function isSuppressed() {
    var until = parseInt(storageGet('localStorage', DISMISS_KEY) || '0', 10);
    return until > Date.now();
  }
  function suppressForDays(days) {
    storageSet('localStorage', DISMISS_KEY, String(Date.now() + days * 86400000));
  }

  function defaultInterest() {
    var p = (location.pathname || '').toLowerCase();
    if (p.indexOf('aboutfoot-academy') !== -1) return 'academy';
    if (p.indexOf('aboutfoot-cosmetics') !== -1) return 'cosmetics';
    if (p.indexOf('aboutfoot-changwon') !== -1) return 'changwon';
    return 'event';
  }

  /* ---------------------------------------------------------------- markup */
  var root, backdrop, dialog, form, elName, elContact, elInterest, elMessage, elConsent;
  var errName, errContact, errConsent, elStatus, elFallback, elFallbackText, elCopyBtn, elMail, elTel;
  var lastFocus = null;
  var isOpen = false;

  function build() {
    if (root) return;
    root = document.createElement('div');
    root.className = 'af-lead-backdrop';
    root.hidden = true;

    var options = T.interests.map(function (it) {
      return '<option value="' + it[0] + '">' + it[1] + '</option>';
    }).join('');

    var telHref = 'tel:' + cfgPhoneIntl();
    var mailHref = 'mailto:' + cfgEmail();

    root.innerHTML =
      '<div class="af-lead" role="dialog" aria-modal="true" aria-labelledby="af-lead-title" aria-describedby="af-lead-desc">' +
        '<div class="af-lead-head">' +
          '<p class="af-lead-kicker">' + T.kicker + '</p>' +
          '<h2 id="af-lead-title">' + T.title + '</h2>' +
          '<p id="af-lead-desc">' + T.sub + '</p>' +
          '<button type="button" class="af-lead-close" aria-label="' + T.close + '">×</button>' +
        '</div>' +
        '<div class="af-lead-body">' +
          '<form class="af-lead-form" novalidate>' +
            '<div class="af-lead-field" data-field="name">' +
              '<label for="af-lead-name">' + T.name + '<span class="req">*</span></label>' +
              '<input id="af-lead-name" name="name" type="text" autocomplete="name" maxlength="60" required>' +
              '<p class="af-lead-error" hidden>' + T.errName + '</p>' +
            '</div>' +
            '<div class="af-lead-field" data-field="contact">' +
              '<label for="af-lead-contact">' + T.contact + '<small>' + T.contactHint + '</small><span class="req">*</span></label>' +
              '<input id="af-lead-contact" name="contact" type="text" autocomplete="tel" maxlength="120" placeholder="' + T.contactPh + '" required>' +
              '<p class="af-lead-error" hidden>' + T.errContact + '</p>' +
            '</div>' +
            '<div class="af-lead-field" data-field="interest">' +
              '<label for="af-lead-interest">' + T.interest + '<span class="req">*</span></label>' +
              '<select id="af-lead-interest" name="interest">' + options + '</select>' +
            '</div>' +
            '<div class="af-lead-field" data-field="message">' +
              '<label for="af-lead-message">' + T.message + '<small>' + T.optional + '</small></label>' +
              '<textarea id="af-lead-message" name="message" rows="3" maxlength="1200" placeholder="' + T.messagePh + '"></textarea>' +
            '</div>' +
            '<label class="af-lead-consent" for="af-lead-consent">' +
              '<input id="af-lead-consent" name="consent" type="checkbox" required>' +
              '<span>' + T.consent + '</span>' +
            '</label>' +
            '<p class="af-lead-error" data-consent-error hidden>' + T.errConsent + '</p>' +
            '<div class="af-lead-actions">' +
              '<button type="submit" class="af-lead-submit">' + T.submit + '</button>' +
              '<p class="af-lead-status" role="status" aria-live="polite" hidden></p>' +
            '</div>' +
            '<div class="af-lead-fallback" hidden>' +
              '<p data-fallback-note>' + T.notConnected + '</p>' +
              '<textarea class="af-lead-fallback-text" readonly rows="6" aria-label="' + T.copyBtn + '"></textarea>' +
              '<div class="af-lead-fallback-btns">' +
                '<button type="button" class="af-lead-mini af-lead-mini--teal" data-copy>' + T.copyBtn + '</button>' +
                '<a class="af-lead-mini" data-mail href="' + mailHref + '">' + T.mailBtn + '</a>' +
                '<a class="af-lead-mini" data-tel href="' + telHref + '">☎ ' + T.telBtn + ' ' + cfgPhone() + '</a>' +
              '</div>' +
            '</div>' +
            '<p class="af-lead-foot">' + T.foot + ' <a href="' + telHref + '">' + cfgPhone() + '</a> ' + T.footAfter + '</p>' +
          '</form>' +
        '</div>' +
      '</div>';
    document.body.appendChild(root);

    backdrop = root;
    dialog = root.querySelector('.af-lead');
    form = root.querySelector('.af-lead-form');
    elName = root.querySelector('#af-lead-name');
    elContact = root.querySelector('#af-lead-contact');
    elInterest = root.querySelector('#af-lead-interest');
    elMessage = root.querySelector('#af-lead-message');
    elConsent = root.querySelector('#af-lead-consent');
    errName = root.querySelector('[data-field="name"] .af-lead-error');
    errContact = root.querySelector('[data-field="contact"] .af-lead-error');
    errConsent = root.querySelector('[data-consent-error]');
    elStatus = root.querySelector('.af-lead-status');
    elFallback = root.querySelector('.af-lead-fallback');
    elFallbackText = root.querySelector('.af-lead-fallback-text');
    elCopyBtn = root.querySelector('[data-copy]');
    elMail = root.querySelector('[data-mail]');
    elTel = root.querySelector('[data-tel]');

    root.querySelector('.af-lead-close').addEventListener('click', function () { close(); });
    root.addEventListener('mousedown', function (e) {
      if (e.target === root) close();
    });
    dialog.addEventListener('keydown', onDialogKeydown);
    form.addEventListener('submit', onSubmit);
    elCopyBtn.addEventListener('click', copyFallback);

    [elName, elContact, elConsent].forEach(function (el) {
      el.addEventListener('input', function () { clearFieldError(el); });
      el.addEventListener('change', function () { clearFieldError(el); });
    });
  }

  function clearFieldError(el) {
    if (el === elName) { setFieldError('name', errName, false); }
    if (el === elContact) { setFieldError('contact', errContact, false); }
    if (el === elConsent) setConsentError(false);
  }
  function setFieldError(field, errEl, on) {
    var wrap = root.querySelector('[data-field="' + field + '"]');
    if (wrap) wrap.classList.toggle('has-error', !!on);
    if (errEl) errEl.hidden = !on;
  }
  function setConsentError(on) {
    var wrap = root.querySelector('.af-lead-consent');
    if (wrap) wrap.classList.toggle('has-error', !!on);
    if (errConsent) errConsent.hidden = !on;
  }

  /* ------------------------------------------------------------ open/close */
  function open(origin) {
    build();
    if (isOpen) return;
    isOpen = true;
    lastFocus = document.activeElement;
    storageSet('sessionStorage', SESSION_KEY, '1');
    elInterest.value = defaultInterest();
    backdrop.hidden = false;
    // next frame for transition
    requestAnimationFrame(function () {
      requestAnimationFrame(function () { backdrop.classList.add('is-open'); });
    });
    document.documentElement.style.overflow = 'hidden';
    setTimeout(function () { try { elName.focus(); } catch (e) {} }, 80);
  }

  function close() {
    if (!isOpen) return;
    isOpen = false;
    suppressForDays(DISMISS_DAYS);
    backdrop.classList.remove('is-open');
    document.documentElement.style.overflow = '';
    setTimeout(function () {
      if (!isOpen) backdrop.hidden = true;
    }, 240);
    if (lastFocus && typeof lastFocus.focus === 'function') {
      try { lastFocus.focus(); } catch (e) {}
    }
  }

  function onDialogKeydown(e) {
    if (e.key === 'Escape') { e.preventDefault(); close(); return; }
    if (e.key !== 'Tab') return;
    var focusables = dialog.querySelectorAll('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])');
    var list = Array.prototype.filter.call(focusables, function (el) {
      return !el.disabled && el.offsetParent !== null;
    });
    if (!list.length) return;
    var first = list[0], last = list[list.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  }

  function setStatus(msg, isError) {
    if (!msg) { elStatus.hidden = true; elStatus.textContent = ''; return; }
    elStatus.hidden = false;
    elStatus.textContent = msg;
    elStatus.classList.toggle('is-error', !!isError);
  }

  function selectedInterestLabel() {
    var opt = elInterest.options[elInterest.selectedIndex];
    return opt ? opt.textContent : elInterest.value;
  }

  function buildMessageText(payload) {
    var lines = [
      (isEn ? '[About Foot inquiry]' : '[어바웃풋 문의]'),
      (isEn ? 'Name: ' : '이름: ') + payload.name,
      (isEn ? 'Contact: ' : '연락처: ') + payload.contact,
      (isEn ? 'Topic: ' : '관심 분야: ') + payload.interestLabel,
      (isEn ? 'Question: ' : '궁금한 점: ') + (payload.message || '-'),
      (isEn ? 'Page: ' : '문의 페이지: ') + payload.page,
      (isEn ? 'Time: ' : '작성 시각: ') + payload.submittedAt
    ];
    return lines.join('\n');
  }

  /* --------------------------------------------------------------- submit */
  function validate() {
    var ok = true;
    var name = elName.value.trim();
    var contact = elContact.value.trim();
    if (!name) { setFieldError('name', errName, true); ok = false; }
    var phoneOk = /^[0-9+\-().\s]{8,20}$/.test(contact);
    var emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contact);
    if (!contact || !(phoneOk || emailOk)) { setFieldError('contact', errContact, true); ok = false; }
    if (!elConsent.checked) { setConsentError(true); ok = false; }
    if (!ok) {
      var firstErr = dialog.querySelector('.has-error input, .has-error select');
      if (firstErr) try { firstErr.focus(); } catch (e) {}
    }
    return ok;
  }

  function collect() {
    var name = elName.value.trim();
    var contact = elContact.value.trim();
    var message = elMessage.value.trim();
    var interest = elInterest.value;
    var interestLabel = selectedInterestLabel();
    return {
      name: name,
      contact: contact,
      interest: interest,
      interestLabel: interestLabel,
      message: message,
      consent: true,
      page: (document.title || '') + ' — ' + location.pathname,
      site: location.pathname,
      submittedAt: new Date().toISOString()
    };
  }

  function showFallback(payload, keepStatus) {
    var text = buildMessageText(payload);
    elFallbackText.value = text;
    var note = elFallback.querySelector('[data-fallback-note]');
    if (note) note.textContent = keepStatus ? T.failFallbackNote : T.notConnected;
    elFallback.hidden = false;
    elMail.href = 'mailto:' + cfgEmail() +
      '?subject=' + encodeURIComponent((isEn ? '[About Foot] ' : '[어바웃풋 문의] ') + payload.name) +
      '&body=' + encodeURIComponent(text);
    if (!keepStatus) {
      // The fallback box already explains that nothing was submitted online.
      elStatus.hidden = true;
      elStatus.textContent = '';
    }
    try { elFallbackText.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); } catch (e) {}
  }

  function onSubmit(e) {
    e.preventDefault();
    if (isOpen === false) return;
    if (!validate()) return;

    var payload = collect();
    var endpoint = (CFG.leadFormEndpoint || '').trim();

    if (!endpoint) {
      // Honest behaviour: no endpoint connected → never pretend "sent".
      showFallback(payload);
      return;
    }

    var btn = form.querySelector('.af-lead-submit');
    btn.disabled = true;
    btn.textContent = T.sending;
    setStatus(T.sending, false);
    elFallback.hidden = true;

    var isAppsScript = endpoint.indexOf('script.google.com') !== -1;
    var headers = { 'Content-Type': isAppsScript ? 'text/plain;charset=utf-8' : 'application/json' };
    if (!isAppsScript) headers['Accept'] = 'application/json';

    fetch(endpoint, {
      method: 'POST',
      headers: headers,
      body: JSON.stringify(payload)
    }).then(function (res) {
      if (!res.ok) throw new Error('HTTP ' + res.status);
      return res;
    }).then(function () {
      btn.textContent = T.submit;
      btn.disabled = false;
      elStatus.hidden = false;
      elStatus.classList.remove('is-error');
      elStatus.textContent = T.sentOk;
      suppressForDays(30);
      form.querySelectorAll('input, select, textarea').forEach(function (el) {
        if (el.type !== 'checkbox') el.value = '';
      });
      elConsent.checked = false;
      elFallback.hidden = true;
    }).catch(function () {
      btn.textContent = T.submit;
      btn.disabled = false;
      setStatus(T.sentFail, true);
      showFallback(payload, true);
    });
  }

  function copyFallback() {
    var text = elFallbackText.value;
    function done() {
      setStatus(T.copied, false);
      var old = elCopyBtn.textContent;
      elCopyBtn.textContent = T.copiedBtn;
      setTimeout(function () { elCopyBtn.textContent = old; }, 2400);
    }
    function fail() { setStatus(T.copyFail, true); }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done, function () {
        try { elFallbackText.focus(); elFallbackText.select(); document.execCommand('copy'); done(); } catch (e) { fail(); }
      });
    } else {
      try { elFallbackText.focus(); elFallbackText.select(); document.execCommand('copy'); done(); } catch (e) { fail(); }
    }
  }

  /* ------------------------------------------------------- auto triggers */
  function autoOpen() {
    if (isOpen) return;
    if (autoAlreadyShown() || isSuppressed()) return;
    if (document.visibilityState === 'hidden') return;
    open('auto');
  }

  function armAutoTriggers() {
    if (autoAlreadyShown() || isSuppressed()) return;

    var coarse = window.matchMedia && window.matchMedia('(pointer: coarse)').matches;
    var armed = false;

    // Nothing auto-opens until the visitor has been here at least MIN_DWELL_MS.
    setTimeout(function () { armed = true; }, MIN_DWELL_MS);

    if (!coarse) {
      // Desktop: exit intent through the top edge
      document.addEventListener('mouseout', function (e) {
        if (!armed) return;
        if (e.relatedTarget) return;
        if (typeof e.clientY === 'number' && e.clientY <= 12) autoOpen();
      });
      document.documentElement.addEventListener('mouseleave', function (e) {
        if (armed && e.clientY <= 12) autoOpen();
      });
    } else {
      // Mobile: dwell (~45s)
      setTimeout(function () { autoOpen(); }, MOBILE_DWELL_MS);

      // Mobile: quick upward scroll flick (300px+ up within 0.6s, part-way down)
      var samples = [];
      window.addEventListener('scroll', function () {
        var y = window.pageYOffset || 0;
        var now = Date.now();
        samples.push({ y: y, t: now });
        while (samples.length && now - samples[0].t > 600) samples.shift();
        var oldest = samples[0];
        if (armed && y > 400 && oldest.y - y >= 300) {
          samples.length = 0;
          autoOpen();
        }
      }, { passive: true });
    }
  }

  /* --------------------------------------------------------------- init */
  function init() {
    build();

    document.addEventListener('click', function (e) {
      var target = e.target && e.target.closest ? e.target.closest('[data-lead-open]') : null;
      if (!target) return;
      e.preventDefault();
      // If opened from a mobile menu <details>, close the menu first.
      var det = target.closest('details');
      if (det) det.open = false;
      open('manual');
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && isOpen) { e.preventDefault(); close(); }
    });

    armAutoTriggers();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

  // expose a small API for debugging / future integrations
  window.ABOUTFOOT_LEAD = {
    open: function () { open('manual'); },
    close: close,
    resetDismiss: function () { try { localStorage.removeItem(DISMISS_KEY); } catch (e) {} }
  };
})();
