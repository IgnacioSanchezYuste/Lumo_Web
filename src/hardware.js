import * as T from 'three'

// Marco de cada CAD, mm. +Z arriba, cara hacia -Y.
export const CAD = {
  milo: { origin: [0, 2.5, 52], glass: -8.2, gpsZ: -1.7 },
  portatil: { origin: [0, -9.3, 53.6], glass: 2.7, gpsZ: -1.2 },
}
export const tilt = Math.PI / 18
export function makeKit(model, face, add) {
  const { origin, glass, gpsZ } = CAD[model]
  const portable = model === 'portatil'
  function part(name, geo, color, x, y, z, vertical = false) {
    const pivot = new T.Group()
    pivot.position.set(...origin)
    pivot.rotation.x = -tilt
    const mesh = new T.Mesh(geo, new T.MeshStandardMaterial({ color, roughness: 0.5 }))
    mesh.position.set(x, y, z)
    if (vertical) mesh.rotation.x = Math.PI / 2
    pivot.add(mesh)
    add(name, pivot)
    return mesh
  }
  const disc = (r, h) => new T.CylinderGeometry(r, r, h, 96)
  const box = (...args) => new T.BoxGeometry(...args)
  part('cristal', disc(24.48, 2.05), 0x11151c, 0, glass + 1.025, 0)
  const screen = part('pantalla', new T.CircleGeometry(22.5, 96), 0xffffff, 0, glass - 0.04, 0, true)
  screen.material = new T.MeshBasicMaterial({ map: face })
  part('placa', disc(23, 1.4), 0x174e49, 0, glass + 6.2, 0)
  part('usb', box(9.58, 3.25, 7.5), 0xadb5bf, 0, glass + 8.525, -20.05)
  const pins = part('pines', box(2.4, 5.8, 20.86), 0x212121, 18.68, glass + 9.8, 0)
  for (let i = 0; i < 8; i++) {
    const pin = new T.Mesh(box(0.65, 3, 0.65), new T.MeshStandardMaterial({ color: 0xe6b96b }))
    pin.position.set(0, 3, i * 2.54 - 8.89)
    pins.add(pin)
  }
  const posts = part('columnas', disc(1.75, 3.5), 0xd6ac60, -20.5, glass + 8.65, 0)
  for (const z of [-13.75, 13.75]) {
    const post = new T.Mesh(posts.geometry, posts.material)
    post.position.set(35.2, 0, z)
    posts.add(post)
  }
  part('antena', box(27, 6.7, 27), 0xdec594, -1.9, portable ? 15.35 : glass + 16.25, gpsZ)
  if (!portable) {
    for (const [name, z] of [
      ['pogo_base', 9.9],
      ['pogo_cuello', 15.9],
    ]) {
      const plug = new T.Mesh(box(13, 6, 6), new T.MeshStandardMaterial({ color: 0x303338 }))
      plug.position.set(0, (0.5 * 29) / 31.5, z)
      add(name, plug)
    }
  }
  if (portable) {
    const ring = new T.Shape()
    ring.absarc(0, 0, 27, 0, Math.PI * 2, false)
    const hole = new T.Path()
    hole.absarc(0, 0, 23, 0, Math.PI * 2, true)
    ring.holes.push(hole)
    part(
      'anillo',
      new T.ExtrudeGeometry(ring, { depth: 1.5, bevelEnabled: false, curveSegments: 48 }),
      0x666d77,
      0,
      20.2,
      0,
      true,
    )
    part('conector', box(8.34, 2.56, 6.65), 0xa7adb4, 0, 11.25, -21.375)
  }
}
