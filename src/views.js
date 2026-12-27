export function resolveRoute(pathname = window.location.pathname) {
  const normalized = String(pathname || '/').replace(/\/+$/, '').toLowerCase() || '/'
  if (normalized === '/' || normalized === '/index.html') return 'home'
  if (normalized === '/projects' || normalized === '/projects.html') return 'projects'
  if (normalized === '/about' || normalized === '/about.html') return 'about'
  return null
}

export function getCanonicalPath(route) {
  if (route === 'projects') return '/projects.html'
  if (route === 'about') return '/about.html'
  return '/'
}

export const routeToPath = getCanonicalPath

const FOOTER_MARKUP = `
    <footer class="site-footer">
      <div class="site-footer-inner">
        <nav class="site-footer-nav" aria-label="Footer navigation">
          <a href="/" data-i18n="nav.home">Home</a>
          <span class="footer-sep" aria-hidden="true">&middot;</span>
          <a href="/#timeline-view" data-i18n="nav.blog">Blog</a>
          <span class="footer-sep" aria-hidden="true">&middot;</span>
          <a href="/projects.html" data-i18n="nav.projects">Projects</a>
          <span class="footer-sep" aria-hidden="true">&middot;</span>
          <a href="/about.html" data-i18n="nav.about">About</a>
        </nav>
        <p class="site-footer-meta" data-i18n="footer.meta">Xue Hao &middot; UTAR &rarr; NTU Singapore &middot; 2026</p>
      </div>
    </footer>
`

const HOME_MARKUP = `
    <section class="hero light-theme">
      <div class="hero-content"
        style="width: 100%; position: absolute; height: 105vh; z-index: 10; pointer-events: none; mix-blend-mode: normal;">

        <!-- Scrambled Text (3 Lines, Transparent Background, High Contrast) -->
        <div class="scrambled-text-wrapper">
          <div class="scramble-line" data-i18n="hero.line1">EMBEDDED SYSTEMS &amp; SENSOR FUSION</div>
          <div class="scramble-line" data-i18n="hero.line2">PROTOCOL LABS &amp; FULL-STACK AI AGENTS</div>
          <div class="scramble-line" data-i18n="hero.line3">UTAR B.I.T. (HONS) → NTU M.SC. 2027</div>
        </div>

        <!-- Glitch Text positioned to block the eyes (precisely adjusted with absolute positioning) -->
        <div class="glitch"
          style="position: absolute; top: 42%; left: 49%; transform: translate(-50%, -50%); font-size: clamp(3rem, 10vw, 8rem); letter-spacing: -0.05em; pointer-events: auto;"
          data-text="Xue Hao" data-i18n="hero.name" data-i18n-data-text="hero.name">Xue Hao</div>

        <div class="button-wrapper" style="position: absolute; top: 65%; left: 50%; transform: translateX(-50%); pointer-events: auto; z-index: 20;">
          <button class="spiderverse-button">
            <div class="glitch-text" data-i18n="hero.cta">
              DISCOVER MY WORK
            </div>
            <div class="glitch-layers">
              <div class="glitch-layer layer-1" data-i18n="hero.cta">DISCOVER MY WORK</div>
              <div class="glitch-layer layer-2" data-i18n="hero.cta">DISCOVER MY WORK</div>
            </div>
            <div class="noise"></div>
            <div class="glitch-slice"></div>
          </button>
        </div>
      </div>
      <div class="hero-visual">
        <img src="/hero.png" alt="Xue Hao" class="hero-image" fetchpriority="high" decoding="async" />
      </div>
      <div class="hero-fade-bottom"></div>
    </section>

    <!-- Wave Path Divider -->
    <div class="wave-divider-container">
      <div class="wave-hover-area"></div>
      <svg class="wave-svg">
        <path class="wave-path" stroke-width="1.5" />
      </svg>
    </div>

    <!-- Blog section with Timeline sidebar -->
    <!-- 3D Cinematic Storytelling Layout -->
    <div class="scroll-container" id="timeline-view">

      <!-- Stage 1: 2023 Foundation (Left Model, Right Text) -->
      <section class="scene-section layout-right">
        <div class="text-card gs_reveal">
          <span class="badge" data-i18n="stage.2023.badge">2023 / Foundation</span>
          <h2 class="title gsap-split" data-i18n="stage.2023.title">SYSTEM FOUNDATIONS.</h2>
          <p class="desc gsap-desc" data-i18n="stage.2023.desc">Deep diving into Communications &amp; Networking &amp; Embedded Systems. Building diagnostic toolkits, mastering I2C protocols, and writing Python sensor drivers from scratch.</p>
          <div class="projects-list" id="posts-2023"></div>
        </div>
      </section>

      <!-- Stage 2: 2024 Sensor Fusion (Right Model, Left Text) -->
      <section class="scene-section layout-left">
        <div class="text-card gs_reveal">
          <span class="badge" data-i18n="stage.2024.badge">2024 / Sensor Fusion AI</span>
          <h2 class="title gsap-split" data-i18n="stage.2024.title">CAPSTONE ALPHA.</h2>
          <p class="desc gsap-desc" data-i18n="stage.2024.desc">Built EcoSortNet FYP2 capstone on Raspberry Pi 5: fusing VL53L0X ToF, JS01 inductive, LJC18A3 capacitive &amp; AS7341 spectral sensors with MobileNetV2 + Moonshot Kimi K2.6 cloud fallback — achieving 89.5% accuracy (n=200) at 670ms avg edge latency.</p>
          <div class="projects-list" id="posts-2024"></div>
        </div>
      </section>

      <!-- Stage 3: 2025 Breakthrough (Left Model, Right Text) -->
      <section class="scene-section layout-right">
        <div class="text-card gs_reveal">
          <span class="badge" data-i18n="stage.2025.badge">2025 / Industry &amp; Delivery</span>
          <h2 class="title gsap-split" data-i18n="stage.2025.title">SHANGHAI FIELD DELIVERY.</h2>
          <p class="desc gsap-desc" data-i18n="stage.2025.desc">Interned at Shanghai Raojee Technology (2025.10–2026.01): deployed Web POS on Hikvision Android terminals, trained Qibao merchants on-site, and built WeChat Mini Program &amp; Flask + Blender 3D PoCs.</p>
          <div class="projects-list" id="posts-2025"></div>
        </div>
      </section>

      <!-- Stage 4: 2026 Evolution (Right Model, Left Text) -->
      <section class="scene-section layout-left">
        <div class="text-card gs_reveal">
          <span class="badge" data-i18n="stage.2026.badge">2026 / Systems &amp; NTU Bound</span>
          <h2 class="title gsap-split" data-i18n="stage.2026.title">AGENTIC AI &amp; FAE LABS.</h2>
          <p class="desc gsap-desc" data-i18n="stage.2026.desc">Completed UTAR B.I.T. (Hons) in Communications &amp; Networking (CGPA 3.37). Built Atom Workbench, UTAR WBLE Agent, DeskPet, 14-day Learning-Agent &amp; C++/UDP FAE labs ahead of NTU Singapore M.Sc. (Jan 2027).</p>
          <div class="projects-list" id="posts-2026"></div>
        </div>
      </section>

      <!-- Bottom Spacer for the 4th Stage (Back view) -->
      <div style="height: 40vh; display: flex; align-items: center; justify-content: center; pointer-events: none;">
         <h2 style="color: rgba(255,255,255,0.15); font-weight: 800; font-size: clamp(2rem, 5vw, 4rem); letter-spacing: 0.2em;" data-i18n="stage.future">THE FUTURE</h2>
      </div>

    </div>
    ${FOOTER_MARKUP}
`

const PROJECTS_MARKUP = `
      <div class="page-hero dark-theme">
        <div class="page-hero-inner">
          <h1 class="page-title" data-i18n="projects.title">Projects</h1>
          <p class="page-subtitle" data-i18n="projects.subtitle">Real systems I've designed, wired, coded and debugged — from Raspberry Pi sensor fusion and C++/UDP FAE protocol labs to full-stack Node.js platforms and multi-LLM AI agents. Built across UTAR B.I.T. (Hons), Shanghai Raojee internship, and ahead of NTU Singapore M.Sc.</p>
        </div>
      </div>

      <section class="projects-container dark-theme">

        <aside class="sticky-sidebar">
          <ul class="nav-dots">
            <li class="nav-item active" data-target="cat-hardware">
              <div class="nav-indicator"><span class="icon">HW</span></div>
              <span class="nav-label" data-i18n="projects.nav.hw">Hardware</span>
              <span class="sidebar-count" id="count-HW"></span>
            </li>
            <li class="nav-item" data-target="cat-fullstack">
              <div class="nav-indicator"><span class="icon">FS</span></div>
              <span class="nav-label" data-i18n="projects.nav.fs">Full-Stack</span>
              <span class="sidebar-count" id="count-FS"></span>
            </li>
            <li class="nav-item" data-target="cat-ai">
              <div class="nav-indicator"><span class="icon">AI</span></div>
              <span class="nav-label" data-i18n="projects.nav.ai">AI / Agents</span>
              <span class="sidebar-count" id="count-AI"></span>
            </li>
          </ul>
        </aside>

        <div class="scroll-content">

          <!-- Hardware -->
          <article id="cat-hardware" class="content-section">
            <div class="section-header">
              <span class="section-badge">HW</span>
              <h2 data-i18n="projects.sec.hw">Hardware &amp; Embedded</h2>
            </div>
            <div class="projects-list" id="projects-HW"></div>
          </article>

          <!-- Full-Stack -->
          <article id="cat-fullstack" class="content-section">
            <div class="section-header">
              <span class="section-badge">FS</span>
              <h2 data-i18n="projects.sec.fs">Full-Stack &amp; Frontend</h2>
            </div>
            <div class="projects-list" id="projects-FS"></div>
          </article>

          <!-- AI / Agents -->
          <article id="cat-ai" class="content-section">
            <div class="section-header">
              <span class="section-badge">AI</span>
              <h2 data-i18n="projects.sec.ai">AI &amp; Agents</h2>
            </div>
            <div class="projects-list" id="projects-AI"></div>
          </article>

        </div>
      </section>
      ${FOOTER_MARKUP}
`

const ABOUT_MARKUP = `
      <div class="page-hero dark-theme">
        <div class="page-hero-inner">
          <h1 class="page-title" data-i18n="about.title">About</h1>
          <p class="page-subtitle" data-i18n="about.subtitle">Hardware-software systems &amp; AI engineer — UTAR B.I.T. (Hons) graduate, incoming M.Sc. at NTU Singapore.</p>
        </div>
      </div>

      <section class="projects-container dark-theme">

        <aside class="sticky-sidebar">
          <ul class="nav-dots">
            <li class="nav-item active" data-target="about-bio">
              <div class="nav-indicator"><span class="icon">Me</span></div>
              <span class="nav-label" data-i18n="about.nav.bio">Bio</span>
            </li>
            <li class="nav-item" data-target="about-edu">
              <div class="nav-indicator"><span class="icon">Edu</span></div>
              <span class="nav-label" data-i18n="about.nav.edu">Education</span>
            </li>
            <li class="nav-item" data-target="about-skills">
              <div class="nav-indicator"><span class="icon">Sk</span></div>
              <span class="nav-label" data-i18n="about.nav.skills">Skills</span>
            </li>
            <li class="nav-item" data-target="about-contact">
              <div class="nav-indicator"><span class="icon">Hi</span></div>
              <span class="nav-label" data-i18n="about.nav.contact">Contact</span>
            </li>
          </ul>
        </aside>

        <div class="scroll-content">

          <!-- Bio -->
          <article id="about-bio" class="content-section">
            <div class="section-header">
              <span class="section-badge">Me</span>
              <h2 data-i18n="about.sec.bio">Who I am</h2>
            </div>
            <div class="about-container" id="about-bio-container"></div>
          </article>

          <!-- Education -->
          <article id="about-edu" class="content-section">
            <div class="section-header">
              <span class="section-badge">Edu</span>
              <h2 data-i18n="about.sec.edu">Education &amp; Achievements</h2>
            </div>
            <div class="about-container about-grid-2" id="about-edu-container"></div>
          </article>

          <!-- Skills -->
          <article id="about-skills" class="content-section">
            <div class="section-header">
              <span class="section-badge">Sk</span>
              <h2 data-i18n="about.sec.skills">Skills &amp; Tech Stack</h2>
            </div>
            <div class="about-container about-grid-2" id="about-skills-container"></div>
          </article>

          <!-- Contact -->
          <article id="about-contact" class="content-section">
            <div class="section-header">
              <span class="section-badge">Hi</span>
              <h2 data-i18n="about.sec.contact">Say Hello</h2>
            </div>

            <div class="bento-item gs_reveal">
              <span class="tag" data-i18n="about.contact.tag">Open to Pre-Sales FAE · FDE · Robotics Solutions Roles · 2026–2027</span>
              <div>
                <h3 data-i18n="about.contact.title">Let's connect</h3>
                <p data-i18n="about.contact.p1">Currently based in Shanghai and transitioning to Singapore in January 2027 for my M.Sc. in Communications Engineering at NTU (School of EEE). Having completed my B.I.T. (Hons) in Communications &amp; Networking at UTAR (CGPA 3.37) and interned at Shanghai Raojee Technology, I'm focused on Pre-sales Design-In FAE, Forward Deployed Engineer (FDE), and Robotics Solutions roles in embodied AI, robotics, LiDAR/sensors, and automotive electronics.</p>
                <p style="margin-top: 1rem;" data-i18n="about.contact.p2">My hands-on work spans rapid client PoC delivery, low-level protocol debugging (I2C/UART/PWM, C++ LiDAR packet parsing, UDP drop diagnostics), full-stack Node.js/SQLite tools, and multi-LLM agentic AI pipelines. Feel free to reach out if you're building or hiring in these spaces.</p>
              </div>
              <div class="card-links">
                <a href="mailto:xuehao014321@gmail.com" class="card-link card-link--primary" data-i18n="about.contact.gmail">Email (Gmail) ↗</a>
                <a href="mailto:1454068821@qq.com" class="card-link" data-i18n="about.contact.qq">QQ Mail ↗</a>
                <a href="mailto:XU0011AO@e.ntu.edu.sg" class="card-link" data-i18n="about.contact.ntu">NTU Email ↗</a>
                <a href="https://github.com/xuehao014321" class="card-link" target="_blank" rel="noopener noreferrer" data-i18n="about.contact.github">GitHub ↗</a>
                <a href="/projects.html" class="card-link" data-i18n="about.contact.projects">Projects →</a>
              </div>
            </div>
          </article>

        </div>
      </section>
      ${FOOTER_MARKUP}
`

export function getPageMarkup(route) {
  if (route === 'projects') return PROJECTS_MARKUP
  if (route === 'about') return ABOUT_MARKUP
  return HOME_MARKUP
}
