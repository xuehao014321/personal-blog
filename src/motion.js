import './motion.css'

const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches
const settle = 'cubic-bezier(.2,.72,.23,1)'
let pendingReveal

export function cancelReveal() {
  pendingReveal?.()
}

// Reveal a real snapshot of the new theme from the center of the button.
export function revealAccent(button, apply) {
  cancelReveal()
  if (reduced()) return apply()
  const root = document.documentElement
  const rect = button.getBoundingClientRect()
  const x = rect.left + rect.width / 2
  const y = rect.top + rect.height / 2
  const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y))
  root.style.setProperty('--xh-origin', x + 'px ' + y + 'px')
  root.style.setProperty('--xh-radius', Math.ceil(radius + 30) + 'px')
  root.classList.add('xh-revealing')
  const wave = document.createElement('div')
  wave.className = 'xh-wave'
  wave.setAttribute('aria-hidden','true')
  let committed = false
  let transition, timer
  function commit() {
    if (committed) return
    committed = true
    apply()
    document.body.append(wave)
  }
  function cleanup() {
    if (pendingReveal !== cancel) return
    commit()
    clearTimeout(timer)
    wave.remove()
    root.classList.remove('xh-revealing')
    root.style.removeProperty('--xh-origin')
    root.style.removeProperty('--xh-radius')
    pendingReveal = null
  }
  function cancel() {
    transition?.skipTransition()
    cleanup()
  }
  pendingReveal = cancel
  if (document.startViewTransition) {
    try {
      transition = document.startViewTransition(commit)
      transition.ready.catch(() => {})
      transition.finished.then(cleanup, cleanup)
      return
    } catch { /* A busy or hidden document can reject the transition. */ }
  }
  commit()
  wave.classList.add('xh-wave-local')
  timer = setTimeout(cleanup, 520)
}

// Outgoing copies never receive focus, events or duplicate SVG definitions.
export function projectMotion(feature) {
  const slides = new Set()
  const panels = new Map()
  function stopSlides() {
    for (const animation of slides) animation.cancel()
    slides.clear()
    feature.querySelectorAll('.sc-departing').forEach(el => el.remove())
  }
  function slide(el, frames, options, remove = false) {
    const animation = el.animate(frames, options)
    slides.add(animation)
    animation.onfinish = () => {
      slides.delete(animation)
      if (remove) el.remove()
    }
  }
  function finishPanel(box) {
    panels.get(box)?.finish()
  }
  function swap(direction, render) {
    stopSlides()
    for (const box of panels.keys()) if (feature.contains(box)) finishPanel(box)
    if (reduced() || !direction) return render()
    const oldTab = feature.querySelector('[data-pick][aria-pressed="true"]')
    const before = oldTab.getBoundingClientRect()
    const from = feature.getBoundingClientRect()
    const blocks = Array.from(feature.querySelectorAll('.sc-hero, #sc-notes, #sc-full'))
      .filter(el => !el.hidden)
      .map(el => {
        const rect = el.getBoundingClientRect()
        const ghost = el.cloneNode(true)
        ghost.inert = true
        ghost.setAttribute('aria-hidden','true')
        ghost.classList.add('sc-departing')
        ghost.removeAttribute('id')
        ghost.querySelector('defs')?.remove()
        ghost.querySelectorAll('[id]').forEach(child => child.removeAttribute('id'))
        ghost.style.top = rect.top - from.top + 'px'
        return { el, rect, ghost }
      })
    render()
    const nextTab = feature.querySelector('[data-pick][aria-pressed="true"]')
    const after = nextTab.getBoundingClientRect()
    const distance = Math.min(from.width * .12, 96) * Math.sign(direction)
    const measured = blocks.map(block => ({...block, target:block.el.getBoundingClientRect()}))
    for (const {el, rect, ghost, target} of measured) {
      const dx = el.matches('.sc-hero') ? distance : distance * .62
      feature.append(ghost)
      slide(ghost, [
        {transform:'translateX(0)', opacity:1},
        {transform:'translateX(' + -dx + 'px)', opacity:0}
      ], {duration:155, easing:'cubic-bezier(.36,0,.66,.36)'}, true)
      slide(el, [
        {transform:'translateX(' + dx + 'px)', opacity:0},
        {transform:'translateX(0)', opacity:1}
      ], {duration:235, delay:96, fill:'backwards', easing:settle})
      if (Math.abs(rect.height - target.height) > 1) {
        slide(el, [{height:rect.height+'px'},{height:target.height+'px'}], {duration:330,easing:settle})
      }
    }
    const line = document.createElement('i')
    line.className = 'sc-track sc-departing'
    line.setAttribute('aria-hidden','true')
    nextTab.parentElement.append(line)
    line.style.width = after.width + 'px'
    line.style.left = nextTab.offsetLeft + 'px'
    slide(line, [
      {transform:'translateX('+(before.left-after.left)+'px) scaleX('+before.width/after.width+')'},
      {transform:'none'}
    ], {duration:330,easing:settle},true)
  }

  // Expand the real container in flow. Only the surface changes shape, so
  // text and diagrams keep their proportions while adjacent rows move.
  function disclose(box, trigger, open) {
    const row = box.matches('details')
    const visible = show => {
      if (row) box.open = show
      else box.hidden = !show
    }
    const running = panels.get(box)
    if (running && !reduced()) {
      if (running.open !== open) {
        running.open = open
        running.effects.forEach(effect => effect.reverse())
      }
      return
    }
    finishPanel(box)
    if (reduced()) return visible(open)
    const origin = trigger.getBoundingClientRect()
    visible(true)
    const content = box.lastElementChild
    const rect = box.getBoundingClientRect()
    const left = Math.max(0,origin.left-rect.left)
    const right = Math.max(0,rect.right-origin.right)
    const dy = row ? 0 : origin.top-rect.top
    const closed = {
      height:(row ? origin.height+1 : 0)+'px',
      transform:'translateY('+dy+'px)',
      clipPath:'inset(0 '+right+'px 0 '+left+'px round '+(row?10:20)+'px)',
      backgroundColor:'#202024'
    }
    const expanded = {
      height:rect.height+'px', transform:'translateY(0px)',
      clipPath:'inset(0 0px 0 0px round 0px)',backgroundColor:'transparent'
    }
    const duration = row || box.id==='sc-full' ? 420 : 320
    const surface = box.animate([closed,expanded],{duration,easing:'cubic-bezier(.32,0,.18,1)',fill:'both'})
    const copy = content.animate([
      {opacity:0,transform:'translateY(12px)'},
      {opacity:0,transform:'translateY(12px)',offset:.22},
      {opacity:1,transform:'none'}
    ],{duration,easing:'ease-out',fill:'both'})
    const effects = [surface,copy]
    const entry = {open,effects,finish}
    function finish() {
      if (panels.get(box) !== entry) return
      panels.delete(box)
      visible(entry.open)
      box.classList.remove('sc-morphing')
      effects.forEach(effect => effect.cancel())
    }
    panels.set(box,entry)
    box.classList.add('sc-morphing')
    if (!open) effects.forEach(effect => {
      effect.currentTime = duration
      effect.reverse()
    })
    surface.onfinish = finish
  }
  return {
    swap, disclose, finishPanel,
    isExpanded(box) { return panels.get(box)?.open ?? box.open },
    stop() {
      stopSlides()
      for (const {finish} of panels.values()) finish()
    }
  }
}
