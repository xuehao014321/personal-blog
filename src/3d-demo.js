import * as THREE from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { initDriftWall } from './drift-wall.js'

gsap.registerPlugin(ScrollTrigger)

// --- 0. Initialize 3D DriftWall Cinematic Photo Background ---
const driftWallBg = document.getElementById('drift-wall-bg')
if (driftWallBg) {
  initDriftWall(driftWallBg, {
    columns: 5,
    tileWidth: 240,
    tileHeight: 200,
    gap: 22,
    tilt: 8,
    turn: 0, // Perfectly symmetric background plane
    speed: 34,
    depth: 80,
    fade: 0.15,
    dim: 0.65,
    overlayColor: 'rgba(8, 6, 15, 0.35)'
  })
}



// --- Helper: Split text into word + char spans so words never break awkwardly ---
function splitTextIntoSpans(selector) {
  const elements = document.querySelectorAll(selector)
  elements.forEach(el => {
    const text = el.innerText.trim()
    el.innerHTML = ''
    text.split(/\s+/).forEach((word, wIdx, arr) => {
      const wordSpan = document.createElement('span')
      wordSpan.className = 'word'
      wordSpan.style.display = 'inline-block'
      wordSpan.style.whiteSpace = 'nowrap'
      if (wIdx < arr.length - 1) wordSpan.style.marginRight = '0.3em'

      word.split('').forEach(char => {
        const span = document.createElement('span')
        span.className = 'char'
        span.innerText = char
        wordSpan.appendChild(span)
      })
      el.appendChild(wordSpan)
    })
  })
}

// Prepare character spans
splitTextIntoSpans('.gsap-split')

// --- Helper: Universal Canvas Round Rect ---
function drawRoundRect(ctx, x, y, width, height, radius) {
  ctx.beginPath()
  if (typeof ctx.roundRect === 'function') {
    ctx.roundRect(x, y, width, height, radius)
  } else {
    ctx.moveTo(x + radius, y)
    ctx.lineTo(x + width - radius, y)
    ctx.quadraticCurveTo(x + width, y, x + width, y + radius)
    ctx.lineTo(x + width, y + height - radius)
    ctx.quadraticCurveTo(x + width, y + height, x + width - radius, y + height)
    ctx.lineTo(x + radius, y + height)
    ctx.quadraticCurveTo(x, y + height, x, y + height - radius)
    ctx.lineTo(x, y + radius)
    ctx.quadraticCurveTo(x, y, x + radius, y)
    ctx.closePath()
  }
}

// --- 1. Scene & Renderer Setup ---
const canvas = document.querySelector('#webgl-canvas')
const scene = new THREE.Scene()

// Camera setup
const cameraGroup = new THREE.Group()
scene.add(cameraGroup)
const camera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 0.1, 100)
camera.position.set(0, 0, 4.2)
cameraGroup.add(camera)

const renderer = new THREE.WebGLRenderer({
  canvas: canvas,
  alpha: true,
  antialias: true,
  powerPreference: "high-performance"
})
renderer.setSize(window.innerWidth, window.innerHeight)
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
renderer.toneMapping = THREE.ACESFilmicToneMapping
renderer.toneMappingExposure = 1.05

// --- 2. Romantic & Warm Dreamy Lighting ---
const keyLight = new THREE.DirectionalLight(0xfff6ea, 2.8)
keyLight.position.set(5, 5, 5)
scene.add(keyLight)

const roseLight = new THREE.DirectionalLight(0xff69b4, 1.6)
roseLight.position.set(-5, -2, 4)
scene.add(roseLight)

const lavenderLight = new THREE.DirectionalLight(0xb388ff, 1.8)
lavenderLight.position.set(5, -5, -2)
scene.add(lavenderLight)

const ambientLight = new THREE.AmbientLight(0xfff0f5, 0.75)
scene.add(ambientLight)

// --- 2.5. Floating Stardust Particle Field ---
function createStardustField() {
  const particleCount = 450
  const geometry = new THREE.BufferGeometry()
  const positions = new Float32Array(particleCount * 3)
  const scales = new Float32Array(particleCount)

  for (let i = 0; i < particleCount; i++) {
    positions[i * 3] = (Math.random() - 0.5) * 20
    positions[i * 3 + 1] = (Math.random() - 0.5) * 20
    positions[i * 3 + 2] = (Math.random() - 0.5) * 16
    scales[i] = Math.random() * 0.8 + 0.3
  }

  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3))
  geometry.setAttribute('scale', new THREE.BufferAttribute(scales, 1))

  const pCanvas = document.createElement('canvas')
  pCanvas.width = 64
  pCanvas.height = 64
  const pCtx = pCanvas.getContext('2d')
  const grad = pCtx.createRadialGradient(32, 32, 0, 32, 32, 30)
  grad.addColorStop(0, 'rgba(255, 230, 240, 1)')
  grad.addColorStop(0.3, 'rgba(255, 128, 180, 0.7)')
  grad.addColorStop(0.8, 'rgba(255, 209, 102, 0.2)')
  grad.addColorStop(1, 'rgba(0, 0, 0, 0)')
  pCtx.fillStyle = grad
  pCtx.fillRect(0, 0, 64, 64)

  const pTexture = new THREE.CanvasTexture(pCanvas)
  const material = new THREE.PointsMaterial({
    size: 0.15,
    map: pTexture,
    transparent: true,
    opacity: 0.85,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  })

  const points = new THREE.Points(geometry, material)
  scene.add(points)
  return points
}

const stardust = createStardustField()

// --- 3. Model Loading & Scaling ---
let model = null
let modelGroup = new THREE.Group()
scene.add(modelGroup)

const loader = new GLTFLoader()
const kittyParts = [
  '/models/kitty.part1',
  '/models/kitty.part2',
  '/models/kitty.part3'
]

Promise.all(kittyParts.map(part => fetch(part).then(res => {
  if (!res.ok) throw new Error(`Failed to load ${part}`)
  return res.arrayBuffer()
})))
.then(buffers => {
  const totalLen = buffers.reduce((acc, b) => acc + b.byteLength, 0)
  const mergedArray = new Uint8Array(totalLen)
  let offset = 0
  for (const b of buffers) {
    mergedArray.set(new Uint8Array(b), offset)
    offset += b.byteLength
  }
  return mergedArray.buffer
})
.then(buffer => {
  loader.parse(buffer, '', (gltf) => {
    model = gltf.scene
    model.updateMatrixWorld(true)

    const box = new THREE.Box3().setFromObject(model)
    const center = new THREE.Vector3()
    box.getCenter(center)
    const size = new THREE.Vector3()
    box.getSize(size)

    if (isFinite(center.x) && isFinite(center.y) && isFinite(center.z)) {
      model.position.sub(center)
    }

    modelGroup.add(model)

    const maxDim = Math.max(size.x, size.y, size.z)
    const targetScale = (isFinite(maxDim) && maxDim > 0) ? (2.6 / maxDim) : 1
    modelGroup.scale.set(targetScale, targetScale, targetScale)
    // Stage 1: Position Kitty on the Left side to balance right card
    const isMobile = window.innerWidth <= 768
    if (isMobile) {
      modelGroup.position.set(-0.35, 0.05, 0.3) // Slightly left to dodge right card
    } else {
      modelGroup.position.set(-0.65, 0.05, 0.3)
    }
    modelGroup.rotation.set(0.05, 0.22, 0)

    hideLoader()
    setupScrollSequence(modelGroup)

  }, (error) => {
    console.warn('Could not parse kitty buffer. Using fallback procedural model.')
    createFallbackModel()
  })
})
.catch(error => {
  console.warn('Could not load kitty chunks. Using fallback procedural model.', error)
  createFallbackModel()
})

function createFallbackModel() {
  const geometry = new THREE.TorusKnotGeometry(1.3, 0.4, 220, 32)
  const material = new THREE.MeshStandardMaterial({
    color: 0x332233, roughness: 0.15, metalness: 0.85
  })
  model = new THREE.Mesh(geometry, material)

  const wireGeo = new THREE.TorusKnotGeometry(1.33, 0.4, 110, 16)
  const wireMat = new THREE.MeshBasicMaterial({ color: 0xff80ab, wireframe: true, transparent: true, opacity: 0.7 })
  model.add(new THREE.Mesh(wireGeo, wireMat))

  modelGroup.add(model)
  modelGroup.scale.set(1.2, 1.2, 1.2)
  modelGroup.position.set(0, 0, 0)

  hideLoader()
  setupScrollSequence(modelGroup)
}

function hideLoader() {
  const loadingEl = document.getElementById('loading')
  if (loadingEl) {
    loadingEl.style.transition = 'opacity 1.5s cubic-bezier(0.4, 0, 0.2, 1)'
    loadingEl.style.opacity = '0'
    setTimeout(() => loadingEl.style.display = 'none', 1500)
  }
}


// --- 3.5. Inner Orbiting Text Ring (Surrounding Model Lower Half) ---
function create3DTextRing() {
  const textCanvas = document.createElement('canvas')
  textCanvas.width = 2048
  textCanvas.height = 256
  const ctx = textCanvas.getContext('2d')

  // Render normal forward readable text
  ctx.clearRect(0, 0, 2048, 256)
  ctx.fillStyle = '#fff0f5'
  ctx.shadowColor = '#ff4081'
  ctx.shadowBlur = 24
  ctx.font = '900 62px Inter, sans-serif'
  ctx.textBaseline = 'middle'

  const repeatText = '✦ HAPPY BIRTHDAY DAPHNE ✦ 温珈娴 · 08.22 ✦ 愿所有美好与你环环相扣 ✦ FOREVER RADIANT & SWEET '
  ctx.fillText(repeatText, 30, 128)

  const texture = new THREE.CanvasTexture(textCanvas)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.wrapS = THREE.RepeatWrapping
  texture.wrapT = THREE.ClampToEdgeWrapping
  texture.repeat.set(2, 1)

  const ringGeo = new THREE.CylinderGeometry(2.3, 2.3, 0.7, 64, 1, true)
  const ringMat = new THREE.MeshBasicMaterial({
    map: texture,
    transparent: true,
    opacity: 0,
    side: THREE.DoubleSide,
    depthWrite: false
  })

  const textRing = new THREE.Mesh(ringGeo, ringMat)
  textRing.position.y = -0.2
  textRing.rotation.x = 0.18
  scene.add(textRing)

  return { textRing, ringMat }
}


const { textRing, ringMat } = create3DTextRing()

// --- 3.6. 3D Polaroid Photo Carousel Ring with Elegant Rounded Cards & Premium Typography ---
const photoData = [
  { id: 1, title: 'Daily Vlog', desc: '元气满满的瞬间 · 08.22', src: '/photos/ring1.jpg' },
  { id: 2, title: 'Relaxing Vibe', desc: '出片日常 · 惬意午后', src: '/photos/ring2.jpg' },
  { id: 3, title: 'Spring Time', desc: '今日份的美丽营业', src: '/photos/ring3.jpg' },
  { id: 4, title: 'Golden Hour', desc: '光影感超绝的一张', src: '/photos/ring4.jpg' },
  { id: 5, title: 'Sweet Smile', desc: '无可替代的甜美笑颜', src: '/photos/ring5.jpg' },
  { id: 6, title: 'Best Memories', desc: '时光里的温柔定格', src: '/photos/ring6.jpg' },
  { id: 7, title: 'Gothic Style', desc: '超酷万圣节 · 气场全开', src: '/photos/ring7.jpg' },
  { id: 8, title: 'Happy Days', desc: '好朋友的生日祝福！', src: '/photos/ring8.jpg' }
]

const photoRingGroup = new THREE.Group()
photoRingGroup.position.set(0, -0.3, 0)
scene.add(photoRingGroup)

const photoCards = []

// Generate Front Polaroid Texture (Warm Ivory Light Palette, elegant & gentle)
function createPolaroidTexture(item) {
  const canvas = document.createElement('canvas')
  canvas.width = 512
  canvas.height = 640
  const ctx = canvas.getContext('2d')

  const renderCard = (img = null) => {
    ctx.clearRect(0, 0, 512, 640)

    // 1. Base card with smooth rounded corners & warm ivory cream gradient
    const cardGrad = ctx.createLinearGradient(0, 0, 0, 640)
    cardGrad.addColorStop(0, '#fdfcf9')
    cardGrad.addColorStop(1, '#f6f2ea')
    ctx.fillStyle = cardGrad
    drawRoundRect(ctx, 4, 4, 504, 632, 28)
    ctx.fill()

    // 2. Subtle delicate champagne gold border outline
    ctx.strokeStyle = 'rgba(205, 190, 175, 0.65)'
    ctx.lineWidth = 2
    drawRoundRect(ctx, 4, 4, 504, 632, 28)
    ctx.stroke()

    // 3. Inner Photo Frame Area (Rounded inner photo with crisp detail)
    const photoX = 26
    const photoY = 26
    const photoW = 460
    const photoH = 464
    const photoR = 16

    if (img && img.complete && img.naturalWidth > 0) {
      ctx.save()
      drawRoundRect(ctx, photoX, photoY, photoW, photoH, photoR)
      ctx.clip()

      // Aspect cover calculation
      const imgAspect = img.width / img.height
      const targetAspect = photoW / photoH
      let drawW = photoW
      let drawH = photoH
      let offsetX = 0
      let offsetY = 0

      if (imgAspect > targetAspect) {
        drawW = photoH * imgAspect
        offsetX = (photoW - drawW) / 2
      } else {
        drawH = photoW / imgAspect
        offsetY = (photoH - drawH) / 2
      }

      ctx.drawImage(img, photoX + offsetX, photoY + offsetY, drawW, drawH)
      ctx.restore()

      // Delicate photo inner frame line
      ctx.strokeStyle = 'rgba(0, 0, 0, 0.08)'
      ctx.lineWidth = 1.5
      drawRoundRect(ctx, photoX, photoY, photoW, photoH, photoR)
      ctx.stroke()
    } else {
      // Placeholder while loading
      ctx.fillStyle = '#f0ece4'
      drawRoundRect(ctx, photoX, photoY, photoW, photoH, photoR)
      ctx.fill()
      ctx.fillStyle = '#a094a6'
      ctx.font = '600 24px sans-serif'
      ctx.textAlign = 'center'
      ctx.fillText('✨ ' + item.title, 256, 250)
    }

    // 4. Elegant High-Contrast Typography & Palette
    // Title (Warm Obsidian Deep Black, bold & crisp)
    ctx.fillStyle = '#1e1927'
    ctx.font = '800 28px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif'
    ctx.textAlign = 'center'
    ctx.fillText(item.title, 256, 536)

    // Rose Gold Stamp Badge (DAPHNE · 08.22)
    ctx.fillStyle = '#b35a72'
    ctx.font = '700 13px -apple-system, BlinkMacSystemFont, sans-serif'
    ctx.textAlign = 'center'
    ctx.fillText('✦  D A P H N E  ·  0 8 . 2 2  ✦', 256, 566)

    // Description / Subtitle (Warm Deep Slate tone, crisp & legible)
    ctx.fillStyle = '#4c4456'
    ctx.font = '500 17px -apple-system, BlinkMacSystemFont, sans-serif'
    ctx.textAlign = 'center'
    ctx.fillText(item.desc, 256, 600)
  }

  // Initial draw
  renderCard()

  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.needsUpdate = true

  const img = new Image()
  img.crossOrigin = 'anonymous'
  img.src = item.src
  img.onload = () => {
    renderCard(img)
    texture.needsUpdate = true
  }

  return texture
}

// Generate Back Clean Paper Texture (Matching warm ivory light styling)
function createPolaroidBackTexture() {
  const canvas = document.createElement('canvas')
  canvas.width = 512
  canvas.height = 640
  const ctx = canvas.getContext('2d')

  ctx.clearRect(0, 0, 512, 640)

  // Rounded ivory paper back
  const backGrad = ctx.createLinearGradient(0, 0, 0, 640)
  backGrad.addColorStop(0, '#faf7f0')
  backGrad.addColorStop(1, '#f2ede2')
  ctx.fillStyle = backGrad
  drawRoundRect(ctx, 4, 4, 504, 632, 28)
  ctx.fill()

  // Delicate border outline
  ctx.strokeStyle = 'rgba(205, 190, 175, 0.6)'
  ctx.lineWidth = 2
  drawRoundRect(ctx, 4, 4, 504, 632, 28)
  ctx.stroke()

  // Center subtle watermark
  ctx.fillStyle = 'rgba(170, 150, 140, 0.5)'
  ctx.font = '600 18px sans-serif'
  ctx.textAlign = 'center'
  ctx.fillText('✦ POLAROID MEMORY ✦', 256, 320)

  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  return texture
}



const backPaperTexture = createPolaroidBackTexture()

function build3DPhotoRing() {
  const count = photoData.length
  const radius = 3.6
  const cardWidth = 1.05
  const cardHeight = 1.35

  photoData.forEach((item, index) => {
    const angle = (index / count) * Math.PI * 2

    const cardGroup = new THREE.Group()

    // 1. Front photo mesh (facing outwards, rounded texture)
    const frontGeo = new THREE.PlaneGeometry(cardWidth, cardHeight)
    const frontTexture = createPolaroidTexture(item)
    const frontMat = new THREE.MeshBasicMaterial({
      map: frontTexture,
      side: THREE.FrontSide,
      transparent: true,
      opacity: 0
    })
    const frontMesh = new THREE.Mesh(frontGeo, frontMat)

    // 2. Back clean paper mesh (facing inwards, rounded texture)
    const backGeo = new THREE.PlaneGeometry(cardWidth, cardHeight)
    const backMat = new THREE.MeshBasicMaterial({
      map: backPaperTexture,
      side: THREE.BackSide,
      transparent: true,
      opacity: 0
    })
    const backMesh = new THREE.Mesh(backGeo, backMat)

    cardGroup.add(frontMesh)
    cardGroup.add(backMesh)

    // Position around cylinder orbit
    const x = Math.sin(angle) * radius
    const z = Math.cos(angle) * radius
    cardGroup.position.set(x, 0, z)

    // Face outwards
    cardGroup.rotation.y = angle

    cardGroup.userData = {
      ...item,
      baseScale: 1,
      targetScale: 1,
      baseZ: z,
      baseX: x,
      angle: angle,
      frontMat: frontMat,
      backMat: backMat
    }

    photoRingGroup.add(cardGroup)
    photoCards.push(frontMesh)
  })
}

build3DPhotoRing()

// --- 4. Master Cinematic Scroll Sequence ---
let isStage4Active = false
let isDragging = false
let previousPointerPosition = { x: 0, y: 0 }
let dragVelocity = { x: 0, y: 0 }
let dragRotation = { x: 0, y: 0 }
let targetScaleOffset = 1
let currentScaleOffset = 1
let photoRingRotationY = 0

function setupScrollSequence(modelGroup) {
  const mainTL = gsap.timeline({
    scrollTrigger: {
      trigger: ".scroll-container",
      start: "top top",
      end: "bottom bottom",
      scrub: 1,
      onUpdate: (self) => {
        if (self.progress > 0.65) {
          isStage4Active = true
        } else {
          isStage4Active = false
          targetScaleOffset = 1
          dragRotation.x = 0
          dragRotation.y = 0
          dragVelocity.x = 0
          dragVelocity.y = 0
        }
      }
    }
  })

  const origScale = modelGroup.scale.x
  const isMobile = window.innerWidth <= 768

  // Mobile-specific coordinates (Weaving left/right to dodge the 85% width cards)
  const s2X = isMobile ? 0.35 : 0.2
  const s2Y = isMobile ? -0.1 : -0.2
  const s3X = isMobile ? -0.35 : -0.85
  const s3Y = isMobile ? -0.05 : 0.05
  const camZ = isMobile ? 9.5 : 5.6 // Pull camera back on mobile for Stage 4 ring

  // Timeline Total Duration = 1.0 (100% of scroll)
  // Stage 1 -> 2 (0% to 30%)
  mainTL.to(modelGroup.position, { x: s2X, y: s2Y, z: 1.5, duration: 0.30, ease: "power1.inOut" }, 0)
  mainTL.to(modelGroup.rotation, { x: 0.1, y: -0.35, z: 0, duration: 0.30, ease: "power1.inOut" }, 0)
  mainTL.to(modelGroup.scale, { x: origScale * 1.3, y: origScale * 1.3, z: origScale * 1.3, duration: 0.30, ease: "power1.inOut" }, 0)

  // Stage 2 -> 3 (30% to 57%)
  mainTL.to(modelGroup.position, { x: s3X, y: s3Y, z: 0.4, duration: 0.27, ease: "power1.inOut" }, 0.30)
  mainTL.to(modelGroup.rotation, { x: 0.0, y: Math.PI / 2, z: 0, duration: 0.27, ease: "power1.inOut" }, 0.30)
  mainTL.to(modelGroup.scale, { x: origScale, y: origScale, z: origScale, duration: 0.27, ease: "power1.inOut" }, 0.30)

  // Stage 3 -> 4 (57% to 85%)
  mainTL.to(modelGroup.position, { x: 0, y: 0.15, z: 0, duration: 0.28, ease: "power1.inOut" }, 0.57)
  mainTL.to(modelGroup.rotation, { x: 0.15, y: Math.PI * 2, z: 0, duration: 0.28, ease: "power1.inOut" }, 0.57)
  mainTL.to(camera.position, { x: 0, y: 0, z: camZ, duration: 0.28, ease: "power1.inOut" }, 0.57)

  // Fade in Inner Orbit Text Ring & Outer 3D Photo Carousel (65% to 100%)
  mainTL.to(ringMat, { opacity: 1, duration: 0.35, ease: "power2.inOut" }, 0.65)
  photoRingGroup.children.forEach((group) => {
    if (group.userData && group.userData.frontMat) {
      mainTL.to(group.userData.frontMat, { opacity: 1, duration: 0.35, ease: "power2.inOut" }, 0.65)
      mainTL.to(group.userData.backMat, { opacity: 1, duration: 0.35, ease: "power2.inOut" }, 0.65)
    }
  })

  // --- Animation for Stage Cards ---
  const sections = ['#stage-1', '#stage-2', '#stage-3']
  sections.forEach((secId) => {
    const card = document.querySelector(`${secId} .stage-card`)
    const chars = document.querySelectorAll(`${secId} .char`)
    const desc = document.querySelector(`${secId} .gsap-desc`)

    if (card) {
      gsap.fromTo(card,
        { opacity: 0, y: 80, filter: 'blur(14px)' },
        {
          scrollTrigger: {
            trigger: secId,
            start: "top 75%",
            end: "top 25%",
            scrub: 1,
          },
          opacity: 1,
          y: 0,
          filter: 'blur(0px)',
          ease: "power2.out"
        }
      )
    }

    if (chars.length) {
      gsap.fromTo(chars,
        { opacity: 0, y: 40, rotationX: -90 },
        {
          scrollTrigger: {
            trigger: secId,
            start: "top 70%",
            end: "top 30%",
            scrub: 1,
          },
          opacity: 1,
          y: 0,
          rotationX: 0,
          stagger: 0.04,
          ease: "back.out(1.7)"
        }
      )
    }

    if (desc) {
      gsap.fromTo(desc,
        { opacity: 0, y: 20 },
        {
          scrollTrigger: {
            trigger: secId,
            start: "top 65%",
            end: "top 35%",
            scrub: 1,
          },
          opacity: 1,
          y: 0,
          ease: "power1.out"
        }
      )
    }
  })
}

// --- 5. Raycasting & Photo Lightbox Modal ---
const raycaster = new THREE.Raycaster()
const mouse = new THREE.Vector2(-100, -100)
let hoveredCardGroup = null

const modal = document.getElementById('photo-modal')
const modalImg = document.getElementById('modal-img')
const modalTitle = document.getElementById('modal-title')
const modalDesc = document.getElementById('modal-desc')
const modalCloseBtn = document.getElementById('modal-close-btn')

if (modalCloseBtn) {
  modalCloseBtn.addEventListener('click', () => {
    modal.classList.remove('active')
  })
}
if (modal) {
  modal.addEventListener('click', (e) => {
    if (e.target === modal) modal.classList.remove('active')
  })
}

// ESC key to close modal
window.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && modal) {
    modal.classList.remove('active')
  }
})

// Dictionary for custom photo copywriting
const photoCopywriting = {
  '/photos/photo1.jpg': '咔嚓！夜晚街头的一张绝佳抓拍，红白格上衣超级出片，今天也是元气满满的 Daphne！',
  '/photos/photo2.jpg': '万圣节暗黑哥特风大片来袭！这神秘又酷飒的设定简直不要太帅，气场全开！',
  '/photos/pet.jpg': '抓获一只抱着修狗的可爱 Daphne！萌宠和美女的组合绝对是今天的治愈系满分。',
  '/photos/photo3.jpg': '蔚蓝海岸与微风，随手一拍就是大片既视感！尽情享受开心放松的海边假期吧～',
  '/photos/photo4.jpg': '烛光跳动，双手合十，祝我的好朋友生日快乐！新的一年也要每天开心，万事胜意！'
}

// Enable click-to-fullscreen for all scrapbook photos on page
document.querySelectorAll('.polaroid-frame, .mini-polaroid').forEach(el => {
  el.style.cursor = 'pointer'
  el.addEventListener('click', (e) => {
    e.stopPropagation()
    const img = el.querySelector('img')
    const tag = el.querySelector('.polaroid-caption span, .mini-polaroid-text')
    if (img) {
      // Get the image path to use as key
      const srcKey = img.getAttribute('src')
      openPhotoModal({
        src: img.src,
        title: tag ? tag.innerText : 'Sweet Memory ✨',
        desc: photoCopywriting[srcKey] || '温珈娴 · 时光里最温柔的定格 💖'
      })
    }
  })
})

function openPhotoModal(data) {
  if (!modal) return
  modalImg.src = data.src
  modalTitle.innerText = `✨ ${data.title}`
  modalDesc.innerText = data.desc
  modal.classList.add('active')
}



// --- 6. Interactive Drag, Hover & Click Handlers ---
const cursor = { x: 0, y: 0 }
let pointerDownPos = { x: 0, y: 0 }

window.addEventListener('pointerdown', (event) => {
  if (!isStage4Active) return
  isDragging = true
  canvas.classList.add('dragging')
  previousPointerPosition = { x: event.clientX, y: event.clientY }
  pointerDownPos = { x: event.clientX, y: event.clientY }
})

window.addEventListener('pointermove', (event) => {
  cursor.x = (event.clientX / window.innerWidth) - 0.5
  cursor.y = (event.clientY / window.innerHeight) - 0.5

  mouse.x = (event.clientX / window.innerWidth) * 2 - 1
  mouse.y = -(event.clientY / window.innerHeight) * 2 + 1

  if (!isDragging || !isStage4Active) return

  const deltaX = event.clientX - previousPointerPosition.x
  const deltaY = event.clientY - previousPointerPosition.y

  dragVelocity.x = deltaY * 0.003
  dragVelocity.y = deltaX * 0.004

  dragRotation.x = Math.max(-0.25, Math.min(0.25, dragRotation.x + dragVelocity.x))
  dragRotation.y += dragVelocity.y

  previousPointerPosition = { x: event.clientX, y: event.clientY }
})

window.addEventListener('pointerup', (event) => {
  canvas.classList.remove('dragging')
  isDragging = false
})


window.addEventListener('pointercancel', () => {
  canvas.classList.remove('dragging')
  isDragging = false
})

// --- 7. Animation Loop ---
const clock = new THREE.Clock()
let baseRingRotationY = 0

const tick = () => {
  const elapsedTime = clock.getElapsedTime()

  // Smooth mouse parallax on cameraGroup
  cameraGroup.position.x += (cursor.x * 1.1 - cameraGroup.position.x) * 0.05
  cameraGroup.position.y += (-cursor.y * 1.1 - cameraGroup.position.y) * 0.05

  // Animate stardust particles floating
  if (stardust) {
    stardust.rotation.y = elapsedTime * 0.03
    stardust.rotation.x = Math.sin(elapsedTime * 0.05) * 0.08
  }

  // Stage 4 Interaction Physics
  if (isStage4Active) {
    if (!isDragging) {
      dragVelocity.x *= 0.92
      dragVelocity.y *= 0.92
      dragRotation.x = Math.max(-0.25, Math.min(0.25, dragRotation.x + dragVelocity.x))
      dragRotation.y += dragVelocity.y
    }

    baseRingRotationY += 0.004
    photoRingRotationY = baseRingRotationY + dragRotation.y

    if (model) {
      model.rotation.x = dragRotation.x
      model.rotation.y = dragRotation.y
    }

    if (textRing) {
      textRing.position.y = -0.2
      textRing.rotation.x = 0.18 + dragRotation.x * 0.4
      textRing.rotation.y = baseRingRotationY * 1.2 + dragRotation.y
    }

    if (photoRingGroup) {
      photoRingGroup.position.y = -0.3
      photoRingGroup.rotation.y = photoRingRotationY
    }

    // Raycasting to detect hovered photo card
    raycaster.setFromCamera(mouse, camera)
    const intersects = raycaster.intersectObjects(photoCards)

    if (intersects.length > 0) {
      const hitGroup = intersects[0].object.parent
      if (hoveredCardGroup !== hitGroup) {
        if (hoveredCardGroup) hoveredCardGroup.userData.targetScale = 1
        hoveredCardGroup = hitGroup
      }
      hoveredCardGroup.userData.targetScale = 1.18
    } else {
      if (hoveredCardGroup) {
        hoveredCardGroup.userData.targetScale = 1
        hoveredCardGroup = null
      }
    }

    photoRingGroup.children.forEach((cardGroup) => {
      if (cardGroup.userData) {
        cardGroup.userData.baseScale += (cardGroup.userData.targetScale - cardGroup.userData.baseScale) * 0.12
        const s = cardGroup.userData.baseScale
        cardGroup.scale.set(s, s, s)
      }
    })

  } else {
    baseRingRotationY += 0.004
    if (model) {
      model.rotation.x += (0 - model.rotation.x) * 0.08
      model.rotation.y += (0 - model.rotation.y) * 0.08
    }
    if (textRing) {
      textRing.position.y = -0.2
      textRing.rotation.y = baseRingRotationY * 1.2
    }
    if (photoRingGroup) {
      photoRingGroup.position.y = -0.3
      photoRingGroup.rotation.y = baseRingRotationY
    }
  }


  // Gentle floating oscillation
  if (scene) {
    scene.position.y = Math.sin(elapsedTime * 1.1) * 0.08
  }

  renderer.render(scene, camera)
  window.requestAnimationFrame(tick)
}

tick()

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight
  camera.updateProjectionMatrix()
  renderer.setSize(window.innerWidth, window.innerHeight)
})

// --- 8. Background Music Controller ---
const bgm = document.getElementById('bgm')
const bgmBtn = document.getElementById('bgm-toggle')

if (bgm && bgmBtn) {
  bgm.volume = 0.5
  let userInteracted = false

  const setUIPlaying = () => {
    bgmBtn.classList.add('playing')
    bgmBtn.innerHTML = '<span class="icon">🎵</span> Music: On'
  }

  const setUIPaused = () => {
    bgmBtn.classList.remove('playing')
    bgmBtn.innerHTML = '<span class="icon">🔇</span> Music: Off'
  }

  const tryPlayMusic = () => {
    if (bgm.paused) {
      bgm.play().then(() => {
        setUIPlaying()
      }).catch(err => {
        console.warn('Autoplay blocked. Waiting for user interaction.')
      })
    }
  }

  tryPlayMusic()

  const onFirstInteraction = () => {
    if (!userInteracted) {
      userInteracted = true
      tryPlayMusic()
      window.removeEventListener('click', onFirstInteraction)
      window.removeEventListener('scroll', onFirstInteraction)
      window.removeEventListener('wheel', onFirstInteraction)
      window.removeEventListener('pointerdown', onFirstInteraction)
    }
  }

  window.addEventListener('click', onFirstInteraction)
  window.addEventListener('scroll', onFirstInteraction)
  window.addEventListener('wheel', onFirstInteraction)
  window.addEventListener('pointerdown', onFirstInteraction)

  bgmBtn.addEventListener('click', (e) => {
    e.stopPropagation()
    userInteracted = true
    if (bgm.paused) {
      bgm.play()
      setUIPlaying()
    } else {
      bgm.pause()
      setUIPaused()
    }
  })
}
