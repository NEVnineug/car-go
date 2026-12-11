const D = require('./data');
const LOC = require('./locations.json');
const POSTS = require('./posts.json');
const { esc, price, icon, leadForm } = require('./layout');
const C = require('./components');

const PH = D.site.phoneDisplay;
const btnLead = (label, course, extra = '') => `<button class="btn btn--primary btn--lg" type="button" data-lead="${esc(course)}"${extra}>${label} ${icon('arrow')}</button>`;
const btnGhost = (label, href) => `<a class="btn btn--ghost-light btn--lg" href="${href}">${label}</a>`;

const orgSchema = {
  '@context': 'https://schema.org',
  '@type': 'DrivingSchool',
  name: 'Автошкола CarGo',
  url: D.site.url,
  logo: D.site.url + '/assets/img/brand/icon-192x192.png',
  image: D.site.url + '/assets/img/photos/team-instructors.webp',
  telephone: D.site.phone,
  email: D.site.email,
  address: { '@type': 'PostalAddress', streetAddress: 'вул. Академіка Андрія Сахарова, 42', addressLocality: 'Львів', addressCountry: 'UA' },
  geo: { '@type': 'GeoCoordinates', latitude: D.site.geo.lat, longitude: D.site.geo.lng },
  openingHoursSpecification: [{ '@type': 'OpeningHoursSpecification', dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'], opens: '10:00', closes: '18:00' }],
  sameAs: [D.site.social.instagram, D.site.social.facebook, D.site.social.tiktok, D.site.social.telegram],
  areaServed: ['Львів', ...D.locations.filter((l) => l.group === 'region').map((l) => l.name)],
};

/* Цінова картка для бокової колонки героїв */
function priceAside({ label, value, unit, note, course, list = [], cta = 'Записатись' }) {
  return `<div class="pcard">
  <p class="pcard__l">${esc(label)}</p>
  <p class="pcard__v"><span>${esc(value)}</span> ${esc(unit)}</p>
  ${note ? `<p class="pcard__n">${note}</p>` : ''}
  ${list.length ? `<ul class="ticks ticks--light">${list.map((i) => `<li>${icon('check')}${esc(i)}</li>`).join('')}</ul>` : ''}
  <button class="btn btn--cyan btn--block btn--lg" type="button" data-lead="${esc(course)}">${esc(cta)} ${icon('arrow')}</button>
  <a class="pcard__ph" href="tel:${D.site.phone}">${icon('phone')} або зателефонуй: ${PH}</a>
</div>`;
}

/* ================= ГОЛОВНА ================= */
function home() {
  const avatars = ['dziuba-anton', 'gorna-anastasia', 'artym-nazarii', 'herska-orysia'].map((id) => `<img src="/assets/img/people/${id}.webp" width="44" height="55" alt="" loading="lazy">`).join('');
  const body = `
<section class="hero">
  <div class="hero__bg" aria-hidden="true"></div>
  <div class="container hero__grid">
    <div class="hero__content">
      <p class="eyebrow eyebrow--dark">Автошкола CarGo · Львів та область · категорія B</p>
      <h1 class="hero__title">Автошкола у&nbsp;Львові — курси водіїв <span class="hl">без зайвих турбот</span></h1>
      <p class="hero__lead">Теорія офлайн чи онлайн, 40 годин практики з інструктором поруч з домом, авто на механіці чи автоматі. Менеджер супроводжує тебе від заявки до іспиту в сервісному центрі.</p>
      <div class="hero__actions">
        ${btnLead('Записатись на навчання', 'Повний курс (теорія + практика)')}
        <a class="btn btn--ghost-light btn--lg" href="#kalkulyator">${icon('calc')} Розрахувати вартість</a>
      </div>
      <ul class="hero__facts">
        <li><b>88%</b><span>складають іспит з першої спроби</span></li>
        <li><b>4 746</b><span>задоволених клієнтів</span></li>
        <li><b>${D.branches.length}</b><span>філій у Львові та області</span></li>
      </ul>
    </div>
    <div class="hero__media">
      <div class="frame">${C.photo('student-driving', 'Учениця CarGo за кермом навчального авто', { eager: true, sizes: '(min-width: 1024px) 46vw, 100vw' })}</div>
      ${C.ratingBadge('hero__rating')}
      <div class="hero__team">
        <div class="hero__avas">${avatars}</div>
        <p><b>${D.instructors.length} інструктор</b> зі стажем до 36 років</p>
      </div>
      <div class="hero__hex" aria-hidden="true"><b>40</b><span>годин<br>практики</span></div>
    </div>
  </div>
</section>
${C.perksStrip()}
${C.coursesSection()}
${C.journeySection()}
${C.theorySection()}
${C.instructorsSection()}
${C.fleetSection()}
${C.reviewsSection()}
${C.quizSection()}
${C.branchesSection()}
${C.faqSection({ items: [...D.faq.start.slice(0, 2), ...D.faq.price, D.faq.start[2]] })}
${C.finalCta({ source: 'home-final' })}`;
  return {
    path: '/',
    meta: {
      title: 'Автошкола у Львові – курси водіїв CarGo | Теорія онлайн, практика поруч з домом',
      description: 'Автошкола CarGo у Львові та області ✓ Теорія офлайн і онлайн ✓ 40 годин практики з досвідченим інструктором ✓ Механіка чи автомат ✓ Оплата частинами. Телефонуйте ☎ ' + PH,
      image: '/assets/img/photos/student-driving.webp',
      schema: [orgSchema, C.faqSchema([...D.faq.start.slice(0, 2), ...D.faq.price])],
    },
    body,
  };
}

/* ================= ЦІНИ ================= */
function pricing() {
  const cr = [{ label: 'Ціни', href: '/pricing/' }];
  const items = [...D.faq.price, D.faq.start[0], D.faq.start[1]];
  const body = `
${C.pageHero({
    crumbs: cr, eyebrow: 'Ціни 2026',
    title: 'Вартість навчання в автошколі: <span class="hl">ціни на курси</span>',
    lead: 'Демократична вартість теоретичних і практичних занять та зручний графік. Ціна фіксована — без доплат у процесі навчання, з можливістю оплати частинами.',
    actions: `${btnLead('Записатись на навчання', 'Повний курс (теорія + практика)')}<a class="btn btn--ghost-light btn--lg" href="#kalkulyator">${icon('calc')} Розрахувати вартість</a>`,
  })}
${C.coursesSection({ eyebrow: 'Пакети', title: 'Обери курс — <span class="hl">ціна вже фінальна</span>', lead: 'Повний курс — найпопулярніший вибір: теорія та 40 годин практики в одному пакеті.' })}
<section class="section">
  <div class="container narrow">
    ${C.sectionHead({ eyebrow: 'Прайс', title: 'Ціни на навчання водіїв <span class="hl">у 2026 році</span>' })}
    <div class="ptable" role="table" aria-label="Ціни на навчання">
      <div class="ptable__row ptable__row--head" role="row"><span role="columnheader">Послуга</span><span role="columnheader">Ціна</span><span role="columnheader">Тривалість</span><span role="columnheader"><span class="sr">Дія</span></span></div>
      ${D.priceTable.map((r, i) => `<div class="ptable__row" role="row"><span role="cell" class="ptable__name">${esc(r.name)}</span><span role="cell" class="ptable__price">${esc(r.price)}</span><span role="cell" class="ptable__dur">${esc(r.duration)}</span><span role="cell"><button class="ptable__btn" type="button" data-lead="${esc([ 'Теоретичний курс', 'Практичний курс', 'Повний курс (теорія + практика)', 'Приватні уроки водіння', 'Заняття з лектором'][i])}">Записатись ${icon('arrow')}</button></span></div>`).join('')}
    </div>
    <p class="ptable__note">${icon('pin')} Вартість навчання у філіях Львівської області може відрізнятися — уточнюй у менеджера.</p>
  </div>
</section>
<section class="section section--tint">
  <div class="container split">
    <div class="split__media" data-reveal>${C.photo('practice-lot', 'Інструктор CarGo проводить практичне заняття на майданчику', { sizes: '(min-width: 1024px) 45vw, 100vw' })}</div>
    <div class="split__text">
      ${C.sectionHead({ eyebrow: 'Що входить у вартість', title: 'Що належить до <span class="hl">вартості прав</span>' })}
      <div class="prose">
        <p>Ціна навчання в автошколі складається з вартості теоретичного та практичного курсу. Вартість — фіксована, без додаткових платежів. Ти можеш оплатити навчання частинами або одним платежем.</p>
        <p>Наші досвідчені інструктори — справжні професіонали, які викладають теорію та практику цікаво і гарантують комфортні умови навчання на категорію B. А сучасний автопарк робить навчання зручним, легким та цікавим.</p>
      </div>
      <ul class="mini-perks">${D.paymentPerks.map((p) => `<li>${C.hex(p.icon, 'hex--sm')}<div><b>${esc(p.title)}</b><span>${esc(p.text)}</span></div></li>`).join('')}</ul>
    </div>
  </div>
</section>
${C.quizSection()}
${C.faqSection({ items, title: 'Найпоширеніші питання <span class="hl">про вартість</span>' })}
${C.finalCta({ source: 'pricing-final' })}`;
  return {
    path: '/pricing/',
    meta: { title: 'Ціни на курси водіння у Львові 2026 | Автошкола CarGo', description: 'Ціни автошколи CarGo: теоретичний курс — 3 000 грн, практика 40 год — 43 000 грн, повний курс — 44 000 грн. Оплата частинами, −1 000 грн родинам військових. ☎ ' + PH, schema: [C.crumbsSchema(cr), C.faqSchema(items)] },
    body,
  };
}

/* ================= ТЕОРЕТИЧНИЙ КУРС ================= */
function theory() {
  const cr = [{ label: 'Навчання', href: '/pricing/' }, { label: 'Теоретичний курс', href: '/kursi-ta-cini/teoretichnij-kurs/' }];
  const gets = [
    ['laptop', 'Цікаві заняття, доповнені цифровими матеріалами'],
    ['sparkle', 'Лайфхаки та поради для безпечного самостійного водіння'],
    ['shield', 'Якісну підготовку до іспиту в ТСЦ'],
    ['steering', 'Знання, які справді допоможуть стати вправним водієм'],
  ];
  const items = [D.faq.study[0], D.faq.study[5], D.faq.start[2], D.faq.study[6]];
  const body = `
${C.pageHero({
    crumbs: cr, eyebrow: 'Теоретичний курс · онлайн та офлайн',
    title: 'Теоретичний курс водіння <span class="hl">онлайн в CarGo</span>',
    lead: 'Бажаєш скласти іспит з першого разу? Зроби перший крок — записуйся на теоретичний курс. Не типові відповіді на типові запитання, а розуміння логіки ПДР на реальних дорожніх ситуаціях.',
    actions: `${btnLead('Записатись на теорію', 'Теоретичний курс')}${btnGhost('Розклад груп', '#rozklad')}`,
    aside: priceAside({ label: 'Вартість теоретичного курсу', value: '3 000', unit: 'грн', note: 'Тривалість — 2 місяці', course: 'Теоретичний курс', list: ['Офлайн, онлайн або комбіновано', 'Відеозапис кожного заняття', 'Матеріали, медицина, щоденник'] }),
  })}
<section class="section">
  <div class="container">
    ${C.sectionHead({ eyebrow: 'Результат', title: 'З нашими лекторами <span class="hl">ти отримаєш</span>', center: true })}
    <ul class="gets">${gets.map(([i, t]) => `<li data-reveal>${C.hex(i)}<p>${esc(t)}</p></li>`).join('')}</ul>
  </div>
</section>
${C.theorySection({ withPrice: true })}
<section class="section section--tint" id="rozklad">
  <div class="container">
    ${C.sectionHead({ eyebrow: 'Розклад', title: 'Найближчі <span class="hl">групи</span>', lead: 'Обирай зручну локацію та час або навчайся онлайн з будь-якої точки.', action: `<a class="btn btn--ghost" href="/kursi-ta-cini/rozklad/">Повний розклад ${icon('arrow')}</a>` })}
    ${C.scheduleCards()}
  </div>
</section>
${lecturersStrip()}
${C.seoText({ title: 'Все, що треба для вивчення теорії ПДР онлайн — в автошколі CarGo', blocks: [{ p: [
    'Якщо ти мрієш зробити перший крок до отримання посвідчення водія, настав час розпочати вивчення правил дорожнього руху. Записуйся в нашу автошколу на водійські курси онлайн! Теоретичний курс від автошколи CarGo — це змістовно, цікаво, якісно.',
    'Навчання охоплює всі необхідні теми: від прав та обов’язків водіїв до дорожньої розмітки, правил обгону тощо. Окрім того, ми потренуємося проходити офіційні тести ПДР та підготуємо тебе до успішного складання іспиту в сервісному центрі МВС. Наші учні складають теоретичний іспит з першого разу та повністю готові до практичного навчання!',
    'Ти можеш обрати зручний формат навчання — проводимо теоретичні курси онлайн. Онлайн навчання на водія — це чудова можливість опановувати всі важливі теоретичні теми, навіть не виходячи з дому. Зручний формат відеолекцій зі зворотним зв’язком легко поєднувати з будь-яким графіком.',
    'Тож не відкладай на потім — записуйся на курси водіння вже сьогодні! Навчання в автошколі гарантовано буде цікавим, а складання теоретичного іспиту — легким завдяки знанням, які ти отримаєш у нас!',
  ] }] })}
${C.faqSection({ items, title: 'Питання про <span class="hl">теоретичний курс</span>' })}
${C.finalCta({ course: 'Теоретичний курс', source: 'theory-final', title: 'Запишись на теорію — <span class="hl">старт найближчим часом</span>' })}`;
  return { path: '/kursi-ta-cini/teoretichnij-kurs/', meta: { title: 'Теоретичний курс водіння онлайн – Автошкола CarGo', description: 'Теоретичний курс ПДР в автошколі CarGo: офлайн, онлайн у Zoom або комбіновано, відеозаписи занять, підготовка до іспиту в ТСЦ. 3 000 грн, 2 місяці. ☎ ' + PH, schema: [C.crumbsSchema(cr), C.faqSchema(items)] }, body };
}

function lecturersStrip() {
  return `<section class="section">
  <div class="container">
    ${C.sectionHead({ eyebrow: 'Лектори', title: 'Ті, хто зробить <span class="hl">ПДР зрозумілими</span>', lead: 'Не лише знають правила, а й вміють мотивувати, ділитися практичним досвідом і підтримувати на кожному етапі.', action: `<a class="btn btn--ghost" href="/pro-nas/lector/">Про лекторів ${icon('arrow')}</a>` })}
    <ul class="lstrip">${D.lecturers.map((l) => `<li data-reveal><a href="/pro-nas/lector/#${l.id}"><img src="${l.img}" width="440" height="550" alt="Лектор ${esc(l.name)}" loading="lazy"><span class="lstrip__n">${esc(l.name)}</span><span class="lstrip__q">«${esc(l.quote)}»</span></a></li>`).join('')}</ul>
  </div>
</section>`;
}

/* ================= ПРАКТИЧНИЙ КУРС ================= */
function practice() {
  const cr = [{ label: 'Навчання', href: '/pricing/' }, { label: 'Практичний курс', href: '/kursi-ta-cini/praktichnij-kurs/' }];
  const gets = [
    ['steering', '40 практичних занять по 1 годині'],
    ['doc', 'Виготовлення документів для здачі іспитів у СЦ'],
    ['gift', 'Реферальна програма знижок від автошколи'],
    ['wallet', 'Комфортна система оплати та розтермінування'],
    ['headset', 'Підтримка менеджера на всіх етапах'],
    ['calendar', 'Онлайн-запис на заняття'],
    ['shield', 'Здача внутрішнього іспиту'],
    ['pin', 'Вибір авто, інструктора та локації для занять'],
  ];
  const facts = [
    ['від 60', 'хвилин триває одне заняття — тривалість визначаєш з інструктором'],
    ['20–25', 'уроків зазвичай потрібно, щоб пройти 40 обов’язкових годин'],
    ['40', 'годин практики — мінімум за законодавством'],
    [String(D.instructors.length), 'інструктор: обирай за авто, стажем і локацією'],
  ];
  const items = [D.faq.study[2], D.faq.study[3], D.faq.study[1], D.faq.start[3]];
  const body = `
${C.pageHero({
    crumbs: cr, eyebrow: 'Практичний курс · 40 годин',
    title: 'Практичний курс водіння <span class="hl">в CarGo</span>',
    lead: 'Що найважливіше на шляху до прав? Якісний практичний досвід. Професійні інструктори, автомобілі на будь-який смак, індивідуальний підхід та гнучкий графік занять.',
    actions: `${btnLead('Записатись на практику', 'Практичний курс')}${btnGhost('Обрати інструктора', '#instruktory')}`,
    aside: priceAside({ label: 'Вартість практичного курсу', value: '43 000', unit: 'грн', note: '40 годин водіння · оплата частинами', course: 'Практичний курс', list: ['Інструктор та авто на вибір', 'Точка виїзду поруч з домом', 'Внутрішній іспит і документи для СЦ'] }),
  })}
<section class="section">
  <div class="container">
    ${C.sectionHead({ eyebrow: 'Що входить', title: 'Обирай практичний курс <span class="hl">та отримуй</span>', center: true })}
    <ul class="gets gets--4">${gets.map(([i, t]) => `<li data-reveal>${C.hex(i)}<p>${esc(t)}</p></li>`).join('')}</ul>
    <ul class="facts">${facts.map(([v, t]) => `<li data-reveal><b>${v}</b><span>${esc(t)}</span></li>`).join('')}</ul>
  </div>
</section>
${C.instructorsSection()}
${C.fleetSection()}
<section class="section section--tint">
  <div class="container split split--rev">
    <div class="split__media" data-reveal>${C.photo('instructor-in-car', 'Інструктор CarGo пояснює учениці особливості керування', { sizes: '(min-width: 1024px) 45vw, 100vw' })}</div>
    <div class="split__text">
      ${C.sectionHead({ eyebrow: 'Програма практики', title: 'Чого ти навчишся <span class="hl">за кермом</span>' })}
      <ul class="ticks ticks--lg">
        <li>${icon('check')}Водити в умовах міста, дотримуватися швидкісного режиму</li>
        <li>${icon('check')}Паркуватися та виконувати різноманітні маневри</li>
        <li>${icon('check')}Безпечно проходити повороти — від положення рук на кермі до техніки</li>
        <li>${icon('check')}Швидко реагувати на непередбачувані ситуації на дорозі</li>
        <li>${icon('check')}Почуватися впевнено навіть у складних умовах</li>
      </ul>
      <button class="btn btn--primary btn--lg" type="button" data-lead="Практичний курс">Записатись на практику ${icon('arrow')}</button>
    </div>
  </div>
</section>
${C.seoText({ title: 'Практичні заняття з водіння — програма практики від автошколи CarGo', blocks: [{ p: [
    'Більшості студентів CarGo не терпиться перейти від теорії до практики! Практичні заняття з водіння — мабуть, найцікавіша частина навчання. Саме на уроках водіння ти отримуєш реальні навички керування транспортним засобом: водиш в умовах міста, паркуєшся, виконуєш маневри, дотримуєшся швидкісного режиму та багато іншого.',
    'Практичні заняття проводять досвідчені інструктори — справжні профі, які знають, як знайти підхід до кожного учня. Програма охоплює всі необхідні теми, тож ти можеш бути впевнений в отриманні навичок для впевненості на дорозі.',
    'Одне заняття триває від 60 хвилин — тривалість ти визначаєш з інструктором спільно. Щоб отримати 40 обов’язкових годин практики, навчитися водити в умовах шаленого міського руху та підготуватися до іспиту, нашим студентам зазвичай необхідно 20–25 уроків водіння.',
    'Ти самостійно обираєш час занять, враховуючи свій розклад. Інструктори в CarGo завжди готові підтримати та дати цінні поради, а наші авто оснащені сучасними системами безпеки, що забезпечує комфорт та захист під час навчання.',
    'Завершивши курси водіння, ти не тільки знатимеш ПДР, а й відчуватимеш себе впевнено за кермом і будеш готовим до будь-яких викликів на дорозі.',
  ] }] })}
${C.faqSection({ items, title: 'Питання про <span class="hl">практичний курс</span>' })}
${C.finalCta({ course: 'Практичний курс', source: 'practice-final', title: 'Готовий сісти <span class="hl">за кермо?</span>' })}`;
  return { path: '/kursi-ta-cini/praktichnij-kurs/', meta: { title: 'Практичні заняття з водіння у Львові – Автошкола CarGo', description: 'Практичний курс водіння CarGo: 40 годин з інструктором, вибір авто (механіка чи автомат) і точки виїзду поруч з домом, внутрішній іспит. 43 000 грн, частинами. ☎ ' + PH, schema: [C.crumbsSchema(cr), C.faqSchema(items)] }, body };
}

/* ================= ПРИВАТНІ УРОКИ ================= */
function privateLessons() {
  const cr = [{ label: 'Навчання', href: '/pricing/' }, { label: 'Приватні уроки', href: '/kursi-ta-cini/privatni-uroki-vodinnya/' }];
  const adv = [['pin', 'Локації для виїзду з кожного району Львова'], ['car', 'Комфортні авто'], ['wallet', 'Готівковий та безготівковий розрахунок'], ['calendar', 'Гнучкий графік занять']];
  const steps = ['Обирай коробку передач', 'Здійснюй оплату мінімум за 2 години водіння', 'Обери зручну локацію для виїзду', 'Очікуй на дзвінок інструктора', 'Плануй заняття у зручний час', 'Кермуй у своє задоволення за бажаними маршрутами'];
  const items = [D.faq.study[4], { q: 'Скільки коштують приватні уроки водіння у Львові?', a: 'Вартість індивідуальних занять з інструктором — 950 грн/год. Оплата — мінімум за 2 години водіння, готівкою або безготівково.' }, D.faq.study[2]];
  const body = `
${C.pageHero({
    crumbs: cr, eyebrow: 'Для тих, хто вже має права',
    title: 'Приватні уроки <span class="hl">водіння</span>',
    lead: 'Відновити навички, освоїти нове авто чи складний маршрут — з інструктором, який стане надійним порадником. Можна навіть на власному авто.',
    actions: `${btnLead('Записатись на урок', 'Приватні уроки водіння')}${btnGhost('Обрати інструктора', '#instruktory')}`,
    aside: priceAside({ label: 'Вартість заняття', value: '950', unit: 'грн / год', note: 'Оплата мінімум за 2 години водіння', course: 'Приватні уроки водіння', list: adv.map((a) => a[1]) }),
  })}
<section class="section">
  <div class="container">
    ${C.sectionHead({ eyebrow: 'Як це працює', title: 'Шість кроків до <span class="hl">впевненого водіння</span>', center: true })}
    <ol class="steps6">${steps.map((s, i) => `<li data-reveal><span>${String(i + 1).padStart(2, '0')}</span><p>${esc(s)}</p></li>`).join('')}</ol>
  </div>
</section>
${C.instructorsSection({ title: 'Інструктори <span class="hl">для приватних уроків</span>' })}
${C.fleetSection()}
${C.faqSection({ items, title: 'Питання про <span class="hl">приватні уроки</span>' })}
${C.finalCta({ course: 'Приватні уроки водіння', source: 'private-final', title: 'Запишись на <span class="hl">приватний урок</span>' })}`;
  return { path: '/kursi-ta-cini/privatni-uroki-vodinnya/', meta: { title: 'Приватні уроки водіння у Львові – Автошкола CarGo', description: 'Приватні уроки водіння у Львові: 950 грн/год, інструктор поруч з домом, механіка чи автомат, можна на власному авто. Гнучкий графік. ☎ ' + PH, schema: [C.crumbsSchema(cr), C.faqSchema(items)] }, body };
}

/* ================= РОЗКЛАД ================= */
function schedulePage() {
  const cr = [{ label: 'Навчання', href: '/pricing/' }, { label: 'Розклад груп', href: '/kursi-ta-cini/rozklad/' }];
  const body = `
${C.pageHero({ crumbs: cr, eyebrow: 'Розклад', title: 'Розклад груп <span class="hl">теоретичного курсу</span>', lead: 'Обирай локацію, дні та час, що підходять саме тобі. Кількість місць у групах обмежена — бронюй заздалегідь.', actions: btnLead('Забронювати місце', 'Теоретичний курс') })}
<section class="section section--tint">
  <div class="container">${C.scheduleCards()}
    <p class="note">${icon('sparkle')} Дати стартів та кількість місць оновлюються. Менеджер підтвердить актуальний розклад під час дзвінка.</p>
  </div>
</section>
${C.theorySection()}
${lecturersStrip()}
${C.finalCta({ course: 'Теоретичний курс', source: 'schedule-final', title: 'Забронюй місце <span class="hl">у групі</span>' })}`;
  return { path: '/kursi-ta-cini/rozklad/', meta: { title: 'Розклад груп – Автошкола CarGo', description: 'Розклад занять теоретичного курсу в автошколі CarGo: групи на Липинського, 58 та Сахарова, 42, онлайн-формат. Бронюй місце. ☎ ' + PH, schema: [C.crumbsSchema(cr)] }, body };
}

/* ================= ДОКУМЕНТИ ================= */
function documentsPage() {
  const cr = [{ label: 'Навчання', href: '/pricing/' }, { label: 'Документи', href: '/kursi-ta-cini/dokumenti/' }];
  const body = `
${C.pageHero({ crumbs: cr, eyebrow: 'Документи', title: 'Документи <span class="hl">для навчання</span>', lead: 'Ми дбаємо не лише про знання та навички, а й про те, щоб ти отримав документи про завершення навчання. Для цього потрібно лише кілька документів.', actions: btnLead('Записатись на навчання', 'Повний курс (теорія + практика)') })}
<section class="section">
  <div class="container">
    ${C.sectionHead({ eyebrow: 'Чекліст', title: 'Що підготувати <span class="hl">для запису</span>', lead: 'Для старту достатньо копії паспорта та ІПН — медичну довідку можна донести.', center: true })}
    ${C.documentsGrid()}
    <div class="callout" data-reveal>
      ${C.hex('med')}
      <div><h3>Де знайти медичну довідку 083/о?</h3><p>Медична довідка форми 083/о є обов’язковою для оформлення посвідчення водія. Її можна принести впродовж першого тижня навчання. Якщо маєш питання — звертайся до менеджера.</p></div>
      <a class="btn btn--primary" href="tel:${D.site.phone}">${icon('phone')} Зв’язатися з менеджером</a>
    </div>
  </div>
</section>
${C.journeySection({ cta: false })}
${C.finalCta({ source: 'docs-final' })}`;
  return { path: '/kursi-ta-cini/dokumenti/', meta: { title: 'Документи в автошколу – CarGo', description: 'Які документи потрібні для навчання в автошколі CarGo: паспорт, ІПН, медична довідка 083/о, дві фотографії 3×4. Довідку можна принести впродовж першого тижня. ☎ ' + PH, schema: [C.crumbsSchema(cr)] }, body };
}

/* ================= ПРО НАС ================= */
function about() {
  const cr = [{ label: 'Про нас', href: '/pro-nas/' }];
  const adv = [
    ['Індивідуальний підхід', 'Ми розуміємо унікальність кожного учня та забезпечуємо увагу й підтримку досвідчених фахівців на кожному етапі навчання.'],
    ['Сучасні підходи до навчання', 'Використовуючи передові методи, ми робимо навчання водінню ефективним та цікавим.'],
    ['Гнучкі графіки', 'Цінуємо твій час, тому пропонуємо гнучкі графіки та навчання онлайн — легко адаптувати під свій розклад.'],
    ['Безпека та комфорт', 'Сучасний автопарк створює безпечне та комфортне середовище під час навчання.'],
    ['Ефективна підготовка до іспитів', 'Не лише знання, а й підготовка до успішного складання державних іспитів.'],
  ];
  const body = `
${C.pageHero({ crumbs: cr, eyebrow: 'Про автошколу', title: 'Ми — сучасна автошкола <span class="hl">CarGo</span>', lead: 'Вже 3 роки поспіль ми навчаємо водіїв, які зараз впевнено намотують кілометри українськими дорогами. Команда CarGo — це енергійність, величезний досвід та турбота про кожного учня.', actions: btnLead('Записатись на навчання', 'Повний курс (теорія + практика)'), media: `<div class="frame frame--sm">${C.photo('team-instructors', 'Команда інструкторів CarGo біля навчальних авто', { eager: true, sizes: '(min-width: 1024px) 45vw, 100vw' })}</div>` })}
<section class="section">
  <div class="container">
    ${C.sectionHead({ eyebrow: 'CarGo у цифрах', title: 'Результати, якими <span class="hl">ми пишаємося</span>', center: true })}
    ${C.statsRow('stats--big')}
  </div>
</section>
<section class="section section--tint">
  <div class="container">
    ${C.sectionHead({ eyebrow: 'Команда', title: 'Наша <span class="hl">команда</span>', lead: 'Лектори, які пояснюють ПДР на реальних кейсах, та інструктори, з якими зникає страх перед дорогою.' })}
    <div class="teams">
      <a class="team" href="/pro-nas/lector/" data-reveal>${C.photo('team-lecturers', 'Лектори автошколи CarGo', { sizes: '(min-width: 768px) 50vw, 100vw' })}<span class="team__t">Лектори <small>${D.lecturers.length} викладачів ПДР</small></span>${icon('arrowUpRight', 'team__i')}</a>
      <a class="team" href="/pro-nas/instructor/" data-reveal>${C.photo('team-instructors-2', 'Інструктори автошколи CarGo', { sizes: '(min-width: 768px) 50vw, 100vw' })}<span class="team__t">Інструктори <small>${D.instructors.length} інструктор у Львові та області</small></span>${icon('arrowUpRight', 'team__i')}</a>
    </div>
  </div>
</section>
<section class="section">
  <div class="container split">
    <div class="split__media" data-reveal>${C.photo('practice-lot', 'Практичне заняття на майданчику', { sizes: '(min-width: 1024px) 45vw, 100vw' })}</div>
    <div class="split__text">
      ${C.sectionHead({ eyebrow: 'Переваги', title: 'Чому обирають <span class="hl">CarGo</span>' })}
      <ol class="numlist">${adv.map(([t, s]) => `<li><b>${esc(t)}</b><span>${esc(s)}</span></li>`).join('')}</ol>
    </div>
  </div>
</section>
${C.fleetSection()}
${C.reviewsSection({ list: D.reviews.slice(0, 3) })}
${C.branchesSection()}
${C.finalCta({ source: 'about-final' })}`;
  return { path: '/pro-nas/', meta: { title: 'Про нас | Автошкола CarGo', description: 'Автошкола CarGo: 3 роки досвіду, 4 746 задоволених клієнтів, 88% складених іспитів з першої спроби. Лектори, інструктори та автопарк. ☎ ' + PH, schema: [C.crumbsSchema(cr), orgSchema] }, body };
}

/* ================= ЛЕКТОРИ ================= */
function lecturersPage() {
  const cr = [{ label: 'Про нас', href: '/pro-nas/' }, { label: 'Лектори', href: '/pro-nas/lector/' }];
  const body = `
${C.pageHero({ crumbs: cr, eyebrow: 'Лектори', title: 'Наші <span class="hl">лектори</span>', lead: 'Вони не лише володіють глибокими знаннями ПДР, а й мають унікальну здатність мотивувати, демонструвати практичний досвід та підтримувати учнів на кожному етапі. Дружня атмосфера та індивідуальний підхід роблять навчання ефективним, захопливим і безпечним.', actions: btnLead('Записатись на теорію', 'Теоретичний курс'), media: `<div class="frame frame--sm">${C.photo('team-lecturers', 'Лектори автошколи CarGo', { eager: true, sizes: '(min-width: 1024px) 45vw, 100vw' })}</div>` })}
<section class="section">
  <div class="container">
    <ul class="lects">${D.lecturers.map((l) => `<li class="lect" id="${l.id}" data-reveal>
      <div class="lect__img"><img src="${l.img}" width="440" height="550" alt="Лектор ${esc(l.name)}" loading="lazy" decoding="async"></div>
      <div class="lect__body">
        <h2 class="lect__name">${esc(l.name)}</h2>
        <p class="lect__quote">${icon('quote')}${esc(l.quote)}</p>
        <p class="lect__bio">${esc(l.bio)}</p>
        <button class="btn btn--primary" type="button" data-lead="Заняття з лектором" data-lead-title="Індивідуальне заняття: ${esc(l.name)}" data-lead-note="Лектор: ${esc(l.name)}">Замовити заняття · 750 грн / 1,5 год</button>
      </div>
    </li>`).join('')}</ul>
  </div>
</section>
${C.theorySection()}
${C.finalCta({ course: 'Теоретичний курс', source: 'lecturers-final' })}`;
  return { path: '/pro-nas/lector/', meta: { title: 'Лектори автошколи CarGo', description: 'Лектори CarGo пояснюють ПДР на реальних дорожніх кейсах. Теорія офлайн та онлайн, індивідуальні заняття з лектором — 750 грн за 1,5 год. ☎ ' + PH, schema: [C.crumbsSchema(cr)] }, body };
}

/* ================= ІНСТРУКТОРИ ================= */
function instructorsPage() {
  const cr = [{ label: 'Про нас', href: '/pro-nas/' }, { label: 'Інструктори', href: '/pro-nas/instructor/' }];
  const items = [
    { q: 'Скільки коштують приватні уроки водіння у Львові?', a: 'Вартість індивідуальних занять з інструктором — 950 грн/год.' },
    { q: 'Скільки практичних занять в автошколі?', a: 'За актуальними правилами потрібно пройти 40 годин практики, перш ніж здавати на права. Тривалість одного заняття може бути різною: 1 година, 1,5 години, 2 години. Перед іспитом у сервісному центрі необхідно скласти внутрішній іспит в автошколі.' },
    D.faq.study[3],
  ];
  const body = `
${C.pageHero({ crumbs: cr, eyebrow: 'Інструктори', title: 'Інструктори з водіння <span class="hl">у Львові та області</span>', lead: 'З ними ти забудеш про страх чи невпевненість за кермом: інструктори допоможуть опанувати всі навички практичного водіння та стануть надійними провідниками впродовж усього навчання.', actions: btnLead('Записатись на практику', 'Практичний курс') })}
<section class="section" id="spysok">
  <div class="container">
    <div class="toolbar" data-reveal>
      <label class="search">${icon('search')}<span class="sr">Пошук за районом, орієнтиром чи авто</span><input type="search" placeholder="Район, орієнтир або авто — напр. «Сихів», «Tesla»" data-search-input="all-instr"></label>
      <div class="chips" role="group" aria-label="Коробка передач" data-filter-group="all-instr"><button class="chip is-on" type="button" data-filter="all" aria-pressed="true">Усі</button><button class="chip" type="button" data-filter="mt" aria-pressed="false">Механіка</button><button class="chip" type="button" data-filter="at" aria-pressed="false">Автомат</button></div>
      <p class="toolbar__count" aria-live="polite">Знайдено: <span data-count-for="all-instr">${D.instructors.length}</span></p>
    </div>
    <div class="igrid" data-filter-scope="all-instr">${D.instructors.map((i) => C.instructorCard(i)).join('')}</div>
    <div class="empty" data-empty-for="all-instr" hidden><p>За цим запитом інструкторів не знайдено.</p><button class="btn btn--primary" type="button" data-lead="Практичний курс" data-lead-title="Підберемо інструктора під твою локацію">Підібрати інструктора з менеджером</button></div>
  </div>
</section>
<section class="section section--tint">
  <div class="container split">
    <div class="split__media" data-reveal>${C.photo('instructor-lesson', 'Практичне заняття з інструктором', { sizes: '(min-width: 1024px) 45vw, 100vw' })}</div>
    <div class="split__text">
      ${C.sectionHead({ eyebrow: 'Чому з нами легко', title: 'Чому варто обрати <span class="hl">інструктора CarGo</span>' })}
      <ol class="numlist">
        <li><b>Зручний графік навчання</b><span>З інструктором легко домовитися про дату та час занять — графік під твої університет, роботу й родину.</span></li>
        <li><b>Авто на автоматі та механіці</b><span>Кожна машина оснащена всім необхідним для навчання, зокрема додатковими педалями.</span></li>
        <li><b>Індивідуальний підхід</b><span>Кожен автоінструктор має великий стаж роботи з різними учнями і знає, як навчити водити без стресу.</span></li>
        <li><b>Вигідні ціни</b><span>Доступна цінова політика та зручні способи оплати, зокрема розтермінування платежів.</span></li>
      </ol>
    </div>
  </div>
</section>
${C.seoText({ title: 'Потрібен інструктор з водіння у Львові? Чекаємо в CarGo', blocks: [{ p: [
    'Практичні заняття з водіння — саме те, чого найбільше чекаєш під час навчання в автошколі. Але перші виїзди на майданчик, а потім — на дорогу, викликають справжнє хвилювання. Львів — місто з великим трафіком… Відкинь сумніви! Автоінструктор CarGo допоможе опанувати навички водіння легко, швидко, професійно.',
    'Наша програма практичних занять побудована за сучасними стандартами, автомобілі оснащені спеціально для навчання, а інструктори знають, як знайти підхід до кожного учня.',
    'На цій сторінці зібрана коротка інформація про всіх інструкторів: досвід, автомобіль, на якому проводитимуться заняття, та локація, де можлива зустріч з інструктором.',
    'Автоінструктори CarGo навчать впевнено їздити по місту, паркуватися, виконувати безпечний обгін та інші маневри в умовах завантажених доріг Львова. Ми зробимо все можливе, щоб вже з перших занять ти почав опановувати водійську майстерність і був повністю готовим до практичного іспиту.',
  ] }] })}
${C.faqSection({ items, title: 'Питання про <span class="hl">практичні заняття</span>' })}
${C.finalCta({ course: 'Практичний курс', source: 'instructors-final', title: 'Запишись до <span class="hl">свого інструктора</span>' })}`;
  return { path: '/pro-nas/instructor/', meta: { title: 'Інструктори з водіння у Львові – Автошкола CarGo', description: `${D.instructors.length} ${C.plural(D.instructors.length, 'інструктор', 'інструктори', 'інструкторів')} CarGo у Львові та області: стаж, навчальне авто (механіка чи автомат) та точка виїзду. Обирай інструктора поруч з домом. ☎ ` + PH, schema: [C.crumbsSchema(cr), C.faqSchema(items)] }, body };
}

/* ================= АВТОПАРК ================= */
function fleetPage() {
  const cr = [{ label: 'Про нас', href: '/pro-nas/' }, { label: 'Автопарк', href: '/pro-nas/car-park/' }];
  const body = `
${C.pageHero({ crumbs: cr, eyebrow: 'Автопарк', title: 'Наш <span class="hl">автопарк</span>', lead: 'Відчуй справжній комфорт на сучасних навчальних авто. Твоя безпека для нас — найголовніше. Обирай автомобіль за смаком та потребами, а про все інше потурбується команда CarGo.', actions: btnLead('Обрати авто та записатись', 'Практичний курс'), media: `<div class="frame frame--sm">${C.photo('fleet-lineup', 'Навчальні авто CarGo та інструктори', { eager: true, sizes: '(min-width: 1024px) 45vw, 100vw' })}</div>` })}
<section class="section">
  <div class="container">
    <div class="toolbar" data-reveal>
      <div class="chips" role="group" aria-label="Коробка передач" data-filter-group="cars"><button class="chip is-on" type="button" data-filter="all" aria-pressed="true">Усі авто</button><button class="chip" type="button" data-filter="mt" aria-pressed="false">Механіка</button><button class="chip" type="button" data-filter="at" aria-pressed="false">Автомат</button></div>
      <p class="toolbar__count" aria-live="polite"><span data-count-for="cars">${D.cars.length}</span> авто</p>
    </div>
    <div class="cgrid" data-filter-scope="cars">${D.cars.map(C.carCard).join('')}</div>
  </div>
</section>
${C.finalCta({ course: 'Практичний курс', source: 'fleet-final', title: 'Обери авто — <span class="hl">ми підберемо інструктора</span>' })}`;
  return { path: '/pro-nas/car-park/', meta: { title: 'Наш автопарк – Автошкола CarGo', description: `Автопарк автошколи CarGo: ${D.cars.length} навчальних авто на механіці та автоматі — Toyota Corolla, Tesla Model 3, BMW 118d, Peugeot та інші. ☎ ` + PH, schema: [C.crumbsSchema(cr)] }, body };
}

/* ================= FAQ ================= */
function faqPage() {
  const cr = [{ label: 'Про нас', href: '/pro-nas/' }, { label: 'Питання та відповіді', href: '/pro-nas/faq/' }];
  const groups = [['start', 'Запис і терміни'], ['price', 'Ціни та оплата'], ['study', 'Навчання']];
  const all = [...D.faq.start, ...D.faq.price, ...D.faq.study];
  const body = `
${C.pageHero({ crumbs: cr, eyebrow: 'FAQ', title: 'Найпоширеніші питання <span class="hl">та відповіді</span>', lead: 'Зібрали відповіді на питання, які найчастіше ставлять майбутні водії. Не знайшов свого — запитай менеджера.', actions: `<div class="chips chips--dark">${groups.map(([k, l]) => `<a class="chip chip--link" href="#${k}">${l}</a>`).join('')}</div>` })}
<section class="section">
  <div class="container faqp">
    ${groups.map(([k, l]) => `<div class="faqp__group" id="${k}"><h2 class="faqp__h">${l}</h2>${C.faqList(D.faq[k])}</div>`).join('')}
  </div>
</section>
${C.finalCta({ source: 'faq-final', title: 'Залишились <span class="hl">запитання?</span>', lead: 'Залиш контакти — менеджер зателефонує та проконсультує безкоштовно.' })}`;
  return { path: '/pro-nas/faq/', meta: { title: 'Популярні питання про автошколу – CarGo', description: 'Відповіді на найпоширеніші запитання про навчання в автошколі CarGo: терміни, ціни, оплата частинами, формати теорії, практика 40 годин. ☎ ' + PH, schema: [C.crumbsSchema(cr), C.faqSchema(all)] }, body };
}

/* ================= ВІДГУКИ ================= */
function reviewsPage() {
  const cr = [{ label: 'Про нас', href: '/pro-nas/' }, { label: 'Відгуки', href: '/pro-nas/vidguki/' }];
  const body = `
${C.pageHero({ crumbs: cr, eyebrow: 'Відгуки', title: 'Відгуки про <span class="hl">автошколу CarGo</span>', lead: `${D.rating.label} — на основі ${D.rating.count} відгуків у Google. Читай, що кажуть учні, і переконайся сам.`, actions: `${C.ratingBadge('gbadge--dark')}` })}
<section class="section">
  <div class="container">
    ${C.statsRow()}
    <div class="reviews__grid reviews__grid--all">${D.reviews.map(C.reviewCard).join('')}</div>
    <div class="reviews__foot"><a class="btn btn--ghost" href="${D.site.googleMaps}" target="_blank" rel="noopener">Усі відгуки в Google ${icon('arrowUpRight')}</a></div>
  </div>
</section>
<section class="section section--tint">
  <div class="container split">
    <div class="split__text">
      ${C.sectionHead({ eyebrow: 'Навчався в CarGo?', title: 'Залиш <span class="hl">свій відгук</span>', lead: 'Нам важливо знати твою думку — подякуй інструктору чи підкажи, що покращити.' })}
      <a class="btn btn--primary btn--lg" href="${D.site.googleMaps}" target="_blank" rel="noopener">Залишити відгук у Google ${icon('arrowUpRight')}</a>
    </div>
    <form class="form card-form" novalidate data-lead-form data-source="review">
      <p class="card-form__t">Або напиши нам напряму</p>
      <div class="field field--area"><textarea class="field__in" id="r-text" name="message" rows="4" placeholder=" " required minlength="5" maxlength="2000"></textarea><label for="r-text">Хочу подякувати колективу CarGo та інструктору…</label><span class="field__err" aria-live="polite"></span></div>
      <div class="field"><input class="field__in" id="r-name" name="name" type="text" placeholder=" " required minlength="2" maxlength="60" autocomplete="given-name"><label for="r-name">Ім’я</label><span class="field__err" aria-live="polite"></span></div>
      <div class="field"><input class="field__in" id="r-phone" name="phone" type="tel" inputmode="tel" placeholder=" " required data-phone autocomplete="tel"><label for="r-phone">Телефон</label><span class="field__err" aria-live="polite"></span></div>
      <input type="hidden" name="course" value="Відгук">
      <input class="hp" type="text" name="website" tabindex="-1" autocomplete="off" aria-hidden="true">
      <button class="btn btn--primary btn--block btn--lg" type="submit"><span>Надіслати відгук</span>${icon('arrow')}</button>
      <p class="form__note">${icon('shield')} Ми не передаємо ваші дані третім особам.</p>
    </form>
  </div>
</section>
${C.finalCta({ source: 'reviews-final' })}`;
  return { path: '/pro-nas/vidguki/', meta: { title: 'Відгуки про автошколу CarGo', description: `Відгуки учнів про автошколу CarGo: «${D.rating.label}» на основі ${D.rating.count} відгуків у Google. 88% складених іспитів з першої спроби. ☎ ` + PH, schema: [C.crumbsSchema(cr)] }, body };
}

/* ================= СЕРТИФІКАТИ ================= */
function certificatesPage() {
  const cr = [{ label: 'Про нас', href: '/pro-nas/' }, { label: 'Подарункові сертифікати', href: '/pro-nas/podarunkovi-sertifikati/' }];
  const body = `
${C.pageHero({ crumbs: cr, eyebrow: 'Подарунок, який змінює життя', title: 'Подарункові <span class="hl">сертифікати</span>', lead: 'Наближається свято, а ти досі вагаєшся з подарунком? Сертифікат на навчання в CarGo — корисний і практичний подарунок та можливість здійснити мрію близької людини.', actions: btnLead('Замовити сертифікат', 'Подарунковий сертифікат'), media: `<div class="frame frame--sm frame--sq"><img src="/assets/img/photos/gift-certificates.webp" srcset="/assets/img/photos/gift-certificates-720.webp 720w, /assets/img/photos/gift-certificates.webp 1400w" sizes="(min-width: 1024px) 40vw, 100vw" width="1400" height="1400" alt="Подарункові сертифікати CarGo" fetchpriority="high"></div>` })}
<section class="section">
  <div class="container">
    ${C.sectionHead({ eyebrow: 'Обери номінал', title: 'Чотири сертифікати — <span class="hl">для будь-якої мрії</span>', center: true })}
    <div class="certs">${D.certificates.map((c) => `<article class="cert" data-reveal>
      <div class="cert__img"><img src="${c.img}" width="520" height="345" alt="Сертифікат: ${esc(c.title)}" loading="lazy" decoding="async"></div>
      <div class="cert__body">
        <p class="cert__tag">${esc(c.tag)}</p>
        <h3 class="cert__t">${esc(c.title)}</h3>
        <p class="cert__p"><span>${price(c.price)}</span> грн</p>
        <p class="cert__s">${esc(c.text)}</p>
        <button class="btn btn--primary btn--block" type="button" data-lead="Подарунковий сертифікат" data-lead-title="Сертифікат: ${esc(c.title)}" data-lead-note="Сертифікат: ${esc(c.title)} (${price(c.price)} грн)">Придбати</button>
      </div>
    </article>`).join('')}</div>
  </div>
</section>
${C.finalCta({ course: 'Подарунковий сертифікат', source: 'certs-final', title: 'Подаруй <span class="hl">свободу пересування</span>', lead: 'Залиш контакти — менеджер допоможе обрати сертифікат і розповість, як його отримати.' })}`;
  return { path: '/pro-nas/podarunkovi-sertifikati/', meta: { title: 'Подарункові сертифікати – Автошкола CarGo', description: 'Подарункові сертифікати CarGo: теоретичний курс — 3 000 грн, 5 занять — 4 750 грн, 10 занять — 9 500 грн, повний курс — 44 000 грн. ☎ ' + PH, schema: [C.crumbsSchema(cr)] }, body };
}

/* ================= КОНТАКТИ ================= */
function contacts() {
  const cr = [{ label: 'Контакти', href: '/contact-us/' }];
  const s = D.site.social;
  const body = `
${C.pageHero({ crumbs: cr, eyebrow: 'Контакти', title: 'Контакти <span class="hl">CarGo</span>', lead: 'Залишились запитання? Ми завжди готові відповісти! Телефонуй, пиши в месенджери чи соцмережі — отримаєш детальну консультацію менеджера.', actions: btnLead('Замовити дзвінок', 'Консультація — ще не визначився(лась)') })}
<section class="section">
  <div class="container contacts">
    <div class="contacts__cards">
      <a class="ccontact" href="tel:${D.site.phone}" data-reveal>${C.hex('phone')}<span><small>Телефон</small><b>${PH}</b></span></a>
      <a class="ccontact" href="mailto:${D.site.email}" data-reveal>${C.hex('mail')}<span><small>Email</small><b>${D.site.email}</b></span></a>
      <div class="ccontact" data-reveal>${C.hex('pin')}<span><small>Головний офіс</small><b>${esc(D.site.address)}</b></span></div>
      <div class="ccontact" data-reveal>${C.hex('clock')}<span><small>Графік роботи</small><b>${D.site.hours.map((h) => `${h.days}: ${h.time}`).join('<br>')}</b></span></div>
      <div class="ccontact ccontact--soc" data-reveal><span><small>Месенджери та соцмережі</small></span>
        <div class="msgs"><a href="${s.telegram}" target="_blank" rel="noopener">${icon('telegram')} Telegram</a><a href="${s.viber}">${icon('viber')} Viber</a><a href="${s.instagram}" target="_blank" rel="noopener">${icon('instagram')} Instagram</a><a href="${s.facebook}" target="_blank" rel="noopener">${icon('facebook')} Facebook</a><a href="${s.tiktok}" target="_blank" rel="noopener">${icon('tiktok')} TikTok</a></div>
      </div>
    </div>
    <div class="map" data-map="${esc(D.site.mapEmbed)}">
      <img src="/assets/img/branches/lviv-sakharova.webp" width="560" height="420" alt="" loading="lazy" aria-hidden="true">
      <div class="map__ov"><p><b>Автошкола CarGo</b>${esc(D.site.address)}</p><button class="btn btn--primary" type="button" data-map-load>${icon('pin')} Показати карту</button><a class="btn btn--light" href="${D.site.googleMaps}" target="_blank" rel="noopener">${icon('route')} Маршрут</a></div>
    </div>
  </div>
</section>
${C.branchesSection({ title: 'Наші <span class="hl">філії</span>' })}
${C.finalCta({ source: 'contacts-final', course: 'Консультація — ще не визначився(лась)' })}`;
  return { path: '/contact-us/', meta: { title: 'Контакти автошколи CarGo – Львів, вул. Сахарова, 42', description: 'Контакти автошколи CarGo: м. Львів, вул. Академіка Андрія Сахарова, 42. Пн–Пт 10:00–18:00. Телефонуйте ☎ ' + PH + ' або пишіть у Telegram та Viber.', schema: [C.crumbsSchema(cr), orgSchema] }, body };
}

/* ================= БЛОГ ================= */
const postUrl = (p) => `/${p.slug}/`;
function postCard(p) {
  return `<article class="post" data-reveal><a href="${postUrl(p)}">
  <div class="post__img"><img src="/assets/img/blog/${p.img}-640.webp" width="640" height="360" alt="${esc(p.title)}" loading="lazy" decoding="async"></div>
  <div class="post__body"><time class="post__date">${p.date}</time><h3 class="post__t">${esc(p.title)}</h3><span class="post__more">Читати ${icon('arrow')}</span></div>
</a></article>`;
}
function blog() {
  const cr = [{ label: 'Блог', href: '/blog/' }];
  const body = `
${C.pageHero({ crumbs: cr, eyebrow: 'Блог', title: 'Корисне для <span class="hl">майбутніх водіїв</span>', lead: 'Про права, іспити, штрафи та вибір коробки передач — простою мовою.' })}
<section class="section">
  <div class="container"><div class="posts">${POSTS.map(postCard).join('')}</div></div>
</section>
${C.finalCta({ source: 'blog-final' })}`;
  return { path: '/blog/', meta: { title: 'Блог автошколи CarGo – корисне для водіїв', description: 'Блог автошколи CarGo: як здати на права, категорії посвідчень, штрафи за водіння без прав, механіка чи автомат.', schema: [C.crumbsSchema(cr)] }, body };
}
function posts() {
  return POSTS.map((p) => {
    const cr = [{ label: 'Блог', href: '/blog/' }, { label: p.title, href: postUrl(p) }];
    const others = POSTS.filter((o) => o.slug !== p.slug).slice(0, 3);
    const desc = p.description || p.html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 155) + '…';
    const body = `
${C.pageHero({ crumbs: cr, eyebrow: `Блог · ${p.date}`, title: esc(p.title), variant: 'post' })}
<section class="section article-sec">
  <div class="container article">
    <article class="article__main">
      <img class="article__img" src="/assets/img/blog/${p.img}.webp" srcset="/assets/img/blog/${p.img}-640.webp 640w, /assets/img/blog/${p.img}.webp 1200w" sizes="(min-width: 1024px) 760px, 100vw" width="1200" height="675" alt="${esc(p.title)}" fetchpriority="high">
      <div class="prose">${p.html}</div>
    </article>
    <aside class="article__aside">
      <div class="pcard pcard--light">
        <p class="pcard__l">Готовий почати?</p>
        <p class="pcard__t">Повний курс: теорія + 40 годин практики</p>
        <p class="pcard__v"><span>44 000</span> грн</p>
        <p class="pcard__n">Можна оплатити частинами</p>
        <button class="btn btn--primary btn--block" type="button" data-lead="Повний курс (теорія + практика)">Записатись ${icon('arrow')}</button>
        <a class="pcard__ph" href="tel:${D.site.phone}">${icon('phone')} ${PH}</a>
      </div>
    </aside>
  </div>
</section>
<section class="section section--tint">
  <div class="container">${C.sectionHead({ eyebrow: 'Читай також', title: 'Інші <span class="hl">статті</span>' })}<div class="posts">${others.map(postCard).join('')}</div></div>
</section>
${C.finalCta({ source: 'post-final' })}`;
    const schema = [C.crumbsSchema(cr), { '@context': 'https://schema.org', '@type': 'BlogPosting', headline: p.title, image: D.site.url + `/assets/img/blog/${p.img}.webp`, datePublished: p.date.split('.').reverse().join('-'), author: { '@type': 'Organization', name: 'Автошкола CarGo' }, publisher: { '@type': 'Organization', name: 'Автошкола CarGo' } }];
    return { path: postUrl(p), meta: { title: `${p.title} – блог CarGo`, description: desc, image: `/assets/img/blog/${p.img}.webp`, schema }, body };
  });
}

/* ================= ФІЛІЇ / РАЙОНИ ================= */
function locationPages() {
  return D.locations.map((l) => {
    const src = LOC[l.slug];
    const cr = [{ label: 'Філії', href: '/contact-us/#filii' }, { label: l.name, href: `/${l.slug}/` }];
    const branch = l.branch ? D.branches.find((b) => b.id === l.branch) : null;
    const local = l.match.length ? D.instructors.filter((i) => l.match.some((m) => i.location.includes(m))) : [];
    const instr = local.length >= 1 ? local : D.instructors.filter((i) => !i.location.startsWith('Філія')).slice(0, 12);
    const h1 = src.h1.replace(/\s*[–—-]\s*/, ' — ').replace(/\s+/g, ' ').trim();
    const titleHtml = h1.includes(' — ') ? h1.replace(/ — (.*)$/, ' — <span class="hl">$1</span>') : h1.replace(/(CarGo)$/, '<span class="hl">$1</span>');
    const aside = branch
      ? `<div class="loc-card"><img src="${branch.img}" width="560" height="420" alt="Філія CarGo у місті ${esc(l.name)}" fetchpriority="high"><div class="loc-card__b"><p class="loc-card__k">${icon('pin')} Філія CarGo</p><p class="loc-card__a">м. ${esc(branch.city)}, ${esc(branch.address)}</p><a class="btn btn--light btn--sm" href="${branch.map}" target="_blank" rel="noopener">${icon('route')} Прокласти маршрут</a></div></div>`
      : `<div class="loc-card loc-card--text"><div class="loc-card__b">${l.point ? `<p class="loc-card__k">${icon('pin')} Точка виїзду інструктора</p><p class="loc-card__a">${esc(l.point)}</p>` : `<p class="loc-card__k">${icon('pin')} Навчання ${esc(l.where)}</p><p class="loc-card__a">Інструктори виїжджають з точок у всіх районах Львова</p>`}<p class="loc-card__k loc-card__k--2">${icon('users')} Головний офіс</p><p class="loc-card__a loc-card__a--s">м. Львів, вул. Сахарова, 42</p><a class="btn btn--light btn--sm" href="${D.site.googleMaps}" target="_blank" rel="noopener">${icon('route')} Маршрут до офісу</a></div></div>`;
    const faqItems = src.faq.map((f) => ({ q: f.q, a: f.a }));
    const region = l.group === 'region';
    const coursesBlock = region
      ? `<section class="section section--tint" id="kursy"><div class="container">
          ${C.sectionHead({ eyebrow: 'Курси', title: `Курси водіння <span class="hl">${esc(l.where)}</span>`, lead: 'Повний курс, окремо теорія чи практика — менеджер розповість про вартість і графік навчання у філії.', center: true })}
          <div class="ccards ccards--plain">${['theory', 'full', 'practice'].map((id) => { const c = D.courses.find((x) => x.id === id); return `<article class="ccard${c.featured ? ' ccard--feat' : ''}" data-reveal>${c.badge ? `<p class="ccard__badge">${icon('sparkle')} ${esc(c.badge)}</p>` : ''}<header class="ccard__head"><h3 class="ccard__name">${esc(c.name)}</h3><p class="ccard__short">${esc(c.short)}</p></header><ul class="ticks">${c.includes.map((i) => `<li>${icon('check')}${esc(i)}</li>`).join('')}</ul><div class="ccard__foot"><button class="btn ${c.featured ? 'btn--cyan' : 'btn--primary'} btn--block" type="button" data-lead="${esc(C.courseLeadName(c.id))}" data-lead-note="Філія: ${esc(l.name)}">Дізнатися ціну у філії</button></div></article>`; }).join('')}</div>
          <ul class="paybar">${D.paymentPerks.slice(0, 3).map((p) => `<li>${icon(p.icon)}<span><b>${esc(p.title)}</b> ${esc(p.text)}</span></li>`).join('')}</ul>
        </div></section>`
      : C.coursesSection({ title: `Курси водіння <span class="hl">${esc(l.where)}</span>` });
    const body = `
${C.pageHero({ crumbs: cr, eyebrow: `Автошкола CarGo · ${esc(l.name)}`, title: titleHtml, lead: esc(src.intro.slice(0, 2).join(' ')), actions: `${btnLead('Записатись на навчання', 'Повний курс (теорія + практика)', ` data-lead-note="Філія: ${esc(l.name)}"`)}<a class="btn btn--ghost-light btn--lg" href="tel:${D.site.phone}">${icon('phone')} ${PH}</a>`, aside })}
${C.perksStrip()}
${coursesBlock}
${C.instructorsSection({ list: instr, title: local.length ? `Інструктори <span class="hl">${esc(l.where)}</span>` : 'Обирай інструктора <span class="hl">поруч з домом</span>', lead: local.length ? `Інструктори, які проводять заняття ${l.where}: авто, стаж і точка виїзду.` : undefined })}
${C.journeySection()}
${C.reviewsSection({ list: D.reviews.slice(0, 3) })}
${C.seoText({ title: `Автошкола CarGo ${esc(l.where)}`, blocks: [{ p: src.intro.slice(2) }, ...src.sections.filter((s) => !/Стань впевненим водієм/.test(s.h2)).map((s) => ({ h2: s.h2.trim().replace(/:$/, ''), p: s.p }))] })}
${faqItems.length ? C.faqSection({ items: faqItems, title: `Питання про навчання <span class="hl">${esc(l.where)}</span>`, id: 'faq' }) : ''}
${C.branchesSection({ title: 'Усі філії <span class="hl">CarGo</span>' })}
${C.finalCta({ source: `loc-${l.slug}`, title: `Запишись на курси <span class="hl">${esc(l.where)}</span>` })}`;
    const schema = [C.crumbsSchema(cr)];
    if (faqItems.length) schema.push(C.faqSchema(faqItems));
    if (branch) schema.push({ ...orgSchema, name: `Автошкола CarGo — ${l.name}`, address: { '@type': 'PostalAddress', streetAddress: branch.address, addressLocality: branch.city, addressCountry: 'UA' }, geo: undefined });
    return { path: `/${l.slug}/`, meta: { title: l.title, description: l.description, image: branch ? branch.img : '/assets/img/photos/student-driving.webp', schema }, body };
  });
}

/* ================= 404 ================= */
function notFound() {
  const body = `
${C.pageHero({ eyebrow: 'Помилка 404', title: 'Схоже, ти <span class="hl">з’їхав з маршруту</span>', lead: 'Такої сторінки немає. Повертайся на головну або обери потрібний розділ.', actions: `<a class="btn btn--primary btn--lg" href="/">На головну ${icon('arrow')}</a><a class="btn btn--ghost-light btn--lg" href="/pricing/">Ціни на курси</a>` })}
${C.coursesSection()}`;
  return { path: '/404.html', file: '404.html', meta: { title: 'Сторінку не знайдено – Автошкола CarGo', description: 'Сторінку не знайдено.', noindex: true }, body };
}

module.exports = () => [
  home(), pricing(), theory(), practice(), privateLessons(), schedulePage(), documentsPage(), about(), lecturersPage(), instructorsPage(),
  fleetPage(), faqPage(), reviewsPage(), certificatesPage(), contacts(), blog(), ...posts(), ...locationPages(), notFound(),
];
