const D = require('./data');
const { esc, price, icon, leadForm } = require('./layout');

/* Фото з адаптивними розмірами (photos/* мають варіант -720) */
function photo(name, alt, { cls = '', sizes = '(min-width: 1024px) 50vw, 100vw', eager = false, w = 1400, h = 933 } = {}) {
  const base = `/assets/img/photos/${name}`;
  return `<img class="${cls}" src="${base}.webp" srcset="${base}-720.webp 720w, ${base}.webp ${w}w" sizes="${sizes}" width="${w}" height="${h}" alt="${esc(alt)}" ${eager ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async">`;
}

function crumbs(items) {
  return `<nav class="crumbs" aria-label="Хлібні крихти"><ol><li><a href="/">Головна</a></li>${items.map((c, i) => i === items.length - 1 ? `<li aria-current="page">${esc(c.label)}</li>` : `<li><a href="${c.href}">${esc(c.label)}</a></li>`).join('')}</ol></nav>`;
}

function crumbsSchema(items) {
  const all = [{ label: 'Головна', href: '/' }, ...items];
  return {
    '@context': 'https://schema.org', '@type': 'BreadcrumbList',
    itemListElement: all.map((c, i) => ({ '@type': 'ListItem', position: i + 1, name: c.label, item: D.site.url + (c.href || '') })),
  };
}

function faqSchema(items) {
  return { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: items.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })) };
}

/* Темний верхній блок внутрішніх сторінок */
function pageHero({ crumbs: cr = [], eyebrow = '', title, lead = '', actions = '', media = '', aside = '', variant = '' }) {
  return `<section class="phero${variant ? ' phero--' + variant : ''}${media || aside ? ' phero--split' : ''}">
  <div class="phero__bg" aria-hidden="true"></div>
  <div class="container phero__in">
    <div class="phero__content">
      ${cr.length ? crumbs(cr) : ''}
      ${eyebrow ? `<p class="eyebrow eyebrow--dark">${eyebrow}</p>` : ''}
      <h1 class="phero__title">${title}</h1>
      ${lead ? `<p class="phero__lead">${lead}</p>` : ''}
      ${actions ? `<div class="phero__actions">${actions}</div>` : ''}
    </div>
    ${media ? `<div class="phero__media">${media}</div>` : ''}
    ${aside ? `<div class="phero__aside">${aside}</div>` : ''}
  </div>
</section>`;
}

function sectionHead({ eyebrow = '', title, lead = '', center = false, action = '' }) {
  return `<div class="shead${center ? ' shead--center' : ''}${action ? ' shead--action' : ''}">
  <div>${eyebrow ? `<p class="eyebrow">${eyebrow}</p>` : ''}<h2 class="shead__title">${title}</h2>${lead ? `<p class="shead__lead">${lead}</p>` : ''}</div>
  ${action ? `<div class="shead__act">${action}</div>` : ''}
</div>`;
}

const hex = (name, cls = '') => `<span class="hex${cls ? ' ' + cls : ''}">${icon(name)}</span>`;

/* Переваги (6 пунктів з першого екрану оригіналу) */
function perksStrip() {
  return `<section class="perks" aria-label="Що ти отримуєш">
  <div class="container"><ul class="perks__list">${D.perks.map((p) => `<li class="perk" data-reveal>${hex(p.icon)}<div><p class="perk__t">${esc(p.title)}</p><p class="perk__s">${esc(p.text)}</p></div></li>`).join('')}</ul></div>
</section>`;
}

/* Картки курсів */
function courseCard(c) {
  return `<article class="ccard${c.featured ? ' ccard--feat' : ''}" data-reveal>
  ${c.badge ? `<p class="ccard__badge">${icon('sparkle')} ${esc(c.badge)}</p>` : ''}
  <header class="ccard__head">
    <h3 class="ccard__name">${esc(c.name)}</h3>
    <p class="ccard__short">${esc(c.short)}</p>
  </header>
  <p class="ccard__price"><span class="ccard__num">${price(c.price)}</span> <span class="ccard__cur">${esc(c.unit)}</span></p>
  <p class="ccard__dur">${icon('clock')} Тривалість: ${esc(c.duration)}${c.id !== 'theory' ? ' · можна частинами' : ''}</p>
  <ul class="ticks">${c.includes.map((i) => `<li>${icon('check')}${esc(i)}</li>`).join('')}</ul>
  <div class="ccard__foot">
    <button class="btn ${c.featured ? 'btn--cyan' : 'btn--primary'} btn--block" type="button" data-lead="${esc(courseLeadName(c.id))}">Записатись</button>
    <a class="ccard__more" href="${c.href}">Детальніше про курс ${icon('arrow')}</a>
  </div>
</article>`;
}
function courseLeadName(id) {
  return { full: 'Повний курс (теорія + практика)', theory: 'Теоретичний курс', practice: 'Практичний курс', private: 'Приватні уроки водіння', lecturer: 'Заняття з лектором', gift: 'Подарунковий сертифікат' }[id];
}

function coursesSection({ id = 'kursy', eyebrow = 'Курси та ціни', title = 'Обери свій шлях до <span class="hl">посвідчення водія</span>', lead = 'Прозорі ціни без доплат. Вартість фіксована — не зміниться в процесі навчання.' } = {}) {
  const order = ['theory', 'full', 'practice'].map((k) => D.courses.find((c) => c.id === k));
  return `<section class="section section--tint" id="${id}">
  <div class="container">
    ${sectionHead({ eyebrow, title, lead, center: true })}
    <div class="ccards">${order.map(courseCard).join('')}</div>
    <ul class="extras">${D.extraServices.map((e) => `<li class="extra" data-reveal><a href="${e.href}"><span class="extra__n">${esc(e.name)}</span><span class="extra__p">${e.from ? 'від ' : ''}${price(e.price)} ${esc(e.unit)}</span><span class="extra__s">${esc(e.note)}</span>${icon('arrowUpRight', 'extra__i')}</a></li>`).join('')}</ul>
    <ul class="paybar">${D.paymentPerks.map((p) => `<li>${icon(p.icon)}<span><b>${esc(p.title)}</b> ${esc(p.text)}</span></li>`).join('')}</ul>
  </div>
</section>`;
}

/* Шлях до посвідчення */
function journeySection({ eyebrow = 'Як проходить навчання', title = 'Шлях до прав — <span class="hl">6 зрозумілих кроків</span>', lead = 'Менеджер супроводжує на кожному етапі: від запису до іспиту в сервісному центрі МВС.', cta = true } = {}) {
  return `<section class="section journey" id="yak-navchannya">
  <div class="container">
    ${sectionHead({ eyebrow, title, lead })}
    <ol class="road">${D.journey.map((s, i) => `<li class="road__step" data-reveal style="--i:${i}"><span class="road__n">${String(i + 1).padStart(2, '0')}</span><h3 class="road__t">${esc(s.title)}</h3><p class="road__s">${esc(s.text)}</p></li>`).join('')}</ol>
    ${cta ? `<div class="journey__cta"><button class="btn btn--primary btn--lg" type="button" data-lead="Консультація — ще не визначився(лась)">Почати з першого кроку ${icon('arrow')}</button><p>Заявка займає 30 секунд</p></div>` : ''}
  </div>
</section>`;
}

/* Теорія: формати + пакет */
function theorySection({ withPrice = false } = {}) {
  return `<section class="section theory" id="teoriya">
  <div class="container theory__grid">
    <div class="theory__intro">
      ${sectionHead({ eyebrow: 'Теоретичний курс', title: 'Теорія, яку <span class="hl">не нудно слухати</span>', lead: 'Лектори пояснюють ПДР на реальних дорожніх кейсах, а ти обираєш формат під свій графік — і щоразу можеш його змінити.' })}
      <div class="formats">${D.theoryFormats.map((f) => `<div class="format" data-reveal>${hex(f.icon, 'hex--sm')}<div><h3>${esc(f.title)}</h3><p>${esc(f.text)}</p></div></div>`).join('')}</div>
      <div class="theory__act">${withPrice ? `<p class="theory__price"><span>3 000</span> грн · 2 місяці</p>` : ''}<a class="btn btn--primary" href="/kursi-ta-cini/rozklad/">Розклад груп ${icon('arrow')}</a><a class="btn btn--ghost" href="/pro-nas/lector/">Наші лектори</a></div>
    </div>
    <div class="theory__pack" data-reveal>
      <p class="theory__pack-t">У пакет теоретичного курсу входить</p>
      <ul>${D.theoryPackage.map((p) => `<li>${icon(p.icon)}<div><b>${esc(p.title)}</b><span>${esc(p.text)}</span></div></li>`).join('')}</ul>
      <figure class="theory__photo">${photo('lecture-room', 'Лекція з ПДР в аудиторії автошколи', { sizes: '(min-width: 1024px) 40vw, 100vw' })}</figure>
    </div>
  </div>
</section>`;
}

/* Інструктори */
const gearLabel = { mt: 'Механіка', at: 'Автомат', both: 'Механіка + автомат' };
function instructorCard(i, { lazy = true } = {}) {
  return `<article class="icard" data-gear="${i.gear}" data-search="${esc((i.name + ' ' + i.location + ' ' + i.car).toLowerCase())}">
  <div class="icard__img"><img src="${i.img}" width="440" height="550" alt="Інструктор ${esc(i.name)}" ${lazy ? 'loading="lazy"' : ''} decoding="async"><span class="icard__gear icard__gear--${i.gear}">${gearLabel[i.gear]}</span></div>
  <div class="icard__body">
    <h3 class="icard__name">${esc(i.name)}</h3>
    <dl class="icard__meta">
      <div><dt>${icon('steering')}<span class="sr">Стаж</span></dt><dd>Стаж ${esc(i.exp)}</dd></div>
      <div><dt>${icon('car')}<span class="sr">Авто</span></dt><dd>${esc(i.carFull || i.car)}</dd></div>
      <div><dt>${icon('pin')}<span class="sr">Локація</span></dt><dd>${esc(i.location)}</dd></div>
    </dl>
    <button class="icard__cta" type="button" data-lead="Практичний курс" data-lead-title="Запис до інструктора: ${esc(i.name)}" data-lead-note="Інструктор: ${esc(i.name)}">Записатись до інструктора ${icon('arrow')}</button>
  </div>
</article>`;
}

function plural(n, one, few, many) {
  const a = Math.abs(n) % 100, b = a % 10;
  if (a > 10 && a < 20) return many;
  if (b === 1) return one;
  if (b > 1 && b < 5) return few;
  return many;
}

function instructorsSection({ list = D.instructors.slice(0, 12), eyebrow = 'Інструктори', title = 'Обирай інструктора <span class="hl">поруч з домом</span>', lead = `${D.instructors.length} ${plural(D.instructors.length, 'інструктор', 'інструктори', 'інструкторів')} зі стажем від 5 до 36 років. Ти бачиш авто, коробку передач і точку виїзду ще до запису.`, all = true, id = 'instruktory' } = {}) {
  return `<section class="section section--dark instr" id="${id}">
  <div class="container">
    ${sectionHead({ eyebrow: eyebrow, title, lead, action: `<div class="chips" role="group" aria-label="Фільтр за коробкою передач" data-filter-group="${id}"><button class="chip is-on" type="button" data-filter="all" aria-pressed="true">Усі</button><button class="chip" type="button" data-filter="mt" aria-pressed="false">Механіка</button><button class="chip" type="button" data-filter="at" aria-pressed="false">Автомат</button></div>` })}
    <div class="rail" data-rail>
      <div class="rail__track" data-filter-scope="${id}" tabindex="0" aria-label="Список інструкторів">${list.map((i) => instructorCard(i)).join('')}</div>
      <div class="rail__nav"><button class="rail__btn" type="button" data-rail-prev aria-label="Попередні">${icon('chevronLeft')}</button><button class="rail__btn" type="button" data-rail-next aria-label="Наступні">${icon('chevronRight')}</button></div>
    </div>
    <div class="instr__foot">
      ${all ? `<a class="btn btn--light" href="/pro-nas/instructor/">Усі інструктори (${D.instructors.length}) ${icon('arrow')}</a>` : ''}
      <p>Не знаєш, кого обрати? <button class="link-btn" type="button" data-lead="Практичний курс" data-lead-title="Підберемо інструктора під твою локацію">Менеджер підбере інструктора</button> за районом і коробкою передач.</p>
    </div>
  </div>
</section>`;
}

/* Автопарк */
function carCard(c) {
  return `<article class="car" data-gear="${c.gear}">
  <div class="car__img"><img src="${c.imgs[0]}" width="720" height="504" alt="Навчальне авто ${esc(c.name)}" loading="lazy" decoding="async">${c.imgs[1] ? `<img class="car__img2" src="${c.imgs[1]}" width="720" height="504" alt="" loading="lazy" decoding="async">` : ''}</div>
  <div class="car__body"><h3 class="car__name">${esc(c.name)}</h3><p class="car__tags"><span class="tag tag--${c.gear}">${gearLabel[c.gear]}</span><span class="tag">${icon('fuel')}${esc(c.fuel)}</span></p></div>
</article>`;
}

function fleetSection() {
  const pick = ['tesla-model-3', 'toyota-corolla-white', 'bmw-118d', 'peugeot-308-mt', 'toyota-camry', 'vw-beetle'].map((id) => D.cars.find((c) => c.id === id));
  const at = D.cars.filter((c) => c.gear === 'at').length;
  const mt = D.cars.filter((c) => c.gear === 'mt').length;
  return `<section class="section fleet" id="avtopark">
  <div class="container">
    ${sectionHead({ eyebrow: 'Автопарк', title: 'Механіка чи автомат — <span class="hl">на твій вибір</span>', lead: 'Сучасні навчальні авто з додатковими педалями для інструктора. Від Toyota Corolla до Tesla Model 3.', action: `<a class="btn btn--ghost" href="/pro-nas/car-park/">Весь автопарк ${icon('arrow')}</a>` })}
    <div class="fleet__grid">
      <div class="fleet__stat" data-reveal><p class="fleet__num">${D.cars.length}</p><p>навчальних авто в автопарку</p><ul><li><b>${mt}</b> на механіці</li><li><b>${at}</b> на автоматі</li><li><b>2</b> електромобілі Tesla</li></ul></div>
      ${pick.map((c) => `<div data-reveal>${carCard(c)}</div>`).join('')}
    </div>
  </div>
</section>`;
}

/* Відгуки */
function initials(n) { return n.split(/\s+/).map((w) => w[0]).slice(0, 2).join('').toUpperCase(); }
function reviewCard(r) {
  return `<figure class="review" data-reveal>
  <div class="review__stars" aria-label="Оцінка 5 з 5">${icon('star').repeat(5)}</div>
  <blockquote class="review__text"><p>${esc(r.text)}</p></blockquote>
  <figcaption class="review__by"><span class="review__ava" aria-hidden="true">${esc(initials(r.name))}</span><span><b>${esc(r.name)}</b><small>Відгук у Google</small></span></figcaption>
</figure>`;
}

function ratingBadge(cls = '') {
  return `<a class="gbadge ${cls}" href="${D.site.googleMaps}" target="_blank" rel="noopener">
  <span class="gbadge__g" aria-hidden="true">G</span>
  <span class="gbadge__t"><span class="gbadge__row"><b>${D.rating.label}</b><span class="gbadge__stars" aria-hidden="true">${icon('star').repeat(5)}</span></span><span>${D.rating.count} відгуків у Google</span></span>
</a>`;
}

function statsRow(cls = '') {
  return `<ul class="stats ${cls}">${D.stats.map((s) => `<li class="stat" data-reveal><p class="stat__v"><span data-count="${s.value.replace(/\s/g, '')}">${s.value}</span>${s.unit ? `<small>${s.unit}</small>` : ''}</p><p class="stat__l">${esc(s.label)}</p></li>`).join('')}</ul>`;
}

function reviewsSection({ list = D.reviews.slice(0, 6), more = true } = {}) {
  return `<section class="section section--tint reviews" id="vidguky">
  <div class="container">
    ${sectionHead({ eyebrow: 'Відгуки та результати', title: 'Нам довіряють <span class="hl">тисячі учнів</span>', lead: 'Цифри — з нашої статистики, відгуки — реальні оцінки учнів у Google.', action: ratingBadge() })}
    ${statsRow()}
    <div class="reviews__grid">${list.map(reviewCard).join('')}</div>
    ${more ? `<div class="reviews__foot"><a class="btn btn--ghost" href="/pro-nas/vidguki/">Більше відгуків ${icon('arrow')}</a><a class="btn btn--ghost" href="${D.site.googleMaps}" target="_blank" rel="noopener">Читати в Google ${icon('arrowUpRight')}</a></div>` : ''}
  </div>
</section>`;
}

/* Калькулятор / квіз — питання з оригінальної форми «Давай розрахуємо твою вартість навчання!» */
const quizSteps = [
  { name: 'Вік', q: 'Скільки тобі років?', hint: 'Записатися можна за 2 місяці до повноліття.', opts: ['Ще немає 18', 'Мені вже є 18'] },
  { name: 'Формат', q: 'Що потрібно пройти?', hint: 'Повний курс вигідніший, ніж теорія та практика окремо.', opts: ['Повний курс: теорія + практика', 'Тільки теорію', 'Тільки практику', 'Маю права — потрібні уроки'] },
  { name: 'Коробка', q: 'На чому хочеш навчатися водити?', hint: 'Не визначився — обирай комбінований варіант.', opts: ['Автомат', 'Механіка', 'Механіка та автомат'] },
  { name: 'Навчання', q: 'Який формат теорії зручніший?', hint: 'Кожне заняття доступне у відеозаписі.', opts: ['Очно, в аудиторії', 'Дистанційно, онлайн', 'Комбіновано'] },
  { name: 'Оплата', q: 'Як плануєш оплачувати навчання?', hint: 'Розтермінування — без переплат.', opts: ['Всю суму одразу', 'Частинами (розтермінування)'] },
];
function quizSection() {
  const total = quizSteps.length + 1;
  return `<section class="section section--dark quiz-sec" id="kalkulyator">
  <div class="container quiz-sec__grid">
    <div class="quiz-sec__intro">
      ${sectionHead({ eyebrow: 'Калькулятор навчання', title: 'Розрахуємо вартість <span class="hl">саме для тебе</span>', lead: '5 коротких питань — і менеджер підготує персональну пропозицію: формат, графік, інструктора поруч з домом та варіант оплати.' })}
      <ul class="quiz-sec__list"><li>${icon('check')} Без зобов’язань — просто розрахунок</li><li>${icon('check')} Підбір групи з вільними місцями</li><li>${icon('check')} Знижка −1 000 грн для родин військових</li></ul>
    </div>
    <form class="quiz" novalidate data-quiz data-lead-form data-source="quiz">
      <div class="quiz__top"><p class="quiz__step"><span data-quiz-n>1</span> / ${total}</p><div class="quiz__bar"><span data-quiz-bar style="width:${100 / total}%"></span></div></div>
      ${quizSteps.map((s, i) => `<fieldset class="quiz__pane" data-pane="${i}"${i ? ' hidden' : ''}>
        <legend class="quiz__q">${esc(s.q)}</legend>
        <div class="quiz__opts">${s.opts.map((o) => `<label class="opt"><input type="radio" name="quiz_${i}" value="${esc(o)}" data-label="${esc(s.name)}"><span>${esc(o)}</span>${icon('check')}</label>`).join('')}</div>
        <p class="quiz__hint">${icon('sparkle')} ${esc(s.hint)}</p>
      </fieldset>`).join('')}
      <fieldset class="quiz__pane" data-pane="${quizSteps.length}" hidden>
        <legend class="quiz__q">Куди надіслати розрахунок?</legend>
        <div class="quiz__fields">
          <div class="field"><input class="field__in" id="q-name" name="name" type="text" autocomplete="given-name" placeholder=" " required minlength="2" maxlength="60"><label for="q-name">Ім’я</label><span class="field__err" aria-live="polite"></span></div>
          <div class="field"><input class="field__in" id="q-phone" name="phone" type="tel" inputmode="tel" autocomplete="tel" placeholder=" " required data-phone><label for="q-phone">Телефон</label><span class="field__err" aria-live="polite"></span></div>
          <input type="hidden" name="course" value="Калькулятор вартості">
          <input class="hp" type="text" name="website" tabindex="-1" autocomplete="off" aria-hidden="true">
        </div>
        <button class="btn btn--cyan btn--lg btn--block" type="submit"><span>Отримати розрахунок</span>${icon('arrow')}</button>
        <p class="form__note">${icon('shield')} Ми не передаємо ваші дані третім особам.</p>
      </fieldset>
      <div class="quiz__nav"><button class="btn btn--ghost-light btn--sm" type="button" data-quiz-back hidden>${icon('chevronLeft')} Назад</button></div>
    </form>
  </div>
</section>`;
}

/* Філії */
function branchCard(b) {
  return `<article class="branch${b.main ? ' branch--main' : ''}" data-reveal>
  <div class="branch__img"><img src="${b.img}" width="560" height="420" alt="Філія CarGo: ${esc(b.city)}, ${esc(b.address)}" loading="lazy" decoding="async">${b.main ? '<span class="branch__main">Головний офіс</span>' : ''}</div>
  <div class="branch__body">
    <p class="branch__city">${esc(b.city)}</p>
    <p class="branch__addr">${esc(b.address)}</p>
    ${b.main ? `<p class="branch__hours">${icon('clock')} ${D.site.hours.map((h) => esc(h.days + ' ' + h.time)).join(' · ')}</p>` : ''}
    <div class="branch__act"><a href="${b.map}" target="_blank" rel="noopener">${icon('route')} Маршрут</a>${b.page ? `<a href="${b.page}">Курси тут ${icon('arrow')}</a>` : ''}</div>
  </div>
</article>`;
}

function branchesSection({ id = 'filii', title = 'Навчайся <span class="hl">ближче до дому</span>', lead = `${D.branches.length} адрес у Львові та області плюс точки виїзду інструкторів у кожному районі Львова.` } = {}) {
  const lviv = D.locations.filter((l) => l.group === 'lviv');
  return `<section class="section branches" id="${id}">
  <div class="container">
    ${sectionHead({ eyebrow: 'Філії', title, lead })}
    <div class="branches__grid">${D.branches.map(branchCard).join('')}</div>
    <div class="districts" data-reveal>
      <p class="districts__t">${icon('pin')} Курси водіння у твоєму районі Львова:</p>
      <ul>${lviv.map((l) => `<li><a class="chip chip--link" href="/${l.slug}/">${esc(l.name)}</a></li>`).join('')}</ul>
    </div>
  </div>
</section>`;
}

/* FAQ */
function faqList(items) {
  return `<div class="faq">${items.map((f, i) => `<details class="faq__item" ${i === 0 ? 'open' : ''}><summary><span>${esc(f.q)}</span><span class="faq__ico" aria-hidden="true">${icon('plus')}</span></summary><div class="faq__a"><p>${esc(f.a)}</p></div></details>`).join('')}</div>`;
}
function faqSection({ items, title = 'Питання та <span class="hl">відповіді</span>', lead = 'Не знайшов відповідь? Менеджер проконсультує безкоштовно.', all = true, id = 'faq' }) {
  return `<section class="section faq-sec" id="${id}">
  <div class="container faq-sec__grid">
    <div class="faq-sec__head">
      ${sectionHead({ eyebrow: 'FAQ', title, lead })}
      <div class="faq-sec__act"><button class="btn btn--primary" type="button" data-lead="Консультація — ще не визначився(лась)">Поставити питання</button>${all ? `<a class="btn btn--ghost" href="/pro-nas/faq/">Усі питання</a>` : ''}</div>
    </div>
    ${faqList(items)}
  </div>
</section>`;
}

/* Фінальний заклик */
function finalCta({ title = 'Стань впевненим водієм <span class="hl">разом з нами</span>', lead = 'Залиш контакти — менеджер зателефонує, відповість на питання і запише в найближчу групу.', course = '', source = 'final' } = {}) {
  return `<section class="cta" id="zapys">
  <div class="cta__bg" aria-hidden="true">${photo('fleet-lineup', '', { sizes: '100vw' })}</div>
  <div class="container cta__in">
    <div class="cta__text">
      <p class="eyebrow eyebrow--dark">Запис на навчання</p>
      <h2 class="cta__title">${title}</h2>
      <p class="cta__lead">${lead}</p>
      <ul class="cta__contacts">
        <li><a href="tel:${D.site.phone}">${icon('phone')}<span><small>Телефон</small>${D.site.phoneDisplay}</span></a></li>
        <li><a href="${D.site.social.telegram}" target="_blank" rel="noopener">${icon('telegram')}<span><small>Telegram</small>@cargo_school</span></a></li>
        <li><a href="${D.site.social.viber}">${icon('viber')}<span><small>Viber</small>Написати</span></a></li>
      </ul>
    </div>
    <div class="cta__form">
      <p class="cta__form-t">Хочеш консультацію?</p>
      ${leadForm({ id: 'f-' + source, course: course || 'Повний курс (теорія + практика)', source, submit: 'Записатись на навчання', dark: true })}
    </div>
  </div>
</section>`;
}

/* Розклад */
function scheduleCards() {
  return `<div class="sched">${D.schedule.map((g) => {
    const lect = D.lecturers.find((l) => l.id === g.lecturerId);
    return `<article class="group" data-reveal>
      <header class="group__head"><p class="group__city">${esc(g.city)} · ${esc(g.format)}</p><h3 class="group__place">${esc(g.place)}</h3></header>
      <dl class="group__meta">
        <div><dt>Дні</dt><dd>${esc(g.days)}</dd></div>
        <div><dt>Час</dt><dd>${esc(g.time)}</dd></div>
        <div><dt>Старт</dt><dd>${esc(g.start)}</dd></div>
      </dl>
      <div class="group__lect">${lect ? `<img src="${lect.img}" width="44" height="55" alt="" loading="lazy">` : ''}<span><small>Лектор</small>${esc(g.lecturer)}</span></div>
      <div class="group__seats"><div class="seats"><span style="width:${Math.min(100, (g.seats / 20) * 100)}%"></span></div><p><b>${g.seats}</b> вільних місць</p></div>
      <button class="btn btn--primary btn--block" type="button" data-lead="Теоретичний курс" data-lead-title="Запис у групу: ${esc(g.place)}" data-lead-note="Група: ${esc(g.place)}, ${esc(g.days)} ${esc(g.time)}, старт ${esc(g.start)}">Забронювати місце</button>
    </article>`;
  }).join('')}
  <article class="group group--online" data-reveal>
    <header class="group__head"><p class="group__city">Будь-яке місто · Онлайн</p><h3 class="group__place">Онлайн-формат</h3></header>
    <ul class="group__slots">${D.onlineSlots.map((s) => `<li><b>${esc(s.days)}</b><span>${esc(s.time)}</span><small>${esc(s.label)}</small></li>`).join('')}</ul>
    <button class="btn btn--cyan btn--block" type="button" data-lead="Теоретичний курс" data-lead-title="Запис в онлайн-групу" data-lead-note="Онлайн-група">Записатись онлайн</button>
  </article></div>`;
}

/* Документи */
function documentsGrid() {
  return `<ul class="docs">${D.documents.map((d, i) => `<li class="doc" data-reveal><span class="doc__n">${i + 1}</span>${hex(d.icon)}<h3>${esc(d.title)}</h3><p>${esc(d.text)}</p></li>`).join('')}</ul>`;
}

/* SEO-текст: читабельний «лонгрід», згорнутий за замовчуванням */
function prose(paras) {
  return paras.map((p) => {
    const m = p.match(/^([^:]{3,60}):\s*(.+)$/);
    if (p.trim().endsWith(':') && p.length < 70) return `<h3>${esc(p.trim().replace(/:$/, ''))}</h3>`;
    if (m) return `<p><strong>${esc(m[1])}:</strong> ${esc(m[2])}</p>`;
    return `<p>${esc(p)}</p>`;
  }).join('');
}
function seoText({ title, blocks }) {
  return `<section class="section section--tint seo">
  <div class="container">
    <details class="seo__box">
      <summary><span><span class="eyebrow">Детальніше</span><span class="seo__t">${title}</span></span><span class="seo__more" aria-hidden="true">${icon('chevronDown')}</span></summary>
      <div class="seo__body prose">${blocks.map((b) => `${b.h2 ? `<h2>${esc(b.h2)}</h2>` : ''}${prose(b.p)}`).join('')}</div>
    </details>
  </div>
</section>`;
}

module.exports = {
  plural,
  photo, crumbs, crumbsSchema, faqSchema, pageHero, sectionHead, hex, perksStrip, courseCard, coursesSection, courseLeadName, journeySection,
  theorySection, instructorCard, instructorsSection, carCard, fleetSection, reviewCard, reviewsSection, ratingBadge, statsRow, quizSection,
  branchCard, branchesSection, faqList, faqSection, finalCta, scheduleCards, documentsGrid, seoText, prose, gearLabel,
};
