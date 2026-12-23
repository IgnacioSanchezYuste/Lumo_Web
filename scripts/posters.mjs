import { createRequire } from 'node:module'
const { chromium } = createRequire(import.meta.url)('playwright-core')
import sharp from 'sharp'
const b = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH,
  args: ['--enable-unsafe-swiftshader'],
})
const p = await b.newPage({ deviceScaleFactor: 2 })
await p.route('http://localhost:5173/', (r) =>
  r.fulfill({ contentType: 'text/html', body: '<canvas style="height:480px"></canvas>' }),
)
await p.goto('http://localhost:5173/')
await p.evaluate(async () => {
  window.stage = (await import('/src/scene.js')).createStage()
})
for (const id of ['milo', 'portatil']) {
  await p.evaluate((id) => stage.load(id), id)
  for (const [view, turn, lift, step, elevation] of [
    ['frente', 0, +(id === 'portatil')],
    ['alzado', 0, 0, undefined, 0],
    ['perfil', 0, 0, undefined, Math.PI / 2],
    ['detras', 0, 0, undefined, Math.PI],
    ['abierto', -0.4, 0, 1],
    ['montado', 0, 0],
  ]) {
    if (id === 'milo' && view === 'montado') continue
    const data = await p.evaluate(
      (state) => {
        const c = document.querySelector('canvas')
        c.style.width = state.elevation !== undefined ? '480px' : state.step !== undefined ? '600px' : '360px'
        stage.paint(c, state)
        return c.toDataURL()
      },
      { id, turn, lift, step, elevation },
    )
    const img = sharp(Buffer.from(data.split(',')[1], 'base64'))
    await img.webp({ quality: 91 }).toFile('public/vistas/' + id + '-' + view + '.webp')
  }
}
await b.close()
