import * as T from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js'
import { makeKit, tilt } from './hardware.js'
import { drawFace } from './faces.js'

const palette = { shell: 0xf9f6ec, orange: 0xff512a, base: 0x363c46, dark: 0x212632, cap: 0x808996 }
const common = {
  base: 'base',
  luz_base: 'orange',
  tapa_boton: 'orange',
  tapa_inferior_base: 'dark',
  chasis: 'cap',
}
const electronics = [
  'pantalla',
  'cristal',
  'placa',
  'pines',
  'columnas',
  'usb',
  'antena',
  'chasis',
  'pulsador',
  'tapa_boton',
]
const hardwareFollow = {
  luz_base: 'base',
  pantalla: 'cristal',
  usb: 'placa',
  columnas: 'placa',
  pines: 'placa',
}
const models = {
  milo: {
    MAT: {
      ...common,
      capsula_izq: 'cap',
      capsula_der: 'cap',
      franja_izq: 'orange',
      franja_der: 'orange',
      gorro: 'orange',
    },
    HEAD: [
      ...electronics,
      'cabeza_delantera',
      'cabeza_trasera',
      'capsula_izq',
      'capsula_der',
      'franja_der',
      'franja_izq',
    ],
    CAPS: ['oreja_derecha', 'oreja_izquierda', 'gorro'],
    FOLLOW: {
      ...hardwareFollow,
      pogo_base: 'base',
      pogo_cuello: 'cuello',
      franja_izq: 'capsula_izq',
      franja_der: 'capsula_der',
    },
    EXP: { cabeza_delantera: -68, cristal: -38, placa: -12, chasis: 12, antena: 35, cabeza_trasera: 63 },
    LIFT: 31,
    floor: 41,
    yaw: -0.47,
  },
  portatil: {
    MAT: { ...common, tope_usb: 'dark' },
    HEAD: [...electronics, 'carcasa', 'tapa_trasera', 'anillo'],
    CAPS: [],
    FOLLOW: {
      ...hardwareFollow,
      conector: 'cuello',
      tope_usb: 'cuello',
      enchufe: 'base',
      pulsador: 'chasis',
    },
    EXP: { carcasa: -76, cristal: -47, placa: -22, chasis: 0, antena: 22, anillo: 46, tapa_trasera: 70 },
    LIFT: 34,
    floor: 42,
    yaw: 0.39,
  },
}
function ramp(p, a, b) {
  const u = T.MathUtils.clamp((p - a) / (b - a), 0, 1)
  return u * u * (3 - 2 * u)
}
async function assemble(id) {
  const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder)
  const { scene } = await loader.loadAsync('./' + id + '.glb')
  const cfg = models[id],
    parts = {},
    root = new T.Group()
  const face = document.createElement('canvas')
  face.width = face.height = 512
  const tex = new T.CanvasTexture(face)
  tex.colorSpace = T.SRGBColorSpace
  const world = new T.Group()
  root.add(world)
  world.rotation.x = -Math.PI / 2
  function add(name, object) {
    // El grupo conserva la transformación de descuantización.
    const group = new T.Group()
    group.add(object)
    world.add(group)
    parts[name] = group
  }
  for (const mesh of [...scene.children]) {
    mesh.material = new T.MeshStandardMaterial({
      color: palette[cfg.MAT[mesh.name] || 'shell'],
      roughness: 0.68,
    })
    add(mesh.name, mesh)
  }
  makeKit(id, tex, add)
  function pose({
    progress: p = 0,
    lift = 0,
    turn = 0,
    pitch = 0,
    time = 1,
    gx = 0,
    gy = 0,
    elevation,
    face: expression = 'base',
    text = '',
    accessory = '',
    inside = false,
  }) {
    drawFace(face.getContext('2d'), 512, expression, time, { text, gx, gy })
    tex.needsUpdate = true
    const back = 1 - ramp(p, 0.88, 1),
      open = (a, b) => ramp(p, a, b) * back
    const split = open(0.38, 0.76),
      up = open(0.08, 0.38)
    const zoom = open(0.08, 0.7)
    if (elevation !== undefined) root.rotation.set(0, elevation, 0)
    else root.rotation.set(0.39 - 0.16 * zoom + pitch, cfg.yaw * (1 - zoom) - 1.12 * zoom + turn, 0)
    world.position.y = elevation !== undefined ? -42 : -cfg.floor - 14 * lift - 6 * up - (accessory ? 5 : 0)
    for (const [name, group] of Object.entries(parts)) {
      group.visible = !cfg.CAPS.includes(name) || (!!accessory && name.startsWith(accessory))
      const key = cfg.FOLLOW[name] || name
      const d = (cfg.EXP[key] || 0) * split
      group.rotation.x = 0
      group.position.set(0, d * Math.cos(tilt), -d * Math.sin(tilt))
      if (cfg.HEAD.includes(name)) {
        group.position.z += cfg.LIFT * up + 23 * lift
        group.position.y += (23 * lift + (id === 'portatil' ? 22 * up : 0)) * Math.tan(tilt)
      }
      if (key.startsWith('capsula')) group.position.x = (key.endsWith('der') ? 1 : -1) * 46 * open(0.38, 0.57)
      if (key === 'tapa_boton') group.position.z += 20 * open(0.39, 0.55)
      if (key === 'cuello') group.position.z += 12 * up
      if (key === 'base' || key === 'tapa_inferior_base') group.position.z -= 8 * up
      if (key === 'tapa_inferior_base') {
        if (id === 'portatil') {
          // Mismo giro y salida que comprueba verificar_r2.py: sin choques con la base de la R2.2.
          const pivot = new T.Vector3(0, -18.3, 1.2)
          group.rotation.x = ((-7 * Math.PI) / 180) * open(0.11, 0.18)
          group.position.add(pivot).sub(pivot.clone().applyEuler(group.rotation))
          group.position.y += 2 * open(0.18, 0.22)
        }
        group.position.z -= 16 * open(0.22, 0.37)
      }
    }
    // Deja margen para el botón y las tapas cuando se mira el conjunto desde abajo.
    return inside ? 108 + 58 * up + 36 * split + 22 * Math.min(1, Math.abs(pitch)) * split : 124
  }
  return { root, pose, parts }
}
export function createStage(onLost = () => {}) {
  const canvas = document.createElement('canvas')
  const context = canvas.getContext('webgl2', { alpha: true, antialias: true, powerPreference: 'low-power' })
  if (!context) throw Error('WebGL2')
  const renderer = new T.WebGLRenderer({ canvas, context, alpha: true })
  canvas.addEventListener('webglcontextlost', onLost)
  const scene = new T.Scene(),
    camera = new T.OrthographicCamera(-1, 1, 1, -1, 1, 1000)
  camera.position.z = 400
  scene.add(new T.HemisphereLight(0xfffcf6, 0xc0cce6, 1.47))
  for (const [x, y, z, power] of [
    [-90, 140, 100, 2.05],
    [90, 80, -80, 2.3],
    [80, 25, 120, 0.56],
  ]) {
    const light = new T.DirectionalLight(0xffffff, power)
    light.position.set(x, y, z)
    scene.add(light)
  }
  const kits = {}
  return {
    load: async (id) => {
      kits[id] = await assemble(id)
    },
    paint(canvas, state) {
      const kit = kits[state.id]
      if (!kit) return
      const { width: w, height: h } = canvas.getBoundingClientRect()
      if (!w || !h) return
      const ratio = Math.min(2, devicePixelRatio, 1400 / Math.max(w, h))
      const W = Math.round(w * ratio),
        H = Math.round(h * ratio)
      if (renderer.domElement.width !== W || renderer.domElement.height !== H) renderer.setSize(W, H, false)
      const size = kit.pose(state),
        unit = Math.min(h / size, w / (state.inside ? size * 1.14 : 83))
      Object.assign(camera, {
        left: -w / 2 / unit,
        right: w / 2 / unit,
        top: h / 2 / unit,
        bottom: -h / 2 / unit,
      })
      camera.updateProjectionMatrix()
      scene.add(kit.root)
      renderer.render(scene, camera)
      if (canvas.width !== W) canvas.width = W
      if (canvas.height !== H) canvas.height = H
      const ctx = canvas.getContext('2d')
      ctx.globalCompositeOperation = 'copy'
      ctx.drawImage(renderer.domElement, 0, 0)
      scene.remove(kit.root)
      return (name) => {
        const v = new T.Box3().setFromObject(kit.parts[name]).getCenter(new T.Vector3()).project(camera)
        return [(1 + v.x) * 50, (1 - v.y) * 50]
      }
    },
  }
}
