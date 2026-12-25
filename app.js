/* Mahmoud Karam Photography — Interactive Editorial Portfolio
 * Zero external runtime dependencies; works on GitHub Pages, local server, or file://
 */

const mainEl = document.getElementById('main')
const lightbox = document.getElementById('lightbox')
const lightboxImg = document.getElementById('lightbox-img')
const lightboxCount = document.getElementById('lightbox-count')
const lightboxCaption = document.getElementById('lightbox-caption')
const langBtn = document.getElementById('lang-toggle')
const themeBtn = document.getElementById('theme-toggle')
const waFab = document.getElementById('wa-fab')
const themeMeta = document.querySelector('meta[name="theme-color"]')
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)')

let lang = document.documentElement.lang === 'ar' ? 'ar' : 'en'
let currentSlide = 0
let stackIndex = 0
let activeFilter = 'all'
let currentPage = 'work'
let currentSeriesId = SERIES[0].id
let caseOrigin = 'work'
let lightboxItems = []
let lightboxPos = 0
let stampIdx = 0

let labState = {
  ratio: '4 / 5',
  grade: 'natural',
  contrast: 100,
  brightness: 100,
}

const savedDraft = {
  name: '',
  type: 'wedding',
  note: '',
}

const t = () => I18N[lang]
const num = (n) => String(n).padStart(2, '0')
const escapeHtml = (s) =>
  String(s)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')

const photoById = (id) => PHOTOS.find((p) => p.id === id)
const photosForCat = (cat) => (cat === 'all' ? PHOTOS : PHOTOS.filter((p) => p.cat === cat))
const arrowLeftSvg =
  '<svg class="dir-flip" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M15 6l-6 6 6 6"/></svg>'
const arrowRightSvg =
  '<svg class="dir-flip" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>'
const gridIconSvg =
  '<svg width="15" height="15" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d="M0 0h7v7H0zM9 0h7v7H9zM0 9h7v7H0zM9 9h7v7H9z"/></svg>'

const STAMPS = [
  `<svg viewBox="0 0 80 80" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
    <rect x="6" y="6" width="68" height="68" rx="4" stroke-dasharray="5 3"/>
    <circle cx="40" cy="40" r="16"/>
    <circle cx="40" cy="40" r="5" fill="currentColor"/>
    <text x="40" y="69" text-anchor="middle" font-size="9" font-family="Archivo, sans-serif" fill="currentColor" stroke="none" font-weight="700">MK · CAIRO</text>
  </svg>`,
  `<svg viewBox="0 0 80 80" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
    <circle cx="40" cy="40" r="33" stroke-dasharray="4 3"/>
    <path d="M22 46l10-14 8 10 6-7 12 11z" fill="currentColor" stroke="none"/>
    <circle cx="52" cy="27" r="4" fill="currentColor" stroke="none"/>
    <text x="40" y="63" text-anchor="middle" font-size="9" font-family="Archivo, sans-serif" fill="currentColor" stroke="none" font-weight="700">35MM</text>
  </svg>`,
  `<svg viewBox="0 0 80 80" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
    <rect x="8" y="16" width="64" height="48" rx="5"/>
    <path d="M27 16l4-6h18l4 6"/>
    <circle cx="40" cy="41" r="12"/>
    <circle cx="58" cy="27" r="2.5" fill="currentColor" stroke="none"/>
  </svg>`,
]

function buildWaUrl(sessionType, name = '', note = '') {
  const dict = t()
  const opt = dict.sessionOptions.find((o) => o.value === sessionType) || dict.sessionOptions[0]
  let message
  if (lang === 'ar') {
    const greeting = name ? `أهلاً محمود، أنا ${name}.` : 'أهلاً محمود،'
    message = `${greeting} عايز أحجز جلسة ${opt.waText}.`
    if (note) message += `\n${note}`
  } else {
    const greeting = name ? `Hi Mahmoud, I’m ${name}.` : 'Hi Mahmoud,'
    message = `${greeting} I’d like to book a ${opt.waText} session.`
    if (note) message += `\n${note}`
  }
  return `https://wa.me/${CONTACT.phoneRaw}?text=${encodeURIComponent(message)}`
}

function gradeFilterCss(grade, contrast, brightness) {
  const base = `contrast(${contrast}%) brightness(${brightness}%)`
  switch (grade) {
    case 'olive':
      return `${base} sepia(18%) saturate(92%) hue-rotate(8deg)`
    case 'mono':
      return `${base} grayscale(100%)`
    case 'sepia':
      return `${base} sepia(48%) saturate(85%)`
    default:
      return base
  }
}

/* ─── Chrome & Global UI Sync ─── */
function syncThemeChrome() {
  const isLight = document.documentElement.dataset.theme === 'light'
  themeMeta.content = isLight ? '#f8f5ec' : '#121210'
  themeBtn.setAttribute('aria-label', t().themeSwitchLabel)
}

function syncLangChrome() {
  const dict = t()
  document.documentElement.lang = lang
  document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr'
  langBtn.textContent = lang === 'ar' ? 'EN' : 'ع'
  langBtn.setAttribute('aria-label', dict.langSwitchLabel)
  waFab.setAttribute('aria-label', dict.waFabLabel)
  waFab.href = buildWaUrl('wedding')
  lightbox.setAttribute('aria-label', dict.lightboxLabel)
  document.getElementById('lightbox-close').setAttribute('aria-label', dict.closeLabel)
  document.getElementById('lightbox-prev').setAttribute('aria-label', dict.prevPhoto)
  document.getElementById('lightbox-next').setAttribute('aria-label', dict.nextPhoto)

  document.querySelectorAll('[data-i18n]').forEach((el) => {
    const key = el.dataset.i18n
    if (typeof dict[key] === 'string') el.textContent = dict[key]
  })
  syncThemeChrome()
}

function updateCairoClock() {
  const clockEl = document.getElementById('cairo-time')
  const face = document.querySelector('.clock-face')
  if (!clockEl || !face) return
  try {
    const now = new Date()
    const timeText = now.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
      timeZone: 'Africa/Cairo',
    })
    clockEl.textContent = timeText
    const parts = new Intl.DateTimeFormat('en-US', {
      hour: 'numeric',
      minute: 'numeric',
      hour12: false,
      timeZone: 'Africa/Cairo',
    }).formatToParts(now)
    const h = Number(parts.find((p) => p.type === 'hour')?.value || 0) % 12
    const m = Number(parts.find((p) => p.type === 'minute')?.value || 0)
    face.style.setProperty('--hr-deg', `${h * 30 + m / 2}deg`)
    face.style.setProperty('--min-deg', `${m * 6}deg`)
  } catch {
    clockEl.textContent = 'Cairo'
  }
}

/* ─── Route Renderers ─── */
function renderWorkView() {
  const dict = t()
  const active = SERIES[currentSlide]
  const heroPhoto = photoById(active.hero)
  const count = photosForCat(active.cat).length

  return `
    <section class="showcase" aria-label="${escapeHtml(dict.inFrameTitle)}">
      <div class="slide-stage">
        <a class="slide-link" href="#case/${active.id}" id="hero-slide">
          <img
            class="slide-img-in"
            src="${heroPhoto.full}"
            alt="${escapeHtml(heroPhoto.alt[lang])}"
            style="object-position:${active.coverPos}"
            fetchpriority="high"
          />
          <div class="slide-overlay">
            <div>
              <div class="slide-kicker">
                <span>${escapeHtml(active.role[lang])}</span>
                <span aria-hidden="true">·</span>
                <span class="tabular">${count} ${escapeHtml(dict.shotsLabel)}</span>
                <span aria-hidden="true">·</span>
                <span class="tabular">${active.year}</span>
              </div>
              <h1 class="slide-title">${escapeHtml(active.title[lang])}</h1>
            </div>
            <span class="slide-action">${escapeHtml(dict.viewSeries)} ↗</span>
          </div>
        </a>
      </div>

      <div class="showcase-controls">
        <div class="ctrl-left">
          <a href="#index">${gridIconSvg} <span>${escapeHtml(dict.navArchive)}</span></a>
          <button type="button" id="explore-btn">${escapeHtml(dict.exploreDown)}</button>
        </div>

        <div class="filmstrip">
          <button type="button" class="arrow-btn" data-slide-dir="-1" aria-label="${escapeHtml(dict.prevSeries)}">
            ${arrowLeftSvg}
          </button>
          ${SERIES.map((s, i) => {
            const thumbPhoto = photoById(s.hero)
            return `
              <button
                type="button"
                class="thumb-btn"
                data-slide-idx="${i}"
                aria-pressed="${i === currentSlide}"
                aria-label="${escapeHtml(s.title[lang])}"
              >
                <img src="${thumbPhoto.thumb}" alt="" style="object-position:${s.coverPos}" />
              </button>
            `
          }).join('')}
          <button type="button" class="arrow-btn" data-slide-dir="1" aria-label="${escapeHtml(dict.nextSeries)}">
            ${arrowRightSvg}
          </button>
        </div>

        <div class="counter tabular">
          <strong id="slide-now">${num(currentSlide + 1)}</strong>
          <span class="counter-bar"><i id="slide-bar" style="--progress:${(currentSlide + 1) / SERIES.length}"></i></span>
          <span>${num(SERIES.length)}</span>
        </div>
      </div>
    </section>

    <section class="spread" id="intro-spread">
      <div class="container intro-grid">
        <div>
          <span class="kicker">${escapeHtml(dict.introKicker)}</span>
          <h2 class="display-h2">${escapeHtml(dict.introHeading)}</h2>
          <p class="lead-p">${escapeHtml(dict.introBody)}</p>
          <p class="lead-p">${escapeHtml(dict.introGear)}</p>
          <div class="intro-actions">
            <a class="btn btn-primary" href="#book">${escapeHtml(dict.aboutBookCta)}</a>
            <a class="text-link" href="#about">${escapeHtml(dict.introCta)} ↗</a>
          </div>
        </div>
        <a href="#about" class="portrait-tilt" aria-label="${escapeHtml(dict.aboutTitle)}">
          <img
            src="${MAHMOUD_PORTRAIT.thumb}"
            width="${MAHMOUD_PORTRAIT.w}"
            height="${MAHMOUD_PORTRAIT.h}"
            alt="${escapeHtml(MAHMOUD_PORTRAIT.alt[lang])}"
            loading="lazy"
          />
        </a>
      </div>
    </section>

    <section class="spread">
      <div class="container">
        <div class="section-head">
          <div>
            <h2 class="display-h2">${escapeHtml(dict.inFrameTitle)}</h2>
          </div>
          <div class="section-meta">
            <span>${escapeHtml(dict.inFrameMeta)}</span>
            <a class="text-link" href="#index">${escapeHtml(dict.seeArchive)} ↗</a>
          </div>
        </div>

        <div class="series-bento">
          ${SERIES.map((s, idx) => {
            const p = photoById(s.hero)
            const total = photosForCat(s.cat).length
            return `
              <a href="#case/${s.id}" class="series-card">
                <div class="series-media">
                  <img
                    src="${p.thumb}"
                    alt="${escapeHtml(p.alt[lang])}"
                    style="object-position:${s.coverPos}"
                    loading="lazy"
                  />
                </div>
                <div class="series-row">
                  <h3>${escapeHtml(s.title[lang])}</h3>
                  <span class="tabular">${num(idx + 1)} · ${total} ${escapeHtml(dict.shotsLabel)}</span>
                </div>
                <p>${escapeHtml(s.lead[lang])}</p>
              </a>
            `
          }).join('')}
        </div>
      </div>
    </section>

    <section class="spread">
      <div class="container stack-spread">
        <div class="card-stack" id="photo-stack">
          ${STACK_IDS.map((id, i) => {
            const p = photoById(id)
            const pos = (i - stackIndex + STACK_IDS.length) % STACK_IDS.length
            return `
              <button
                type="button"
                class="stack-card"
                data-stack-flip
                style="--pos:${pos}"
                ${i === stackIndex ? '' : 'inert'}
                aria-label="${escapeHtml(p.title[lang])}"
              >
                <img src="${p.thumb}" alt="${escapeHtml(p.alt[lang])}" style="object-position:${p.pos}" loading="lazy" />
              </button>
            `
          }).join('')}
        </div>

        <div>
          <span class="kicker">${escapeHtml(dict.stackKicker)}</span>
          <h2 class="display-h2">${escapeHtml(dict.stackHeading)}</h2>
          <p class="lead-p">${escapeHtml(dict.stackBody)}</p>
          <div class="stack-controls">
            <button type="button" class="arrow-btn" data-stack-flip aria-label="${escapeHtml(dict.nextPhoto)}">
              ${arrowRightSvg}
            </button>
            <span class="stack-status tabular" id="stack-status">
              ${num(stackIndex + 1)} / ${num(STACK_IDS.length)} · ${escapeHtml(photoById(STACK_IDS[stackIndex]).title[lang])}
            </span>
          </div>
          <div class="intro-actions">
            <a class="text-link" href="#index">${escapeHtml(dict.stackLink)} ↗</a>
          </div>
        </div>
      </div>
    </section>

    <section class="invite-spread">
      <div class="container">
        <div class="invite-meta">
          <span>${escapeHtml(dict.inviteKicker)}</span>
          <span>${escapeHtml(dict.invitePlace)}</span>
        </div>
        <a class="invite-cta-big" href="#book">${escapeHtml(dict.inviteHeading)} ↗</a>
        <div class="invite-bottom">
          <a class="btn btn-primary" href="${buildWaUrl('wedding')}" target="_blank" rel="noopener">
            ${escapeHtml(dict.inviteCta)}
          </a>
          <a class="text-link" href="${CONTACT.instagramUrl}" target="_blank" rel="noopener">
            ${escapeHtml(CONTACT.instagramHandle)} ↗
          </a>
        </div>
      </div>
    </section>
  `
}

function renderArchiveView() {
  const dict = t()
  const filters = [
    { id: 'all', label: dict.allFilter },
    ...SERIES.map((s) => ({ id: s.cat, label: s.title[lang] })),
  ]

  return `
    <div class="container">
      <div class="page-head">
        <span class="kicker">${escapeHtml(dict.inFrameMeta)}</span>
        <h1 class="page-title">${escapeHtml(dict.archiveTitle)}</h1>
        <p class="lead-p">${escapeHtml(dict.archiveSub)}</p>
      </div>

      <div class="filter-bar" role="group" aria-label="${escapeHtml(dict.archiveTitle)}">
        ${filters
          .map(
            (f) => `
              <button
                type="button"
                class="filter-btn"
                data-filter="${f.id}"
                aria-pressed="${activeFilter === f.id}"
              >
                ${escapeHtml(f.label)}
              </button>
            `,
          )
          .join('')}
      </div>

      <div class="archive-grid" id="archive-grid">
        ${PHOTOS.map(
          (p) => `
            <button
              type="button"
              class="shot-card"
              data-photo-id="${p.id}"
              data-cat="${p.cat}"
              ${activeFilter !== 'all' && p.cat !== activeFilter ? 'hidden' : ''}
              aria-label="${escapeHtml(p.alt[lang])}"
            >
              <img
                src="${p.thumb}"
                width="${p.w}"
                height="${p.h}"
                alt="${escapeHtml(p.alt[lang])}"
                style="object-position:${p.pos}"
                loading="lazy"
              />
              <span class="shot-caption">
                <strong>${escapeHtml(p.title[lang])}</strong>
                <span>${escapeHtml(SERIES.find((s) => s.cat === p.cat).title[lang])}</span>
              </span>
            </button>
          `,
        ).join('')}
      </div>
    </div>
  `
}

function renderCaseView(series) {
  const dict = t()
  const idx = SERIES.findIndex((s) => s.id === series.id)
  const nextSeries = SERIES[(idx + 1) % SERIES.length]
  const seriesPhotos = photosForCat(series.cat)
  const heroPhoto = photoById(series.hero)
  const filterCss = gradeFilterCss(labState.grade, labState.contrast, labState.brightness)
  const waSession = series.cat === 'wedding' ? 'wedding' : series.cat === 'portrait' ? 'portrait' : series.cat === 'children' ? 'children' : 'occasion'

  return `
    <article class="container">
      <div class="case-topbar">
        <a href="#${caseOrigin === 'index' ? 'index' : 'work'}">
          ${arrowLeftSvg}
          <span>${escapeHtml(caseOrigin === 'index' ? dict.returnToArchive : dict.returnToWork)}</span>
        </a>
        <span class="tabular">${series.year} · ${seriesPhotos.length} ${escapeHtml(dict.shotsLabel)}</span>
      </div>

      <div class="case-hero">
        <span class="kicker">${escapeHtml(series.role[lang])}</span>
        <h1 class="page-title">${escapeHtml(series.title[lang])}</h1>
        <p class="lead-p">${escapeHtml(series.lead[lang])}</p>

        <button
          type="button"
          class="case-hero-media"
          data-case-zoom="${heroPhoto.id}"
          aria-label="${escapeHtml(heroPhoto.alt[lang])}"
        >
          <img
            src="${heroPhoto.full}"
            alt="${escapeHtml(heroPhoto.alt[lang])}"
            style="object-position:${series.coverPos}"
            fetchpriority="high"
          />
          <span class="zoom-badge" aria-hidden="true">+</span>
        </button>
      </div>

      <nav class="chapter-nav" aria-label="${escapeHtml(series.title[lang])}">
        <button type="button" data-jump="case-story" aria-pressed="true">${escapeHtml(dict.seriesChapters[0])}</button>
        <button type="button" data-jump="case-frames">${escapeHtml(dict.seriesChapters[1])}</button>
        <button type="button" data-jump="case-lab">${escapeHtml(dict.seriesChapters[2])}</button>
        <a href="${buildWaUrl(waSession)}" target="_blank" rel="noopener">${escapeHtml(dict.seriesChapters[3])} ↗</a>
      </nav>

      <section class="case-story-grid" id="case-story">
        <div>
          <h2 class="display-h2">${escapeHtml(series.title[lang])}</h2>
          <p class="lead-p">${escapeHtml(series.story[lang])}</p>
        </div>
        <dl class="case-facts">
          <div>
            <dt>${escapeHtml(dict.archiveTitle)}</dt>
            <dd class="tabular">${seriesPhotos.length} ${escapeHtml(dict.shotsLabel)}</dd>
          </div>
          <div>
            <dt>${lang === 'ar' ? 'التغطية' : 'Role'}</dt>
            <dd>${escapeHtml(series.role[lang])}</dd>
          </div>
          <div>
            <dt>${lang === 'ar' ? 'العام' : 'Year'}</dt>
            <dd class="tabular">${series.year}</dd>
          </div>
          <div>
            <dt>${lang === 'ar' ? 'ملاحظات' : 'Setup'}</dt>
            <dd>${escapeHtml(series.note[lang])}</dd>
          </div>
        </dl>
      </section>

      <section class="case-gallery" id="case-frames">
        <h2 class="display-h2">${escapeHtml(dict.seriesChapters[1])}</h2>
        <div class="case-gallery-grid">
          ${seriesPhotos
            .map(
              (p) => `
                <button
                  type="button"
                  class="case-photo-btn"
                  data-case-zoom="${p.id}"
                  aria-label="${escapeHtml(p.alt[lang])}"
                >
                  <img
                    src="${p.thumb}"
                    alt="${escapeHtml(p.alt[lang])}"
                    style="object-position:${p.pos}"
                    loading="lazy"
                  />
                  <span class="shot-caption">
                    <strong>${escapeHtml(p.title[lang])}</strong>
                    <span>${escapeHtml(p.caption[lang])}</span>
                  </span>
                </button>
              `,
            )
            .join('')}
        </div>
      </section>

      <section class="tone-lab" id="case-lab">
        <div>
          <span class="kicker">${escapeHtml(dict.labKicker)}</span>
          <h2 class="display-h2">${escapeHtml(dict.labHeading)}</h2>
          <p class="lead-p">${escapeHtml(dict.labNote)}</p>

          <div class="lab-controls">
            <div>
              <span class="lab-group-label">${escapeHtml(dict.ratioLabel)}</span>
              <div class="seg-row">
                ${[
                  { v: '4 / 5', l: '4:5' },
                  { v: '1 / 1', l: '1:1' },
                  { v: '3 / 2', l: '3:2' },
                ]
                  .map(
                    (r) => `
                      <button type="button" class="seg-btn" data-lab-ratio="${r.v}" aria-pressed="${labState.ratio === r.v}">
                        ${r.l}
                      </button>
                    `,
                  )
                  .join('')}
              </div>
            </div>

            <div>
              <span class="lab-group-label">${escapeHtml(dict.gradeLabel)}</span>
              <div class="seg-row">
                ${['natural', 'olive', 'mono', 'sepia']
                  .map(
                    (g) => `
                      <button type="button" class="seg-btn" data-lab-grade="${g}" aria-pressed="${labState.grade === g}">
                        ${escapeHtml(dict.grades[g])}
                      </button>
                    `,
                  )
                  .join('')}
              </div>
            </div>

            <div>
              <label class="range-label" for="lab-contrast">
                <span>${escapeHtml(dict.contrastLabel)}</span>
                <span class="tabular" id="lab-contrast-val">${labState.contrast}%</span>
              </label>
              <input class="range-input" id="lab-contrast" type="range" min="80" max="135" value="${labState.contrast}" />
            </div>

            <div>
              <label class="range-label" for="lab-brightness">
                <span>${escapeHtml(dict.exposureLabel)}</span>
                <span class="tabular" id="lab-brightness-val">${labState.brightness}%</span>
              </label>
              <input class="range-input" id="lab-brightness" type="range" min="80" max="125" value="${labState.brightness}" />
            </div>

            <div>
              <button type="button" class="btn" id="lab-reset">${escapeHtml(dict.resetLabel)}</button>
            </div>
          </div>
        </div>

        <div class="lab-stage">
          <div class="lab-frame" id="lab-frame" style="--lab-ratio:${labState.ratio}">
            <img
              id="lab-img"
              src="${heroPhoto.thumb}"
              alt="${escapeHtml(heroPhoto.alt[lang])}"
              style="object-position:${series.coverPos};--lab-filter:${filterCss}"
            />
          </div>
        </div>
      </section>

      <section class="case-next">
        <a href="#case/${nextSeries.id}" class="case-next-link">
          <span>${escapeHtml(dict.upNext)} ↗</span>
          <strong>${escapeHtml(nextSeries.title[lang])}</strong>
        </a>
        <a class="btn btn-primary" href="${buildWaUrl(waSession)}" target="_blank" rel="noopener">
          ${escapeHtml(dict.bookThisSeries)}
        </a>
      </section>
    </article>
  `
}

function renderAboutView() {
  const dict = t()
  return `
    <div class="container">
      <section class="about-grid">
        <div class="about-photo">
          <img
            src="${MAHMOUD_PORTRAIT.full}"
            width="${MAHMOUD_PORTRAIT.w}"
            height="${MAHMOUD_PORTRAIT.h}"
            alt="${escapeHtml(MAHMOUD_PORTRAIT.alt[lang])}"
            fetchpriority="high"
          />
        </div>
        <div>
          <span class="kicker">${escapeHtml(dict.introKicker)}</span>
          <h1 class="page-title">${escapeHtml(dict.aboutTitle)}</h1>
          <p class="lead-p">${escapeHtml(dict.aboutLead)}</p>
          <p class="lead-p">${escapeHtml(dict.aboutP1)}</p>
          <p class="lead-p">${escapeHtml(dict.aboutP2)}</p>
          <div class="intro-actions">
            <a class="btn btn-primary" href="#book">${escapeHtml(dict.aboutBookCta)}</a>
            <a class="btn" href="${CONTACT.instagramUrl}" target="_blank" rel="noopener">
              ${escapeHtml(dict.aboutFollow)}
            </a>
          </div>
        </div>
      </section>

      <section class="spread">
        <h2 class="display-h2">${escapeHtml(dict.gearTitle)}</h2>
        <div class="gear-grid">
          ${dict.gearItems
            .map(
              (item) => `
                <div class="gear-item">
                  <span class="gear-num tabular">${item.num}</span>
                  <h3>${escapeHtml(item.title)}</h3>
                  <p>${escapeHtml(item.note)}</p>
                </div>
              `,
            )
            .join('')}
        </div>
      </section>

      <section class="faq-section">
        <h2 class="display-h2">${escapeHtml(dict.faqTitle)}</h2>
        <div class="faq-list">
          ${dict.faqs
            .map(
              (item) => `
                <details>
                  <summary>${escapeHtml(item.q)}</summary>
                  <p>${escapeHtml(item.a)}</p>
                </details>
              `,
            )
            .join('')}
        </div>
      </section>
    </div>
  `
}

function renderBookView() {
  const dict = t()
  return `
    <div class="container">
      <div class="page-head">
        <span class="kicker">${escapeHtml(dict.inviteKicker)}</span>
        <h1 class="page-title">${escapeHtml(dict.bookTitle)}</h1>
        <p class="lead-p">${escapeHtml(dict.bookSub)}</p>

        <ol class="steps-grid">
          ${dict.steps
            .map(
              (step, i) => `
                <li class="step-item">
                  <span class="step-num tabular">${num(i + 1)}</span>
                  <h3>${escapeHtml(step.title)}</h3>
                  <p>${escapeHtml(step.note)}</p>
                </li>
              `,
            )
            .join('')}
        </ol>
      </div>

      <section class="book-layout" id="book-section">
        <div>
          <span class="kicker">${escapeHtml(dict.quickPickTitle)}</span>
          <h2 class="display-h2">${escapeHtml(dict.inviteHeading)}</h2>
          <div class="quick-wa">
            ${dict.sessionOptions
              .map(
                (opt, i) => `
                  <a
                    class="btn ${i === 0 ? 'btn-primary' : ''}"
                    href="${buildWaUrl(opt.value)}"
                    target="_blank"
                    rel="noopener"
                  >
                    ${escapeHtml(opt.label)}
                  </a>
                `,
              )
              .join('')}
          </div>

          <div class="direct-contact">
            <a class="phone-display tabular" href="https://wa.me/${CONTACT.phoneRaw}" target="_blank" rel="noopener">
              <bdi dir="ltr">${CONTACT.phoneDisplay}</bdi>
            </a>
            <div class="intro-actions" style="margin-top:0.25rem">
              <button type="button" class="text-link" id="copy-phone-btn">${escapeHtml(dict.copyPhone)}</button>
              <a class="text-link" href="${CONTACT.instagramUrl}" target="_blank" rel="noopener">
                ${escapeHtml(CONTACT.instagramHandle)} ↗
              </a>
            </div>
            <p class="status-msg" id="phone-status" role="status"></p>
          </div>
        </div>

        <form class="postcard" id="booking-form">
          <div class="postcard-head">
            <h2>${escapeHtml(dict.postcardTitle)}</h2>
            <button type="button" class="stamp-btn" id="stamp-btn" aria-label="${escapeHtml(dict.stampLabel)}">
              ${STAMPS[stampIdx]}
            </button>
          </div>

          <label class="form-field">
            <span>${escapeHtml(dict.fieldName)}</span>
            <input
              type="text"
              name="sender"
              maxlength="70"
              autocomplete="name"
              placeholder="${escapeHtml(dict.fieldNamePlaceholder)}"
              value="${escapeHtml(savedDraft.name)}"
            />
          </label>

          <label class="form-field">
            <span>${escapeHtml(dict.fieldType)}</span>
            <select name="type">
              ${dict.sessionOptions
                .map(
                  (opt) => `
                    <option value="${opt.value}" ${savedDraft.type === opt.value ? 'selected' : ''}>
                      ${escapeHtml(opt.label)}
                    </option>
                  `,
                )
                .join('')}
            </select>
          </label>

          <label class="form-field">
            <span>${escapeHtml(dict.fieldNote)}</span>
            <textarea
              name="note"
              rows="3"
              maxlength="600"
              placeholder="${escapeHtml(dict.fieldNotePlaceholder)}"
            >${escapeHtml(savedDraft.note)}</textarea>
          </label>

          <div class="postcard-actions">
            <button type="submit" class="btn btn-primary">${escapeHtml(dict.submitWa)} ↗</button>
            <button type="button" class="btn" id="copy-draft-btn">${escapeHtml(dict.copyDraft)}</button>
          </div>
          <p class="status-msg" id="form-status" role="status"></p>
        </form>
      </section>

      <section class="faq-section">
        <h2 class="display-h2">${escapeHtml(dict.faqTitle)}</h2>
        <div class="faq-list">
          ${dict.faqs
            .map(
              (item) => `
                <details>
                  <summary>${escapeHtml(item.q)}</summary>
                  <p>${escapeHtml(item.a)}</p>
                </details>
              `,
            )
            .join('')}
        </div>
      </section>
    </div>
  `
}

/* ─── Routing & State Updates ─── */
function updateSlide(nextIdx) {
  currentSlide = (nextIdx + SERIES.length) % SERIES.length
  const s = SERIES[currentSlide]
  const p = photoById(s.hero)
  const dict = t()
  const link = document.getElementById('hero-slide')
  if (!link) return

  link.href = `#case/${s.id}`
  link.innerHTML = `
    <img
      class="slide-img-in"
      src="${p.full}"
      alt="${escapeHtml(p.alt[lang])}"
      style="object-position:${s.coverPos}"
    />
    <div class="slide-overlay">
      <div>
        <div class="slide-kicker">
          <span>${escapeHtml(s.role[lang])}</span>
          <span aria-hidden="true">·</span>
          <span class="tabular">${photosForCat(s.cat).length} ${escapeHtml(dict.shotsLabel)}</span>
          <span aria-hidden="true">·</span>
          <span class="tabular">${s.year}</span>
        </div>
        <h1 class="slide-title">${escapeHtml(s.title[lang])}</h1>
      </div>
      <span class="slide-action">${escapeHtml(dict.viewSeries)} ↗</span>
    </div>
  `
  document.querySelectorAll('.thumb-btn').forEach((btn, i) => {
    btn.setAttribute('aria-pressed', i === currentSlide)
  })
  const nowEl = document.getElementById('slide-now')
  const barEl = document.getElementById('slide-bar')
  if (nowEl) nowEl.textContent = num(currentSlide + 1)
  if (barEl) barEl.style.setProperty('--progress', (currentSlide + 1) / SERIES.length)
}

function flipStack() {
  stackIndex = (stackIndex + 1) % STACK_IDS.length
  document.querySelectorAll('.stack-card').forEach((card, i) => {
    const pos = (i - stackIndex + STACK_IDS.length) % STACK_IDS.length
    card.style.setProperty('--pos', pos)
    card.inert = i !== stackIndex
  })
  const status = document.getElementById('stack-status')
  if (status) {
    status.textContent = `${num(stackIndex + 1)} / ${num(STACK_IDS.length)} · ${photoById(STACK_IDS[stackIndex]).title[lang]}`
  }
}

function updateLab() {
  const frame = document.getElementById('lab-frame')
  const img = document.getElementById('lab-img')
  const cVal = document.getElementById('lab-contrast-val')
  const bVal = document.getElementById('lab-brightness-val')
  if (!frame || !img) return
  frame.style.setProperty('--lab-ratio', labState.ratio)
  img.style.setProperty(
    '--lab-filter',
    gradeFilterCss(labState.grade, labState.contrast, labState.brightness),
  )
  if (cVal) cVal.textContent = `${labState.contrast}%`
  if (bVal) bVal.textContent = `${labState.brightness}%`
}

function openLightbox(items, startId) {
  lightboxItems = items
  lightboxPos = Math.max(
    0,
    items.findIndex((p) => p.id === startId),
  )
  showLightboxFrame()
  if (!lightbox.open) lightbox.showModal()
}

function showLightboxFrame() {
  if (!lightboxItems.length) return
  const p = lightboxItems[lightboxPos]
  lightboxImg.src = p.full
  lightboxImg.alt = p.alt[lang]
  lightboxCount.textContent = `${num(lightboxPos + 1)} / ${num(lightboxItems.length)}`
  lightboxCaption.textContent = `${p.title[lang]} · ${p.caption[lang]}`
  const single = lightboxItems.length < 2
  document.getElementById('lightbox-prev').hidden = single
  document.getElementById('lightbox-next').hidden = single
}

function stepLightbox(delta) {
  if (!lightboxItems.length) return
  lightboxPos = (lightboxPos + delta + lightboxItems.length) % lightboxItems.length
  showLightboxFrame()
  if (!reducedMotion.matches) {
    lightboxImg.animate([{ opacity: 0.35 }, { opacity: 1 }], { duration: 180 })
  }
}

function render(preserveScroll = false) {
  const raw = location.hash.slice(1) || 'work'
  const prevPage = currentPage
  if (raw.startsWith('case/')) {
    const id = raw.slice(5)
    const found = SERIES.find((s) => s.id === id)
    if (found) {
      if (prevPage === 'index' || prevPage === 'work') caseOrigin = prevPage
      currentPage = 'case'
      currentSeriesId = found.id
      mainEl.innerHTML = renderCaseView(found)
      document.title = `${found.title[lang]} — ${t().pageTitle.case}`
    } else {
      currentPage = 'missing'
      mainEl.innerHTML = `<div class="container missing-state"><h1 class="page-title">${escapeHtml(t().missingTitle)}</h1><a class="btn btn-primary" href="#work">${escapeHtml(t().missingLink)}</a></div>`
      document.title = t().pageTitle.missing
    }
  } else if (raw === 'index') {
    currentPage = 'index'
    mainEl.innerHTML = renderArchiveView()
    document.title = t().pageTitle.index
  } else if (raw === 'about') {
    currentPage = 'about'
    mainEl.innerHTML = renderAboutView()
    document.title = t().pageTitle.about
  } else if (raw === 'book') {
    currentPage = 'book'
    mainEl.innerHTML = renderBookView()
    document.title = t().pageTitle.book
  } else {
    currentPage = 'work'
    mainEl.innerHTML = renderWorkView()
    document.title = t().pageTitle.work
  }

  document.querySelectorAll('[data-nav]').forEach((a) => {
    const activeNav = currentPage === 'case' ? 'work' : currentPage
    if (a.dataset.nav === activeNav) a.setAttribute('aria-current', 'page')
    else a.removeAttribute('aria-current')
  })

  waFab.classList.toggle('is-hidden', currentPage === 'book')

  if (!preserveScroll) {
    window.scrollTo({ top: 0, behavior: 'instant' })
  }
}

async function copyText(text, statusEl, okMsg) {
  try {
    await navigator.clipboard.writeText(text)
    if (statusEl) statusEl.textContent = okMsg
  } catch {
    if (statusEl) statusEl.textContent = `${t().copyFallback} ${text}`
  }
}

/* ─── Event Wiring ─── */
themeBtn.addEventListener('click', () => {
  const next = document.documentElement.dataset.theme === 'light' ? 'dark' : 'light'
  document.documentElement.dataset.theme = next
  try {
    localStorage.setItem('theme', next)
  } catch {}
  syncThemeChrome()
})

langBtn.addEventListener('click', () => {
  const form = document.getElementById('booking-form')
  if (form) {
    savedDraft.name = form.elements.sender.value
    savedDraft.type = form.elements.type.value
    savedDraft.note = form.elements.note.value
  }
  lang = lang === 'en' ? 'ar' : 'en'
  try {
    localStorage.setItem('mk-lang', lang)
  } catch {}
  syncLangChrome()
  render(true)
  if (lightbox.open) showLightboxFrame()
})

document.getElementById('back-to-top').addEventListener('click', () => {
  window.scrollTo({ top: 0, behavior: reducedMotion.matches ? 'instant' : 'smooth' })
})

document.getElementById('lightbox-close').addEventListener('click', () => lightbox.close())
document.getElementById('lightbox-prev').addEventListener('click', () => stepLightbox(-1))
document.getElementById('lightbox-next').addEventListener('click', () => stepLightbox(1))
lightbox.addEventListener('click', (e) => {
  if (e.target === lightbox || e.target.classList.contains('lightbox-stage')) lightbox.close()
})

mainEl.addEventListener('click', (e) => {
  const target = e.target.closest('button')
  if (!target) return

  if (target.dataset.slideDir) {
    updateSlide(currentSlide + Number(target.dataset.slideDir))
    return
  }
  if (target.dataset.slideIdx !== undefined) {
    updateSlide(Number(target.dataset.slideIdx))
    return
  }
  if (target.id === 'explore-btn') {
    document.getElementById('intro-spread')?.scrollIntoView({
      behavior: reducedMotion.matches ? 'instant' : 'smooth',
    })
    return
  }
  if ('stackFlip' in target.dataset) {
    flipStack()
    return
  }
  if (target.dataset.filter) {
    activeFilter = target.dataset.filter
    document.querySelectorAll('.filter-btn').forEach((btn) => {
      btn.setAttribute('aria-pressed', btn.dataset.filter === activeFilter)
    })
    document.querySelectorAll('.shot-card').forEach((card) => {
      card.hidden = activeFilter !== 'all' && card.dataset.cat !== activeFilter
    })
    return
  }
  if (target.dataset.photoId) {
    const visible = photosForCat(activeFilter)
    openLightbox(visible, target.dataset.photoId)
    return
  }
  if (target.dataset.caseZoom) {
    const s = SERIES.find((x) => x.id === currentSeriesId)
    if (s) openLightbox(photosForCat(s.cat), target.dataset.caseZoom)
    return
  }
  if (target.dataset.jump) {
    document.getElementById(target.dataset.jump)?.scrollIntoView({
      behavior: reducedMotion.matches ? 'instant' : 'smooth',
    })
    return
  }
  if (target.dataset.labRatio) {
    labState.ratio = target.dataset.labRatio
    document.querySelectorAll('[data-lab-ratio]').forEach((b) => {
      b.setAttribute('aria-pressed', b.dataset.labRatio === labState.ratio)
    })
    updateLab()
    return
  }
  if (target.dataset.labGrade) {
    labState.grade = target.dataset.labGrade
    document.querySelectorAll('[data-lab-grade]').forEach((b) => {
      b.setAttribute('aria-pressed', b.dataset.labGrade === labState.grade)
    })
    updateLab()
    return
  }
  if (target.id === 'lab-reset') {
    labState = { ratio: '4 / 5', grade: 'natural', contrast: 100, brightness: 100 }
    document.querySelectorAll('[data-lab-ratio]').forEach((b) => {
      b.setAttribute('aria-pressed', b.dataset.labRatio === '4 / 5')
    })
    document.querySelectorAll('[data-lab-grade]').forEach((b) => {
      b.setAttribute('aria-pressed', b.dataset.labGrade === 'natural')
    })
    const cInput = document.getElementById('lab-contrast')
    const bInput = document.getElementById('lab-brightness')
    if (cInput) cInput.value = '100'
    if (bInput) bInput.value = '100'
    updateLab()
    return
  }
  if (target.id === 'stamp-btn') {
    stampIdx = (stampIdx + 1) % STAMPS.length
    target.innerHTML = STAMPS[stampIdx]
    return
  }
  if (target.id === 'copy-phone-btn') {
    copyText(CONTACT.phoneDisplay, document.getElementById('phone-status'), t().copiedPhone)
    return
  }
  if (target.id === 'copy-draft-btn') {
    const form = document.getElementById('booking-form')
    if (!form) return
    const url = buildWaUrl(form.elements.type.value, form.elements.sender.value.trim(), form.elements.note.value.trim())
    const textParam = new URL(url).searchParams.get('text') || ''
    copyText(textParam, document.getElementById('form-status'), t().copiedDraft)
  }
})

mainEl.addEventListener('input', (e) => {
  if (e.target.id === 'lab-contrast') {
    labState.contrast = Number(e.target.value)
    updateLab()
  } else if (e.target.id === 'lab-brightness') {
    labState.brightness = Number(e.target.value)
    updateLab()
  } else if (e.target.closest('#booking-form')) {
    const form = e.target.closest('#booking-form')
    savedDraft.name = form.elements.sender.value
    savedDraft.type = form.elements.type.value
    savedDraft.note = form.elements.note.value
  }
})

mainEl.addEventListener('submit', (e) => {
  if (e.target.id !== 'booking-form') return
  e.preventDefault()
  const form = e.target
  const name = form.elements.sender.value.trim()
  const type = form.elements.type.value
  const note = form.elements.note.value.trim()
  savedDraft.name = name
  savedDraft.type = type
  savedDraft.note = note

  const waUrl = buildWaUrl(type, name, note)
  const status = document.getElementById('form-status')
  if (status) status.textContent = t().waOpened

  const a = document.createElement('a')
  a.href = waUrl
  a.target = '_blank'
  a.rel = 'noopener'
  document.body.appendChild(a)
  a.click()
  a.remove()
})

/* Keyboard navigation (RTL aware) */
document.addEventListener('keydown', (e) => {
  if (e.altKey || e.ctrlKey || e.metaKey) return
  if (e.target.matches('input, textarea, select')) return
  const isRtl = lang === 'ar'
  const leftDir = isRtl ? 1 : -1
  const rightDir = isRtl ? -1 : 1

  if (lightbox.open) {
    if (e.key === 'ArrowLeft') {
      e.preventDefault()
      stepLightbox(leftDir)
    } else if (e.key === 'ArrowRight') {
      e.preventDefault()
      stepLightbox(rightDir)
    }
    return
  }

  if (currentPage === 'work' && window.scrollY < window.innerHeight * 0.6) {
    if (e.key === 'ArrowLeft') updateSlide(currentSlide + leftDir)
    else if (e.key === 'ArrowRight') updateSlide(currentSlide + rightDir)
  }
})

/* Touch swipe support for showcase & lightbox */
let touchStartX = null
mainEl.addEventListener(
  'touchstart',
  (e) => {
    touchStartX =
      e.touches.length === 1 && e.target.closest('#hero-slide') ? e.touches[0].clientX : null
  },
  { passive: true },
)
mainEl.addEventListener(
  'touchend',
  (e) => {
    if (touchStartX === null || currentPage !== 'work') return
    const dx = e.changedTouches[0].clientX - touchStartX
    touchStartX = null
    if (Math.abs(dx) > 48) {
      const dir = (dx < 0) === (lang === 'ar') ? -1 : 1
      updateSlide(currentSlide + dir)
    }
  },
  { passive: true },
)

let boxTouchX = null
lightbox.addEventListener(
  'touchstart',
  (e) => {
    boxTouchX = e.touches.length === 1 ? e.touches[0].clientX : null
  },
  { passive: true },
)
lightbox.addEventListener(
  'touchend',
  (e) => {
    if (boxTouchX === null) return
    const dx = e.changedTouches[0].clientX - boxTouchX
    boxTouchX = null
    if (Math.abs(dx) > 48 && lightboxItems.length > 1) {
      const dir = (dx < 0) === (lang === 'ar') ? -1 : 1
      stepLightbox(dir)
    }
  },
  { passive: true },
)

window.addEventListener('hashchange', () => render(false))

syncLangChrome()
updateCairoClock()
const clockInterval = setInterval(updateCairoClock, 15000)
window.addEventListener('pagehide', () => clearInterval(clockInterval))
render(false)
