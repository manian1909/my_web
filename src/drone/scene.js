import * as THREE from 'three'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'

// A small X-frame quadcopter carrying the project's three sensors, built from plain shapes.
// Units are metres; the nose points along +Z.
const ARM = 0.2
const PROPS = ['fl', 'fr', 'rl', 'rr']
const MARKS = [
  { id: 'lidar', node: 'lidar' },
  { id: 'camera', node: 'camera' },
  { id: 'radar', node: 'radar' },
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
  const add = (parent, geo, mat, pos = [0, 0, 0], name) => {
    const m = new THREE.Mesh(geo, mat)
    m.position.set(...pos)
    parent.add(m)
    if (name) named[name] = m
    return m
  }

  // Frame: two thin plates with the arms sandwiched between them, a low canopy on top.
  add(drone, roundedPlate(0.11, 0.15, 0.025, 0.005), mats.frame, [0, -0.012, 0])
  add(drone, roundedPlate(0.1, 0.14, 0.024, 0.004), mats.frame, [0, 0.012, 0])
  add(drone, roundedPlate(0.078, 0.11, 0.03, 0.022, 0.008), mats.shell, [0, 0.028, -0.005])
  add(drone, new THREE.BoxGeometry(0.05, 0.026, 0.09), mats.dark, [0, -0.03, -0.008]) // battery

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
    add(drone, motorGeo, mats.dark, [x, 0.012, z])
    add(drone, bellGeo, mats.accent, [x, 0.0275, z])
    const prop = new THREE.Group()
    prop.position.set(x, 0.035, z)
    drone.add(prop)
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
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const leg = add(drone, legGeo, mats.dark, [sx * 0.048, -0.05, sz * 0.045])
      leg.rotation.z = sx * 0.28
    }
    add(drone, skidGeo, mats.dark, [sx * 0.058, -0.084, 0])
  }

  // LiDAR: a puck on a short mast, with a lit band where the beam sweeps.
  add(drone, new THREE.CylinderGeometry(0.008, 0.008, 0.016, 12), mats.dark, [0, 0.046, -0.02])
  const lidar = new THREE.Group()
  lidar.position.set(0, 0.066, -0.02)
  drone.add(lidar)
  add(lidar, new THREE.CylinderGeometry(0.026, 0.026, 0.026, 36), mats.dark)
  add(lidar, new THREE.CylinderGeometry(0.0265, 0.0265, 0.007, 36), mats.accent)
  add(lidar, new THREE.CylinderGeometry(0.022, 0.026, 0.006, 36), mats.dark, [0, 0.016, 0])
  named.lidar = lidar

  // Camera: a gimbal ball under the nose.
  add(drone, new THREE.BoxGeometry(0.03, 0.02, 0.008), mats.dark, [0, -0.024, 0.07])
  const camera = add(drone, new THREE.SphereGeometry(0.017, 28, 20), mats.shell, [0, -0.042, 0.075], 'camera')
  const lens = add(camera, new THREE.CylinderGeometry(0.0085, 0.0085, 0.008, 24), mats.glass, [0, 0, 0.015])
  lens.rotation.x = Math.PI / 2

  // Radar: a flat panel facing forward on the front of the frame.
  const radar = add(drone, new THREE.BoxGeometry(0.05, 0.026, 0.006), mats.dark, [0, 0.006, 0.083], 'radar')
  add(radar, new THREE.BoxGeometry(0.042, 0.018, 0.002), mats.accent, [0, 0, 0.0035])

  return { drone, named }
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
  }
  const { drone, named } = buildDrone(mats)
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
    camera.position.set(Math.sin(az) * Math.cos(el) * fit, Math.sin(el) * fit, Math.cos(az) * Math.cos(el) * fit)
    camera.lookAt(0, -0.01, 0)
    camera.updateProjectionMatrix()
  }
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
    }
  }

  let t = 0
  const render = (dt) => {
    t += dt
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

  const io = new IntersectionObserver(([e]) => (e.isIntersecting ? start() : stop()))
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
    drone.traverse((o) => o.isMesh && o.geometry.dispose())
    Object.values(mats).forEach((m) => m.dispose())
    env.dispose()
    renderer.dispose()
  }
}
