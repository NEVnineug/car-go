/* CarGo — інтерактивність сайту. Без залежностей. */
(function () {
  'use strict';
  var CFG = window.CARGO || {};
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- UTM: зберігаємо першу мітку сесії ---------- */
  var UTM_KEYS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term', 'gclid', 'fbclid'];
  try {
    var qs = new URLSearchParams(location.search);
    UTM_KEYS.forEach(function (k) { if (qs.get(k)) sessionStorage.setItem('cg_' + k, qs.get(k)); });
    if (!sessionStorage.getItem('cg_ref') && document.referrer && document.referrer.indexOf(location.host) === -1) sessionStorage.setItem('cg_ref', document.referrer);
  } catch (e) { /* приватний режим */ }

  /* ---------- Header ---------- */
  var hdr = $('[data-hdr]');
  var mbar = $('[data-mbar]');
  var onScroll = function () {
    var y = window.scrollY;
    if (hdr) hdr.classList.toggle('is-scrolled', y > 8);
    if (mbar) mbar.classList.toggle('is-on', y > 420);
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* Dropdowns */
  var drops = $$('.has-drop');
  function closeDrops(except) {
    drops.forEach(function (d) {
      if (d === except) return;
      d.classList.remove('is-open');
      var b = $('.nav__link', d); if (b) b.setAttribute('aria-expanded', 'false');
    });
  }
  drops.forEach(function (d) {
    var btn = $('.nav__link', d);
    btn.addEventListener('click', function () {
      var open = !d.classList.contains('is-open');
      closeDrops(d);
      d.classList.toggle('is-open', open);
      btn.setAttribute('aria-expanded', String(open));
    });
    d.addEventListener('mouseenter', function () { if (window.matchMedia('(hover: hover)').matches) btn.setAttribute('aria-expanded', 'true'); });
    d.addEventListener('mouseleave', function () { if (!d.classList.contains('is-open')) btn.setAttribute('aria-expanded', 'false'); });
    d.addEventListener('focusout', function (e) { if (!d.contains(e.relatedTarget)) { d.classList.remove('is-open'); btn.setAttribute('aria-expanded', 'false'); } });
  });
  document.addEventListener('click', function (e) { if (!e.target.closest('.has-drop')) closeDrops(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { closeDrops(); toggleMenu(false); } });

  /* Mobile menu */
  var burger = $('[data-burger]');
  var mnav = $('[data-mnav]');
  function toggleMenu(open) {
    if (!mnav || !burger) return;
    if (open === undefined) open = mnav.hidden;
    if (open) {
      mnav.hidden = false;
      requestAnimationFrame(function () { mnav.classList.add('is-open'); });
    } else {
      mnav.classList.remove('is-open');
      setTimeout(function () { if (!mnav.classList.contains('is-open')) mnav.hidden = true; }, 260);
    }
    burger.setAttribute('aria-expanded', String(open));
    burger.setAttribute('aria-label', open ? 'Закрити меню' : 'Відкрити меню');
    document.body.classList.toggle('no-scroll', open);
  }
  if (burger) burger.addEventListener('click', function () { toggleMenu(); });
  if (mnav) mnav.addEventListener('click', function (e) { if (e.target.closest('a')) toggleMenu(false); });
  window.addEventListener('resize', function () { if (window.innerWidth >= 1100 && mnav && !mnav.hidden) toggleMenu(false); });

  /* ---------- Lead modal ---------- */
  var modal = $('#lead-modal');
  var modalTitle = modal && $('[data-modal-title]', modal);
  var defaultTitle = modalTitle ? modalTitle.textContent : '';
  var lastFocus = null;
  function openModal(course, title, note) {
    if (!modal) return;
    var form = $('form', modal);
    resetForm(form);
    var sel = $('select[name="course"]', form);
    if (sel && course) {
      Array.prototype.some.call(sel.options, function (o) { if (o.text === course) { sel.value = o.value; return true; } return false; });
    }
    form.dataset.note = note || '';
    modalTitle.textContent = title || defaultTitle;
    lastFocus = document.activeElement;
    if (typeof modal.showModal === 'function') modal.showModal(); else modal.setAttribute('open', '');
    document.body.classList.add('no-scroll');
    if (!window.matchMedia('(pointer: coarse)').matches) setTimeout(function () { var i = $('input[name="name"]', modal); if (i) i.focus(); }, 60);
    track('open_lead_form', { course: course || '' });
  }
  function closeModal() {
    if (!modal) return;
    if (typeof modal.close === 'function') modal.close(); else modal.removeAttribute('open');
  }
  if (modal) {
    modal.addEventListener('close', function () { document.body.classList.remove('no-scroll'); if (lastFocus && lastFocus.focus) lastFocus.focus(); });
    modal.addEventListener('click', function (e) { if (e.target === modal || e.target.closest('[data-close]')) closeModal(); });
  }
  document.addEventListener('click', function (e) {
    var t = e.target.closest('[data-lead]');
    if (!t) return;
    e.preventDefault();
    if (mnav && !mnav.hidden) toggleMenu(false);
    openModal(t.getAttribute('data-lead'), t.getAttribute('data-lead-title'), t.getAttribute('data-lead-note'));
  });

  /* ---------- Phone mask: +38 (0XX) XXX-XX-XX ---------- */
  function formatPhone(v) {
    var d = v.replace(/\D/g, '');
    if (d.indexOf('380') === 0) d = d.slice(2); else if (d.indexOf('38') === 0 && d.length > 10) d = d.slice(2);
    if (d && d[0] !== '0') d = '0' + d;
    d = d.slice(0, 10);
    var out = '+38';
    if (d.length) out += ' (' + d.slice(0, 3);
    if (d.length >= 3) out += ')';
    if (d.length > 3) out += ' ' + d.slice(3, 6);
    if (d.length > 6) out += '-' + d.slice(6, 8);
    if (d.length > 8) out += '-' + d.slice(8, 10);
    return out;
  }
  function phoneDigits(v) { var d = v.replace(/\D/g, ''); if (d.indexOf('38') === 0) d = d.slice(2); return d; }
  document.addEventListener('input', function (e) {
    if (!e.target.matches('[data-phone]')) return;
    var el = e.target;
    if (e.inputType && e.inputType.indexOf('delete') === 0) return;
    el.value = formatPhone(el.value);
  });
  document.addEventListener('focusin', function (e) { if (e.target.matches('[data-phone]') && !e.target.value) e.target.value = '+38 (0'; });
  document.addEventListener('focusout', function (e) { if (e.target.matches('[data-phone]') && phoneDigits(e.target.value).length <= 1) e.target.value = ''; });

  /* ---------- Validation ---------- */
  function setErr(input, msg) {
    var f = input.closest('.field'); if (!f) return;
    f.classList.toggle('is-invalid', !!msg);
    var s = $('.field__err', f); if (s) s.textContent = msg || '';
    input.setAttribute('aria-invalid', msg ? 'true' : 'false');
  }
  function validate(form) {
    var ok = true, first = null;
    $$('input[name="name"], input[name="phone"], textarea[name="message"]', form).forEach(function (i) {
      var msg = '';
      if (i.name === 'name' && i.value.trim().length < 2) msg = 'Вкажи, будь ласка, ім’я';
      if (i.name === 'phone' && !/^0\d{9}$/.test(phoneDigits(i.value))) msg = 'Номер у форматі +38 (0XX) XXX-XX-XX';
      if (i.name === 'message' && i.value.trim().length < 5) msg = 'Напиши кілька слів';
      setErr(i, msg);
      if (msg) { ok = false; if (!first) first = i; }
    });
    if (first) first.focus();
    return ok;
  }
  document.addEventListener('input', function (e) { if (e.target.closest('.field.is-invalid')) setErr(e.target, ''); });

  function resetForm(form) {
    if (!form) return;
    var done = $('.form-done', form.parentNode);
    if (done && form.hidden) { done.remove(); form.hidden = false; }
    form.reset();
    $$('.field.is-invalid', form).forEach(function (f) { f.classList.remove('is-invalid'); });
  }

  /* ---------- Submit ---------- */
  function collect(form) {
    var data = {};
    new FormData(form).forEach(function (v, k) { data[k] = typeof v === 'string' ? v.trim() : v; });
    var answers = $$('input[type="radio"][data-label]:checked', form).map(function (r) { return r.getAttribute('data-label') + ': ' + r.value; });
    if (answers.length) data.quiz = answers.join('; ');
    Object.keys(data).forEach(function (k) { if (/^quiz_\d+$/.test(k)) delete data[k]; });
    if (form.dataset.note) data.note = form.dataset.note;
    data.source = form.getAttribute('data-source') || '';
    data.page = location.pathname;
    data.title = document.title;
    try {
      UTM_KEYS.forEach(function (k) { var v = sessionStorage.getItem('cg_' + k); if (v) data[k] = v; });
      var r = sessionStorage.getItem('cg_ref'); if (r) data.referrer = r;
    } catch (e) { /* noop */ }
    return data;
  }
  function showResult(form, ok) {
    var tpl = $(ok ? '#tpl-success' : '#tpl-fallback');
    if (!tpl) return;
    var node = tpl.content.firstElementChild.cloneNode(true);
    form.hidden = true;
    form.parentNode.insertBefore(node, form.nextSibling);
    node.setAttribute('tabindex', '-1');
    node.focus({ preventScroll: true });
    if (!form.closest('dialog')) node.scrollIntoView({ block: 'center', behavior: reduce ? 'auto' : 'smooth' });
  }
  document.addEventListener('submit', function (e) {
    var form = e.target.closest('[data-lead-form]');
    if (!form) return;
    e.preventDefault();
    if (!validate(form)) return;
    var data = collect(form);
    if (data.website) { showResult(form, true); return; } // honeypot
    var btn = $('button[type="submit"]', form);
    btn.setAttribute('aria-busy', 'true');
    var done = function (ok) {
      btn.removeAttribute('aria-busy');
      showResult(form, ok);
      if (ok) track('generate_lead', { source: data.source, course: data.course || '' });
    };
    if (!CFG.endpoint) { done(false); return; }
    var ctrl = 'AbortController' in window ? new AbortController() : null;
    var timer = setTimeout(function () { if (ctrl) ctrl.abort(); }, 15000);
    fetch(CFG.endpoint, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(data), signal: ctrl ? ctrl.signal : undefined })
      .then(function (r) { return r.ok ? r.json().catch(function () { return { ok: true }; }) : { ok: false }; })
      .then(function (j) { clearTimeout(timer); done(!!(j && j.ok)); })
      .catch(function () { clearTimeout(timer); done(false); });
  });

  /* ---------- Quiz ---------- */
  $$('[data-quiz]').forEach(function (quiz) {
    var panes = $$('.quiz__pane', quiz);
    var back = $('[data-quiz-back]', quiz);
    var bar = $('[data-quiz-bar]', quiz);
    var num = $('[data-quiz-n]', quiz);
    var cur = 0;
    function go(i) {
      cur = Math.max(0, Math.min(panes.length - 1, i));
      panes.forEach(function (p, k) { p.hidden = k !== cur; });
      back.hidden = cur === 0;
      bar.style.width = ((cur + 1) / panes.length * 100) + '%';
      num.textContent = cur + 1;
      var f = $('input:checked', panes[cur]) || $('input', panes[cur]);
      if (f && cur > 0) f.focus({ preventScroll: true });
    }
    quiz.addEventListener('change', function (e) {
      if (e.target.type !== 'radio') return;
      if (cur === 0) track('quiz_start', {});
      setTimeout(function () { go(cur + 1); }, reduce ? 0 : 220);
    });
    back.addEventListener('click', function () { go(cur - 1); });
  });

  /* ---------- Filters (інструктори, авто) ---------- */
  function applyFilter(scopeId) {
    var scope = $('[data-filter-scope="' + scopeId + '"]');
    if (!scope) return;
    var group = $('[data-filter-group="' + scopeId + '"]');
    var on = group ? $('.chip.is-on', group) : null;
    var gear = on ? on.getAttribute('data-filter') : 'all';
    var input = $('[data-search-input="' + scopeId + '"]');
    var q = input ? input.value.trim().toLowerCase() : '';
    var shown = 0;
    $$('[data-gear]', scope).forEach(function (el) {
      var g = el.getAttribute('data-gear');
      var okGear = gear === 'all' || g === gear || g === 'both';
      var okQ = !q || (el.getAttribute('data-search') || '').indexOf(q) !== -1;
      el.hidden = !(okGear && okQ);
      if (!el.hidden) shown++;
    });
    var c = $('[data-count-for="' + scopeId + '"]'); if (c) c.textContent = shown;
    var empty = $('[data-empty-for="' + scopeId + '"]'); if (empty) empty.hidden = shown > 0;
    var rail = scope.closest('[data-rail]'); if (rail) { scope.scrollLeft = 0; updateRail(rail); }
  }
  $$('[data-filter-group]').forEach(function (g) {
    g.addEventListener('click', function (e) {
      var b = e.target.closest('[data-filter]'); if (!b) return;
      $$('.chip', g).forEach(function (c) { c.classList.toggle('is-on', c === b); c.setAttribute('aria-pressed', String(c === b)); });
      applyFilter(g.getAttribute('data-filter-group'));
    });
  });
  $$('[data-search-input]').forEach(function (i) {
    var t; i.addEventListener('input', function () { clearTimeout(t); t = setTimeout(function () { applyFilter(i.getAttribute('data-search-input')); }, 120); });
  });

  /* ---------- Rails ---------- */
  function updateRail(rail) {
    var tr = $('.rail__track', rail), p = $('[data-rail-prev]', rail), n = $('[data-rail-next]', rail);
    if (!tr || !p) return;
    p.disabled = tr.scrollLeft < 8;
    n.disabled = tr.scrollLeft + tr.clientWidth >= tr.scrollWidth - 8;
  }
  $$('[data-rail]').forEach(function (rail) {
    var tr = $('.rail__track', rail);
    var step = function (dir) { var card = $('.rail__track > :not([hidden])', rail); var w = card ? card.getBoundingClientRect().width + 16 : 280; tr.scrollBy({ left: dir * w * (window.innerWidth > 1023 ? 2 : 1), behavior: reduce ? 'auto' : 'smooth' }); };
    $('[data-rail-prev]', rail).addEventListener('click', function () { step(-1); });
    $('[data-rail-next]', rail).addEventListener('click', function () { step(1); });
    tr.addEventListener('scroll', function () { updateRail(rail); }, { passive: true });
    window.addEventListener('resize', function () { updateRail(rail); });
    updateRail(rail);
  });

  /* ---------- Map (завантажуємо iframe лише за запитом) ---------- */
  $$('[data-map-load]').forEach(function (b) {
    b.addEventListener('click', function () {
      var m = b.closest('[data-map]');
      var f = document.createElement('iframe');
      f.src = m.getAttribute('data-map'); f.title = 'Карта: автошкола CarGo'; f.loading = 'lazy'; f.referrerPolicy = 'no-referrer-when-downgrade';
      m.innerHTML = ''; m.appendChild(f);
    });
  });

  /* ---------- Reveal + count-up ---------- */
  var reveal = $$('[data-reveal]');
  if ('IntersectionObserver' in window && !reduce) {
    var groups = new Map();
    reveal.forEach(function (el) {
      var p = el.parentElement; var i = groups.get(p) || 0; groups.set(p, i + 1);
      el.style.setProperty('--d', Math.min(i, 6));
    });
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); } });
    }, { rootMargin: '0px 0px -8% 0px', threshold: .08 });
    reveal.forEach(function (el) { io.observe(el); });

    var co = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        co.unobserve(en.target);
        var el = en.target, end = parseInt(el.getAttribute('data-count'), 10); if (!end || end < 10) return;
        var t0 = null, dur = 1400;
        var fmt = function (n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ' '); };
        (function tick(t) { if (!t0) t0 = t; var k = Math.min(1, (t - t0) / dur); el.textContent = fmt(Math.round(end * (1 - Math.pow(1 - k, 3)))); if (k < 1) requestAnimationFrame(tick); })(performance.now());
      });
    }, { threshold: .6 });
    $$('[data-count]').forEach(function (el) { co.observe(el); });
  } else {
    reveal.forEach(function (el) { el.classList.add('is-in'); });
  }

  /* ---------- Analytics (лише на робочому домені, після взаємодії) ---------- */
  function track(name, params) {
    try {
      window.dataLayer = window.dataLayer || [];
      window.dataLayer.push(Object.assign({ event: name }, params || {}));
      if (name === 'generate_lead' && window.fbq) window.fbq('track', 'Lead');
    } catch (e) { /* noop */ }
  }
  var A = CFG.analytics || {};
  if (A.domain && location.hostname.replace(/^www\./, '') === A.domain) {
    var loaded = false;
    var load = function () {
      if (loaded) return; loaded = true;
      if (A.gtm) {
        window.dataLayer = window.dataLayer || [];
        window.dataLayer.push({ 'gtm.start': Date.now(), event: 'gtm.js' });
        var g = document.createElement('script'); g.async = true; g.src = 'https://www.googletagmanager.com/gtm.js?id=' + A.gtm; document.head.appendChild(g);
      }
      if (A.pixel) {
        !function (f, b, e, v, n, t, s) { if (f.fbq) return; n = f.fbq = function () { n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments); }; if (!f._fbq) f._fbq = n; n.push = n; n.loaded = !0; n.version = '2.0'; n.queue = []; t = b.createElement(e); t.async = !0; t.src = v; s = b.getElementsByTagName(e)[0]; s.parentNode.insertBefore(t, s); }(window, document, 'script', 'https://connect.facebook.net/en_US/fbevents.js');
        window.fbq('init', A.pixel); window.fbq('track', 'PageView');
      }
      if (A.clarity) {
        (function (c, l, a, r, i, t, y) { c[a] = c[a] || function () { (c[a].q = c[a].q || []).push(arguments); }; t = l.createElement(r); t.async = 1; t.src = 'https://www.clarity.ms/tag/' + i; y = l.getElementsByTagName(r)[0]; y.parentNode.insertBefore(t, y); })(window, document, 'clarity', 'script', A.clarity);
      }
    };
    ['scroll', 'pointerdown', 'keydown', 'touchstart'].forEach(function (ev) { window.addEventListener(ev, load, { once: true, passive: true }); });
    setTimeout(load, 4000);
  }
})();
