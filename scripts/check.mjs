import { createRequire } from 'node:module'
import { preview, createServer } from 'vite'
import assert from 'node:assert/strict'
import { mkdir } from 'node:fs/promises'
import { join } from 'node:path'
const { chromium } = createRequire(import.meta.url)('playwright-core')
const dir = process.argv[2]
if (dir) await mkdir(dir, { recursive: true })
const server = await preview({ base: '/milo/', preview: { port: 4188, host: '127.0.0.1' } })
const url = server.resolvedUrls.local[0]
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH,
  args: ['--enable-unsafe-swiftshader'],
})
const issues = []
function monitor(page) {
  page.on('pageerror', (e) => issues.push(e.message))
  page.on('console', (m) => {
    if (m.type() === 'error') issues.push(m.text())
  })
  page.on('response', (r) => {
    if (r.status() >= 400) issues.push(r.url())
  })
}
try {
  const p = await browser.newPage({ hasTouch: true })
  monitor(p)
  await p.route('**/*.glb', async (route) => {
    await new Promise((resolve) => setTimeout(resolve, 750))
    await route.continue()
  })
  await p.goto(url, { waitUntil: 'domcontentloaded' })
  console.log(url)
  const click = (selector) => p.locator(selector).click({ timeout: 4000 })
  await p.evaluate(() => {
    for (let i = 0; i < 9; i++) document.querySelectorAll('#hero [data-model]')[i % 2 ? 0 : 1].click()
  })
  await p.waitForSelector('.pair button:last-child .ready', { timeout: 10000 })
  assert.equal(await p.inputValue('#portatil'), '1')
  await click('#hero [data-model=milo]')
  await p.keyboard.press('Tab')
  assert.ok(await p.evaluate(() => document.activeElement.matches(':focus-visible')))
  for (const width of [320, 360, 390, 768, 1024, 1440]) {
    await p.setViewportSize({ width, height: width < 700 ? 844 : 900 })
    for (const lang of ['en', 'es']) {
      await click('[data-lang=' + lang + ']')
      await p.evaluate(() => scrollTo(0, 0))
      await p.waitForTimeout(150)
      assert.equal(await p.getAttribute('html', 'lang'), lang)
      assert.equal(await p.evaluate(() => document.documentElement.scrollWidth), width)
      if (dir) await p.screenshot({ path: join(dir, width + '-' + lang + '.png') })
    }
    console.log(width, 'ES/EN')
  }
  const pose = (selector) => p.locator(selector + ' canvas').evaluate((c) => JSON.parse(c.dataset.key)[0])
  const visit = async (section) => {
    await p.locator(section).evaluate((el) => el.scrollIntoView())
    await p.waitForTimeout(650)
  }
  for (const width of [1440, 390]) {
    await p.setViewportSize({ width, height: width === 390 ? 844 : 900 })
    for (const model of ['portatil', 'milo']) {
      await visit('#hero')
      await click('.pair [data-model=' + model + ']')
      assert.equal(await p.locator('#dock,#flight,[data-tilt],[data-reset],#rotate').count(), 0)
      await visit('#app')
      assert.equal(await p.locator('header canvas').count(), 0)
      assert.equal(await p.locator('.pair .ready canvas:visible').count(), 2)
      if (dir) await p.screenshot({ path: join(dir, width + '-app.png') })
      await visit('#hola')
      assert.equal(await p.locator('#hello canvas').isVisible(), true)
      await click('[data-face=piensa]')
      await p.waitForTimeout(150)
      const before = await pose('#hello')
      assert.equal(before.face, 'piensa')
      await p.waitForTimeout(350)
      assert.ok((await pose('#hello')).time > before.time)
      await p.focus('#hello')
      await p.keyboard.press('ArrowUp')
      await p.waitForTimeout(150)
      assert.ok((await pose('#hello')).pitch < -0.25)
      await p.locator('#hello').press('Home')
      if (width === 1440) {
        const box = await p.locator('#hello').boundingBox()
        await p.mouse.move(box.x + 50, box.y + 130)
        await p.mouse.down()
        await p.mouse.move(box.x + 460, box.y + 205, { steps: 5 })
        await p.mouse.up()
        await p.waitForTimeout(200)
        const dragged = await pose('#hello')
        assert.ok(dragged.turn > Math.PI * 2 && dragged.pitch > 0.5)
        await p.locator('#hello').press('Home')
      }
      if (dir) await p.screenshot({ path: join(dir, width + '-' + model + '-hola.png') })
      await visit('#ficha')
      assert.equal(await p.locator('#views svg').count(), 3)
      assert.match(await p.innerText('#metrics'), model === 'milo' ? /80,6 mm/ : /84,4 mm/)
      if (dir) await p.screenshot({ path: join(dir, width + '-' + model + '-medidas.png') })
      await visit('#historia')
      assert.equal(await p.locator('.timeline [aria-current=step]').count(), 1)
      assert.match(await p.innerText('.timeline li:last-child'), /Kickstarter/)
      await visit('#precio')
      assert.equal(await p.locator('#rows .selected').getAttribute('data-product'), model)
      assert.equal(await p.innerText('output b'), model === 'milo' ? '1 €' : '2 €')
      if (dir) await p.screenshot({ path: join(dir, width + '-' + model + '-cart.png') })
    }
    console.log('inline models, expressions, dimensions, timeline and prices', width)
    for (const value of [0, 0.35, 0.6, 0.82, 1, 0.82, 0.6, 0.35, 0]) {
      await p.evaluate((n) => {
        const s = document.querySelector('#dentro')
        scrollTo(0, s.offsetTop + n * (s.offsetHeight - innerHeight))
      }, value)
      await p.waitForTimeout(120)
      for (const model of ['portatil', 'milo']) {
        const y = await p.evaluate(() => scrollY)
        await p.locator('#dentro [data-model=' + model + ']').tap({ timeout: 4000 })
        await p.waitForTimeout(120)
        const [after, key, tags] = await p.evaluate(() => [
          scrollY,
          document.querySelector('#exploded canvas').dataset.key,
          document.querySelectorAll('.tag').length,
        ])
        const state = JSON.parse(key)[0]
        assert.equal(y, after)
        assert.equal(state.id, model)
        assert.ok(Math.abs(value - state.progress) < 0.001)
        assert.equal(tags, value === 0.82 ? 4 : 0)
        if (dir && value === 0.82)
          await p.screenshot({ path: join(dir, width + '-' + model + '-inside.png') })
      }
      console.log('scroll', value)
    }
  }
  await p.focus('#exploded')
  await p.keyboard.press('ArrowRight')
  await p.waitForTimeout(150)
  assert.ok(
    await p.evaluate(() => JSON.parse(document.querySelector('#exploded canvas').dataset.key)[0].turn > 0),
  )
  await click('#rows .row:first-child button:last-child')
  await click('#rows .row:last-child button:last-child')
  await click('[data-lang=en]')
  await click('#hero [data-model=portatil]')
  assert.equal(await p.innerText('output b'), '€4')
  assert.ok(await p.isDisabled('#cart [type=submit]'))
  await p.goto(url + '?reserva=cancel')
  assert.equal(await p.inputValue('#milo'), '2')
  assert.equal(await p.inputValue('#portatil'), '1')
  assert.match(await p.innerText('#status'), /returned/)
  await p.goto(url + '?reserva=ok')
  assert.match(await p.innerText('#status'), /cannot verify/)
  await p.emulateMedia({ reducedMotion: 'reduce' })
  await visit('#hola')
  await p.waitForSelector('#hello.ready canvas', { timeout: 5000 })
  assert.equal((await pose('#hello')).time, 1)
  await visit('#dentro')
  await click('#next')
  await click('#next')
  await click('#prev')
  await p.waitForTimeout(150)
  assert.equal(await p.locator('progress').evaluate((el) => el.value), 0.35)
  await visit('#app')
  const seen = new Set()
  for (const topic of ['mapa', 'viajes', 'coche', 'voz', 'familia', 'caracter']) {
    await click('[data-media=' + topic + ']')
    const options = await p.locator('#alternatives button').all()
    for (const option of options.length ? options : [null]) {
      if (option) await option.click()
      if (await p.locator('.enlarge').count()) {
        const file = await p.getAttribute('#screen img', 'src')
        seen.add(file)
        await click('.enlarge')
        await p.locator('#viewer img').evaluate((img) => img.decode())
        assert.equal(await p.getAttribute('#viewer img', 'src'), file)
        await p.keyboard.press('Escape')
      } else {
        assert.match(await p.innerText('#caption'), /Interactive example/)
        assert.ok(await p.locator('.example canvas').isVisible())
      }
    }
  }
  assert.equal(seen.size, 5)
  await click('#watch')
  assert.ok(await p.locator('#viewer video').isVisible())
  const video = p.locator('#viewer video')
  if (await video.evaluate((el) => el.canPlayType('video/mp4; codecs="avc1.42E01E"'))) {
    await p.waitForFunction(() => document.querySelector('#viewer video').currentTime > 0, null, {
      timeout: 5000,
    })
    assert.equal(await video.evaluate((el) => el.duration), 32)
    assert.equal(await video.evaluate((el) => el.textTracks[0].language), 'en')
  }
  await click('#closeViewer')
  await p.waitForSelector('#viewer video', { state: 'detached' })
  await click('[data-media=mapa]')
  await p.evaluate(async () =>
    Promise.all(
      [...document.images].map((img) => {
        img.loading = 'eager'
        return img.decode()
      }),
    ),
  )
  await p.close()
  for (const mode of ['webgl', 'glb']) {
    const q = await browser.newPage({ viewport: { width: 390, height: 844 }, hasTouch: true })
    if (mode === 'webgl') {
      monitor(q)
      await q.addInitScript(() => {
        const get = HTMLCanvasElement.prototype.getContext
        HTMLCanvasElement.prototype.getContext = function (type, ...args) {
          return type === 'webgl2' ? null : get.call(this, type, ...args)
        }
      })
    } else await q.route('**/*.glb', (r) => r.abort())
    await q.goto(url)
    await q.waitForTimeout(800)
    assert.equal(await q.locator('.ready').count(), 0)
    assert.ok(
      await q
        .locator('.pair img')
        .first()
        .evaluate((img) => img.naturalWidth > 0),
    )
    await q.locator('#hero [data-model=portatil]').tap({ timeout: 2000 })
    await q.goto(url + '?reserva=cancel')
    assert.equal(await q.inputValue('#portatil'), '1')
    console.log('fallback', mode)
    await q.close()
  }
  for (const mode of ['success', 'error']) {
    process.env.NODE_ENV = 'development'
    process.env.VITE_RESERVATION_MOCK = mode
    const dev = await createServer({
      server: { host: '127.0.0.1', port: 5190 },
    })
    await dev.listen()
    try {
      const q = await browser.newPage()
      monitor(q)
      await q.addInitScript(() =>
        Object.defineProperty(navigator, 'connection', { value: { saveData: true } }),
      )
      await q.goto(dev.resolvedUrls.local[0])
      await q.click('#rows .row:first-child button:first-of-type')
      assert.ok(await q.isDisabled('#cart [type=submit]'))
      await q.click('#rows .row:last-child button:last-child')
      assert.equal(await q.isDisabled('#cart [type=submit]'), false, await q.innerText('#status'))
      for (let i = 0; i < 2; i++) {
        await q.evaluate(() => {
          const form = document.querySelector('#cart')
          form.requestSubmit()
          form.requestSubmit()
        })
        assert.ok(await q.isDisabled('#cart [type=submit]'))
        await q.waitForSelector('#cart [type=submit]:enabled', { timeout: 2000 })
        assert.match(
          await q.innerText('#status'),
          mode === 'error' ? /Vuelve a intentarlo/ : /Simulación local/,
        )
      }
      await q.close()
      console.log('mock', mode)
    } finally {
      await dev.close()
    }
  }
  assert.deepEqual(issues, [])
  console.log('OK')
} finally {
  await browser.close()
  server.httpServer.close()
}
