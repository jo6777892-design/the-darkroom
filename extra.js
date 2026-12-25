// Photography tips gallery and "add to home screen".
const REEL = [
  ['intro', 'محمود كرم يقدّم نصايح التصوير', 'Mahmoud Karam introduces his photo tips'],
  ['tips', 'ثلاث حاجات للتصوير بالموبايل', 'Three things for phone photography'],
  ['lens', 'نضّف العدسة', 'Clean the lens'],
  ['light', 'اختار نور حلو', 'Pick good light'],
  ['angle', 'غيّر زاوية التصوير', 'Change your angle'],
  ['video', 'فيديو من الشغل', 'Video work'],
  ['phone', 'لو إنت بتصور بالتليفون', 'If you shoot with your phone'],
  ['shots', 'صوّر أكتر من لقطة', 'Take more than one shot'],
  ['space', 'سيب مساحة حوالين العنصر', 'Leave space around the subject'],
  ['grid', 'استخدم الـ Grid', 'Use the grid'],
  ['final', 'صوّرها على أصول', 'Shoot it properly'],
]

function renderReel(lang) {
  const ar = lang === 'ar'
  const slides = REEL.map(([id, a, e]) => {
    const label = ar ? a : e
    return id === 'video'
      ? `<div class="reel-slide"><video src="media/reel.mp4" poster="media/reel-poster.jpg" aria-label="${label}" autoplay muted loop playsinline controls preload="metadata"></video></div>`
      : `<div class="reel-slide"><img src="images/tips/${id}.webp" alt="${label}" loading="lazy"></div>`
  }).join('')
  return `<div class="reel">
    <div class="reel-track" tabindex="0">${slides}</div>
    <div class="reel-bar">
      <button type="button" data-reel="-1" aria-label="${ar ? 'السابق' : 'Previous'}">${ar ? '›' : '‹'}</button>
      <span class="reel-count tabular" dir="ltr">1 / ${REEL.length}</span>
      <button type="button" data-reel="1" aria-label="${ar ? 'التالي' : 'Next'}">${ar ? '‹' : '›'}</button>
    </div>
  </div>`
}

document.addEventListener('click', (e) => {
  const btn = e.target.closest('[data-reel]')
  if (!btn) return
  const track = btn.closest('.reel').querySelector('.reel-track')
  const sign = document.documentElement.dir === 'rtl' ? -1 : 1
  track.scrollBy({ left: sign * Number(btn.dataset.reel) * track.clientWidth, behavior: 'smooth' })
})

document.addEventListener('scroll', (e) => {
  const track = e.target
  if (!track.classList || !track.classList.contains('reel-track')) return
  const i = Math.round(Math.abs(track.scrollLeft) / track.clientWidth)
  track.closest('.reel').querySelector('.reel-count').textContent = `${i + 1} / ${REEL.length}`
}, true)

let installPrompt = null
const installBtn = document.getElementById('install-btn')
const installed = matchMedia('(display-mode: standalone)').matches || navigator.standalone
if (installed) installBtn.hidden = true

addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault()
  installPrompt = e
})
addEventListener('appinstalled', () => { installBtn.hidden = true })

installBtn.addEventListener('click', async () => {
  if (installPrompt) {
    installPrompt.prompt()
    await installPrompt.userChoice
    installPrompt = null
    return
  }
  const ar = document.documentElement.lang === 'ar'
  const ios = /iphone|ipad|ipod/i.test(navigator.userAgent)
  document.getElementById('install-text').textContent = ios
    ? (ar ? 'على الآيفون: افتح الموقع في Safari، اضغط زرار المشاركة، واختار «إضافة إلى الشاشة الرئيسية».' : 'On iPhone: open this site in Safari, tap Share, then “Add to Home Screen”.')
    : (ar ? 'افتح الموقع في Chrome، اضغط على القايمة ⋮، واختار «تثبيت التطبيق» أو «إضافة إلى الشاشة الرئيسية».' : 'Open this site in Chrome, tap the ⋮ menu, then “Install app” or “Add to Home screen”.')
  document.getElementById('install-ok').textContent = ar ? 'تمام' : 'OK'
  document.getElementById('install-help').showModal()
})

if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {})
