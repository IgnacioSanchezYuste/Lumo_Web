import { readdir, readFile } from 'node:fs/promises'
import { join, basename } from 'node:path'
import { Document, NodeIO } from '@gltf-transform/core'
import { EXTMeshoptCompression, KHRMeshQuantization } from '@gltf-transform/extensions'
import { meshopt, weld } from '@gltf-transform/functions'
import { MeshoptEncoder, MeshoptDecoder } from 'meshoptimizer'
import { toCreasedNormals } from 'three/addons/utils/BufferGeometryUtils.js'
import { STLLoader } from 'three/addons/loaders/STLLoader.js'

const root = process.argv[2] || '../Hyper_Pilot/hardware/modelos-3d'
await Promise.all([MeshoptEncoder.ready, MeshoptDecoder.ready])
const io = new NodeIO()
  .registerExtensions([EXTMeshoptCompression, KHRMeshQuantization])
  .registerDependencies({ 'meshopt.encoder': MeshoptEncoder, 'meshopt.decoder': MeshoptDecoder })
for (const [model, folder] of Object.entries({ milo: 'v3.1', portatil: 'portatil/r2' })) {
  const dir = join(root, folder, 'montado')
  const doc = new Document(),
    scene = doc.createScene(model),
    buffer = doc.createBuffer()
  const bounds = new Map()
  for (const file of (await readdir(dir)).filter((f) => f.endsWith('.stl')).sort()) {
    const name = basename(file, '.stl')
    const geom = new STLLoader().parse(new Uint8Array(await readFile(join(dir, file))).buffer)
    toCreasedNormals(geom, 0.55)
    geom.computeBoundingBox()
    bounds.set(name, geom.boundingBox)
    const attr = (key) =>
      doc.createAccessor().setType('VEC3').setArray(geom.attributes[key].array).setBuffer(buffer)
    const prim = doc
      .createPrimitive()
      .setAttribute('POSITION', attr('position'))
      .setAttribute('NORMAL', attr('normal'))
    scene.addChild(doc.createNode(name).setMesh(doc.createMesh(name).addPrimitive(prim)))
  }
  await doc.transform(weld(), meshopt({ encoder: MeshoptEncoder, level: 'high', quantizePosition: 15 }))
  const path = 'public/' + model + '.glb'
  await io.write(path, doc)
  const nodes = (await io.read(path)).getRoot().listNodes()
  if (nodes.length !== bounds.size) throw Error('Missing parts')
  for (const node of nodes) {
    const p = node.getMesh().listPrimitives()[0].getAttribute('POSITION')
    const box = bounds.get(node.getName())
    const m = node.getWorldMatrix(),
      v = []
    const actual = box.clone().makeEmpty()
    for (let i = 0; i < p.getCount(); i++) {
      p.getElement(i, v)
      actual.expandByPoint(box.min.clone().fromArray(v).applyMatrix4({ elements: m }))
    }
    if (!['min', 'max'].every((k) => box[k].distanceTo(actual[k]) < 0.02)) throw Error(node.getName())
    console.log(node.getName(), ...[...actual.min, ...actual.max].map((n) => n.toFixed(1)))
  }
}
