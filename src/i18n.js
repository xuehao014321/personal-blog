const STORAGE_KEY = 'site-lang'

export const UI_COPY = {
  en: {
    'meta.title.home': 'Xue Hao | Embedded Systems, Protocol Engineering & Agentic AI',
    'meta.title.projects': 'Projects | Xue Hao — EcoSortNet, Atom Workbench, UTAR WBLE Agent, DeskPet & FAE Labs',
    'meta.title.about': 'About Xue Hao | UTAR B.I.T. (Hons) → NTU Singapore M.Sc. — Pre-sales FAE, FDE & Robotics Solutions',

    'nav.home': 'Home',
    'nav.blog': 'Blog',
    'nav.projects': 'Projects',
    'nav.about': 'About',
    'footer.meta': 'Xue Hao · UTAR → NTU Singapore · 2026',

    'hero.line1': 'EMBEDDED SYSTEMS & SENSOR FUSION',
    'hero.line2': 'PROTOCOL LABS & FULL-STACK AI AGENTS',
    'hero.line3': 'UTAR B.I.T. (HONS) → NTU M.SC. 2027',
    'hero.name': 'Xue Hao',
    'hero.cta': 'DISCOVER MY WORK',

    'stage.2023.badge': '2023 / Foundation',
    'stage.2023.title': 'SYSTEM FOUNDATIONS.',
    'stage.2023.desc': 'Deep diving into Communications & Networking & Embedded Systems. Building diagnostic toolkits, mastering I2C protocols, and writing Python sensor drivers from scratch.',

    'stage.2024.badge': '2024 / Sensor Fusion AI',
    'stage.2024.title': 'CAPSTONE ALPHA.',
    'stage.2024.desc': 'Built EcoSortNet FYP2 capstone on Raspberry Pi 5: fusing VL53L0X ToF, JS01 inductive, LJC18A3 capacitive & AS7341 spectral sensors with MobileNetV2 + Moonshot Kimi K2.6 cloud fallback — achieving 89.5% accuracy (n=200) at 670ms avg edge latency.',

    'stage.2025.badge': '2025 / Industry & Delivery',
    'stage.2025.title': 'SHANGHAI FIELD DELIVERY.',
    'stage.2025.desc': 'Interned at Shanghai Raojee Technology (2025.10–2026.01): deployed Web POS on Hikvision Android terminals, trained Qibao merchants on-site, and built WeChat Mini Program & Flask + Blender 3D PoCs.',

    'stage.2026.badge': '2026 / Systems & NTU Bound',
    'stage.2026.title': 'AGENTIC AI & FAE LABS.',
    'stage.2026.desc': 'Completed UTAR B.I.T. (Hons) in Communications & Networking (CGPA 3.37). Built Atom Workbench, UTAR WBLE Agent, DeskPet, 14-day Learning-Agent & C++/UDP FAE labs ahead of NTU Singapore M.Sc. (Jan 2027).',

    'stage.future': 'THE FUTURE',

    'projects.title': 'Projects',
    'projects.subtitle': "Real systems I've designed, wired, coded and debugged — from Raspberry Pi sensor fusion and C++/UDP FAE protocol labs to full-stack Node.js platforms and multi-LLM AI agents. Built across UTAR B.I.T. (Hons), Shanghai Raojee internship, and ahead of NTU Singapore M.Sc.",
    'projects.nav.hw': 'Hardware',
    'projects.nav.fs': 'Full-Stack',
    'projects.nav.ai': 'AI / Agents',
    'projects.sec.hw': 'Hardware & Embedded',
    'projects.sec.fs': 'Full-Stack & Frontend',
    'projects.sec.ai': 'AI & Agents',

    'about.title': 'About',
    'about.subtitle': 'Hardware-software systems & AI engineer — UTAR B.I.T. (Hons) graduate, incoming M.Sc. at NTU Singapore.',
    'about.nav.bio': 'Bio',
    'about.nav.edu': 'Education',
    'about.nav.skills': 'Skills',
    'about.nav.contact': 'Contact',
    'about.sec.bio': 'Who I am',
    'about.sec.edu': 'Education & Achievements',
    'about.sec.skills': 'Skills & Tech Stack',
    'about.sec.contact': 'Say Hello',
    'about.contact.tag': 'Open to Pre-Sales FAE · FDE · Robotics Solutions Roles · 2026–2027',
    'about.contact.title': "Let's connect",
    'about.contact.p1': "Currently based in Shanghai and transitioning to Singapore in January 2027 for my M.Sc. in Communications Engineering at NTU (School of EEE). Having completed my B.I.T. (Hons) in Communications & Networking at UTAR (CGPA 3.37) and interned at Shanghai Raojee Technology, I'm focused on Pre-sales Design-In FAE, Forward Deployed Engineer (FDE), and Robotics Solutions roles in embodied AI, robotics, LiDAR/sensors, and automotive electronics.",
    'about.contact.p2': "My hands-on work spans rapid client PoC delivery, low-level protocol debugging (I2C/UART/PWM, C++ LiDAR packet parsing, UDP drop diagnostics), full-stack Node.js/SQLite tools, and multi-LLM agentic AI pipelines. Feel free to reach out if you're building or hiring in these spaces.",
    'about.contact.gmail': 'Email (Gmail) ↗',
    'about.contact.qq': 'QQ Mail ↗',
    'about.contact.ntu': 'NTU Email ↗',
    'about.contact.github': 'GitHub ↗',
    'about.contact.projects': 'Projects →',

    'card.viewRepo': 'View Repo ↗',
    'card.readArticle': 'Read Article ↗',
    'card.exploreProject': 'Explore Project →',
    'card.viewDetails': 'View Details →',
    'card.minRead': 'min read',
    'card.github': 'GitHub ↗',
    'card.liveDemo': 'Live Demo ↗',
    'card.techReport': 'Technical Report ↗',

    'media.fig': 'FIG.',
    'media.schematic': 'SCHEMATIC',
    'media.photo': 'PHOTO',
    'media.gif': 'GIF · LOOP',
    'media.video': 'DEMO · LOOP',
    'media.ui': 'UI PREVIEW',
    'media.expand': 'Inspect full view',
    'media.prev': 'Previous visual',
    'media.next': 'Next visual',
    'media.close': 'Close preview',
    'media.hint': 'Click frame to expand · ← → navigate · Esc close',
    'media.inspectBtn': 'Inspect Visual ⤢',
    'media.proofHeading': 'Key Advantages & Engineering Proof'
  },
  zh: {
    'meta.title.home': '薛皓 Xue Hao | 嵌入式系统、协议工程与 Agentic AI',
    'meta.title.projects': '工程项目 | 薛皓 — EcoSortNet、Atom Workbench、UTAR WBLE Agent、DeskPet 与 FAE 实验',
    'meta.title.about': '关于薛皓 | UTAR 通信与网络荣誉学士 → NTU 新加坡硕士 — 售前 FAE · FDE · 机器人方案工程师',

    'nav.home': '首页',
    'nav.blog': '日志',
    'nav.projects': '项目',
    'nav.about': '关于',
    'footer.meta': '薛皓 · UTAR → NTU 新加坡 · 2026',

    'hero.line1': '嵌入式硬件系统与多模态传感器融合',
    'hero.line2': '协议工程实验与全栈多智能体系统',
    'hero.line3': '拉曼大学荣誉学士 → 南洋理工硕士 2027',
    'hero.name': '薛皓',
    'hero.cta': '探索工程作品',

    'stage.2023.badge': '2023 / 工程筑基',
    'stage.2023.title': '系统底层基础。',
    'stage.2023.desc': '深入通信与网络及嵌入式系统实践，构建总线诊断工具链，掌握 I2C 协议排查并从零编写 Python 传感器驱动。',

    'stage.2024.badge': '2024 / 传感器融合 AI',
    'stage.2024.title': 'ECOSORTNET 毕设。',
    'stage.2024.desc': '基于 Raspberry Pi 5 打造 EcoSortNet 毕设：融合 VL53L0X ToF、JS01 电感、LJC18A3 电容与 AS7341 光谱传感器，结合 MobileNetV2 边缘推理与 Moonshot Kimi K2.6 云端兜底——n=200 实测准确率达 89.5%，平均边缘延迟 670ms。',

    'stage.2025.badge': '2025 / 上海产业交付',
    'stage.2025.title': '现场交付与 POC。',
    'stage.2025.desc': '于上海绕迹科技实习（2025.10–2026.01）：完成海康威视安卓终端 HEOP 签名部署与七宝老街商户现场培训，并交付大零号湾微信小程序与 Flask + Blender 三维人流热力 PoC。',

    'stage.2026.badge': '2026 / 全栈智能体与 NTU 启程',
    'stage.2026.title': '智能体与 FAE 实验。',
    'stage.2026.desc': '以 CGPA 3.37 完成拉曼大学通信与网络荣誉学士学位；打造 Atom Workbench、UTAR WBLE Agent、DeskPet、14 天 Learning-Agent 与 C++/UDP FAE 协议实验，迎接入读新加坡南洋理工大学硕士（2027.01）。',

    'stage.future': '面向未来',

    'projects.title': '工程项目',
    'projects.subtitle': '从树莓派多传感器融合与 C++/UDP FAE 协议实验，到全栈 Node.js 平台与多模型 AI Agent——横跨拉曼大学荣誉学士、上海绕迹科技实习及南洋理工入学前的真实系统实践。',
    'projects.nav.hw': '硬件嵌入式',
    'projects.nav.fs': '全栈系统',
    'projects.nav.ai': 'AI 智能体',
    'projects.sec.hw': '硬件与嵌入式协议',
    'projects.sec.fs': '全栈平台与前端工程',
    'projects.sec.ai': 'AI 与多智能体系统',

    'about.title': '关于我',
    'about.subtitle': '软硬件系统与 AI 工程师——拉曼大学通信与网络荣誉学士，新加坡南洋理工大学（NTU）通信工程硕士拟入学。',
    'about.nav.bio': '个人简介',
    'about.nav.edu': '教育背景',
    'about.nav.skills': '技术栈',
    'about.nav.contact': '联系我',
    'about.sec.bio': '个人简介',
    'about.sec.edu': '教育背景与竞赛成果',
    'about.sec.skills': '技能与技术栈边界',
    'about.sec.contact': '联系与合作',
    'about.contact.tag': '求职意向：售前技术支持 FAE · 前线部署 FDE · 机器人解决方案工程师 · 2026–2027',
    'about.contact.title': '保持联系',
    'about.contact.p1': '现居上海，将于 2027 年 1 月赴新加坡南洋理工大学（NTU EEE 学院）攻读通信工程硕士学位。已完成马来西亚拉曼大学（UTAR）全英文授课通信与网络荣誉学士（CGPA 3.37）并完成上海绕迹科技技术交付实习，重点关注具身智能、机器人、激光雷达/传感器及汽车电子领域的售前 Design-In FAE、前线部署工程师（FDE）与机器人方案岗位。',
    'about.contact.p2': '过往实战覆盖客户现场 PoC 快速交付、底层通信排障（I2C/UART/PWM、C++ 激光雷达拆包、UDP 丢包内核调优）、Node.js/SQLite 全栈系统以及多模型容灾 AI Agent 管线，欢迎交流或联系合作。',
    'about.contact.gmail': 'Gmail 邮箱 ↗',
    'about.contact.qq': 'QQ 邮箱 ↗',
    'about.contact.ntu': 'NTU 邮箱 ↗',
    'about.contact.github': 'GitHub 主页 ↗',
    'about.contact.projects': '查看项目 →',

    'card.viewRepo': '查看仓库 ↗',
    'card.readArticle': '阅读全文 ↗',
    'card.exploreProject': '查看项目 →',
    'card.viewDetails': '查看详情 →',
    'card.minRead': '分钟阅读',
    'card.github': 'GitHub ↗',
    'card.liveDemo': '在线演示 ↗',
    'card.techReport': '技术报告 ↗',

    'media.fig': '图',
    'media.schematic': '架构图解',
    'media.photo': '实物拍摄',
    'media.gif': '动图演示',
    'media.video': '视频演示',
    'media.ui': '界面预览',
    'media.expand': '放大查看详情',
    'media.prev': '上一张',
    'media.next': '下一张',
    'media.close': '关闭预览',
    'media.hint': '点击画面放大 · ← → 切换 · Esc 关闭',
    'media.inspectBtn': '放大查看图解 ⤢',
    'media.proofHeading': '核心亮点与工程优势'
  }
}

const listeners = new Set()

function resolveInitialLang() {
  try {
    const params = new URLSearchParams(window.location.search)
    const queryLang = params.get('lang')
    if (queryLang === 'en' || queryLang === 'zh') {
      window.localStorage.setItem(STORAGE_KEY, queryLang)
      return queryLang
    }
    const saved = window.localStorage.getItem(STORAGE_KEY)
    if (saved === 'en' || saved === 'zh') return saved
  } catch (_) {
    // Ignore URL/storage access errors
  }
  return 'en'
}

let currentLang = resolveInitialLang()

export function getCurrentLang() {
  return currentLang
}

export function t(key, lang = currentLang) {
  const dict = UI_COPY[lang] || UI_COPY.en
  return dict[key] ?? UI_COPY.en[key] ?? key
}

export function applyStaticTranslations(lang = currentLang) {
  document.documentElement.lang = lang === 'zh' ? 'zh-CN' : 'en'
  if (document.body) {
    document.body.dataset.lang = lang
  }

  const page = document.body?.dataset?.page
  const titleKey = page === 'projects'
    ? 'meta.title.projects'
    : page === 'about'
      ? 'meta.title.about'
      : 'meta.title.home'
  document.title = t(titleKey, lang)

  document.querySelectorAll('[data-i18n]').forEach((el) => {
    const key = el.getAttribute('data-i18n')
    if (!key) return
    const text = t(key, lang)
    if (text) {
      el.textContent = text
    }
  })

  document.querySelectorAll('[data-i18n-data-text]').forEach((el) => {
    const key = el.getAttribute('data-i18n-data-text')
    if (!key) return
    const text = t(key, lang)
    if (text) {
      el.setAttribute('data-text', text)
    }
  })

  const toggleBtn = document.getElementById('lang-toggle')
  if (toggleBtn) {
    toggleBtn.textContent = lang === 'zh' ? 'EN' : '中文'
    toggleBtn.setAttribute('aria-label', lang === 'zh' ? 'Switch to English' : '切换为中文')
    toggleBtn.setAttribute('aria-pressed', lang === 'zh' ? 'true' : 'false')
  }
}

export function setLang(lang) {
  const next = lang === 'zh' ? 'zh' : 'en'
  if (next === currentLang) return
  currentLang = next

  try {
    window.localStorage.setItem(STORAGE_KEY, next)
    const url = new URL(window.location.href)
    if (url.searchParams.has('lang')) {
      url.searchParams.set('lang', next)
      window.history.replaceState(null, '', url.toString())
    }
  } catch (_) {
    // Ignore storage/history errors
  }

  applyStaticTranslations(next)
  listeners.forEach((cb) => {
    try {
      cb(next)
    } catch (err) {
      console.warn('i18n subscriber failed:', err)
    }
  })
}

export function onLangChange(cb) {
  if (typeof cb !== 'function') return () => {}
  listeners.add(cb)
  return () => listeners.delete(cb)
}
