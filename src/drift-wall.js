import './drift-wall.css'

const descPool = [
  '海风吹拂，温柔且浪漫。', '浩瀚宇宙中，为你闪烁。', '春日初绽，连空气中都弥漫着治愈。',
  '清晨的阳光为你带来崭新的一天。', '城市的霓虹藏着温暖的故事。', '大自然写给天空的最美情书。',
  '深呼吸，感受纯粹与安宁。', '慵懒的午后，阳光刚好落在窗边。', '落日余晖，时间仿佛静止。',
  '童话世界里才有的浪漫傍晚。', '所有的美好都在此刻定格成为永恒。', '微风拂过，带来自由与无拘无束。',
  '仿佛连心跳都陷入了宁静与香甜。', '点缀着每一个充满期盼与欢笑的夜晚。', '宛如身处触手可及的云端仙境。'
]

export const DEFAULT_SCENERY_ITEMS = Array.from({ length: 40 }, (_, i) => ({
  image: `/photos/driftwall/${i + 1}.jpg`,
  title: `Memory · 拾光片段 ${i + 1}`,
  desc: descPool[i % descPool.length]
}))

const columnFactor = (index, variance) => {
  const pseudo = ((index * 0.6180339887 + 0.35) % 1) * 2 - 1
  return 1 + variance * pseudo
}

export function initDriftWall(container, customOptions = {}) {
  if (!container) return null

  const options = {
    items: DEFAULT_SCENERY_ITEMS,
    columns: 5,
    tileWidth: 380,
    tileHeight: 240,
    gap: 22,
    radius: 16,
    tilt: 12,
    turn: -10,
    roll: 0,
    perspective: 1400,
    depth: 90,
    speed: 38,
    direction: 'up',
    variance: 0.35,
    parallax: 0.45,
    pauseOnHover: false,
    lift: 75,
    fade: 0.2,
    dim: 0.68,
    grayscale: false,
    overlayColor: 'rgba(8, 6, 15, 0.32)',
    ...customOptions
  }

  const isMobile = window.innerWidth <= 768
  const actualTileWidth = isMobile ? 120 : options.tileWidth
  const actualTileHeight = isMobile ? 85 : options.tileHeight
  const actualGap = isMobile ? 8 : options.gap

  // Set CSS Variables on container
  container.className = 'drift-wall'
  container.style.setProperty('--dw-tile-w', `${actualTileWidth}px`)
  container.style.setProperty('--dw-tile-h', `${actualTileHeight}px`)
  container.style.setProperty('--dw-gap', `${actualGap}px`)
  container.style.setProperty('--dw-radius', `${options.radius}px`)
  container.style.setProperty('--dw-perspective', `${options.perspective}px`)
  container.style.setProperty('--dw-lift', `${options.lift}px`)
  container.style.setProperty('--dw-dim', options.dim)
  container.style.setProperty('--dw-gray', options.grayscale ? '1' : '0')
  container.style.setProperty('--dw-overlay', options.overlayColor)
  container.style.setProperty('--dw-edge', `${Math.max(0, (1 - options.fade) * 100)}%`)


  const columns = isMobile ? 3 : options.columns
  const columnItems = Array.from({ length: columns }, () => [])
  options.items.forEach((item, i) => {
    columnItems[i % columns].push(item)
  })

  // Measure container height
  let containerHeight = container.clientHeight || window.innerHeight || 800
  const unit = actualTileHeight + actualGap

  const columnMeta = columnItems.map(col => {
    const copyHeight = Math.max(unit, col.length * unit)
    const copies = Math.max(4, Math.ceil((containerHeight * 3) / copyHeight) + 2)
    return { copyHeight, copies }
  })

  // Base velocities
  const dirSign = options.direction === 'up' ? 1 : -1
  const baseVelocities = columnItems.map((_, c) => {
    const altSign = c % 2 === 0 ? 1 : -1
    return options.speed * columnFactor(c, options.variance) * dirSign * altSign
  })

  const offsets = columnMeta.map((meta, c) => meta.copyHeight * ((c * 0.37) % 1))
  const velocities = columnItems.map(() => 0)

  // Build DOM Structure
  const plane = document.createElement('div')
  plane.className = 'drift-wall__plane'
  container.appendChild(plane)

  const trackEls = []

  columnItems.forEach((col, c) => {
    const meta = columnMeta[c]
    const colEl = document.createElement('div')
    colEl.className = 'drift-wall__col'

    const trackEl = document.createElement('div')
    trackEl.className = 'drift-wall__track'
    trackEls.push(trackEl)

    for (let cp = 0; cp < meta.copies; cp++) {
      col.forEach((item, itemIdx) => {
        const tile = document.createElement('div')
        tile.className = 'drift-wall__tile'
        tile.dataset.tileId = `${c}-${cp}-${itemIdx}`
        tile.dataset.col = c
        tile.setAttribute('tabindex', '0')

        const inner = document.createElement('span')
        inner.className = 'drift-wall__inner'

        const img = document.createElement('img')
        img.src = item.image
        img.alt = item.title || ''
        img.loading = 'lazy'
        img.decoding = 'async'
        img.draggable = false

        const overlay = document.createElement('span')
        overlay.className = 'drift-wall__overlay'
        overlay.setAttribute('aria-hidden', 'true')

        inner.appendChild(img)
        inner.appendChild(overlay)
        tile.appendChild(inner)

        // Click to view fullscreen
        tile.addEventListener('click', (e) => {
          e.stopPropagation()
          if (typeof options.onTileClick === 'function') {
            options.onTileClick(item)
          }
        })

        trackEl.appendChild(tile)
      })
    }

    colEl.appendChild(trackEl)
    plane.appendChild(colEl)
  })


  // Pointer & Parallax tracking
  const pointer = { x: 0, y: 0 }
  const pointerDamped = { x: 0, y: 0 }
  let wallHovered = false
  let hoveredCol = -1
  let activeTileEl = null
  let lastTs = null
  let animId = null

  const applyPlaneTransform = (px, py) => {
    plane.style.transform =
      `translate(-50%, -50%) scale(1.48) ` +
      `rotateX(${options.tilt + py}deg) rotateY(${options.turn + px}deg) rotateZ(${options.roll}deg) ` +
      `translateZ(${-options.depth}px)`
  }


  // Pointer move handler
  const onPointerMove = (e) => {
    const rect = container.getBoundingClientRect()
    if (!rect) return

    if (options.parallax > 0) {
      pointer.x = (e.clientX - rect.left) / rect.width - 0.5
      pointer.y = (e.clientY - rect.top) / rect.height - 0.5
    }

    const hit = document.elementFromPoint(e.clientX, e.clientY)
    const tile = hit && hit.closest ? hit.closest('[data-tile-id]') : null
    if (tile) {
      if (activeTileEl && activeTileEl !== tile) {
        activeTileEl.classList.remove('is-active')
      }
      activeTileEl = tile
      activeTileEl.classList.add('is-active')
      hoveredCol = Number(tile.dataset.col)
    } else {
      if (activeTileEl) {
        activeTileEl.classList.remove('is-active')
        activeTileEl = null
      }
      hoveredCol = -1
    }
  }

  container.addEventListener('pointerenter', () => { wallHovered = true })
  container.addEventListener('pointermove', onPointerMove)
  container.addEventListener('pointerleave', () => {
    wallHovered = false
    pointer.x = 0
    pointer.y = 0
    if (activeTileEl) {
      activeTileEl.classList.remove('is-active')
      activeTileEl = null
    }
    hoveredCol = -1
  })

  // Animation Loop
  const animate = (ts) => {
    if (lastTs === null) lastTs = ts
    const dt = Math.min(0.05, Math.max(0, ts - lastTs) / 1000)
    lastTs = ts

    const maxTilt = options.parallax * 8
    const targetX = pointer.x * maxTilt
    const targetY = -pointer.y * maxTilt
    const damp = 1 - Math.exp(-dt / 0.12)
    pointerDamped.x += (targetX - pointerDamped.x) * damp
    pointerDamped.y += (targetY - pointerDamped.y) * damp
    applyPlaneTransform(pointerDamped.x, pointerDamped.y)

    for (let c = 0; c < trackEls.length; c++) {
      const meta = columnMeta[c]
      if (!meta) continue

      const paused = wallHovered && options.pauseOnHover
      const factor = (paused || hoveredCol === c) ? 0 : 1
      const target = baseVelocities[c] * factor

      const ease = 1 - Math.exp(-dt / (target === 0 ? 0.16 : 0.28))
      velocities[c] += (target - velocities[c]) * ease
      let next = (offsets[c] ?? 0) + velocities[c] * dt
      next = ((next % meta.copyHeight) + meta.copyHeight) % meta.copyHeight
      offsets[c] = next

      const el = trackEls[c]
      if (el) el.style.transform = `translate3d(0, ${-next}px, 0)`
    }

    animId = requestAnimationFrame(animate)
  }

  animId = requestAnimationFrame(animate)

  return {
    destroy: () => {
      if (animId) cancelAnimationFrame(animId)
      container.innerHTML = ''
    }
  }
}
