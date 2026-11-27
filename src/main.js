import './style.css'
import './glitch.css'
import './bubble-menu.css'
import './spiderverse-button.css'
import './scrambled-text.css'
import { getBlogPosts, getProjects, getAboutItems } from './content.js'
import { initBubbleMenu } from './bubble-menu.js'
import { initScrambledText } from './scrambled-text.js'
import { init3DScene } from './3d-scene.js'

// Initialize 3D WebGL Background Scene (model.glb)
init3DScene();

// Initialize Navigation Menu
initBubbleMenu('#bubble-menu-container', {
  logo: 'HX',
  menuBg: '#ffffff',
  menuContentColor: '#111111'
});

// Initialize Scrambled Text (3 lines)
initScrambledText('.scramble-line', {
  radius: 120,
  duration: 1.2,
  speed: 0.6,
  scrambleChars: '01.:/\\|'
});

// ─── Render blog post card HTML ───────────────────────────────────────────────
function renderPostCard(post) {
  const tags = (post.tags || []).join(' · ')
  const hasLink = Boolean(post.link && post.link !== '#')
  const isGitHub = hasLink && /^https?:\/\/(www\.)?github\.com/i.test(post.link)
  const linkLabel = isGitHub ? 'View Repo ↗' : 'Read Article ↗'
  const linkHtml = hasLink
    ? `<a href="${post.link}" class="card-link card-link--primary" target="_blank" rel="noopener noreferrer">${linkLabel}</a>`
    : ''
  const readTime = post.readTime ? `<span class="read-time">${post.readTime} min read</span>` : ''
  const footerHtml = (linkHtml || readTime)
    ? `<div class="card-links">${linkHtml}${readTime}</div>`
    : ''
  return `
    <div class="bento-item gs_reveal" style="opacity:0;transform:translateY(40px)">
      <span class="tag">${tags}</span>
      <div>
        <h3>${post.title}</h3>
        <p>${post.excerpt || ''}</p>
      </div>
      ${footerHtml}
    </div>
  `
}

// ─── Render project card HTML ─────────────────────────────────────────────────
function renderProjectCard(project) {
  const tags = (project.tags || []).join(' · ')
  
  const descriptionHtml = (project.description || [])
    .map((p, i) => `<p ${i > 0 ? 'style="margin-top: 0.75rem;"' : ''}>${p}</p>`)
    .join('')

  const highlightsHtml = (project.highlights || [])
    .map(h => `<span class="highlight">${h}</span>`)
    .join('')

  let linksHtml = ''
  if (project.githubLink) {
    linksHtml += `<a href="${project.githubLink}" class="card-link" target="_blank" rel="noopener noreferrer">GitHub ↗</a>\n`
  }
  if (project.demoLink) {
    linksHtml += `<a href="${project.demoLink}" class="card-link card-link--primary" target="_blank" rel="noopener noreferrer">Live Demo ↗</a>\n`
  }
  if (project.reportLink) {
    linksHtml += `<a href="${project.reportLink}" class="card-link card-link--primary" target="_blank" rel="noopener noreferrer">Technical Report ↗</a>\n`
  }

  return `
    <div class="bento-item gs_reveal project-card" style="opacity:0;transform:translateY(40px)">
      <div class="project-number">${project.projectNumber || ''}</div>
      <span class="tag">${tags}</span>
      <div>
        <h3>${project.title || ''}</h3>
        ${descriptionHtml}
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
        return `<a href="${l.url}" class="${cls}" ${attrs}>${l.title} ↗</a>`
      }).join('\n')
    if (linkItems) {
      linksHtml = `<div class="card-links">${linkItems}</div>`
    }
  }

  return `
    <div class="bento-item gs_reveal" style="opacity:0;transform:translateY(40px)">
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

// ─── Shared function to wire up GSAP and hover effects ────────────────────────
function wireUpInteractions() {
  if (window.gsap) {
    gsap.utils.toArray('.gs_reveal').forEach(elem => {
      if (!elem.dataset.gsapReady) {
        elem.dataset.gsapReady = 'true'
        gsap.to(elem, {
          scrollTrigger: {
            trigger: elem,
            start: 'top 85%',
            toggleActions: 'play none none reverse',
          },
          y: 0,
          opacity: 1,
          duration: 1,
          ease: 'power3.out',
        })
      }
    })
  }

  document.querySelectorAll('.bento-item').forEach(attachSpotlight)

  if (typeof ScrollTrigger !== 'undefined') {
    ScrollTrigger.refresh()
  }
}

// ─── Load blog posts from local data and inject into year containers ──────────
async function loadBlogPosts() {
  try {
    const posts = await getBlogPosts()
    if (!posts || posts.length === 0) return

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

        new module.OptionWheel(wheelWrapper, {
          items: titleItems,
          rowH: 80, // Tighter spacing for titles
          curve: 1.2, 
          tilt: 12,   
          fade: 0.65,
          minOpacity: 0.05,
          inset: 10,
          side: parseInt(year, 10) % 2 === 0 ? 'right' : 'left',
          onChange: (idx) => {
            // Update info wrapper with the full card when a wheel item is selected
            infoWrapper.innerHTML = renderPostCard(yearPosts[idx]);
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

        // Render the default article immediately on load to prevent layout shifts
        infoWrapper.innerHTML = renderPostCard(yearPosts[0]);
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
async function loadProjects() {
  try {
    const projects = await getProjects()
    if (!projects || projects.length === 0) return

    const byCategory = { HW: [], FS: [], AI: [] }
    projects.forEach(proj => {
      const cat = proj.category || 'HW'
      if (byCategory[cat]) byCategory[cat].push(proj)
    })

    let injected = false
    Object.entries(byCategory).forEach(([cat, catProjects]) => {
      const container = document.getElementById(`projects-${cat}`)
      if (!container) return
      container.innerHTML = catProjects.map(renderProjectCard).join('')
      injected = true
    })

    if (injected) wireUpInteractions()
  } catch (err) {
    console.warn('Local projects load failed.', err)
  }
}

// ─── Load about items from local data and inject into section containers ──────
async function loadAboutItems() {
  try {
    const items = await getAboutItems()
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

// Load dynamic content
Promise.all([
  loadBlogPosts(),
  loadProjects(),
  loadAboutItems()
]).then(() => {
  // Important: After DOM height changes from injected content, refresh GSAP!
  if (typeof ScrollTrigger !== 'undefined') {
    setTimeout(() => {
      ScrollTrigger.refresh()
    }, 300)
  }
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

const magneticElements = document.querySelectorAll('.magnetic, .magnetic-link, .nav-item');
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


// 5. ScrollSpy Logic (Left Sidebar syncs with Right Content)
const sections = document.querySelectorAll('.content-section');
const navItems = document.querySelectorAll('.nav-item');

sections.forEach((section, index) => {
  ScrollTrigger.create({
    trigger: section,
    start: "top center", // Trigger when the top of section hits center of viewport
    end: "bottom center",
    onEnter: () => setActiveNav(index),
    onEnterBack: () => setActiveNav(index),
  });
});

function setActiveNav(activeIndex) {
  navItems.forEach((item, index) => {
    if (index === activeIndex) {
      item.classList.add('active');
    } else {
      item.classList.remove('active');
    }
  });
}

// Click navigation dots to scroll to section
navItems.forEach(item => {
  item.addEventListener('click', () => {
    const targetId = item.getAttribute('data-target');
    const targetSection = document.getElementById(targetId);
    if(targetSection) {
      lenis.scrollTo(targetSection, { offset: -100 });
    }
  });
});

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
