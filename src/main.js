import './style.css'
import './glitch.css'
import './spiderverse-button.css'
import './scrambled-text.css'
import './showcase.css'
import { initAccent } from './accent.js'
import { cancelReveal } from './motion.js'
import timelineModel from './assets/timeline.glb?url'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { getBlogPosts, getProjects, getAboutItems } from './content.js'
import { getCurrentLang, setLang, onLangChange, t, applyStaticTranslations } from './i18n.js'
import { initScrambledText } from './scrambled-text.js'
import { OptionWheel } from './option-wheel.js'
import { createSmoothScroll } from './smooth-scroll.js'
import { resolveRoute, getPageMarkup, getCanonicalPath } from './views.js'

gsap.registerPlugin(ScrollTrigger)
window.gsap = gsap
window.ScrollTrigger = ScrollTrigger

// Smooth scroll controller (native wheel/touch + GSAP programmatic scrollTo)
const lenis = createSmoothScroll(gsap, ScrollTrigger)
window.lenis = lenis
lenis.on('scroll', () => ScrollTrigger.update())

const prefersReducedMotion = () =>
  Boolean(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches)

// Apply initial language before splitting scramble lines
const initialLang = getCurrentLang()
applyStaticTranslations(initialLang)
let home3DCtrl = null
initAccent(getCurrentLang, onLangChange, () => home3DCtrl?.syncAccent?.())

// Delegated language toggle (soft-focus ~260ms fade) & custom cursor feedback for dynamic routes
const langToggleBtn = document.getElementById('lang-toggle')
let langSwitchSeq = 0
if (langToggleBtn) {
  langToggleBtn.addEventListener('click', () => {
    const nextLang = getCurrentLang() === 'en' ? 'zh' : 'en'
    const mainEl = document.querySelector('main')
    const seq = ++langSwitchSeq

    if (!mainEl || prefersReducedMotion()) {
      setLang(nextLang)
      return
    }

    gsap.killTweensOf(mainEl)
    gsap.to(mainEl, {
      opacity: 0.42,
      filter: 'blur(2.5px)',
      duration: 0.09,
      ease: 'power2.in',
      onComplete: () => {
        if (seq !== langSwitchSeq) return
        setLang(nextLang)
        gsap.to(mainEl, {
          opacity: 1,
          filter: 'blur(0px)',
          duration: 0.18,
          ease: 'power2.out',
          clearProps: 'opacity,filter'
        })
      }
    })
  })
}

document.addEventListener('mouseover', (e) => {
  const interactive = e.target.closest?.('.lang-toggle, .top-nav-link, .card-link, .site-footer-nav a, .spiderverse-button')
  if (interactive) {
    document.body.setAttribute('data-hover', 'true')
  }
})

document.addEventListener('mouseout', (e) => {
  const interactive = e.target.closest?.('.lang-toggle, .top-nav-link, .card-link, .site-footer-nav a, .spiderverse-button')
  if (interactive && (!e.relatedTarget || !interactive.contains(e.relatedTarget))) {
    document.body.setAttribute('data-hover', 'false')
  }
})

// ─── Render blog post detail pane (borderless inside OptionWheel card) ──────
function renderPostCard(post, lang = getCurrentLang()) {
  const tags = (post.tags || []).join(' · ')
  const hasLink = Boolean(post.link && post.link !== '#')
  let linkHtml = ''
  if (hasLink) {
    const isExternal = /^https?:\/\//i.test(post.link)
    const isGitHub = isExternal && /^https?:\/\/(www\.)?github\.com/i.test(post.link)
    const isProjectDeepLink = !isExternal && post.link.startsWith('/projects.html')
    const linkLabel = isGitHub
      ? t('card.viewRepo', lang)
      : isExternal
        ? t('card.readArticle', lang)
        : isProjectDeepLink
          ? t('card.exploreProject', lang)
          : t('card.viewDetails', lang)
    const attrs = isExternal ? 'target="_blank" rel="noopener noreferrer"' : ''
    linkHtml = `<a href="${post.link}" class="card-link card-link--primary" ${attrs}>${linkLabel}</a>`
  }
  const readTime = post.readTime ? `<span class="read-time">${post.readTime} ${t('card.minRead', lang)}</span>` : ''
  const footerHtml = (linkHtml || readTime)
    ? `<div class="card-links">${linkHtml}${readTime}</div>`
    : ''
  return `
    <div class="post-detail">
      ${tags ? `<span class="tag">${tags}</span>` : ''}
      <div>
        <h3>${post.title}</h3>
        <p>${post.excerpt || ''}</p>
      </div>
      ${footerHtml}
    </div>
  `
}

const projectMediaStore = new Map()
let mediaVideoObserver = null
let lightboxState = null
let projectScrollTriggers = []

function escapeAttr(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
}

function isVideoMedia(item) {
  if (!item || !item.src) return false
  if (item.type === 'video') return true
  return /\.(mp4|webm|ogg)(\?.*)?$/i.test(item.src)
}

function getMediaBadgeLabel(item, lang = getCurrentLang()) {
  if (isVideoMedia(item) || item?.badge === 'video') return t('media.video', lang)
  if (item?.badge === 'gif' || /\.gif(\?.*)?$/i.test(item?.src || '')) return t('media.gif', lang)
  if (item?.badge === 'photo') return t('media.photo', lang)
  if (item?.badge === 'ui') return t('media.ui', lang)
  return t('media.schematic', lang)
}

function renderMediaElement(item, { controls = false, isLightbox = false } = {}) {
  const safeSrc = escapeAttr(item.src)
  if (isVideoMedia(item)) {
    const posterAttr = item.poster ? `poster="${escapeAttr(item.poster)}"` : ''
    const controlsAttr = controls ? 'controls' : ''
    return `<video class="media-asset" src="${safeSrc}" ${posterAttr} autoplay loop muted playsinline preload="metadata" ${controlsAttr}></video>`
  }
  const safeAlt = escapeAttr(item.alt || item.caption || '')
  const loading = isLightbox ? 'eager' : 'lazy'
  return `<img class="media-asset" src="${safeSrc}" alt="${safeAlt}" loading="${loading}" decoding="async" />`
}

function attachMediaAssetSafety(root) {
  if (!root) return
  root.querySelectorAll('img.media-asset').forEach((img) => {
    img.addEventListener('error', () => {
      img.classList.add('is-broken')
    }, { once: true })
  })
}

function bindCursorHover(el) {
  if (!el || el.dataset.cursorBound) return
  el.dataset.cursorBound = 'true'
  el.addEventListener('mouseenter', () => {
    document.body.setAttribute('data-hover', 'true')
  })
  el.addEventListener('mouseleave', () => {
    document.body.setAttribute('data-hover', 'false')
  })
}

// ─── Render project card HTML (3-Band PPT Slide Box Architecture) ───────────
function renderProjectCard(project, lang = getCurrentLang(), layoutMeta = {}) {
  const tagsList = Array.isArray(project.tags) ? project.tags.filter(Boolean) : []
  const mediaList = Array.isArray(project.media) ? project.media.filter(m => m && m.src) : []
  const hasMedia = mediaList.length > 0
  const rawNum = String(project.projectNumber || '').trim()
  const totalStr = String(layoutMeta.total || 9).padStart(2, '0')
  const indexStr = String((layoutMeta.index ?? 0) + 1).padStart(2, '0')
  const numPrefix = rawNum.includes('·') ? rawNum : `${rawNum || indexStr} / ${totalStr}`
  const numMatch = rawNum.match(/^\d{2}/)
  const numCode = numMatch ? numMatch[0] : indexStr
  const projectKey = escapeAttr(project.id || project.slug || project.projectNumber || project.title || 'proj')

  const catMap = {
    HW: t('projects.nav.hw', lang),
    FS: t('projects.nav.fs', lang),
    AI: t('projects.nav.ai', lang)
  }
  const catLabel = catMap[project.category] || catMap.HW

  const tagsChipsHtml = tagsList
    .map(tag => `<span class="slide-tag">${escapeAttr(tag)}</span>`)
    .join('')

  const descriptionHtml = (project.description || [])
    .map((p, i) => `<p class="${i === 0 ? 'slide-lead' : 'slide-detail'}">${p}</p>`)
    .join('')

  const rawProofs = Array.isArray(project.proofs) && project.proofs.length > 0
    ? project.proofs
    : (Array.isArray(project.metrics) && project.metrics.length > 0
        ? project.metrics.map(m => ({ value: m.value, label: m.label, detail: '' }))
        : (Array.isArray(project.highlights) ? project.highlights.map(h => ({ value: h, label: '', detail: '' })) : []))

  const proofItems = rawProofs.filter(p => p && (p.value || p.label || p.detail))
  const proofCols = Math.min(4, Math.max(2, proofItems.length || 2))
  const proofStripHtml = proofItems.length > 0
    ? `
      <section class="slide-proof-strip" aria-label="${escapeAttr(t('media.proofHeading', lang))}">
        <div class="slide-proof-header">
          <span class="slide-proof-dot" aria-hidden="true"></span>
          <span class="slide-proof-eyebrow">${t('media.proofHeading', lang)}</span>
        </div>
        <div class="slide-proof-grid" style="--proof-cols: ${proofCols};">
          ${proofItems.map(p => `
            <div class="proof-tile">
              <div class="proof-value">${p.value || ''}</div>
              ${p.label ? `<div class="proof-label">${p.label}</div>` : ''}
              ${p.detail ? `<div class="proof-detail">${p.detail}</div>` : ''}
            </div>
          `).join('')}
        </div>
      </section>
    `
    : ''

  let linksHtml = ''
  if (project.githubLink) {
    linksHtml += `<a href="${project.githubLink}" class="card-link" target="_blank" rel="noopener noreferrer">${t('card.github', lang)}</a>\n`
  }
  if (project.demoLink) {
    linksHtml += `<a href="${project.demoLink}" class="card-link card-link--primary" target="_blank" rel="noopener noreferrer">${t('card.liveDemo', lang)}</a>\n`
  }
  if (project.reportLink) {
    linksHtml += `<a href="${project.reportLink}" class="card-link card-link--primary" target="_blank" rel="noopener noreferrer">${t('card.techReport', lang)}</a>\n`
  }
  if (hasMedia) {
    linksHtml += `<button type="button" class="card-link card-link--ghost slide-inspect-btn" data-project-key="${projectKey}">${t('media.inspectBtn', lang)}</button>\n`
  }

  const footerLeftHtml = `<span class="slide-deck-mark">${numCode} · ${catLabel}</span>`

  const idAttr = project.id ? `id="${escapeAttr(project.id)}"` : ''
  const classes = [
    'bento-item',
    'project-card',
    'project-slide',
    project.featured ? 'project-card--featured' : '',
    hasMedia ? 'project-slide--with-media' : 'project-slide--text-only'
  ].filter(Boolean).join(' ')

  let mediaStageHtml = ''
  if (hasMedia) {
    const totalCount = mediaList.length
    const initialIndex = Math.max(0, Math.min(totalCount - 1, layoutMeta.initialSlide || 0))
    const firstMedia = mediaList[initialIndex]
    const figLabel = `${t('media.fig', lang)} ${String(initialIndex + 1).padStart(2, '0')}${totalCount > 1 ? ` / ${String(totalCount).padStart(2, '0')}` : ''}`
    const navButtonsHtml = totalCount > 1
      ? `
        <button type="button" class="media-nav-btn media-nav-btn--prev" aria-label="${escapeAttr(t('media.prev', lang))}">‹</button>
        <button type="button" class="media-nav-btn media-nav-btn--next" aria-label="${escapeAttr(t('media.next', lang))}">›</button>
      `
      : ''
    const thumbsHtml = totalCount > 1
      ? `<div class="media-thumbs">${mediaList.map((m, idx) => {
          const activeClass = idx === initialIndex ? ' is-active' : ''
          const thumbVisual = m.poster
            ? `<img src="${escapeAttr(m.poster)}" alt="" loading="lazy" decoding="async" />`
            : isVideoMedia(m)
              ? `<span class="media-thumb-video" aria-hidden="true">▶</span>`
              : `<img src="${escapeAttr(m.src)}" alt="" loading="lazy" decoding="async" />`
          return `
            <button type="button" class="media-thumb${activeClass}" data-slide-index="${idx}" aria-label="${escapeAttr(t('media.fig', lang))} ${String(idx + 1).padStart(2, '0')}" aria-pressed="${idx === initialIndex ? 'true' : 'false'}">
              ${thumbVisual}
            </button>
          `
        }).join('')}</div>`
      : ''

    mediaStageHtml = `
      <div class="media-stage${totalCount > 1 ? ' media-stage--multi' : ''}" data-project-key="${projectKey}" data-active-index="${initialIndex}">
        <div class="media-viewport-shell">
          <button type="button" class="media-viewport" aria-label="${escapeAttr(t('media.expand', lang))}">
            <span class="media-reticle reticle-tl" aria-hidden="true"></span>
            <span class="media-reticle reticle-tr" aria-hidden="true"></span>
            <span class="media-reticle reticle-bl" aria-hidden="true"></span>
            <span class="media-reticle reticle-br" aria-hidden="true"></span>
            <div class="media-canvas">
              <div class="media-parallax-wrap">
                ${renderMediaElement(firstMedia, { controls: false, isLightbox: false })}
              </div>
            </div>
            <div class="media-hud">
              <div class="media-hud-left">
                <span class="media-fig">${figLabel}</span>
                <span class="media-type-pill">${getMediaBadgeLabel(firstMedia, lang)}</span>
              </div>
              <span class="media-expand-btn" aria-hidden="true">⤢</span>
            </div>
          </button>
          ${navButtonsHtml}
        </div>
        <div class="media-caption-bar">
          <p class="media-caption">${firstMedia.caption || ''}</p>
        </div>
        ${thumbsHtml}
      </div>
    `
  }

  return `
    <div ${idAttr} class="${classes}">
      ${numCode ? `<span class="project-watermark" aria-hidden="true">${numCode}</span>` : ''}
      <header class="slide-header">
        <div class="slide-meta-row">
          <span class="project-number slide-index">${numPrefix}</span>
          ${tagsChipsHtml ? `<div class="slide-tags">${tagsChipsHtml}</div>` : ''}
        </div>
        <h3 class="slide-title">${project.title || ''}</h3>
      </header>

      <div class="slide-body">
        <div class="slide-narrative">
          <div class="slide-copy">${descriptionHtml}</div>
        </div>
        ${mediaStageHtml}
      </div>

      ${proofStripHtml}

      <footer class="slide-footer">
        <div class="slide-footer-left">
          ${footerLeftHtml}
        </div>
        ${linksHtml ? `<div class="card-links">${linksHtml}</div>` : ''}
      </footer>
    </div>
  `
}

// ─── Render about item card HTML ──────────────────────────────────────────────
function renderAboutCard(item) {
  const subtitleHtml = item.subtitle ? `<p style="color: var(--accent-silver); margin-top: 0.5rem;">${item.subtitle}</p>` : ''
  
  const descriptionHtml = (item.description || [])
    .map((p, i) => `<p style="margin-top: ${i === 0 && !item.subtitle ? '0' : '0.75rem'};">${p}</p>`)
    .join('')

  let statsHtml = ''
  if (item.stats && item.stats.length > 0) {
    const statsBoxes = item.stats.map(s => `
      <div class="edu-stat">
        <span class="edu-stat-value">${s.value}</span>
        <span class="edu-stat-label">${s.label}</span>
      </div>
    `).join('')
    statsHtml = `<div class="edu-stats">${statsBoxes}</div>`
  }

  let linksHtml = ''
  if (item.links && item.links.length > 0) {
    const linkItems = item.links
      .filter(l => l.url && l.url !== '#')
      .map(l => {
        const cls = l.isPrimary ? 'card-link card-link--primary' : 'card-link'
        const isExternal = /^https?:\/\//i.test(l.url)
        const attrs = isExternal ? 'target="_blank" rel="noopener noreferrer"' : ''
        const arrow = isExternal ? '↗' : '→'
        return `<a href="${l.url}" class="${cls}" ${attrs}>${l.title} ${arrow}</a>`
      }).join('\n')
    if (linkItems) {
      linksHtml = `<div class="card-links">${linkItems}</div>`
    }
  }

  return `
    <div class="bento-item">
      <span class="tag">${item.tag || ''}</span>
      <div>
        <h3>${item.title || ''}</h3>
        ${subtitleHtml}
        ${descriptionHtml}
        ${statsHtml}
      </div>
      ${linksHtml}
    </div>
  `
}

function attachSpotlight(item) {
  if (!item || item.dataset.spotlight) return
  item.dataset.spotlight = 'true'
  item.addEventListener('mousemove', e => {
    const rect = item.getBoundingClientRect()
    item.style.setProperty('--mouse-x', `${e.clientX - rect.left}px`)
    item.style.setProperty('--mouse-y', `${e.clientY - rect.top}px`)
  })
}

// ─── Shared function to wire up hover effects and ScrollTrigger refresh ───────
function wireUpInteractions() {
  document.querySelectorAll('.bento-item').forEach(attachSpotlight)

  if (typeof ScrollTrigger !== 'undefined') {
    ScrollTrigger.refresh()
  }
}

// ─── Load blog posts from local data and inject into year containers ──────────
const activeWheels = new Map()
const selectedIndexByYear = new Map()
let blogRenderToken = 0

async function loadBlogPosts(lang = getCurrentLang()) {
  const renderToken = ++blogRenderToken
  try {
    const posts = await getBlogPosts(lang)
    if (!posts || posts.length === 0 || renderToken !== blogRenderToken) return

    activeWheels.forEach((wheel) => {
      if (wheel && typeof wheel.destroy === 'function') {
        wheel.destroy()
      }
    })
    activeWheels.clear()

    const byYear = {}
    posts.forEach(post => {
      const y = post.year || 'other'
      if (!byYear[y]) byYear[y] = []
      byYear[y].push(post)
    })

    Object.entries(byYear).forEach(([year, yearPosts]) => {
      const container = document.getElementById(`posts-${year}`)
      if (container && yearPosts.length) {
        container.innerHTML = ''; // Clear container

        // Wrapper for the scrollable wheel
        const wheelWrapper = document.createElement('div');
        wheelWrapper.setAttribute('data-lenis-prevent', 'true');
        
        // Wrapper for the detailed bento card
        const infoWrapper = document.createElement('div');
        infoWrapper.className = 'wheel-info-wrapper';

        container.appendChild(wheelWrapper);
        container.appendChild(infoWrapper);

        // Get just the concise titles for the wheel
        const titleItems = yearPosts.map(post => `<div class="wheel-title-text">${post.title}</div>`);
        const savedIdx = selectedIndexByYear.get(year) ?? 0;
        const initialIdx = Math.max(0, Math.min(savedIdx, yearPosts.length - 1));

        const wheel = new OptionWheel(wheelWrapper, {
          items: titleItems,
          defaultSelected: initialIdx,
          rowH: 80, // Tighter spacing for titles
          curve: 1.2, 
          tilt: 12,   
          fade: 0.65,
          minOpacity: 0.05,
          inset: 10,
          side: parseInt(year, 10) % 2 === 0 ? 'right' : 'left',
          onChange: (idx) => {
            selectedIndexByYear.set(year, idx);
            // Update info wrapper with the full card when a wheel item is selected
            infoWrapper.innerHTML = renderPostCard(yearPosts[idx], lang);
            const card = infoWrapper.children[0];
            if (card) {
              attachSpotlight(card);
              if (window.gsap) {
                window.gsap.fromTo(
                  card, 
                  { opacity: 0, y: 15 }, 
                  { opacity: 1, y: 0, duration: 0.5, ease: "power2.out" }
                );
              }
            }
          }
        });

        activeWheels.set(year, wheel);

        // Render the active article immediately on load to prevent layout shifts
        infoWrapper.innerHTML = renderPostCard(yearPosts[initialIdx], lang);
        const initialCard = infoWrapper.children[0];
        if (initialCard) {
          attachSpotlight(initialCard);
          if (window.gsap) {
            window.gsap.set(initialCard, { opacity: 1, y: 0 });
          }
        }
      }
    })
    wireUpInteractions()
  } catch (err) {
    console.warn('Local blog posts load failed.', err)
  }
}

// ─── Media stage switcher, video observer & fullscreen dark lightbox ─────────
function observeMediaVideos() {
  const videos = document.querySelectorAll('.media-stage video.media-asset')
  if (mediaVideoObserver) {
    mediaVideoObserver.disconnect()
  }
  if (videos.length === 0 || typeof IntersectionObserver === 'undefined') return
  if (!mediaVideoObserver) {
    mediaVideoObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        const video = entry.target
        if (!(video instanceof HTMLVideoElement)) return
        if (entry.isIntersecting) {
          video.play().catch(() => {})
        } else {
          video.pause()
        }
      })
    }, { threshold: 0.25 })
  }
  videos.forEach((v) => mediaVideoObserver.observe(v))
}

function switchStageSlide(stageEl, nextIndex, lang = getCurrentLang(), direction = 0) {
  if (!stageEl) return
  const key = stageEl.dataset.projectKey
  const entry = projectMediaStore.get(key)
  if (!entry || entry.media.length === 0) return

  const prevIdx = Number(stageEl.dataset.activeIndex || 0)
  const total = entry.media.length
  const idx = ((nextIndex % total) + total) % total
  const dir = direction !== 0 ? direction : (idx >= prevIdx ? 1 : -1)
  const item = entry.media[idx]
  stageEl.dataset.activeIndex = String(idx)

  const canvas = stageEl.querySelector('.media-canvas')
  if (canvas) {
    const oldVideo = canvas.querySelector('video')
    if (oldVideo) oldVideo.pause()
    canvas.classList.add('is-switching')
    canvas.innerHTML = `<div class="media-parallax-wrap">${renderMediaElement(item, { controls: false, isLightbox: false })}</div>`
    attachMediaAssetSafety(canvas)

    const nextAsset = canvas.querySelector('.media-asset')
    if (nextAsset && !prefersReducedMotion()) {
      gsap.fromTo(
        nextAsset,
        { opacity: 0.25, x: dir * 22, scale: 0.985 },
        { opacity: 1, x: 0, scale: 1, duration: 0.3, ease: 'power3.out', clearProps: 'transform,opacity' }
      )
    }

    requestAnimationFrame(() => {
      requestAnimationFrame(() => canvas.classList.remove('is-switching'))
    })
  }

  const figEl = stageEl.querySelector('.media-fig')
  if (figEl) {
    figEl.textContent = `${t('media.fig', lang)} ${String(idx + 1).padStart(2, '0')}${total > 1 ? ` / ${String(total).padStart(2, '0')}` : ''}`
  }

  const typeEl = stageEl.querySelector('.media-type-pill')
  if (typeEl) {
    typeEl.textContent = getMediaBadgeLabel(item, lang)
  }

  const capEl = stageEl.querySelector('.media-caption')
  if (capEl) {
    capEl.textContent = item.caption || ''
  }

  stageEl.querySelectorAll('.media-thumb').forEach((btn, i) => {
    const active = i === idx
    btn.classList.toggle('is-active', active)
    btn.setAttribute('aria-pressed', active ? 'true' : 'false')
  })

  observeMediaVideos()
}

function ensureLightbox() {
  if (lightboxState) return lightboxState

  const overlay = document.createElement('div')
  overlay.className = 'media-lightbox'
  overlay.setAttribute('role', 'dialog')
  overlay.setAttribute('aria-modal', 'true')
  overlay.setAttribute('aria-hidden', 'true')
  overlay.innerHTML = `
    <div class="media-lightbox-dialog">
      <div class="media-lightbox-top">
        <div class="media-lightbox-meta">
          <span class="media-lightbox-num"></span>
          <h3 class="media-lightbox-title"></h3>
        </div>
        <div class="media-lightbox-actions">
          <span class="media-lightbox-counter"></span>
          <button type="button" class="media-lightbox-close" aria-label="Close preview">×</button>
        </div>
      </div>
      <div class="media-lightbox-stage">
        <button type="button" class="media-lightbox-nav media-lightbox-nav--prev" aria-label="Previous visual">‹</button>
        <div class="media-lightbox-canvas"></div>
        <button type="button" class="media-lightbox-nav media-lightbox-nav--next" aria-label="Next visual">›</button>
      </div>
      <div class="media-lightbox-bottom">
        <div class="media-lightbox-caption-row">
          <p class="media-lightbox-caption"></p>
          <span class="media-lightbox-hint"></span>
        </div>
        <div class="media-lightbox-thumbs"></div>
      </div>
    </div>
  `
  document.body.appendChild(overlay)

  const state = {
    overlay,
    dialog: overlay.querySelector('.media-lightbox-dialog'),
    stageEl: overlay.querySelector('.media-lightbox-stage'),
    numEl: overlay.querySelector('.media-lightbox-num'),
    titleEl: overlay.querySelector('.media-lightbox-title'),
    counterEl: overlay.querySelector('.media-lightbox-counter'),
    closeBtn: overlay.querySelector('.media-lightbox-close'),
    prevBtn: overlay.querySelector('.media-lightbox-nav--prev'),
    nextBtn: overlay.querySelector('.media-lightbox-nav--next'),
    canvasEl: overlay.querySelector('.media-lightbox-canvas'),
    captionEl: overlay.querySelector('.media-lightbox-caption'),
    hintEl: overlay.querySelector('.media-lightbox-hint'),
    thumbsEl: overlay.querySelector('.media-lightbox-thumbs'),
    isOpen: false,
    isClosing: false,
    sourceEl: null,
    projectKey: null,
    index: 0,
    lang: getCurrentLang(),
    lastFocused: null
  }

  const finalizeClose = () => {
    state.isOpen = false
    state.isClosing = false
    const video = state.canvasEl.querySelector('video')
    if (video) video.pause()
    state.canvasEl.innerHTML = ''
    gsap.killTweensOf([overlay, state.stageEl, state.dialog])
    gsap.set(state.stageEl, { clearProps: 'transform,borderRadius,opacity' })
    overlay.style.opacity = ''
    state.dialog.style.transition = ''
    state.dialog.style.transform = ''
    overlay.classList.remove('is-open')
    overlay.setAttribute('aria-hidden', 'true')
    document.body.classList.remove('lightbox-open')
    document.body.setAttribute('data-hover', 'false')
    if (window.lenis) window.lenis.start()
    if (state.lastFocused && state.lastFocused.isConnected && typeof state.lastFocused.focus === 'function') {
      state.lastFocused.focus({ preventScroll: true })
    }
    state.lastFocused = null
    state.sourceEl = null
  }

  const close = (immediate = false) => {
    if (!state.isOpen || state.isClosing) return

    const srcEl = state.sourceEl
    const canFlipBack =
      !immediate &&
      !prefersReducedMotion() &&
      srcEl &&
      srcEl.isConnected

    if (canFlipBack) {
      const dstRect = srcEl.getBoundingClientRect()
      const srcRect = state.stageEl.getBoundingClientRect()
      const inViewport =
        dstRect.width > 0 &&
        dstRect.height > 0 &&
        dstRect.bottom > 0 &&
        dstRect.top < window.innerHeight &&
        srcRect.width > 0 &&
        srcRect.height > 0

      if (inViewport) {
        state.isClosing = true
        gsap.killTweensOf([overlay, state.stageEl])
        const dx = (dstRect.left + dstRect.width / 2) - (srcRect.left + srcRect.width / 2)
        const dy = (dstRect.top + dstRect.height / 2) - (srcRect.top + srcRect.height / 2)
        const sx = Math.max(0.25, Math.min(1, dstRect.width / srcRect.width))
        const sy = Math.max(0.25, Math.min(1, dstRect.height / srcRect.height))

        gsap.to(overlay, {
          opacity: 0,
          duration: 0.28,
          ease: 'power2.out'
        })
        gsap.to(state.stageEl, {
          x: dx,
          y: dy,
          scaleX: sx,
          scaleY: sy,
          opacity: 0.2,
          borderRadius: '14px',
          duration: 0.3,
          ease: 'power3.inOut',
          onComplete: finalizeClose
        })
        return
      }
    }

    finalizeClose()
  }

  const renderSlide = (nextIdx, direction = 0) => {
    const entry = projectMediaStore.get(state.projectKey)
    if (!entry || entry.media.length === 0) {
      close(true)
      return
    }
    const total = entry.media.length
    const idx = ((nextIdx % total) + total) % total
    state.index = idx
    const item = entry.media[idx]
    const lang = state.lang || getCurrentLang()

    state.numEl.textContent = entry.projectNumber || ''
    state.titleEl.textContent = entry.title || ''
    state.counterEl.textContent = `${t('media.fig', lang)} ${String(idx + 1).padStart(2, '0')} / ${String(total).padStart(2, '0')} · ${getMediaBadgeLabel(item, lang)}`
    state.closeBtn.setAttribute('aria-label', t('media.close', lang))
    state.prevBtn.setAttribute('aria-label', t('media.prev', lang))
    state.nextBtn.setAttribute('aria-label', t('media.next', lang))
    state.prevBtn.hidden = total <= 1
    state.nextBtn.hidden = total <= 1

    const oldVideo = state.canvasEl.querySelector('video')
    if (oldVideo) oldVideo.pause()
    state.canvasEl.innerHTML = renderMediaElement(item, { controls: true, isLightbox: true })
    attachMediaAssetSafety(state.canvasEl)

    if (direction !== 0 && !prefersReducedMotion()) {
      const nextAsset = state.canvasEl.querySelector('.media-asset')
      if (nextAsset) {
        gsap.fromTo(
          nextAsset,
          { opacity: 0.25, x: direction * 26 },
          { opacity: 1, x: 0, duration: 0.26, ease: 'power3.out', clearProps: 'transform,opacity' }
        )
      }
    }

    state.captionEl.textContent = item.caption || ''
    state.hintEl.textContent = t('media.hint', lang)

    if (total > 1) {
      state.thumbsEl.hidden = false
      state.thumbsEl.innerHTML = entry.media.map((m, i) => {
        const activeClass = i === idx ? ' is-active' : ''
        const visual = m.poster
          ? `<img src="${escapeAttr(m.poster)}" alt="" />`
          : isVideoMedia(m)
            ? `<span class="media-thumb-video" aria-hidden="true">▶</span>`
            : `<img src="${escapeAttr(m.src)}" alt="" />`
        return `<button type="button" class="media-thumb${activeClass}" data-lb-index="${i}" aria-label="${escapeAttr(t('media.fig', lang))} ${String(i + 1).padStart(2, '0')}">${visual}</button>`
      }).join('')

      state.thumbsEl.querySelectorAll('[data-lb-index]').forEach((btn) => {
        bindCursorHover(btn)
        btn.addEventListener('click', () => {
          const targetIdx = Number(btn.dataset.lbIndex)
          renderSlide(targetIdx, targetIdx >= state.index ? 1 : -1)
        })
      })
    } else {
      state.thumbsEl.hidden = true
      state.thumbsEl.innerHTML = ''
    }
  }

  state.close = close
  state.renderSlide = renderSlide

  bindCursorHover(state.closeBtn)
  bindCursorHover(state.prevBtn)
  bindCursorHover(state.nextBtn)

  state.closeBtn.addEventListener('click', () => close(false))
  state.prevBtn.addEventListener('click', () => renderSlide(state.index - 1, -1))
  state.nextBtn.addEventListener('click', () => renderSlide(state.index + 1, 1))

  overlay.addEventListener('click', (e) => {
    if (e.target === overlay) close(false)
  })

  document.addEventListener('keydown', (e) => {
    if (!state.isOpen || state.isClosing) return
    if (e.key === 'Escape') {
      e.preventDefault()
      close(false)
    } else if (e.key === 'ArrowLeft') {
      const entry = projectMediaStore.get(state.projectKey)
      if (entry && entry.media.length > 1) {
        e.preventDefault()
        renderSlide(state.index - 1, -1)
      }
    } else if (e.key === 'ArrowRight') {
      const entry = projectMediaStore.get(state.projectKey)
      if (entry && entry.media.length > 1) {
        e.preventDefault()
        renderSlide(state.index + 1, 1)
      }
    }
  })

  lightboxState = state
  return state
}

function openMediaLightbox(projectKey, startIndex = 0, lang = getCurrentLang(), sourceEl = null) {
  const entry = projectMediaStore.get(projectKey)
  if (!entry || entry.media.length === 0) return

  const lb = ensureLightbox()
  gsap.killTweensOf([lb.overlay, lb.stageEl])
  lb.overlay.style.opacity = ''
  lb.isClosing = false
  lb.sourceEl = sourceEl
  lb.lastFocused = document.activeElement
  lb.projectKey = projectKey
  lb.lang = lang
  lb.isOpen = true

  lb.renderSlide(startIndex, 0)

  const prefersReduced = prefersReducedMotion()

  if (sourceEl && !prefersReduced) {
    const srcRect = sourceEl.getBoundingClientRect()
    lb.dialog.style.transition = 'none'
    lb.dialog.style.transform = 'none'
    lb.overlay.classList.add('is-open')
    lb.overlay.setAttribute('aria-hidden', 'false')
    document.body.classList.add('lightbox-open')

    const dstRect = lb.stageEl.getBoundingClientRect()
    if (srcRect.width > 0 && srcRect.height > 0 && dstRect.width > 0 && dstRect.height > 0) {
      const dx = (srcRect.left + srcRect.width / 2) - (dstRect.left + dstRect.width / 2)
      const dy = (srcRect.top + srcRect.height / 2) - (dstRect.top + dstRect.height / 2)
      const sx = Math.max(0.25, Math.min(1, srcRect.width / dstRect.width))
      const sy = Math.max(0.25, Math.min(1, srcRect.height / dstRect.height))
      gsap.fromTo(
        lb.stageEl,
        { x: dx, y: dy, scaleX: sx, scaleY: sy, borderRadius: '14px' },
        { x: 0, y: 0, scaleX: 1, scaleY: 1, duration: 0.42, ease: 'power3.out', clearProps: 'transform,borderRadius' }
      )
    }
  } else {
    lb.dialog.style.transition = ''
    lb.dialog.style.transform = ''
    lb.overlay.classList.add('is-open')
    lb.overlay.setAttribute('aria-hidden', 'false')
    document.body.classList.add('lightbox-open')
  }

  if (window.lenis) window.lenis.stop()
  lb.closeBtn.focus({ preventScroll: true })
}

function wireProjectMediaInteractions(lang = getCurrentLang()) {
  document.querySelectorAll('.media-stage').forEach((stageEl) => {
    attachMediaAssetSafety(stageEl)

    const viewportBtn = stageEl.querySelector('.media-viewport')
    const prevBtn = stageEl.querySelector('.media-nav-btn--prev')
    const nextBtn = stageEl.querySelector('.media-nav-btn--next')
    const thumbBtns = stageEl.querySelectorAll('.media-thumb')

    if (viewportBtn) {
      bindCursorHover(viewportBtn)
      viewportBtn.addEventListener('click', () => {
        const key = stageEl.dataset.projectKey
        const idx = Number(stageEl.dataset.activeIndex || 0)
        openMediaLightbox(key, idx, lang, viewportBtn)
      })
    }

    if (prevBtn) {
      bindCursorHover(prevBtn)
      prevBtn.addEventListener('click', () => {
        const curr = Number(stageEl.dataset.activeIndex || 0)
        switchStageSlide(stageEl, curr - 1, lang, -1)
      })
    }

    if (nextBtn) {
      bindCursorHover(nextBtn)
      nextBtn.addEventListener('click', () => {
        const curr = Number(stageEl.dataset.activeIndex || 0)
        switchStageSlide(stageEl, curr + 1, lang, 1)
      })
    }

    thumbBtns.forEach((btn) => {
      bindCursorHover(btn)
      btn.addEventListener('click', () => {
        const curr = Number(stageEl.dataset.activeIndex || 0)
        const nextIdx = Number(btn.dataset.slideIndex || 0)
        switchStageSlide(stageEl, nextIdx, lang, nextIdx >= curr ? 1 : -1)
      })
    })
  })

  document.querySelectorAll('.slide-inspect-btn').forEach((btn) => {
    bindCursorHover(btn)
    btn.addEventListener('click', () => {
      const card = btn.closest('.project-slide')
      const stageEl = card ? card.querySelector('.media-stage') : null
      const viewportBtn = card ? card.querySelector('.media-viewport') : null
      const key = stageEl ? stageEl.dataset.projectKey : btn.dataset.projectKey
      const idx = stageEl ? Number(stageEl.dataset.activeIndex || 0) : 0
      openMediaLightbox(key, idx, lang, viewportBtn || btn)
    })
  })

  observeMediaVideos()
}

function initProjectSlideMotion() {
  projectScrollTriggers.forEach((st) => st.kill())
  projectScrollTriggers = []

  const prefersReduced =
    window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches
  if (!window.gsap || !window.ScrollTrigger || prefersReduced) return

  const slides = document.querySelectorAll('.project-slide')
  if (slides.length === 0) return

  slides.forEach((slide) => {
    const rect = slide.getBoundingClientRect()
    const belowFold = rect.top > window.innerHeight * 0.88

    // 1. Subtle Scroll-Linked Card-Stack Depth (never hides opacity)
    const cardTween = window.gsap.fromTo(
      slide,
      { y: belowFold ? 28 : 0, scale: belowFold ? 0.984 : 1 },
      {
        y: 0,
        scale: 1,
        ease: 'none',
        scrollTrigger: {
          trigger: slide,
          start: 'top 94%',
          end: 'top 56%',
          scrub: 0.55
        }
      }
    )
    if (cardTween.scrollTrigger) projectScrollTriggers.push(cardTween.scrollTrigger)

    // 2. Optical Mask Reveal on viewport (opacity always remains 1)
    const viewport = slide.querySelector('.media-viewport')
    if (viewport && belowFold) {
      const revealTween = window.gsap.fromTo(
        viewport,
        { clipPath: 'inset(0% 0% 14% 0% round 14px)' },
        {
          clipPath: 'inset(0% 0% 0% 0% round 14px)',
          duration: 0.78,
          ease: 'power3.out',
          clearProps: 'clipPath',
          scrollTrigger: {
            trigger: slide,
            start: 'top 86%',
            once: true
          }
        }
      )
      if (revealTween.scrollTrigger) projectScrollTriggers.push(revealTween.scrollTrigger)
    }

    // 3. Subtle Scroll-Linked Inner Media Parallax
    const parallaxWrap = slide.querySelector('.media-parallax-wrap')
    if (parallaxWrap) {
      const pxTween = window.gsap.fromTo(
        parallaxWrap,
        { yPercent: -1.4 },
        {
          yPercent: 1.4,
          ease: 'none',
          scrollTrigger: {
            trigger: slide,
            start: 'top bottom',
            end: 'bottom top',
            scrub: true
          }
        }
      )
      if (pxTween.scrollTrigger) projectScrollTriggers.push(pxTween.scrollTrigger)
    }
  })
}

let showcase = null
const projectModule = () => import('./showcase.js')
async function loadProjects(lang = getCurrentLang()) {
  const [{ createShowcase }, projects] = await Promise.all([projectModule(), getProjects(lang)])
  if (currentRoute !== 'projects' || getCurrentLang() !== lang || !projects.length) return
  showcase?.stopMotion()
  showcase = createShowcase({
    projects, lang, escape: escapeAttr, previous: showcase?.state,
    openMedia: (id, trigger) => openMediaLightbox(id, 0, lang, trigger)
  })
  projectMediaStore.clear()
  showcase.orderedProjects.forEach((project, i) => {
    const media = project.media?.filter(item => item.src) || []
    const projectNumber = String(i + 1).padStart(2, '0')
    if (media.length) projectMediaStore.set(project.id, { ...project, projectNumber, media })
  })
  if (lightboxState?.isOpen) {
    lightboxState.lang = lang
    lightboxState.renderSlide(lightboxState.index)
  }
}

// ─── Load about items from local data and inject into section containers ──────
async function loadAboutItems(lang = getCurrentLang()) {
  try {
    const items = await getAboutItems(lang)
    if (!items || items.length === 0) return

    const bySection = { bio: [], edu: [], skills: [] }
    items.forEach(item => {
      const sec = item.section || 'bio'
      if (bySection[sec]) bySection[sec].push(item)
    })

    let injected = false
    Object.entries(bySection).forEach(([sec, secItems]) => {
      const container = document.getElementById(`about-${sec}-container`)
      if (!container) return
      container.innerHTML = secItems.map(renderAboutCard).join('')
      injected = true
    })

    if (injected) wireUpInteractions()
  } catch (err) {
    console.warn('Local about items load failed.', err)
  }
}

// Lazy 3D controller & SPA Route Lifecycle
let home3DPromise = null
let sceneIntent = null
let currentRoute = resolveRoute(window.location.pathname) || document.body?.dataset?.page || 'home'
let routeToken = 0
let scrambledTextController = null
let waveController = null
let sidebarController = null
let homeScrollSyncUnsub = null

function ensureWebglCanvas() {
  let canvas = document.getElementById('webgl-canvas')
  if (!canvas) {
    canvas = document.createElement('canvas')
    canvas.id = 'webgl-canvas'
    document.body.prepend(canvas)
  }
  return canvas
}

function ensureHome3DScene() {
  sceneIntent?.abort()
  sceneIntent = null
  if (currentRoute !== 'home') return
  ensureWebglCanvas()
  if (home3DCtrl) {
    if (currentRoute === 'home') home3DCtrl.resume()
    return Promise.resolve(home3DCtrl)
  }
  if (!home3DPromise) {
    // Start the decoder and the model together, only when heading to the timeline.
    const bytes = fetch(timelineModel).then(response => {
      if (!response.ok) throw new Error(`Model request failed (${response.status})`)
      return response.arrayBuffer()
    })
    home3DPromise = Promise.all([import('./3d-scene.js'), bytes]).then(([mod, buffer]) => {
      const ctrl = mod.init3DScene(buffer)
      home3DCtrl = ctrl
      if (currentRoute !== 'home') {
        ctrl.pause()
      }
      return ctrl
    }).catch(error => {
      home3DPromise = null
      console.warn('Timeline 3D unavailable. The articles remain readable.', error)
    })
  }
  return home3DPromise
}

function prepareTimeline(hash) {
  if (home3DCtrl || home3DPromise || hash === '#timeline-view' || window.scrollY > 0) {
    ensureHome3DScene()
    return
  }
  sceneIntent = new AbortController()
  const options = { passive: true, signal: sceneIntent.signal }
  window.addEventListener('scroll', () => {
    if (window.scrollY > 0) ensureHome3DScene()
  }, options)
  document.querySelectorAll('.spiderverse-button, a[href$="#timeline-view"]').forEach(el => {
    el.addEventListener('pointermove', ensureHome3DScene, options)
    el.addEventListener('pointerdown', ensureHome3DScene, options)
    el.addEventListener('focus', ensureHome3DScene, options)
  })
}

function scrollToHashTarget(hashStr = window.location.hash, { immediate = false } = {}) {
  const hash = hashStr || ''
  if (!hash || hash.length <= 1) return false
  const targetId = decodeURIComponent(hash.slice(1))
  if (currentRoute === 'projects' && showcase?.reveal(targetId, immediate)) return true
  const targetEl = document.getElementById(targetId)
  if (!targetEl) return false

  if (targetId === 'timeline-view') {
    if (sceneIntent || !home3DPromise) ensureHome3DScene()
    // Scroll 6px into #timeline-view so both the white hero bottom and 2px wave seam sit cleanly above y=0
    lenis.scrollTo(targetEl, { offset: 6, duration: 0.9, immediate })
    return true
  }

  if (sidebarController && sidebarController.scrollToSectionId(targetId, { immediate })) {
    return true
  }

  lenis.scrollTo(targetEl, { offset: -110, duration: 0.85, immediate })
  return true
}

// ─── Liquid Top-Nav Pill + Scroll Progress Beam + Hero↔Blog Nav Morph ──────
const topNavEl = document.querySelector('.top-nav')
let topNavPillEl = null
let scrollProgressBarEl = null
let lastHomeInTimeline = null
let progressRafId = null
let transitionSeq = 0

if (topNavEl) {
  topNavPillEl = document.createElement('span')
  topNavPillEl.className = 'top-nav-pill'
  topNavPillEl.setAttribute('aria-hidden', 'true')
  topNavEl.prepend(topNavPillEl)
  topNavEl.classList.add('has-pill')
}

scrollProgressBarEl = document.createElement('div')
scrollProgressBarEl.className = 'scroll-progress-bar'
scrollProgressBarEl.setAttribute('aria-hidden', 'true')
document.body.appendChild(scrollProgressBarEl)

function positionTopNavPill(immediate = false) {
  if (!topNavEl || !topNavPillEl) return
  const activeLink = topNavEl.querySelector('.top-nav-link.active')
  if (!activeLink) {
    topNavPillEl.style.opacity = '0'
    return
  }

  const x = activeLink.offsetLeft
  const y = activeLink.offsetTop
  const width = activeLink.offsetWidth
  const height = activeLink.offsetHeight

  if (width <= 0 || height <= 0) return
  topNavPillEl.style.opacity = '1'

  if (immediate || prefersReducedMotion()) {
    gsap.killTweensOf(topNavPillEl)
    gsap.set(topNavPillEl, { x, y, width, height })
  } else {
    gsap.to(topNavPillEl, {
      x,
      y,
      width,
      height,
      duration: 0.42,
      ease: 'expo.out',
      overwrite: 'auto'
    })
  }
}

if (topNavEl && typeof ResizeObserver !== 'undefined') {
  const navRO = new ResizeObserver(() => positionTopNavPill(true))
  navRO.observe(topNavEl)
}
window.addEventListener('resize', () => {
  positionTopNavPill(true)
  scheduleProgressAndNavSync()
})
if (document.fonts && document.fonts.ready) {
  document.fonts.ready.then(() => positionTopNavPill(true)).catch(() => {})
}

function updateScrollProgressAndNav() {
  if (scrollProgressBarEl) {
    const maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight)
    const ratio = maxScroll > 0 ? Math.max(0, Math.min(1, window.scrollY / maxScroll)) : 0
    scrollProgressBarEl.style.transform = `scaleX(${ratio.toFixed(4)})`
  }

  if (!topNavEl) return
  if (currentRoute === 'home') {
    const timelineEl = document.getElementById('timeline-view')
    const inTimeline = timelineEl ? timelineEl.getBoundingClientRect().top <= 48 : false
    topNavEl.classList.toggle('top-nav--blend', !inTimeline)
    topNavEl.classList.toggle('top-nav--scrolled', inTimeline || window.scrollY > 36)

    if (lastHomeInTimeline !== inTimeline) {
      lastHomeInTimeline = inTimeline
      document.querySelectorAll('.top-nav-link').forEach((link) => {
        const href = link.getAttribute('href') || ''
        const isBlog = href.includes('#timeline-view')
        const isHome = href === '/' || href === '/index.html'
        if (isBlog || isHome) {
          const active = inTimeline ? isBlog : isHome
          link.classList.toggle('active', active)
          if (active) link.setAttribute('aria-current', 'page')
          else link.removeAttribute('aria-current')
        }
      })
      positionTopNavPill(false)
    }
  } else {
    lastHomeInTimeline = null
    topNavEl.classList.remove('top-nav--blend')
    topNavEl.classList.toggle('top-nav--scrolled', window.scrollY > 24)
  }
}

function scheduleProgressAndNavSync() {
  if (progressRafId !== null) return
  progressRafId = requestAnimationFrame(() => {
    progressRafId = null
    updateScrollProgressAndNav()
  })
}

lenis.on('scroll', scheduleProgressAndNavSync)

function syncHomeBlogNavOnScroll() {
  if (currentRoute !== 'home') return
  updateScrollProgressAndNav()
}

function syncShellChrome(route, hash = '', { immediatePill = false } = {}) {
  document.body.dataset.page = route
  document.body.classList.toggle('page-dark', route !== 'home')

  const showBlogActive = route === 'home' && hash === '#timeline-view'
  if (route === 'home') {
    lastHomeInTimeline = showBlogActive ? true : null
  } else {
    lastHomeInTimeline = null
  }

  if (topNavEl) {
    topNavEl.classList.toggle('top-nav--blend', route === 'home' && !showBlogActive)
    topNavEl.classList.toggle('top-nav--scrolled', showBlogActive || (route !== 'home' && window.scrollY > 24))
  }

  document.querySelectorAll('.top-nav-link').forEach((link) => {
    const href = link.getAttribute('href') || ''
    let isActive = false
    if (route === 'home') {
      isActive = showBlogActive ? href.includes('#timeline-view') : (href === '/' || href === '/index.html')
    } else if (route === 'projects') {
      isActive = href.includes('projects')
    } else if (route === 'about') {
      isActive = href.includes('about')
    }
    link.classList.toggle('active', isActive)
    if (isActive) link.setAttribute('aria-current', 'page')
    else link.removeAttribute('aria-current')
  })

  positionTopNavPill(immediatePill)

  const navLogoLink = document.querySelector('.navbar-logo-link')
  if (navLogoLink) {
    navLogoLink.style.mixBlendMode = route === 'home' ? 'difference' : 'normal'
    navLogoLink.querySelectorAll('.nav-draw-path').forEach((pathEl) => {
      if (route === 'home') {
        pathEl.setAttribute('fill', 'none')
        pathEl.setAttribute('stroke', 'currentColor')
        pathEl.setAttribute('stroke-width', '2.5')
      } else {
        pathEl.setAttribute('fill', 'currentColor')
        pathEl.setAttribute('stroke', 'none')
        pathEl.setAttribute('stroke-width', '2')
      }
    })
  }
}

function unmountCurrentRoute() {
  sceneIntent?.abort()
  sceneIntent = null
  showcase?.stopMotion()
  showcase = null
  if (lightboxState && lightboxState.isOpen && typeof lightboxState.close === 'function') {
    lightboxState.close(true)
  }
  document.body.setAttribute('data-hover', 'false')
  document.body.setAttribute('data-hover-inverse', 'false')

  if (homeScrollSyncUnsub) {
    lenis.off('scroll', homeScrollSyncUnsub)
    homeScrollSyncUnsub = null
  }

  if (scrambledTextController && typeof scrambledTextController.destroy === 'function') {
    scrambledTextController.destroy()
    scrambledTextController = null
  }

  if (sidebarController && typeof sidebarController.destroy === 'function') {
    sidebarController.destroy()
    sidebarController = null
  }

  if (waveController && typeof waveController.destroy === 'function') {
    waveController.destroy()
    waveController = null
  }

  activeWheels.forEach((wheel) => {
    if (wheel && typeof wheel.destroy === 'function') {
      wheel.destroy()
    }
  })
  activeWheels.clear()

  projectScrollTriggers.forEach((st) => st.kill())
  projectScrollTriggers = []

  if (mediaVideoObserver) {
    mediaVideoObserver.disconnect()
  }

  if (home3DCtrl) {
    home3DCtrl.pause()
  }
}

async function mountRoute(route, { hash = '', isInitial = false } = {}) {
  const token = ++routeToken
  const prevRoute = currentRoute

  if (!isInitial) {
    unmountCurrentRoute()
    const mainEl = document.querySelector('main')
    if (mainEl) {
      mainEl.innerHTML = getPageMarkup(route)
    }
    if (!hash) {
      window.scrollTo(0, 0)
    }
  }

  currentRoute = route
  syncShellChrome(route, hash, { immediatePill: isInitial })
  const activeLang = getCurrentLang()
  applyStaticTranslations(activeLang)
  positionTopNavPill(isInitial)

  if (route === 'home') {
    scrambledTextController = initScrambledText('.scramble-line', {
      radius: 120,
      duration: 1.2,
      speed: 0.6,
      scrambleChars: '01.:/\\|'
    })

    const discoverBtn = document.querySelector('.spiderverse-button')
    const timelineView = document.getElementById('timeline-view')
    if (discoverBtn && timelineView) {
      discoverBtn.addEventListener('click', () => {
        lenis.scrollTo(timelineView, { offset: 6, duration: 0.9 })
      })
    }

    waveController = initWaveDivider()
    homeScrollSyncUnsub = syncHomeBlogNavOnScroll
    lenis.on('scroll', homeScrollSyncUnsub)

    prepareTimeline(hash)
    await loadBlogPosts(activeLang)
    if (token !== routeToken) return
  } else if (route === 'projects') {
    await loadProjects(activeLang)
    if (token !== routeToken) return
  } else if (route === 'about') {
    await loadAboutItems(activeLang)
    if (token !== routeToken) return
    sidebarController = initSidebarScrollSpy()
  }

  ScrollTrigger.refresh()
  if (sidebarController) sidebarController.refresh(true)

  const crossRouteToTimeline = !isInitial && prevRoute !== route && route === 'home' && hash === '#timeline-view'
  if (crossRouteToTimeline) {
    // Jump cleanly onto dark timeline before syncing nav & enter reveal so zero white hero edge or pill flicker occurs
    scrollToHashTarget(hash, { immediate: true })
    ScrollTrigger.refresh()
    if (home3DCtrl) home3DCtrl.rebindScroll()
    updateScrollProgressAndNav()
  } else {
    updateScrollProgressAndNav()
    if (hash) {
      requestAnimationFrame(() => {
        if (token !== routeToken) return
        ScrollTrigger.refresh()
        if (sidebarController) sidebarController.refresh(true)
        scrollToHashTarget(hash, { immediate: false })
        updateScrollProgressAndNav()
      })
    }
  }
}

// Fade through the dark page background. The persistent navigation stays live.
let pageFades = []
function cancelPageFade() {
  transitionSeq++
  pageFades.forEach(animation => animation.cancel())
  pageFades = []
}

async function runRouteTransition(nextRoute, hash = '') {
  if (nextRoute === 'projects') projectModule().catch(() => {})
  const main = document.querySelector('main')
  const from = main ? Number(getComputedStyle(main).opacity) : 1
  cancelPageFade()
  cancelReveal()
  const seq = transitionSeq
  lenis.scrollTo(window.scrollY, { immediate:true })
  if (!main || prefersReducedMotion()) return mountRoute(nextRoute, { hash })

  const surfaces = () => [main, document.querySelector('#webgl-canvas:not(.is-hidden)')].filter(Boolean)
  const outgoing = surfaces().map(el => el.animate([{ opacity:from }, { opacity:0 }],
    { duration:110, easing:'ease-in', fill:'forwards' }))
  pageFades = outgoing
  try {
    await outgoing[0].finished.catch(() => {})
    if (seq !== transitionSeq) return
    await mountRoute(nextRoute, { hash })
  } finally {
    outgoing.forEach(animation => animation.cancel())
  }
  if (seq !== transitionSeq || prefersReducedMotion()) return
  pageFades = surfaces().map(el => el.animate([{ opacity:0 }, { opacity:1 }],
    { duration:210, easing:'cubic-bezier(.2,.68,.35,1)' }))
}

document.addEventListener('click', (e) => {
  if (e.defaultPrevented || e.button !== 0) return
  if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return

  const anchor = e.target.closest?.('a[href]')
  if (!anchor) return
  if (anchor.hasAttribute('download')) return
  const target = anchor.getAttribute('target')
  if (target && target !== '_self') return

  const rawHref = anchor.getAttribute('href') || ''
  if (!rawHref || rawHref.startsWith('mailto:') || rawHref.startsWith('tel:') || rawHref.startsWith('javascript:')) return

  let url
  try {
    url = new URL(anchor.href, window.location.href)
  } catch (_) {
    return
  }

  if (url.origin !== window.location.origin) return

  const nextRoute = resolveRoute(url.pathname)
  if (!nextRoute) return

  const curLangParam = new URLSearchParams(window.location.search).get('lang')
  if (curLangParam && !url.searchParams.has('lang')) {
    url.searchParams.set('lang', curLangParam)
  }

  e.preventDefault()
  const nextUrl = getCanonicalPath(nextRoute) + url.search + url.hash

  if (nextRoute === currentRoute) {
    cancelPageFade()
    if (url.hash) {
      if (window.location.pathname + window.location.search + window.location.hash !== nextUrl) {
        window.history.pushState({ route: currentRoute }, '', nextUrl)
      }
      syncShellChrome(currentRoute, url.hash)
      scrollToHashTarget(url.hash)
    } else {
      if (window.location.pathname + window.location.search + window.location.hash !== nextUrl) {
        window.history.pushState({ route: currentRoute }, '', nextUrl)
      }
      syncShellChrome(currentRoute, '')
      if (currentRoute === 'projects') showcase?.reset()
      lenis.scrollTo(0, { duration: 0.75 })
    }
    return
  }

  window.history.pushState({ route: nextRoute }, '', nextUrl)
  runRouteTransition(nextRoute, url.hash)
})

window.addEventListener('popstate', () => {
  const nextRoute = resolveRoute(window.location.pathname)
  if (!nextRoute) return
  if (nextRoute === currentRoute) {
    cancelPageFade()
    if (window.location.hash) {
      syncShellChrome(currentRoute, window.location.hash)
      scrollToHashTarget(window.location.hash)
    } else {
      syncShellChrome(currentRoute, '')
      if (currentRoute === 'projects') showcase?.reset()
      lenis.scrollTo(0, { duration: 0.6 })
    }
    return
  }
  runRouteTransition(nextRoute, window.location.hash)
})

window.addEventListener('hashchange', () => scrollToHashTarget(window.location.hash))

// Re-render active route cleanly on EN/ZH toggle while preserving scroll position & sliding nav pill
onLangChange((lang) => {
  requestAnimationFrame(() => positionTopNavPill(false))
  if (currentRoute === 'home') {
    if (scrambledTextController && typeof scrambledTextController.rebuild === 'function') {
      scrambledTextController.rebuild()
    }
    loadBlogPosts(lang).then(() => {
      ScrollTrigger.refresh()
      updateScrollProgressAndNav()
    })
  } else if (currentRoute === 'projects') {
    loadProjects(lang).then(() => {
      ScrollTrigger.refresh()
      if (sidebarController) sidebarController.refresh(true)
      updateScrollProgressAndNav()
    })
  } else if (currentRoute === 'about') {
    loadAboutItems(lang).then(() => {
      ScrollTrigger.refresh()
      if (sidebarController) sidebarController.refresh(true)
      updateScrollProgressAndNav()
    })
  }
})

// Boot initial route immediately without waiting for window.load
mountRoute(currentRoute, { hash: window.location.hash, isInitial: true })


// 2. Custom Cursor Logic
const cursorDot = document.querySelector('.cursor-dot');
const cursorOutline = document.querySelector('.cursor-outline');

if (cursorDot && cursorOutline) {
  window.addEventListener('mousemove', (e) => {
    const posX = e.clientX;
    const posY = e.clientY;

    cursorDot.style.left = `${posX}px`;
    cursorDot.style.top = `${posY}px`;

    gsap.to(cursorOutline, {
      x: posX,
      y: posY,
      duration: 0.15,
      ease: "power2.out"
    });
  });
}

const magneticElements = document.querySelectorAll('.magnetic, .magnetic-link');
magneticElements.forEach(el => {
  el.addEventListener('mouseenter', () => {
    if(el.dataset.cursor === "-inverse") {
      document.body.setAttribute('data-hover-inverse', 'true');
    }
    document.body.setAttribute('data-hover', 'true');
  });
  
  el.addEventListener('mouseleave', () => {
    document.body.setAttribute('data-hover', 'false');
    document.body.setAttribute('data-hover-inverse', 'false');
    gsap.to(el, { x: 0, y: 0, duration: 0.5, ease: "elastic.out(1, 0.3)" });
  });

  el.addEventListener('mousemove', (e) => {
    const rect = el.getBoundingClientRect();
    const h = rect.width / 2;
    const w = rect.height / 2;
    const x = e.clientX - rect.left - h;
    const y = e.clientY - rect.top - w;
    
    gsap.to(el, {
      x: x * 0.3,
      y: y * 0.3,
      duration: 0.4,
      ease: "power2.out"
    });
  });
});

wireUpInteractions();

if (document.querySelector('.hero-image')) {
  gsap.from('.hero-image', {
    opacity: 0,
    y: 70,
    duration: 1.1,
    ease: 'power2.out'
  });
}


// 5. ScrollSpy Logic (Left Sidebar smoothly follows, aligns & glides with Right Content)
function initSidebarScrollSpy() {
  const sidebar = document.querySelector('.sticky-sidebar');
  const navDots = sidebar ? sidebar.querySelector('.nav-dots') : null;
  if (!sidebar || !navDots) return null;

  const navItems = Array.from(navDots.querySelectorAll('.nav-item'));
  const sectionPairs = navItems
    .map((item) => {
      const targetId = item.getAttribute('data-target');
      const section = targetId ? document.getElementById(targetId) : null;
      return section ? { item, section, targetId } : null;
    })
    .filter(Boolean);

  if (sectionPairs.length === 0) return null;

  navDots.querySelectorAll('.nav-rail-fill, .nav-active-thumb').forEach((el) => el.remove());

  // Inject vertical rail progress fill + gliding active orb
  const railFill = document.createElement('li');
  railFill.className = 'nav-rail-fill';
  railFill.setAttribute('aria-hidden', 'true');

  const activeThumb = document.createElement('li');
  activeThumb.className = 'nav-active-thumb';
  activeThumb.setAttribute('aria-hidden', 'true');

  navDots.prepend(activeThumb);
  navDots.prepend(railFill);
  navDots.classList.add('has-thumb');

  const prefersReducedMotion = () =>
    window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const getStickyTop = () =>
    window.innerWidth > 1024 ? parseFloat(getComputedStyle(sidebar).top) || 120 : 96;

  const getItemThumbY = (item) => {
    const indicator = item.querySelector('.nav-indicator');
    if (indicator) {
      return indicator.getBoundingClientRect().top - navDots.getBoundingClientRect().top;
    }
    return item.offsetTop + Math.max(0, (item.offsetHeight - 40) / 2);
  };

  const getTargetScrollOffset = (pair) => {
    if (window.innerWidth <= 1024) return -96;
    // Align section header badge (32px) horizontally with sidebar indicator circle (40px)
    return -(getStickyTop() + getItemThumbY(pair.item) + 2);
  };

  const getDocumentTop = (el) => el.getBoundingClientRect().top + window.scrollY;

  let currentActiveIndex = -1;
  let clickLockActive = false;
  let clickLockTimer = null;
  let syncRafId = null;

  function positionThumb(index, immediate = false) {
    if (window.innerWidth <= 1024) return;
    const pair = sectionPairs[index];
    if (!pair) return;
    const targetY = getItemThumbY(pair.item);
    const instant = immediate || prefersReducedMotion();

    if (instant) {
      gsap.set(activeThumb, { y: targetY });
    } else {
      gsap.to(activeThumb, {
        y: targetY,
        duration: 0.55,
        ease: 'power3.out',
        overwrite: 'auto'
      });
    }
  }

  function setActiveNav(activeIndex, { immediate = false } = {}) {
    const clampedIndex = Math.max(0, Math.min(sectionPairs.length - 1, activeIndex));
    const changed = clampedIndex !== currentActiveIndex;
    currentActiveIndex = clampedIndex;

    sectionPairs.forEach((pair, index) => {
      const isActive = index === clampedIndex;
      pair.item.classList.toggle('active', isActive);
      pair.section.classList.toggle('is-active', isActive);
      if (isActive) {
        pair.item.setAttribute('aria-current', 'location');
      } else {
        pair.item.removeAttribute('aria-current');
      }
    });

    if (changed || immediate) {
      positionThumb(clampedIndex, immediate);
    }
  }

  function updateRailProgress(scrollY) {
    if (window.innerWidth <= 1024 || sectionPairs.length < 2) return;

    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const stickyTop = getStickyTop();

    const anchors = sectionPairs.map((pair) => {
      const raw = getDocumentTop(pair.section) - (stickyTop + getItemThumbY(pair.item) + 2);
      return Math.max(0, Math.min(maxScroll, raw));
    });

    // Guarantee strictly increasing anchors so piecewise interpolation never divides by 0
    for (let i = 1; i < anchors.length; i++) {
      if (anchors[i] <= anchors[i - 1]) {
        anchors[i] = Math.min(maxScroll, anchors[i - 1] + 1);
      }
    }

    const centers = sectionPairs.map((pair) => getItemThumbY(pair.item) + 20);
    const totalTrack = Math.max(1, centers[centers.length - 1] - centers[0]);

    let progress = 0;
    if (scrollY <= anchors[0]) {
      progress = 0;
    } else if (scrollY >= anchors[anchors.length - 1] - 2 || scrollY >= maxScroll - 24) {
      progress = 1;
    } else {
      for (let i = 0; i < anchors.length - 1; i++) {
        if (scrollY >= anchors[i] && scrollY <= anchors[i + 1]) {
          const segSpan = Math.max(1, anchors[i + 1] - anchors[i]);
          const segT = (scrollY - anchors[i]) / segSpan;
          const fillPx = centers[i] + (centers[i + 1] - centers[i]) * segT - centers[0];
          progress = Math.max(0, Math.min(1, fillPx / totalTrack));
          break;
        }
      }
    }

    railFill.style.transform = `translateX(-50%) scaleY(${progress.toFixed(4)})`;
  }

  function syncSidebarOnScroll({ immediateThumb = false } = {}) {
    const scrollY = window.scrollY;
    updateRailProgress(scrollY);

    if (clickLockActive && !immediateThumb) return;

    const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
    let nextIndex = 0;

    if (scrollY <= 10) {
      nextIndex = 0;
    } else if (maxScroll > 0 && scrollY >= maxScroll - 24) {
      nextIndex = sectionPairs.length - 1;
    } else {
      const stickyTop = getStickyTop();
      const isDesktop = window.innerWidth > 1024;
      for (let i = 0; i < sectionPairs.length; i++) {
        const rect = sectionPairs[i].section.getBoundingClientRect();
        const triggerY = isDesktop
          ? stickyTop + getItemThumbY(sectionPairs[i].item) + 90
          : Math.min(window.innerHeight * 0.38, 280);
        if (rect.top <= triggerY) {
          nextIndex = i;
        }
      }
    }

    setActiveNav(nextIndex, { immediate: immediateThumb });
  }

  function scheduleSidebarSync() {
    if (syncRafId !== null) return;
    syncRafId = requestAnimationFrame(() => {
      syncRafId = null;
      syncSidebarOnScroll();
    });
  }

  function releaseClickLock() {
    if (!clickLockActive) return;
    clickLockActive = false;
    clearTimeout(clickLockTimer);
  }

  function scrollToPair(index, { immediate = false } = {}) {
    const pair = sectionPairs[index];
    if (!pair) return;

    setActiveNav(index);
    clearTimeout(clickLockTimer);
    clickLockActive = true;

    const instant = immediate || prefersReducedMotion();
    const targetOffset = getTargetScrollOffset(pair);

    lenis.scrollTo(pair.section, {
      offset: targetOffset,
      duration: instant ? 0 : 0.9,
      immediate: instant,
      onComplete: () => {
        clickLockActive = false;
        syncSidebarOnScroll({ immediateThumb: instant });
      }
    });

    clickLockTimer = setTimeout(() => {
      clickLockActive = false;
      syncSidebarOnScroll();
    }, 1100);
  }

  sectionPairs.forEach((pair, index) => {
    pair.item.setAttribute('role', 'button');
    pair.item.setAttribute('tabindex', '0');

    pair.item.addEventListener('click', () => scrollToPair(index));
    pair.item.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        scrollToPair(index);
      }
    });
    pair.item.addEventListener('mouseenter', () => {
      document.body.setAttribute('data-hover', 'true');
    });
    pair.item.addEventListener('mouseleave', () => {
      document.body.setAttribute('data-hover', 'false');
    });
  });

  const onResize = () => syncSidebarOnScroll({ immediateThumb: true });

  lenis.on('scroll', scheduleSidebarSync);
  window.addEventListener('scroll', scheduleSidebarSync, { passive: true });
  window.addEventListener('wheel', releaseClickLock, { passive: true });
  window.addEventListener('touchstart', releaseClickLock, { passive: true });
  window.addEventListener('resize', onResize);

  const scrollContent = document.querySelector('.scroll-content');
  let ro = null;
  if (scrollContent && typeof ResizeObserver !== 'undefined') {
    ro = new ResizeObserver(() => syncSidebarOnScroll({ immediateThumb: true }));
    ro.observe(scrollContent);
  }

  // Initial paint alignment (no jump animation)
  syncSidebarOnScroll({ immediateThumb: true });

  return {
    refresh: (immediate = false) => syncSidebarOnScroll({ immediateThumb: immediate }),
    scrollToSectionId: (id, opts = {}) => {
      const idx = sectionPairs.findIndex((p) => p.targetId === id);
      if (idx === -1) return false;
      scrollToPair(idx, opts);
      return true;
    },
    destroy() {
      lenis.off('scroll', scheduleSidebarSync);
      window.removeEventListener('scroll', scheduleSidebarSync);
      window.removeEventListener('wheel', releaseClickLock);
      window.removeEventListener('touchstart', releaseClickLock);
      window.removeEventListener('resize', onResize);
      if (ro) ro.disconnect();
      if (syncRafId !== null) cancelAnimationFrame(syncRafId);
      clearTimeout(clickLockTimer);
    }
  };
}

// 6. Interactive Wave Path (Day/Night Divider)
function initWaveDivider() {
  const wavePath = document.querySelector('.wave-path');
  const waveHoverArea = document.querySelector('.wave-hover-area');
  if (!wavePath || !waveHoverArea) {
    return { destroy: () => {} };
  }

  let progress = 0;
  let x = 0.5;
  let time = Math.PI / 2;
  let reqId = null;

  const lerp = (a, b, n) => (1 - n) * a + n * b;

  const setPath = (prog) => {
    const width = window.innerWidth * 0.7;
    wavePath.setAttributeNS(null, 'd', `M0 150 Q${width * x} ${150 + prog}, ${width} 150`);
  };

  const resetAnimation = () => {
    time = Math.PI / 2;
    progress = 0;
    setPath(0);
  };

  const animateOut = () => {
    const newProgress = progress * Math.sin(time);
    progress = lerp(progress, 0, 0.025);
    time += 0.2;
    setPath(newProgress);

    if (Math.abs(progress) > 0.5) {
      reqId = requestAnimationFrame(animateOut);
    } else {
      reqId = null;
      resetAnimation();
    }
  };

  const onResize = () => setPath(0);

  setPath(0);
  window.addEventListener('resize', onResize);

  waveHoverArea.addEventListener('mouseenter', () => {
    if (reqId) {
      cancelAnimationFrame(reqId);
      reqId = null;
      resetAnimation();
    }
  });

  waveHoverArea.addEventListener('mousemove', (e) => {
    const pathBound = waveHoverArea.getBoundingClientRect();
    x = (e.clientX - pathBound.left) / pathBound.width;
    progress += e.movementY;
    setPath(progress);
  });

  waveHoverArea.addEventListener('mouseleave', () => {
    animateOut();
  });

  return {
    destroy() {
      window.removeEventListener('resize', onResize);
      if (reqId) {
        cancelAnimationFrame(reqId);
        reqId = null;
      }
    }
  };
}

// ── Splash Screen (Non-Blocking & Once Per Session) + Navbar Logo Reveal ──
function initSplashAndLogo() {
  const splash = document.getElementById('splash-screen');
  const fade = splash?.getAnimations().find(a => a.animationName === 'splash-out')
  const entranceDelay = fade ? Math.max(0, 300 - fade.currentTime) : 60
  if (fade) fade.finished.then(() => splash.remove(), () => splash.remove())
  else splash?.remove()

  const navWrap = document.getElementById('nav-logo-wrap');
  const navLink = document.querySelector('.navbar-logo-link');
  const seg_l = document.getElementById('nav_seg_l');
  const seg_r = document.getElementById('nav_seg_r');
  const seg_c = document.getElementById('nav_seg_c');

  if (navWrap && seg_l && seg_r && seg_c) {
    navWrap.style.opacity = '0';

    setTimeout(() => {
      navWrap.style.opacity = '1';

      const playCoinFlip = () => {
        navWrap.getAnimations().forEach(a => a.cancel());
        navWrap.animate([
          { opacity: 0, transform: 'perspective(600px) rotateY(-180deg) scale(0.5)' },
          { opacity: 1, transform: 'perspective(600px) rotateY(10deg) scale(1.05)', offset: 0.65 },
          { opacity: 1, transform: 'perspective(600px) rotateY(-5deg) scale(0.98)', offset: 0.82 },
          { opacity: 1, transform: 'perspective(600px) rotateY(2deg) scale(1.01)', offset: 0.92 },
          { opacity: 1, transform: 'perspective(600px) rotateY(0deg) scale(1)' }
        ], {
          duration: 1000,
          easing: 'cubic-bezier(0.16,1,0.3,1)',
          fill: 'forwards'
        });
      };

      setTimeout(playCoinFlip, 700);
      navWrap.addEventListener('mouseenter', playCoinFlip);

      if (navLink) {
        navLink.addEventListener('touchstart', () => {
          playCoinFlip();
          navLink.classList.add('touch-active');
        }, { passive: true });

        navLink.addEventListener('touchend', () => {
          setTimeout(() => navLink.classList.remove('touch-active'), 4000);
        }, { passive: true });
      }

      seg_l.animate([
        { opacity: 0, transform: 'translateX(-40px)' },
        { opacity: 1, transform: 'translateX(0)' }
      ], { duration: 700, delay: 80, easing: 'cubic-bezier(0.34, 1.56, 0.64, 1)', fill: 'forwards' });

      seg_r.animate([
        { opacity: 0, transform: 'translateX(40px)' },
        { opacity: 1, transform: 'translateX(0)' }
      ], { duration: 700, delay: 220, easing: 'cubic-bezier(0.34, 1.56, 0.64, 1)', fill: 'forwards' });

      seg_c.animate([
        { opacity: 0, transform: 'translateY(-40px)' },
        { opacity: 1, transform: 'translateY(0)' }
      ], { duration: 600, delay: 380, easing: 'cubic-bezier(0.34, 1.56, 0.64, 1)', fill: 'forwards' });
    }, entranceDelay);
  }
}

initSplashAndLogo();
