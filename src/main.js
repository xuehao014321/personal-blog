import './style.css'
import './glitch.css'
import './spiderverse-button.css'
import './scrambled-text.css'
import { getBlogPosts, getProjects, getAboutItems } from './content.js'
import { getCurrentLang, setLang, onLangChange, t, applyStaticTranslations } from './i18n.js'
import { initScrambledText } from './scrambled-text.js'
import { init3DScene } from './3d-scene.js'

// Initialize 3D WebGL Background Scene (model.glb)
init3DScene();

// Apply initial language before splitting scramble lines
const initialLang = getCurrentLang();
applyStaticTranslations(initialLang);

// Initialize Scrambled Text (3 lines)
const scrambledTextController = initScrambledText('.scramble-line', {
  radius: 120,
  duration: 1.2,
  speed: 0.6,
  scrambleChars: '01.:/\\|'
});

// Wire Language Toggle & Top Nav Cursor Feedback
const langToggleBtn = document.getElementById('lang-toggle');
if (langToggleBtn) {
  langToggleBtn.addEventListener('click', () => {
    setLang(getCurrentLang() === 'en' ? 'zh' : 'en');
  });
}

document.querySelectorAll('.lang-toggle, .top-nav-link').forEach((el) => {
  el.addEventListener('mouseenter', () => {
    document.body.setAttribute('data-hover', 'true');
  });
  el.addEventListener('mouseleave', () => {
    document.body.setAttribute('data-hover', 'false');
  });
});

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

// ─── Render project card HTML ─────────────────────────────────────────────────
function renderProjectCard(project, lang = getCurrentLang()) {
  const tags = (project.tags || []).join(' · ')
  
  const descriptionHtml = (project.description || [])
    .map((p, i) => `<p ${i > 0 ? 'style="margin-top: 0.75rem;"' : ''}>${p}</p>`)
    .join('')

  const metricsHtml = (project.metrics && project.metrics.length > 0)
    ? `<div class="project-metrics">${project.metrics.map(m => `
        <div class="project-metric">
          <span class="metric-value">${m.value}</span>
          <span class="metric-label">${m.label}</span>
        </div>
      `).join('')}</div>`
    : ''

  const highlightsHtml = (project.highlights || [])
    .map(h => `<span class="highlight">${h}</span>`)
    .join('')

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

  const idAttr = project.id ? `id="${project.id}"` : ''
  const featuredClass = project.featured ? ' project-card--featured' : ''

  return `
    <div ${idAttr} class="bento-item project-card${featuredClass}">
      <div class="project-number">${project.projectNumber || ''}</div>
      <span class="tag">${tags}</span>
      <div>
        <h3>${project.title || ''}</h3>
        ${descriptionHtml}
        ${metricsHtml}
        ${highlightsHtml ? `<div class="project-highlights">${highlightsHtml}</div>` : ''}
      </div>
      ${linksHtml ? `<div class="card-links">${linksHtml}</div>` : ''}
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

    const wheelJobs = []
    Object.entries(byYear).forEach(([year, yearPosts]) => {
      const container = document.getElementById(`posts-${year}`)
      if (!container || yearPosts.length === 0) return

      // Render ALL years as a 3D OptionWheel to ensure consistent layout height!
      const job = import('./option-wheel.js').then(module => {
        if (renderToken !== blogRenderToken) return;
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

        const wheel = new module.OptionWheel(wheelWrapper, {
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
      });

      wheelJobs.push(job)
    })

    if (wheelJobs.length > 0) {
      await Promise.all(wheelJobs)
      wireUpInteractions()
    }
  } catch (err) {
    console.warn('Local blog posts load failed.', err)
  }
}

// ─── Load projects from local data and inject into category containers ────────
async function loadProjects(lang = getCurrentLang()) {
  try {
    const projects = await getProjects(lang)
    if (!projects || projects.length === 0) return

    const byCategory = { HW: [], FS: [], AI: [] }
    projects.forEach(proj => {
      const cat = proj.category || 'HW'
      if (byCategory[cat]) byCategory[cat].push(proj)
    })

    let injected = false
    Object.entries(byCategory).forEach(([cat, catProjects]) => {
      const countEl = document.getElementById(`count-${cat}`)
      if (countEl) {
        countEl.textContent = String(catProjects.length).padStart(2, '0')
      }
      const container = document.getElementById(`projects-${cat}`)
      if (!container) return
      container.innerHTML = catProjects.map(proj => renderProjectCard(proj, lang)).join('')
      injected = true
    })

    if (injected) wireUpInteractions()
  } catch (err) {
    console.warn('Local projects load failed.', err)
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

// Scroll smoothly to hash target (after dynamic content mounts)
let sidebarController = null

function scrollToHashTarget() {
  const hash = window.location.hash
  if (!hash || hash.length <= 1) return
  const targetId = decodeURIComponent(hash.slice(1))
  const targetEl = document.getElementById(targetId)
  if (!targetEl) return

  if (sidebarController && sidebarController.scrollToSectionId(targetId)) {
    return
  }

  if (window.lenis) {
    window.lenis.scrollTo(targetEl, { offset: -110 })
  } else {
    targetEl.scrollIntoView({ behavior: 'smooth' })
  }
}

window.addEventListener('hashchange', scrollToHashTarget)

// Load dynamic content in initial language
Promise.all([
  loadBlogPosts(initialLang),
  loadProjects(initialLang),
  loadAboutItems(initialLang)
]).then(() => {
  // Important: After DOM height changes from injected content, refresh GSAP, sidebar spy, and handle deep-link hashes!
  if (typeof ScrollTrigger !== 'undefined') {
    setTimeout(() => {
      ScrollTrigger.refresh()
      if (sidebarController) sidebarController.refresh(true)
      scrollToHashTarget()
    }, 150)
  } else {
    setTimeout(() => {
      if (sidebarController) sidebarController.refresh(true)
      scrollToHashTarget()
    }, 150)
  }
})

// Re-render cleanly on EN/ZH toggle while preserving scroll position
onLangChange((lang) => {
  if (scrambledTextController && typeof scrambledTextController.rebuild === 'function') {
    scrambledTextController.rebuild()
  }

  Promise.all([
    loadBlogPosts(lang),
    loadProjects(lang),
    loadAboutItems(lang)
  ]).then(() => {
    if (typeof ScrollTrigger !== 'undefined') {
      ScrollTrigger.refresh()
    }
    if (sidebarController) {
      sidebarController.refresh(true)
    }
  })
})


// 1. Initialize Lenis Smooth Scroll
const lenis = new Lenis({
  duration: 1.2,
  easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
  direction: 'vertical',
  gestureDirection: 'vertical',
  smooth: true,
});
window.lenis = lenis;

// Sync Lenis with GSAP ScrollTrigger (single ticker registration)
if (window.gsap && window.ScrollTrigger) {
  gsap.registerPlugin(ScrollTrigger);
  lenis.on('scroll', ScrollTrigger.update);

  window.gsap.ticker.add((time) => {
    lenis.raf(time * 1000);
  });
  window.gsap.ticker.lagSmoothing(0, 0);
} else {
  function raf(time) {
    lenis.raf(time);
    requestAnimationFrame(raf);
  }
  requestAnimationFrame(raf);
}


// 2. Custom Cursor Logic
const cursorDot = document.querySelector('.cursor-dot');
const cursorOutline = document.querySelector('.cursor-outline');

if (cursorDot && cursorOutline) {
  window.addEventListener('mousemove', (e) => {
    const posX = e.clientX;
    const posY = e.clientY;

    cursorDot.style.left = `${posX}px`;
    cursorDot.style.top = `${posY}px`;

    if (window.gsap) {
      gsap.to(cursorOutline, {
        x: posX,
        y: posY,
        duration: 0.15,
        ease: "power2.out"
      });
    }
  });
}

// Hero CTA ("DISCOVER MY WORK") smooth scroll to timeline
const discoverBtn = document.querySelector('.spiderverse-button');
const timelineView = document.getElementById('timeline-view');
if (discoverBtn && timelineView) {
  discoverBtn.addEventListener('click', () => {
    if (window.lenis) {
      window.lenis.scrollTo(timelineView, { offset: -40 });
    } else {
      timelineView.scrollIntoView({ behavior: 'smooth' });
    }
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


// 3. Spotlight Hover & GSAP Reveal for static elements
wireUpInteractions();


// 4. GSAP Entrance Animations (Hero image)
if (window.gsap && document.querySelector('.hero-image')) {
  gsap.from('.hero-image', {
    opacity: 0,
    y: 100,
    duration: 1.8,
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

    if (window.gsap) {
      if (instant) {
        window.gsap.set(activeThumb, { y: targetY });
      } else {
        window.gsap.to(activeThumb, {
          y: targetY,
          duration: 0.55,
          ease: 'power3.out',
          overwrite: 'auto'
        });
      }
    } else {
      activeThumb.style.transition = instant
        ? 'none'
        : 'transform 0.55s cubic-bezier(0.22, 1, 0.36, 1)';
      activeThumb.style.transform = `translate3d(0, ${targetY}px, 0)`;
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

  function scrollToPair(index) {
    const pair = sectionPairs[index];
    if (!pair) return;

    setActiveNav(index);
    clearTimeout(clickLockTimer);
    clickLockActive = true;

    const instant = prefersReducedMotion();
    const targetOffset = getTargetScrollOffset(pair);

    if (window.lenis) {
      window.lenis.scrollTo(pair.section, {
        offset: targetOffset,
        duration: instant ? 0 : 1.05,
        immediate: instant,
        onComplete: () => {
          clickLockActive = false;
          syncSidebarOnScroll();
        }
      });
    } else {
      pair.section.scrollIntoView({ behavior: instant ? 'auto' : 'smooth' });
    }

    clickLockTimer = setTimeout(() => {
      clickLockActive = false;
      syncSidebarOnScroll();
    }, 1250);
  }

  // Wire click, keyboard accessibility & custom cursor hover (without pulling circles off the rail)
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

  lenis.on('scroll', scheduleSidebarSync);
  window.addEventListener('scroll', scheduleSidebarSync, { passive: true });
  window.addEventListener('wheel', releaseClickLock, { passive: true });
  window.addEventListener('touchstart', releaseClickLock, { passive: true });
  window.addEventListener('resize', () => syncSidebarOnScroll({ immediateThumb: true }));

  const scrollContent = document.querySelector('.scroll-content');
  if (scrollContent && typeof ResizeObserver !== 'undefined') {
    const ro = new ResizeObserver(() => syncSidebarOnScroll({ immediateThumb: true }));
    ro.observe(scrollContent);
  }

  // Initial paint alignment (no jump animation)
  syncSidebarOnScroll({ immediateThumb: true });

  return {
    refresh: (immediate = false) => syncSidebarOnScroll({ immediateThumb: immediate }),
    scrollToSectionId: (id) => {
      const idx = sectionPairs.findIndex((p) => p.targetId === id);
      if (idx === -1) return false;
      scrollToPair(idx);
      return true;
    }
  };
}

sidebarController = initSidebarScrollSpy();

// 6. Interactive Wave Path (Day/Night Divider)
const wavePath = document.querySelector('.wave-path');
const waveHoverArea = document.querySelector('.wave-hover-area');

if (wavePath && waveHoverArea) {
  let progress = 0;
  let x = 0.5;
  let time = Math.PI / 2;
  let reqId = null;

  const lerp = (a, b, n) => (1 - n) * a + n * b;

  const setPath = (prog) => {
    const width = window.innerWidth * 0.7; // Matches 70vw CSS width
    // Draw bezier curve from (0, 150) to (width, 150), control point dynamically pulled by mouse
    wavePath.setAttributeNS(null, 'd', `M0 150 Q${width * x} ${150 + prog}, ${width} 150`);
  };

  // Initial draw
  setPath(0);
  window.addEventListener('resize', () => setPath(0));

  const animateOut = () => {
    const newProgress = progress * Math.sin(time);
    progress = lerp(progress, 0, 0.025); // Spring elasticity
    time += 0.2; // Speed of oscillation
    
    setPath(newProgress);
    
    // Keep animating until progress is small enough
    if (Math.abs(progress) > 0.5) {
      reqId = requestAnimationFrame(animateOut);
    } else {
      resetAnimation();
    }
  };

  const resetAnimation = () => {
    time = Math.PI / 2;
    progress = 0;
    setPath(0);
  };

  waveHoverArea.addEventListener('mouseenter', () => {
    if (reqId) {
      cancelAnimationFrame(reqId);
      resetAnimation();
    }
  });

  waveHoverArea.addEventListener('mousemove', (e) => {
    const movementY = e.movementY;
    const clientX = e.clientX;
    const pathBound = waveHoverArea.getBoundingClientRect();
    
    // Normalize mouse X relative to the SVG container (0 to 1)
    x = (clientX - pathBound.left) / pathBound.width;
    
    // Add vertical mouse velocity to the string tension
    progress += movementY;
    setPath(progress);
  });

  waveHoverArea.addEventListener('mouseleave', () => {
    animateOut();
  });
}

// ── Splash Screen & Navbar Logo Animation ──
window.addEventListener('load', () => {
  const splash = document.getElementById('splash-screen');
  const splashWrap = document.getElementById('splash-logo-wrap');
  
  const easeHard = 'cubic-bezier(0.22,1,0.36,1)';
  const easeOut = 'cubic-bezier(0.16,1,0.3,1)';
  const easeNarr = 'cubic-bezier(0.34,0,0.14,1)';
  const easeBack = 'cubic-bezier(0.34,1.56,0.64,1)';

  // --- Splash Screen: Elastic Bounce + Press & Pop ---
  if (splash && splashWrap) {
    const isMobile = window.innerWidth < 480;
    const isTablet = window.innerWidth < 768;
    const bounceOffset = isMobile ? -35 : (isTablet ? -50 : -80);
    const returnOffset = isMobile ? 5 : (isTablet ? 8 : 12);

    // 1. Elastic Bounce (starts immediately)
    splashWrap.animate([
      { transform: `translateX(${bounceOffset}px) scaleX(1.3) scaleY(0.7)`, easing: easeOut },
      { transform: `translateX(${returnOffset}px) scaleX(0.85) scaleY(1.15)`, offset: .5, easing: easeHard },
      { transform: `translateX(${bounceOffset * 0.08}px) scaleX(1.08) scaleY(0.94)`, offset: .68 },
      { transform: `translateX(${bounceOffset * -0.04}px) scaleX(0.97) scaleY(1.03)`, offset: .82 },
      { transform: 'translateX(0) scaleX(1) scaleY(1)' }
    ], { duration: 900, fill: 'forwards' });

    // 2. Press & Pop (starts after Bounce finishes)
    setTimeout(() => {
      splashWrap.animate([
        { transform: 'scaleX(1) scaleY(1)', easing: easeNarr },
        { transform: 'scaleX(1.35) scaleY(0.65)', offset: .2, easing: easeBack },
        { transform: 'scaleX(0.88) scaleY(1.18)', offset: .45 },
        { transform: 'scaleX(1.06) scaleY(0.95)', offset: .65 },
        { transform: 'scaleX(0.98) scaleY(1.02)', offset: .8 },
        { transform: 'scaleX(1) scaleY(1)' }
      ], { duration: 700, fill: 'forwards' });
    }, 1000);

    // Fade out splash screen completely
    setTimeout(() => {
      splash.style.transition = 'opacity 0.8s ease';
      splash.style.opacity = '0';
      setTimeout(() => { splash.style.display = 'none'; }, 800);
    }, 1900);
  }

  // --- Navbar Logo: Segmented Reveal + 3D Coin Flip (Pure WAAPI) ---
  const navWrap = document.getElementById('nav-logo-wrap');
  const navLink = document.querySelector('.navbar-logo-link');
  const seg_l = document.getElementById('nav_seg_l');
  const seg_r = document.getElementById('nav_seg_r');
  const seg_c = document.getElementById('nav_seg_c');

  if (navWrap && seg_l && seg_r && seg_c) {
    // 1. Initially hide the navbar logo container
    navWrap.style.opacity = '0';

    // 2. If splash screen exists, wait for it (1800ms). Otherwise, reveal immediately (100ms).
    const entranceDelay = splash ? 1800 : 100;

    setTimeout(() => {
      navWrap.style.opacity = '1';

      // 3D Coin Flip on wrapper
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
          easing: easeOut,
          fill: 'forwards'
        });
      };
      
      // Play on initial load AFTER the segmented reveal finishes (delay ~1000ms)
      setTimeout(playCoinFlip, 1000);
      navWrap.addEventListener('mouseenter', playCoinFlip); // Play on hover
      
      // Mobile Touch Handling for both Coin Flip and 4s Stroke Drawing
      if (navLink) {
        navLink.addEventListener('touchstart', (e) => {
          playCoinFlip();
          navLink.classList.add('touch-active');
        }, { passive: true });
        
        navLink.addEventListener('touchend', () => {
          setTimeout(() => navLink.classList.remove('touch-active'), 4000);
        }, { passive: true });
      }


      // Segment 1 (Left): slide in from left
      seg_l.animate([
        { opacity: 0, transform: 'translateX(-40px)' },
        { opacity: 1, transform: 'translateX(0)' }
      ], {
        duration: 700,
        delay: 80,
        easing: 'cubic-bezier(0.34, 1.56, 0.64, 1)',
        fill: 'forwards'
      });

      // Segment 2 (Right): slide in from right
      seg_r.animate([
        { opacity: 0, transform: 'translateX(40px)' },
        { opacity: 1, transform: 'translateX(0)' }
      ], {
        duration: 700,
        delay: 220,
        easing: 'cubic-bezier(0.34, 1.56, 0.64, 1)',
        fill: 'forwards'
      });

      // Segment 3 (Center): drop down from top
      seg_c.animate([
        { opacity: 0, transform: 'translateY(-40px)' },
        { opacity: 1, transform: 'translateY(0)' }
      ], {
        duration: 600,
        delay: 380,
        easing: 'cubic-bezier(0.34, 1.56, 0.64, 1)',
        fill: 'forwards'
      });
    }, entranceDelay);
  }
});
