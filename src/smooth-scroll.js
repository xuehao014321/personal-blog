export function createSmoothScroll(gsapInstance, scrollTriggerInstance) {
  let activeTween = null
  const scrollListeners = new Set()

  const prefersReducedMotion = () =>
    Boolean(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches)

  const notifyScroll = () => {
    if (scrollTriggerInstance && typeof scrollTriggerInstance.update === 'function') {
      scrollTriggerInstance.update()
    }
    scrollListeners.forEach((cb) => {
      try {
        cb({ scroll: window.scrollY })
      } catch (err) {
        console.warn('smooth-scroll listener failed:', err)
      }
    })
  }

  const cancelActiveTween = () => {
    if (activeTween) {
      activeTween.kill()
      activeTween = null
    }
  }

  window.addEventListener('scroll', notifyScroll, { passive: true })
  window.addEventListener('wheel', cancelActiveTween, { passive: true })
  window.addEventListener('touchstart', cancelActiveTween, { passive: true })

  function resolveTargetY(target, offset = 0) {
    const maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight)
    let rawY = 0
    if (typeof target === 'number') {
      rawY = target
    } else if (typeof target === 'string') {
      const el = document.querySelector(target)
      if (!el) return null
      rawY = el.getBoundingClientRect().top + window.scrollY
    } else if (target && typeof target.getBoundingClientRect === 'function') {
      rawY = target.getBoundingClientRect().top + window.scrollY
    } else {
      return null
    }
    return Math.max(0, Math.min(maxScroll, rawY + offset))
  }

  return {
    scrollTo(target, { offset = 0, duration = 0.85, immediate = false, onComplete } = {}) {
      const targetY = resolveTargetY(target, offset)
      if (targetY === null) {
        if (typeof onComplete === 'function') onComplete()
        return
      }

      cancelActiveTween()

      const startY = window.scrollY
      const instant = immediate || duration <= 0 || prefersReducedMotion() || !gsapInstance || Math.abs(targetY - startY) < 1
      if (instant) {
        window.scrollTo(0, targetY)
        notifyScroll()
        if (typeof onComplete === 'function') onComplete()
        return
      }

      const proxy = { y: startY }
      activeTween = gsapInstance.to(proxy, {
        y: targetY,
        duration,
        ease: 'power3.out',
        onUpdate: () => {
          window.scrollTo(0, proxy.y)
          notifyScroll()
        },
        onComplete: () => {
          activeTween = null
          window.scrollTo(0, targetY)
          notifyScroll()
          if (typeof onComplete === 'function') onComplete()
        }
      })
    },

    stop() {
      cancelActiveTween()
      document.documentElement.classList.add('lenis-stopped')
      document.body?.classList.add('lenis-stopped')
    },

    start() {
      document.documentElement.classList.remove('lenis-stopped')
      document.body?.classList.remove('lenis-stopped')
    },

    on(event, cb) {
      if (event === 'scroll' && typeof cb === 'function') {
        scrollListeners.add(cb)
      }
    },

    off(event, cb) {
      if (event === 'scroll') {
        scrollListeners.delete(cb)
      }
    },

    resize() {
      if (scrollTriggerInstance && typeof scrollTriggerInstance.refresh === 'function') {
        scrollTriggerInstance.refresh()
      }
    },

    raf() {
      // No-op compatibility shim for callers referencing lenis.raf()
    }
  }
}
