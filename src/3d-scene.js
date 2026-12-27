import * as THREE from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js'
import detailedModel from './assets/timeline.glb?url'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

export function init3DScene(buffer) {
  const canvas = document.querySelector('#webgl-canvas')
  if (!canvas) {
    return { pause: () => {}, resume: () => {}, rebindScroll: () => {} }
  }

  let rafId = null
  let isPaused = false
  let needsResize = false
  let activeFadeTween = null
  let activeTimeline = null
  let loadedTargetScale = null
  let visible = false

  // Scene & Camera
  const scene = new THREE.Scene()
  const cameraGroup = new THREE.Group()
  scene.add(cameraGroup)

  const camera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 0.1, 100)
  camera.position.set(0, 0, 4.2)
  cameraGroup.add(camera)

  // WebGL Renderer
  const renderer = new THREE.WebGLRenderer({
    canvas: canvas,
    alpha: true,
    antialias: true
  })
  renderer.setSize(window.innerWidth, window.innerHeight)
  const isMobile = window.innerWidth < 768
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, isMobile ? 1.25 : 2))
  renderer.toneMapping = THREE.ACESFilmicToneMapping
  renderer.toneMappingExposure = 1.3

  let isContextLost = false
  canvas.addEventListener('webglcontextlost', (event) => {
    event.preventDefault()
    isContextLost = true
    console.error('WebGL context lost on #webgl-canvas. Rendering paused.', event)
  })
  canvas.addEventListener('webglcontextrestored', () => {
    isContextLost = false
    console.info('WebGL context restored on #webgl-canvas. Resuming rendering.')
  })

  // Lighting
  const keyLight = new THREE.DirectionalLight(0xffffff, 2.8)
  keyLight.position.set(5, 5, 5)
  scene.add(keyLight)

  const accentLight = new THREE.DirectionalLight(0xffffff, 2.2)
  function syncAccent() {
    const color = getComputedStyle(document.documentElement).getPropertyValue('--xh-primary').trim()
    accentLight.color.set(color)
  }
  syncAccent()
  accentLight.position.set(-5, -2, 4)
  scene.add(accentLight)

  const fillLight = new THREE.DirectionalLight(0xffffff, 1.8)
  fillLight.position.set(5, -5, -2)
  scene.add(fillLight)

  scene.add(new THREE.AmbientLight(0xffffff, 0.5))

  // Keep the same camera, scroll timeline and opacity while swapping levels of detail.
  const modelGroup = new THREE.Group()
  scene.add(modelGroup)

  const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder)
  let previewModel = null
  let upgrading = false
  let groupOpacity = 0

  function fit(model) {
    model.updateMatrixWorld(true)
    const box = new THREE.Box3().setFromObject(model)
    const center = box.getCenter(new THREE.Vector3())
    const size = box.getSize(new THREE.Vector3())
    if ([center.x, center.y, center.z].every(Number.isFinite)) model.position.sub(center)
    const maxDim = Math.max(size.x, size.y, size.z)
    return Number.isFinite(maxDim) && maxDim > 0 ? 2.6 / maxDim : 1
  }

  async function loadDetail() {
    const response = await fetch(detailedModel, { priority: 'low' })
    if (!response.ok) throw new Error(`Timeline detail: HTTP ${response.status}`)
    return loader.parseAsync(await response.arrayBuffer(), '')
  }

  async function upgrade() {
    if (!previewModel || upgrading || navigator.connection?.saveData) return
    upgrading = true
    try {
      const { scene: detail } = await loadDetail()
      detail.scale.multiplyScalar(fit(detail) / loadedTargetScale)
      const old = previewModel
      previewModel = null
      modelGroup.remove(old)
      modelGroup.add(detail)
      applyGroupOpacity(modelGroup, groupOpacity)
      old.traverse(node => {
        if (!node.isMesh) return
        node.geometry.dispose()
        for (const material of [node.material].flat()) {
          for (const map of Object.values(material)) {
            if (map?.isTexture) map.dispose()
          }
          material.dispose()
        }
      })
    } catch (error) {
      console.warn('Keeping the lightweight timeline model.', error)
    }
  }

  async function firstModel() {
    if (buffer) {
      try {
        const { scene } = await loader.parseAsync(buffer, '')
        previewModel = scene
        return scene
      } catch { /* Use the detailed asset if the small model cannot be decoded. */ }
    }
    return (await loadDetail()).scene
  }

  firstModel().then(model => {
    loadedTargetScale = fit(model)
    modelGroup.add(model)
    if (!isPaused) setupScrollAnimation(modelGroup, loadedTargetScale)
  }).catch(error => {
    console.warn('Could not decode the timeline model, using the fallback.', error)
    const geometry = new THREE.TorusKnotGeometry(1.2, 0.38, 200, 32)
    const material = new THREE.MeshStandardMaterial({
      color: 0x222222, roughness: 0.15, metalness: 0.9
    })
    modelGroup.add(new THREE.Mesh(geometry, material))
    loadedTargetScale = 1.2
    if (!isPaused) setupScrollAnimation(modelGroup, loadedTargetScale)
  })

  function applyGroupOpacity(group, opacity) {
    groupOpacity = opacity
    visible = opacity > 0
    if (visible) {
      startLoop()
      if (previewModel && !upgrading && opacity === 1) upgrade()
    } else if (!isContextLost) renderer.clear()
    group.traverse((child) => {
      if (child.isMesh && child.material) {
        const mats = Array.isArray(child.material) ? child.material : [child.material]
        mats.forEach(mat => {
          if (mat.userData.__origTransparent === undefined) {
            mat.userData.__origTransparent = Boolean(mat.transparent)
          }
          const nextTransparent = opacity < 1 ? true : mat.userData.__origTransparent
          if (mat.transparent !== nextTransparent) {
            mat.transparent = nextTransparent
            mat.needsUpdate = true
          }
          mat.opacity = opacity
        })
      }
    })
  }

  function killScrollAnimation() {
    if (activeFadeTween) {
      if (activeFadeTween.scrollTrigger) activeFadeTween.scrollTrigger.kill()
      activeFadeTween.kill()
      activeFadeTween = null
    }
    if (activeTimeline) {
      if (activeTimeline.scrollTrigger) activeTimeline.scrollTrigger.kill()
      activeTimeline.kill()
      activeTimeline = null
    }
  }

  function setupScrollAnimation(group, targetScale) {
    killScrollAnimation()
    const timelineEl = document.querySelector('#timeline-view')
    if (!timelineEl) return

    // 1. Initial State: Model is full size, positioned directly at Stage 1, fully transparent
    gsap.set(group.scale, { x: targetScale, y: targetScale, z: targetScale })
    gsap.set(group.position, { x: -0.6, y: -0.1, z: 0.8 }) // Static at Stage 1
    gsap.set(group.rotation, { x: 0, y: -0.2, z: 0 })

    applyGroupOpacity(group, 0)

    // 2. Entrance Animation: ONLY Fade In Opacity (Triggers safely below the black line)
    const fader = { opacity: 0 }
    const fadeTween = gsap.to(fader, {
      opacity: 1,
      duration: 0.8,
      ease: "power2.inOut",
      scrollTrigger: {
        trigger: "#timeline-view",
        start: "top 65%", // Trigger fade-in later, when the head is about 1/3 past the dividing line
        toggleActions: "play none none reverse"
      },
      onUpdate: () => {
        applyGroupOpacity(group, fader.opacity)
      }
    })
    activeFadeTween = fadeTween

    // 3. Cinematic 5-Stage Camera Sequence
    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: "#timeline-view",
        start: "top 30%", // Start sequence after fade-in
        end: "bottom bottom",
        scrub: 1.5 // Added higher smoothing to prevent backwards scroll stutter (一卡一卡)
      }
    })
    activeTimeline = tl

    // Stage 1: 2023 - Full Body Shot (Left)
    tl.to(group.position, { x: -0.6, y: -0.1, z: 0.8, duration: 1, ease: "power1.inOut" }, 0)
    tl.to(group.rotation, { x: 0, y: -0.2, z: 0, duration: 1, ease: "power1.inOut" }, 0)

    // Stage 2: 2024 - Front Face Close-Up (Right)
    tl.to(group.position, { x: 0.6, y: -0.2, z: 2.2, duration: 1, ease: "power1.inOut" }, 1)
    tl.to(group.rotation, { x: 0.1, y: 0.1, z: 0, duration: 1, ease: "power1.inOut" }, 1)

    // Stage 3: 2025 - Profile Side View (Left, 90-degree turn)
    tl.to(group.position, { x: -0.5, y: 0, z: 1.2, duration: 1, ease: "power1.inOut" }, 2)
    tl.to(group.rotation, { x: 0, y: Math.PI / 2, z: 0, duration: 1, ease: "power1.inOut" }, 2)

    // Stage 4: 2026 - 540 Degree Spin to Other Profile (Right)
    tl.to(group.position, { x: 0.6, y: -0.1, z: 1.6, duration: 1, ease: "power1.inOut" }, 3)
    tl.to(group.rotation, { x: 0.05, y: Math.PI * 3.5, z: 0, duration: 1, ease: "power1.inOut" }, 3)

    // Stage 5: Future - Back View (Center, resolves to 3 * PI which is absolute 180 degrees)
    tl.to(group.position, { x: 0, y: 0, z: 0.8, duration: 1, ease: "power1.inOut" }, 4)
    tl.to(group.rotation, { x: 0.1, y: Math.PI * 3, z: 0, duration: 1, ease: "power1.inOut" }, 4)

    // Refresh ScrollTrigger after async model load and reveal immediately if already scrolled past start
    ScrollTrigger.refresh()
    const fadeST = fadeTween.scrollTrigger
    const pastFadeStart = (fadeST && (fadeST.isActive || fadeST.progress > 0)) ||
      (timelineEl && timelineEl.getBoundingClientRect().top <= window.innerHeight * 0.65)
    if (pastFadeStart) {
      fadeTween.progress(1)
      fader.opacity = 1
      applyGroupOpacity(group, 1)
    }
  }

  // Mouse Parallax Interaction
  const cursor = { x: 0, y: 0 }
  window.addEventListener('pointermove', (e) => {
    if (isPaused) return
    cursor.x = (e.clientX / window.innerWidth) - 0.5
    cursor.y = (e.clientY / window.innerHeight) - 0.5
  })

  const renderLoop = (time) => {
    if (isPaused || !visible) {
      rafId = null
      return
    }
    const elapsedTime = time / 1000

    // Smooth camera mouse follow
    cameraGroup.position.x += (cursor.x * 0.8 - cameraGroup.position.x) * 0.05
    cameraGroup.position.y += (-cursor.y * 0.8 - cameraGroup.position.y) * 0.05

    // Slow organic ambient float
    scene.position.y = Math.sin(elapsedTime * 1.2) * 0.08

    if (!isContextLost) {
      renderer.render(scene, camera)
    }
    rafId = requestAnimationFrame(renderLoop)
  }

  function startLoop() {
    if (rafId === null && !isPaused && visible) {
      rafId = requestAnimationFrame(renderLoop)
    }
  }

  function applyResize() {
    camera.aspect = window.innerWidth / window.innerHeight
    camera.updateProjectionMatrix()
    renderer.setSize(window.innerWidth, window.innerHeight)
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, window.innerWidth < 768 ? 1.25 : 2))
    needsResize = false
  }

  window.addEventListener('resize', () => {
    if (isPaused) {
      needsResize = true
      return
    }
    applyResize()
  })

  return {
    syncAccent,
    pause() {
      isPaused = true
      if (rafId !== null) {
        cancelAnimationFrame(rafId)
        rafId = null
      }
      killScrollAnimation()
      canvas.classList.add('is-hidden')
    },
    resume() {
      isPaused = false
      canvas.classList.remove('is-hidden')
      if (needsResize) applyResize()
      if (loadedTargetScale !== null) {
        setupScrollAnimation(modelGroup, loadedTargetScale)
      }
      startLoop()
    },
    rebindScroll() {
      if (loadedTargetScale !== null && !isPaused) {
        setupScrollAnimation(modelGroup, loadedTargetScale)
      }
    }
  }
}
