import * as THREE from 'three'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'

// A small X-frame quadcopter with the project's ZED 2i camera and Jetson, built from plain shapes.
// Every part sits in its own group with a direction it flies out along when the model is exploded.
// Units are metres; the nose points along +Z.
const ARM = 0.2
const PROPS = ['fl', 'fr', 'rl', 'rr']
const MARKS = [
  { id: 'camera', node: 'camera', always: true },
  { id: 'jetson', node: 'jetson' },
  { id: 'battery', node: 'battery' },
  { id: 'fc', node: 'fc' },
]

function roundedPlate(w, d, r, h, bevel = 0.003) {
  const s = new THREE.Shape()
  const x = -w / 2
  const y = -d / 2
  s.moveTo(x + r, y)
  s.lineTo(x + w - r, y)
  s.quadraticCurveTo(x + w, y, x + w, y + r)
  s.lineTo(x + w, y + d - r)
  s.quadraticCurveTo(x + w, y + d, x + w - r, y + d)
  s.lineTo(x + r, y + d)
  s.quadraticCurveTo(x, y + d, x, y + d - r)
  s.lineTo(x, y + r)
  s.quadraticCurveTo(x, y, x + r, y)
  const g = new THREE.ExtrudeGeometry(s, { depth: h, bevelEnabled: true, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 2, curveSegments: 8 })
  g.rotateX(-Math.PI / 2)
  g.translate(0, -h / 2, 0)
  return g
}

function bladeGeometry() {
  // One blade from the hub outward along +X: wide near the root, tapering to a rounded tip.
  const s = new THREE.Shape()
  s.moveTo(0, -0.006)
  s.bezierCurveTo(0.03, -0.013, 0.08, -0.012, 0.104, -0.006)
  s.quadraticCurveTo(0.112, 0, 0.104, 0.005)
  s.bezierCurveTo(0.08, 0.009, 0.03, 0.01, 0, 0.006)
  s.lineTo(0, -0.006)
  const g = new THREE.ExtrudeGeometry(s, { depth: 0.0018, bevelEnabled: false, curveSegments: 10 })
  g.rotateX(-Math.PI / 2)
  return g
}

function buildDrone(mats) {
  const drone = new THREE.Group()
  const named = {}
  const parts = []
  // A part group placed at `at`, flying out along `dir` (metres at full explode).
  const part = (name, at, dir) => {
    const g = new THREE.Group()
    g.position.set(...at)
    g.userData.home = g.position.clone()
    g.userData.dir = new THREE.Vector3(...dir)
    drone.add(g)
    parts.push(g)
    if (name) named[name] = g
    return g
  }
  const add = (parent, geo, mat, pos = [0, 0, 0], name) => {
    const m = new THREE.Mesh(geo, mat)
    m.position.set(...pos)
    parent.add(m)
    if (name) named[name] = m
    return m
  }

  // Frame: two thin plates with the arms sandwiched between them, a low canopy on top.
  add(drone, roundedPlate(0.11, 0.15, 0.025, 0.005), mats.frame, [0, -0.012, 0])
  add(part(null, [0, 0.012, 0], [0, 0.05, 0]), roundedPlate(0.1, 0.14, 0.024, 0.004), mats.frame)
  add(part('canopy', [0, 0.03, -0.005], [0, 0.17, 0]), roundedPlate(0.078, 0.11, 0.03, 0.022, 0.008), mats.shell)
  const batt = part('battery', [0, -0.03, -0.008], [0, -0.2, -0.03])
  add(batt, new THREE.BoxGeometry(0.05, 0.026, 0.09), mats.dark)
  add(batt, new THREE.BoxGeometry(0.051, 0.006, 0.02), mats.accent, [0, 0, 0.03]) // strap

  // Jetson Xavier NX: a board with a finned heatsink, hidden under the canopy until it lifts.
  const jet = part('jetson', [0, 0.022, -0.005], [0, 0.1, 0])
  add(jet, new THREE.BoxGeometry(0.062, 0.004, 0.084), mats.board)
  for (let i = -3; i <= 3; i++) add(jet, new THREE.BoxGeometry(0.0025, 0.012, 0.05), mats.frame, [i * 0.008, 0.008, 0])

  // Cube Orange autopilot: the orange cube on its carrier board, at the rear of the canopy, lifting clear above the Jetson.
  const fc = part('fc', [0, 0.05, -0.035], [0, 0.24, -0.05])
  add(fc, new THREE.BoxGeometry(0.046, 0.006, 0.07), mats.dark) // carrier board
  add(fc, new THREE.BoxGeometry(0.038, 0.038, 0.038), mats.cube, [0, 0.022, 0.008])

  const armGeo = new THREE.BoxGeometry(0.018, 0.012, ARM)
  armGeo.translate(0, 0, ARM / 2)
  const motorGeo = new THREE.CylinderGeometry(0.017, 0.017, 0.022, 28)
  const bellGeo = new THREE.CylinderGeometry(0.0175, 0.016, 0.009, 28)
  const hubGeo = new THREE.CylinderGeometry(0.006, 0.006, 0.01, 16)
  const blade = bladeGeometry()
  const discGeo = new THREE.CircleGeometry(0.105, 48)
  discGeo.rotateX(-Math.PI / 2)

  const corners = { fl: [1, 1], fr: [-1, 1], rl: [1, -1], rr: [-1, -1] }
  for (const k of PROPS) {
    const [sx, sz] = corners[k]
    const angle = Math.atan2(sx, sz)
    const arm = add(drone, armGeo, mats.frame)
    arm.rotation.y = angle
    const x = Math.sin(angle) * ARM
    const z = Math.cos(angle) * ARM
    const unit = part(`motor-${k}`, [x, 0, z], [Math.sin(angle) * 0.09, 0.08, Math.cos(angle) * 0.09])
    add(unit, motorGeo, mats.dark, [0, 0.012, 0])
    add(unit, bellGeo, mats.accent, [0, 0.0275, 0])
    const prop = new THREE.Group()
    prop.position.set(0, 0.035, 0)
    unit.add(prop)
    add(prop, hubGeo, mats.dark)
    for (const turn of [0, Math.PI]) {
      const arm = new THREE.Group()
      arm.rotation.y = turn
      prop.add(arm)
      add(arm, blade, mats.prop).rotation.x = 0.16 // blade pitch
    }
    const disc = add(prop, discGeo, mats.disc, [0, 0.001, 0])
    disc.renderOrder = 2
    named[`prop-${k}`] = prop
    named[`disc-${k}`] = disc
  }

  // Landing gear: two skids under the body.
  const legGeo = new THREE.CylinderGeometry(0.0035, 0.0035, 0.07, 10)
  const skidGeo = new THREE.CylinderGeometry(0.004, 0.004, 0.16, 12)
  skidGeo.rotateX(Math.PI / 2)
  const gear = part(null, [0, 0, 0], [0, -0.07, 0])
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const leg = add(gear, legGeo, mats.dark, [sx * 0.048, -0.05, sz * 0.045])
      leg.rotation.z = sx * 0.28
    }
    add(gear, skidGeo, mats.dark, [sx * 0.058, -0.084, 0])
  }

  // ZED 2i: a wide stereo bar under the nose, two lenses looking forward.
  const zed = part('camera', [0, -0.026, 0.082], [0, 0.05, 0.2])
  add(zed, new THREE.BoxGeometry(0.11, 0.024, 0.026), mats.dark)
  add(zed, new THREE.BoxGeometry(0.112, 0.006, 0.027), mats.accent, [0, -0.009, 0])
  for (const sx of [-1, 1]) {
    const lens = add(zed, new THREE.CylinderGeometry(0.0075, 0.0075, 0.006, 24), mats.glass, [sx * 0.03, 0.002, 0.014])
    lens.rotation.x = Math.PI / 2
  }
  add(drone, new THREE.BoxGeometry(0.03, 0.02, 0.01), mats.dark, [0, -0.012, 0.068]) // mount

  return { drone, named, parts }
}

export function mountDrone(host, labels, { still = false } = {}) {
  const canvas = host.querySelector('canvas')
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true })
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
  renderer.outputColorSpace = THREE.SRGBColorSpace
  renderer.toneMapping = THREE.ACESFilmicToneMapping

  const scene = new THREE.Scene()
  const pmrem = new THREE.PMREMGenerator(renderer)
  const env = pmrem.fromScene(new RoomEnvironment(), 0.04).texture
  pmrem.dispose()
  scene.environment = env
  const key = new THREE.DirectionalLight(0xffffff, 1.6)
  key.position.set(1, 2, 1.5)
  scene.add(key, new THREE.HemisphereLight(0xffffff, 0x404040, 0.6))

  const mats = {
    frame: new THREE.MeshStandardMaterial({ roughness: 0.55, metalness: 0.1 }),
    shell: new THREE.MeshStandardMaterial({ roughness: 0.35, metalness: 0.05 }),
    dark: new THREE.MeshStandardMaterial({ roughness: 0.5, metalness: 0.3 }),
    accent: new THREE.MeshStandardMaterial({ roughness: 0.4, metalness: 0.1 }),
    prop: new THREE.MeshStandardMaterial({ roughness: 0.45, side: THREE.DoubleSide }),
    disc: new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide }),
    glass: new THREE.MeshStandardMaterial({ color: 0x0a0d10, roughness: 0.05, metalness: 0.6 }),
    board: new THREE.MeshStandardMaterial({ color: 0x1f5136, roughness: 0.6, metalness: 0.1 }),
    cube: new THREE.MeshStandardMaterial({ color: 0xe8711c, roughness: 0.45, metalness: 0.15 }),
  }
  const { drone, named, parts } = buildDrone(mats)
  const rig = new THREE.Group()
  rig.add(drone)
  scene.add(rig)

  // Carbon frame and light shell on the light page; a lifted frame on the dark one, so it never sinks into the ground.
  const recolor = () => {
    const cs = getComputedStyle(host)
    const dark = document.documentElement.dataset.theme === 'dark'
    mats.frame.color.set(dark ? '#7d8691' : '#2b3036')
    mats.dark.color.set(dark ? '#4e555e' : '#1b1f24')
    mats.shell.color.set(dark ? '#d9dde2' : '#eef0f2')
    mats.prop.color.set(dark ? '#c3c8cf' : '#3b4148')
    mats.accent.color.set(cs.getPropertyValue('--accent').trim() || '#0f766e')
    mats.disc.color.set(dark ? '#ffffff' : '#1b1f24')
  }
  recolor()

  const camera = new THREE.PerspectiveCamera(30, 1, 0.01, 50)
  let ex = 0 // explode amount, 0 = assembled, 1 = fully apart
  const size = () => {
    const w = host.clientWidth
    const h = host.clientHeight
    renderer.setSize(w, h, false)
    camera.aspect = w / h
    // Frame the whole airframe with a little room, from slightly above and to the side.
    const radius = 0.27
    const fit = radius / Math.sin(THREE.MathUtils.degToRad(camera.fov / 2)) / Math.min(1, camera.aspect)
    const az = THREE.MathUtils.degToRad(28)
    const el = THREE.MathUtils.degToRad(20)
    eye.set(Math.sin(az) * Math.cos(el) * fit, Math.sin(el) * fit, Math.cos(az) * Math.cos(el) * fit)
    camera.updateProjectionMatrix()
  }
  const eye = new THREE.Vector3()
  size()

  // Drag turns the model; when left alone it yaws slowly.
  let yaw = -0.5
  let pitch = 0
  let dragging = null
  let lastInput = -10
  const down = (e) => {
    dragging = { x: e.clientX, y: e.clientY, yaw, pitch }
    canvas.setPointerCapture?.(e.pointerId)
  }
  const move = (e) => {
    if (!dragging) return
    yaw = dragging.yaw + (e.clientX - dragging.x) * 0.01
    pitch = Math.max(-0.5, Math.min(0.6, dragging.pitch + (e.clientY - dragging.y) * 0.006))
    lastInput = t
    if (still) render(0)
  }
  const up = () => (dragging = null)
  // Wheel over the model takes it apart (down) and puts it back (up). The page scrolls on only when a fresh
  // gesture starts at an end and pushes past it, so trackpad momentum never leaks into a page scroll mid-gesture.
  let manual = null
  let lastWheel = -1e9
  let passing = false
  const wheel = (e) => {
    const cur = manual ?? ex
    const next = Math.min(1, Math.max(0, cur + e.deltaY * 0.0015))
    const now = performance.now()
    if (now - lastWheel > 300) passing = next === cur
    lastWheel = now
    if (passing) return
    e.preventDefault()
    if (next === cur) return
    manual = next
    lastInput = t
    if (still) { ex = manual; render(0) }
  }
  canvas.addEventListener('wheel', wheel, { passive: false })
  canvas.addEventListener('pointerdown', down)
  canvas.addEventListener('pointermove', move)
  canvas.addEventListener('pointerup', up)
  canvas.addEventListener('pointercancel', up)

  const v = new THREE.Vector3()
  const placeLabels = () => {
    const w = host.clientWidth
    const h = host.clientHeight
    for (const mark of MARKS) {
      const el = labels[mark.id]
      const node = named[mark.node]
      if (!el || !node) continue
      node.getWorldPosition(v).project(camera)
      el.style.transform = `translate(${((v.x + 1) / 2) * w}px, ${((1 - v.y) / 2) * h}px)`
      el.style.opacity = mark.always ? 1 : Math.min(1, Math.max(0, (ex - 0.45) * 4))
    }
  }

  // Scroll drives the explode: apart while the model sits mid-screen, assembled as it enters and leaves.
  const ease = (x) => x * x * (3 - 2 * x)
  const target = () => {
    const r = host.getBoundingClientRect()
    const off = Math.abs((r.top + r.height / 2) / window.innerHeight - 0.5) * 2 // 0 centred, 1 at an edge
    return ease(Math.min(1, Math.max(0, (0.85 - off) / 0.6)))
  }
  const place = () => {
    parts.forEach((g, i) => {
      // later parts start a little later, so it comes apart in sequence rather than all at once
      const k = ease(Math.min(1, Math.max(0, ex * 1.35 - (i % 6) * 0.06)))
      g.position.copy(g.userData.home).addScaledVector(g.userData.dir, k)
    })
    camera.position.copy(eye).multiplyScalar(1 + ex * 0.45)
    camera.lookAt(0, -0.01 - ex * 0.01, 0)
  }

  let t = 0
  const render = (dt) => {
    t += dt
    if (!still) ex += ((manual ?? target()) - ex) * Math.min(1, dt * 8)
    place()
    if (!dragging && t - lastInput > 2.5 && !still) yaw += dt * 0.25
    rig.rotation.set(pitch, yaw, 0)
    if (!still) {
      rig.position.y = Math.sin(t * 1.6) * 0.006
      PROPS.forEach((k, i) => {
        named[`prop-${k}`].rotation.y += dt * 40 * (i === 0 || i === 3 ? 1 : -1)
        named[`disc-${k}`].material.opacity = 0.07
      })
    }
    renderer.render(scene, camera)
    placeLabels()
  }

  let raf = 0
  let last = 0
  let running = false
  const frame = (now) => {
    if (!running) return
    render(Math.min((now - last) / 1000, 0.05))
    last = now
    raf = requestAnimationFrame(frame)
  }
  const start = () => {
    if (running || still) return
    running = true
    last = performance.now()
    raf = requestAnimationFrame(frame)
  }
  const stop = () => {
    running = false
    cancelAnimationFrame(raf)
  }
  render(0)

  const io = new IntersectionObserver(([e]) => {
    if (e.isIntersecting) return start()
    manual = null // back to scroll-driven once it leaves the screen
    stop()
  })
  io.observe(host)
  const ro = new ResizeObserver(() => {
    size()
    render(0)
  })
  ro.observe(host)
  const mo = new MutationObserver(() => {
    recolor()
    render(0)
  })
  mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] })

  return () => {
    stop()
    io.disconnect()
    ro.disconnect()
    mo.disconnect()
    canvas.removeEventListener('pointerdown', down)
    canvas.removeEventListener('pointermove', move)
    canvas.removeEventListener('pointerup', up)
    canvas.removeEventListener('pointercancel', up)
    canvas.removeEventListener('wheel', wheel)
    drone.traverse((o) => o.isMesh && o.geometry.dispose())
    Object.values(mats).forEach((m) => m.dispose())
    env.dispose()
    renderer.dispose()
  }
}
