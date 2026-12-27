import art from './showcase.svg?raw'
import { projectMotion } from './motion.js'

const featured = [
  {
    id: 'proj-ecosortnet', name: 'EcoSortNet',
    zh: ['给树莓派装上相机和传感器，让它分拣垃圾。实测 200 次，准确率从 74.5% 提高到 89.5%。',
      '反光会干扰相机', '透明或反光的物体滑下来时，单靠画面很难判断材料。我用测距传感器检测物体，再结合电感、电容和光谱读数做判断。',
      '让读数对上画面', '探头和相机装在滑道的不同位置。我用带时间戳的队列把读数和图像配对，树莓派本地处理平均耗时 670 毫秒。'],
    en: ['A Raspberry Pi waste sorter. Adding sensor readings to camera images raised accuracy from 74.5% to 89.5% in 200 trials.',
      'When glare gets in the way', 'Vision alone struggled with reflective and transparent objects. I combined a distance trigger with inductive, capacitive and spectral readings.',
      'Matching readings to frames', 'Sensors sit upstream of the camera. A timestamped queue pairs each reading with the right image. Local processing averaged 670 ms.']
  },
  {
    id: 'proj-atom-workbench', name: 'Atom Workbench',
    zh: ['我把查快递和记账放进了同一个工作台。最费心思的是分清不同的包裹，避免 AI 记错金额。',
      '同一运单，两个取件码', '遇到不同的取件码，即使运单号或手机尾号相同，工作台也会把包裹分开显示。AI 复核时也要检查取件码。',
      '账单上的数字要有出处', '先用规则提取商户和金额，遇到难读的账单再请模型识别。程序逐项核对账单原文，每个人的记录都存在独立的 SQLite 文件里。'],
    en: ['One workspace for parcels and expenses. The challenge was keeping separate deliveries apart and catching incorrect amounts.',
      'One shipment, two pickup codes', 'Different pickup codes keep parcels separate even if the tracking number or phone suffix matches. AI review checks the codes too.',
      'Check the original receipt', 'Rules read the merchant and amount first. A vision model handles difficult receipts. I check the extracted values against the original text and store each user’s records separately.']
  },
  {
    id: 'proj-deskpet', name: 'DeskPet',
    zh: ['一只会爬窗口的桌面宠物。我用 Python 和 Win32 给它找落脚点，让它沿着窗口边缘走动。',
      '窗口就是它的地面', '我用 Win32 读取窗口边界，把走路、攀爬和停留分成独立状态。碰到窗口边角时，它会切换动作。',
      '从原型到安装包', '我用 PyQt5 显示精灵，接入本地语音识别，再用 PyInstaller 和 Inno Setup 把不同配置打包。'],
    en: ['A desktop pet that walks along window edges. Python and Win32 give it a foothold on the desktop.',
      'Windows become terrain', 'Win32 reports the window edges. Walking, climbing and resting are separate states, so the pet can change actions at a corner.',
      'Shipping the app', 'I used PyQt5 for sprites, added local speech recognition and packaged the app with PyInstaller and Inno Setup.']
  }
]

const pad = n => String(n).padStart(2, '0')
const icon = (name, cls = '') => `<svg class="sc-icon ${cls}" aria-hidden="true"><use href="#xh2-${name}"/></svg>`

export function createShowcase({ projects, lang, previous, escape, openMedia }) {
  const copy = (zh, en) => lang === 'zh' ? zh : en
  const byId = new Map(projects.map(p => [p.id, p]))
  const picks = featured.filter(f => byId.has(f.id))
  const rest = projects.filter(p => !picks.some(f => f.id === p.id))
  const categories = { HW: copy('硬件与嵌入式', 'Hardware'), FS: copy('全栈系统', 'Full-stack'), AI: copy('AI 智能体', 'AI & agents') }
  const state = previous || { index: 0, notes: true, full: false, filter: 'all', opened: new Set() }
  const main = document.querySelector('main')
  const footer = main.querySelector('.site-footer')
  const root = document.createElement('div')
  root.className = 'sc'
  const query = s => root.querySelector(s)
  const each = (s, fn) => root.querySelectorAll(s).forEach(fn)

  function linkButtons(project) {
    const links = [
      [project.githubLink, 'GitHub'], [project.demoLink, copy('在线演示', 'Demo')],
      [project.reportLink, copy('技术报告', 'Report')]
    ]
    return links.filter(([url]) => url && /^(https?:\/\/|\/)/i.test(url))
      .map(([url, title]) => `<a href="${escape(url)}" target="_blank" rel="noopener noreferrer">${title} ↗</a>`).join('')
  }

  function documentBody(p) {
    const media = p.media?.[0]
    const facts = p.proofs?.length ? p.proofs : p.metrics || []
    return `<div class="sc-doc">
      <h3>${escape(p.title)}</h3>
      <div class="sc-tags">${(p.tags || []).map(str => `<span>${escape(str)}</span>`).join('')}</div>
      <div class="sc-document-grid">
        <div>${(p.description || []).map(text => `<p>${escape(text)}</p>`).join('')}</div>
        ${media ? `<figure><button class="sc-diagram" data-media="${p.id}" aria-label="${copy('放大查看', 'Enlarge')} ${escape(p.title)}">
          <img loading="lazy" src="${escape(media.poster || media.src)}" alt="${escape(media.alt || p.title)}">
          <span aria-hidden="true">⤢</span></button><figcaption>${escape(media.caption || '')}</figcaption></figure>` : ''}
      </div>
      <dl>${facts.map(f => `<div><dt>${escape(f.label)}</dt><dd>${escape(f.value)}</dd><dd>${escape(f.detail || '')}</dd></div>`).join('')}</dl>
      <div class="sc-links">${linkButtons(p)}</div>
    </div>`
  }

  const filters = { all: copy('全部', 'All'), ...categories }
  root.innerHTML = `
    <section class="sc-feature" aria-label="${copy('精选项目','Selected projects')}">
      <div class="sc-top">
        <h1>${icon('star')} ${copy('精选项目','Selected work')}</h1>
        <div class="sc-pager"><span></span>
          <button data-step="-1" aria-label="${copy('上一个项目','Previous project')}">${icon('arr','sc-back')}</button>
          <button data-step="1" aria-label="${copy('下一个项目','Next project')}">${icon('arr')}</button>
        </div>
      </div>
      <div class="sc-hero">
        <div class="sc-intro">
          <h2 aria-live="polite"></h2><p></p>
          <div class="sc-actions">
            <button class="sc-toggle" aria-controls="sc-notes"><span></span>${icon('add')}</button>
            <button class="sc-open" aria-controls="sc-full"><span></span>${icon('arr')}</button>
          </div>
        </div>
        <button class="sc-art">${art}</button>
      </div>
      <div id="sc-notes"><div class="sc-notes"></div></div>
      <div class="sc-switch" role="group" aria-label="${copy('切换项目','Choose a project')}">
        ${picks.map((f,i) => `<button data-pick="${i}"><small>${pad(i+1)}</small>${f.name}</button>`).join('')}
      </div>
      <div id="sc-full" hidden></div>
    </section>
    <section class="sc-archive">
      <div class="sc-top"><h2>${copy('其他项目','More projects')} <small></small></h2>
        <div class="sc-filters" role="group" aria-label="${copy('按领域筛选','Filter by field')}">
          ${Object.entries(filters).map(([key,name]) => `<button data-filter="${key}">${name}</button>`).join('')}
        </div>
      </div>
      ${rest.map((p,i) => `<details class="sc-row" id="${p.id}" data-category="${p.category}">
        <summary><small>${pad(picks.length+i+1)}</small><span>${escape(p.title)}</span><em>${categories[p.category]}</em>${icon('add')}</summary>
        ${documentBody(p)}
      </details>`).join('')}
    </section>`

  const motion = projectMotion(query('.sc-feature'))
  function showDocs(animated = '') {
    if (!animated) {
      query('#sc-notes').hidden = !state.notes
      query('#sc-full').hidden = !state.full
    } else if (animated === 'notes') {
      motion.disclose(query('#sc-notes'),query('.sc-toggle'),state.notes)
    } else {
      motion.disclose(query('#sc-full'),query('.sc-open'),state.full)
    }
    query('.sc-toggle').setAttribute('aria-expanded', state.notes)
    query('.sc-toggle span').textContent = state.notes ? copy('收起项目文档', 'Hide notes') : copy('查看项目文档', 'Project notes')
    query('.sc-open').setAttribute('aria-expanded', state.full)
    query('.sc-open span').textContent = state.full ? copy('收起技术细节', 'Hide details') : copy('技术细节', 'Technical details')
  }
  function renderPick() {
    const f = picks[state.index]
    const project = byId.get(f.id)
    const [lead, a, b, c, d] = f[lang]
    query('.sc-feature').id = f.id
    query('.sc-pager span').textContent = pad(state.index+1)+' / '+pad(picks.length)
    query('.sc-hero h2').textContent = f.name
    query('.sc-hero h2').classList.toggle('long', f.name.length > 12)
    query('.sc-intro p').innerHTML = escape(lead).replace(/\d+\.\d+%/g, '<strong>$&</strong>')
    query('.sc-art').dataset.media = f.id
    query('.sc-art').setAttribute('aria-label', copy('查看架构图','Open diagram')+' · '+f.name)
    each('.drawing', (g,i) => g.toggleAttribute('hidden', featured[i].id !== f.id))
    each('[data-pick]', (btn,i) => btn.setAttribute('aria-pressed', i === state.index))
    query('.sc-notes').innerHTML = `<div><h3>${a}</h3><p>${b}</p></div><div><h3>${c}</h3><p>${d}</p></div>`
    query('#sc-full').innerHTML = documentBody(project)
    query('#sc-full .sc-doc').insertAdjacentHTML('afterbegin',
      `<button class="sc-doc-close" aria-label="${copy('收起技术文档','Close project document')}">${icon('add')}</button>`)
    showDocs()
  }
  function filter(value) {
    state.filter = value
    each('[data-filter]', b => b.setAttribute('aria-pressed', b.dataset.filter === value))
    each('.sc-row', row => { row.hidden = value !== 'all' && row.dataset.category !== value })
    query('.sc-archive h2 small').textContent = pad(root.querySelectorAll('.sc-row:not([hidden])').length)
  }
  function hash(id) {
    const url = new URL(location.href)
    url.hash = id
    history.replaceState(history.state, '', url)
  }
  function select(index) {
    const next = (index+picks.length)%picks.length
    if (next === state.index) return
    motion.swap(index-state.index, () => {
      state.index = next
      renderPick()
    })
    hash(picks[state.index].id)
  }
  const scroll = (el,immediate=false) => window.lenis.scrollTo(el,{offset:-104,duration:.48,immediate})
  root.addEventListener('click', e => {
    const summary = e.target.closest('summary')
    if (summary) {
      e.preventDefault()
      const row = summary.parentElement
      motion.disclose(row, summary, !motion.isExpanded(row))
      return
    }
    const btn = e.target.closest('button')
    if (!btn) return
    const {step,pick,filter:category,media} = btn.dataset
    if (step) select(state.index+Number(step))
    if (pick !== undefined) {
      select(Number(pick))
      if (query('.sc-hero').getBoundingClientRect().top < 60) scroll(query('.sc-feature'))
    }
    if (category) { motion.stop(); filter(category); hash('') }
    if (media) openMedia(media,btn)
    if (btn.matches('.sc-toggle')) { state.notes = !state.notes; showDocs('notes') }
    if (btn.matches('.sc-open,.sc-doc-close')) {
      state.full = btn.matches('.sc-open') && !state.full
      if (btn.matches('.sc-doc-close')) query('.sc-open').focus({preventScroll:true})
      showDocs('full')
      scroll(query(state.full ? '.sc-switch' : '.sc-feature'))
    }
  })
  each('.sc-row', row => {
    row.open = state.opened.has(row.id)
    row.addEventListener('toggle', () => {
      if (!row.isConnected || row.open === state.opened.has(row.id)) return
      if (row.open) {
        state.opened.add(row.id)
        if (location.hash !== '#' + row.id) hash(row.id)
      } else {
        state.opened.delete(row.id)
        if (location.hash === '#' + row.id) hash('')
      }
    })
  })
  filter(state.filter)
  renderPick()
  main.replaceChildren(root)
  if (footer) main.append(footer)

  return {
    state,
    stopMotion: motion.stop,
    orderedProjects: [...picks.map(f => byId.get(f.id)), ...rest],
    reset() {
      motion.stop()
      state.index = 0
      state.full = false
      state.notes = true
      state.opened.clear()
      each('.sc-row', row => { row.open = false })
      renderPick()
      filter('all')
    },
    reveal(id, immediate) {
      motion.stop()
      const i = picks.findIndex(f => f.id===id)
      if (i>=0) {
        state.index=i
        renderPick()
        window.lenis.scrollTo(0,{immediate,duration:.5})
        return true
      }
      const category = { 'cat-hardware':'HW', 'cat-fullstack':'FS', 'cat-ai':'AI' }[id]
      if (category) { filter(category); scroll(query('.sc-archive'),immediate); return true }
      if (!byId.has(id)) return false
      const row = document.getElementById(id)
      if (row.hidden) filter('all')
      row.open=true
      scroll(row,immediate)
      return true
    }
  }
}
