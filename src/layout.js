const D = require('./data');
const { icon } = require('./icons');

const esc = (s = '') => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const price = (n) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
const ASSET_V = Date.now().toString(36);

const courseOptions = [
  'Повний курс (теорія + практика)',
  'Теоретичний курс',
  'Практичний курс',
  'Приватні уроки водіння',
  'Заняття з лектором',
  'Подарунковий сертифікат',
  'Консультація — ще не визначився(лась)',
];

/* ---------- <head> ---------- */
function head({ title, description, path, image = '/assets/img/photos/student-driving.webp', schema = [], noindex = false }) {
  const url = D.site.url + path;
  const ld = schema.length ? `<script type="application/ld+json">${JSON.stringify(schema.length === 1 ? schema[0] : schema)}</script>` : '';
  return `<!DOCTYPE html>
<html lang="uk">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<link rel="canonical" href="${url}">
<meta name="robots" content="${noindex ? 'noindex, follow' : 'index, follow, max-image-preview:large'}">
<meta name="theme-color" content="#101723">
<meta property="og:type" content="website">
<meta property="og:locale" content="uk_UA">
<meta property="og:site_name" content="Автошкола CarGo">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${D.site.url}${image}">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/assets/img/brand/icon-32x32.png" sizes="32x32">
<link rel="icon" href="/assets/img/brand/icon-192x192.png" sizes="192x192">
<link rel="apple-touch-icon" href="/assets/img/brand/icon-180x180.png">
<link rel="manifest" href="/site.webmanifest">
<link rel="preload" href="/assets/fonts/montserrat-cyrillic.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="/assets/fonts/inter-cyrillic.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/assets/css/styles.css?v=${ASSET_V}">
<script>window.CARGO=${JSON.stringify({ endpoint: D.site.leadEndpoint, phone: D.site.phone, phoneDisplay: D.site.phoneDisplay, telegram: D.site.social.telegram, viber: D.site.social.viber, analytics: D.site.analytics })};document.documentElement.classList.add('js');</script>
<script src="/assets/js/app.js?v=${ASSET_V}" defer></script>
${ld}
</head>`;
}

/* ---------- Header ---------- */
function locationsMega() {
  const lviv = D.locations.filter((l) => l.group === 'lviv');
  const region = D.locations.filter((l) => l.group === 'region');
  return `<div class="drop drop--mega" id="drop-filii" role="region" aria-label="Філії">
  <div class="drop__col"><p class="drop__title">Львів — райони</p><ul>${lviv.map((l) => `<li><a href="/${l.slug}/">${esc(l.name)}</a></li>`).join('')}</ul></div>
  <div class="drop__col"><p class="drop__title">Львівська область</p><ul class="drop__cols2">${region.map((l) => `<li><a href="/${l.slug}/">${esc(l.name)}</a></li>`).join('')}</ul></div>
  <a class="drop__promo" href="/contact-us/#filii">
    <span class="drop__promo-k">${D.branches.length} адрес</span>
    <span class="drop__promo-t">Усі філії та точки виїзду на одній сторінці</span>
    <span class="drop__promo-l">Дивитись адреси ${icon('arrow')}</span>
  </a>
</div>`;
}

function header(path) {
  // Поточний розділ: точний збіг для головної, префікс для решти; якірні посилання не підсвічуються.
  const isActive = (href) => {
    if (href.includes('#')) return '';
    const on = href === '/' ? path === '/' : path.startsWith(href);
    return on ? ' aria-current="page"' : '';
  };
  const items = D.nav.map((item, i) => {
    if (item.children || item.mega) {
      const id = item.mega ? 'drop-filii' : `drop-${i}`;
      const panel = item.mega ? locationsMega() : `<div class="drop" id="${id}"><ul>${item.children.map((c) => `<li><a href="${c.href}"${path === c.href ? ' aria-current="page"' : ''}><span class="drop__l">${esc(c.label)}</span>${c.desc ? `<span class="drop__d">${esc(c.desc)}</span>` : ''}</a></li>`).join('')}</ul></div>`;
      return `<li class="nav__item has-drop"><button class="nav__link" type="button" aria-expanded="false" aria-controls="${id}">${esc(item.label)}${icon('chevronDown', 'nav__chev')}</button>${panel}</li>`;
    }
    return `<li class="nav__item"><a class="nav__link" href="${item.href}"${isActive(item.href)}>${esc(item.label)}</a></li>`;
  }).join('');

  const mItems = D.nav.map((item) => {
    if (item.mega) {
      return `<details class="mnav__group"><summary>${esc(item.label)}${icon('chevronDown')}</summary><div class="mnav__sub"><p class="mnav__cap">Львів</p>${D.locations.filter((l) => l.group === 'lviv').map((l) => `<a href="/${l.slug}/">${esc(l.name)}</a>`).join('')}<p class="mnav__cap">Область</p>${D.locations.filter((l) => l.group === 'region').map((l) => `<a href="/${l.slug}/">${esc(l.name)}</a>`).join('')}</div></details>`;
    }
    if (item.children) {
      return `<details class="mnav__group"><summary>${esc(item.label)}${icon('chevronDown')}</summary><div class="mnav__sub">${item.children.map((c) => `<a href="${c.href}">${esc(c.label)}</a>`).join('')}</div></details>`;
    }
    return `<a class="mnav__link" href="${item.href}">${esc(item.label)}</a>`;
  }).join('');

  return `<a class="skip" href="#main">Перейти до змісту</a>
<header class="hdr" data-hdr>
  <div class="container hdr__in">
    <a class="logo" href="/" aria-label="Автошкола CarGo — на головну"><img src="/assets/img/brand/logo-light.svg" width="128" height="40" alt="CarGo Driving School"></a>
    <nav class="nav" aria-label="Головне меню"><ul class="nav__list">${items}</ul></nav>
    <div class="hdr__cta">
      <a class="hdr__phone" href="tel:${D.site.phone}">${icon('phone')}<span><b>${D.site.phoneDisplay}</b><small>Пн–Пт 10:00–18:00</small></span></a>
      <button class="btn btn--primary btn--sm hdr__btn" type="button" data-lead="Повний курс (теорія + практика)">Записатись</button>
      <button class="burger" type="button" aria-label="Відкрити меню" aria-controls="mnav" aria-expanded="false" data-burger><span></span><span></span><span></span></button>
    </div>
  </div>
</header>
<div class="mnav" id="mnav" data-mnav hidden>
  <div class="mnav__in">
    <nav aria-label="Мобільне меню">${mItems}</nav>
    <div class="mnav__foot">
      <a class="btn btn--primary btn--block btn--lg" href="#" data-lead="Повний курс (теорія + практика)">Записатись на навчання</a>
      <a class="mnav__phone" href="tel:${D.site.phone}">${icon('phone')} ${D.site.phoneDisplay}</a>
      ${socials('mnav__soc')}
    </div>
  </div>
</div>`;
}

function socials(cls = '') {
  const s = D.site.social;
  const list = [['instagram', s.instagram, 'Instagram'], ['facebook', s.facebook, 'Facebook'], ['tiktok', s.tiktok, 'TikTok'], ['telegram', s.telegram, 'Telegram'], ['viber', s.viber, 'Viber']];
  return `<ul class="soc ${cls}">${list.map(([i, h, l]) => `<li><a href="${h}" ${h.startsWith('http') ? 'target="_blank" rel="noopener"' : ''} aria-label="${l}">${icon(i)}</a></li>`).join('')}</ul>`;
}

/* ---------- Footer ---------- */
function footer() {
  const lviv = D.locations.filter((l) => l.group === 'lviv');
  const region = D.locations.filter((l) => l.group === 'region');
  return `<footer class="ftr">
  <div class="container">
    <div class="ftr__top">
      <div class="ftr__brand">
        <a class="logo" href="/" aria-label="Автошкола CarGo — на головну"><img src="/assets/img/brand/logo-light.svg" width="128" height="40" alt="CarGo Driving School" loading="lazy"></a>
        <p>Автошкола у Львові та області. Курси водіїв категорії B: теорія офлайн і онлайн, практика з інструктором поруч з домом.</p>
        ${socials()}
      </div>
      <div class="ftr__col"><p class="ftr__h">Навчання</p><ul>
        <li><a href="/pricing/">Ціни</a></li>
        <li><a href="/kursi-ta-cini/teoretichnij-kurs/">Теоретичний курс</a></li>
        <li><a href="/kursi-ta-cini/praktichnij-kurs/">Практичний курс</a></li>
        <li><a href="/kursi-ta-cini/privatni-uroki-vodinnya/">Приватні уроки</a></li>
        <li><a href="/kursi-ta-cini/rozklad/">Розклад груп</a></li>
        <li><a href="/kursi-ta-cini/dokumenti/">Документи</a></li>
        <li><a href="/pro-nas/podarunkovi-sertifikati/">Подарункові сертифікати</a></li>
      </ul></div>
      <div class="ftr__col"><p class="ftr__h">Про нас</p><ul>
        <li><a href="/pro-nas/">Про автошколу</a></li>
        <li><a href="/pro-nas/instructor/">Інструктори</a></li>
        <li><a href="/pro-nas/lector/">Лектори</a></li>
        <li><a href="/pro-nas/car-park/">Автопарк</a></li>
        <li><a href="/pro-nas/vidguki/">Відгуки</a></li>
        <li><a href="/pro-nas/faq/">Питання та відповіді</a></li>
        <li><a href="/blog/">Блог</a></li>
      </ul></div>
      <div class="ftr__col"><p class="ftr__h">Філії</p><ul class="ftr__loc">
        ${lviv.map((l) => `<li><a href="/${l.slug}/">${esc(l.name.replace(' район', ''))}</a></li>`).join('')}
        ${region.map((l) => `<li><a href="/${l.slug}/">${esc(l.name)}</a></li>`).join('')}
      </ul></div>
      <div class="ftr__col ftr__contacts"><p class="ftr__h">Контакти</p>
        <a class="ftr__phone" href="tel:${D.site.phone}">${D.site.phoneDisplay}</a>
        <a href="mailto:${D.site.email}">${D.site.email}</a>
        <p>${esc(D.site.address)}</p>
        <p>${D.site.hours.map((h) => `${h.days}: ${h.time}`).join('<br>')}</p>
        <button class="btn btn--primary btn--sm" type="button" data-lead="Консультація — ще не визначився(лась)">Отримати консультацію</button>
      </div>
    </div>
    <div class="ftr__bottom">
      <p>© ${new Date().getFullYear()} Автошкола CarGo. Усі права захищено.</p>
      <p>Навчання водіїв транспортних засобів категорії B</p>
    </div>
  </div>
</footer>`;
}

/* ---------- Форми ---------- */
function leadFields({ id, course = '', withCourse = true, withGear = false, submit = 'Записатись', dark = false }) {
  return `
  <div class="field"><input class="field__in" id="${id}-name" name="name" type="text" autocomplete="given-name" placeholder=" " required minlength="2" maxlength="60"><label for="${id}-name">Ім’я</label><span class="field__err" aria-live="polite"></span></div>
  <div class="field"><input class="field__in" id="${id}-phone" name="phone" type="tel" inputmode="tel" autocomplete="tel" placeholder=" " required data-phone><label for="${id}-phone">Телефон</label><span class="field__err" aria-live="polite"></span></div>
  ${withCourse ? `<div class="field field--select"><select class="field__in" id="${id}-course" name="course">${courseOptions.map((o) => `<option${o === course ? ' selected' : ''}>${esc(o)}</option>`).join('')}</select><label for="${id}-course">Що цікавить</label>${icon('chevronDown', 'field__chev')}</div>` : `<input type="hidden" name="course" value="${esc(course)}">`}
  ${withGear ? `<fieldset class="seg"><legend>Коробка передач</legend><label><input type="radio" name="gear" value="Механіка"><span>Механіка</span></label><label><input type="radio" name="gear" value="Автомат"><span>Автомат</span></label><label><input type="radio" name="gear" value="Ще не вирішив(ла)" checked><span>Не знаю</span></label></fieldset>` : ''}
  <input class="hp" type="text" name="website" tabindex="-1" autocomplete="off" aria-hidden="true">
  <button class="btn ${dark ? 'btn--cyan' : 'btn--primary'} btn--lg btn--block" type="submit"><span>${esc(submit)}</span>${icon('arrow')}</button>
  <p class="form__note">${icon('shield')} Передзвонимо в робочий час. Ми не передаємо ваші дані третім особам.</p>`;
}

function leadForm(opts) {
  return `<form class="form lead-form${opts.dark ? ' form--dark' : ''}" novalidate data-lead-form data-source="${esc(opts.source || opts.id)}">${leadFields(opts)}</form>`;
}

function leadModal() {
  return `<dialog class="modal" id="lead-modal" aria-labelledby="lead-modal-title">
  <div class="modal__panel">
    <button class="modal__x" type="button" data-close aria-label="Закрити">${icon('close')}</button>
    <div class="modal__head">
      <p class="eyebrow">Запис на навчання</p>
      <h2 class="modal__title" id="lead-modal-title" data-modal-title>Залиш контакти — менеджер підбере програму</h2>
      <p class="modal__sub">Розкажемо про формат, графік і вартість. Без нав’язливих дзвінків.</p>
    </div>
    ${leadForm({ id: 'm', source: 'modal', withGear: true, submit: 'Надіслати заявку' })}
  </div>
</dialog>
<template id="tpl-success">
  <div class="form-done" role="status">
    <div class="form-done__ico">${icon('check')}</div>
    <p class="form-done__t">Дякуємо! Заявку отримано</p>
    <p class="form-done__s">Менеджер зателефонує найближчим часом. Якщо зручніше — напиши нам у месенджер.</p>
    <div class="form-done__a"><a class="btn btn--ghost btn--sm" href="${D.site.social.telegram}" target="_blank" rel="noopener">${icon('telegram')} Telegram</a><a class="btn btn--ghost btn--sm" href="${D.site.social.viber}">${icon('viber')} Viber</a></div>
  </div>
</template>
<template id="tpl-fallback">
  <div class="form-done form-done--warn" role="alert">
    <div class="form-done__ico">${icon('phone')}</div>
    <p class="form-done__t">Не вдалося надіслати заявку онлайн</p>
    <p class="form-done__s">Будь ласка, зателефонуй або напиши нам — запишемо за хвилину.</p>
    <div class="form-done__a"><a class="btn btn--primary btn--sm" href="tel:${D.site.phone}">${icon('phone')} ${D.site.phoneDisplay}</a><a class="btn btn--ghost btn--sm" href="${D.site.social.telegram}" target="_blank" rel="noopener">${icon('telegram')} Telegram</a><a class="btn btn--ghost btn--sm" href="${D.site.social.viber}">${icon('viber')} Viber</a></div>
  </div>
</template>`;
}

function mobileBar() {
  return `<div class="mbar" data-mbar>
  <a class="mbar__btn" href="tel:${D.site.phone}">${icon('phone')}<span>Дзвінок</span></a>
  <a class="mbar__btn" href="${D.site.social.telegram}" target="_blank" rel="noopener">${icon('telegram')}<span>Telegram</span></a>
  <button class="mbar__cta" type="button" data-lead="Повний курс (теорія + практика)">Записатись на навчання</button>
</div>`;
}

function page({ meta, path, body }) {
  return `${head({ ...meta, path })}
<body>
${header(path)}
<main id="main">
${body}
</main>
${footer()}
${mobileBar()}
${leadModal()}
</body>
</html>
`;
}

module.exports = { page, esc, price, icon, leadForm, socials, courseOptions };
