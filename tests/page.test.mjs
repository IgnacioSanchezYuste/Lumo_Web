import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import * as content from '../src/content.js'

const html = await readFile('index.html', 'utf8')
const sections = [
  'hero',
  'pregunta',
  'viaje',
  'avisos',
  'modelos',
  'app',
  'dentro',
  'necesitas',
  'historia',
  'planes',
  'faq',
  'avisame',
]

test('sections keep their order and old links still land somewhere', () => {
  assert.deepEqual(
    [...html.matchAll(/<section id="([^"]+)"/g)].map(([, id]) => id),
    sections,
  )
  const inside = (id) => html.split('<section id="' + id + '"')[1].split('</section>')[0]
  assert.match(inside('pregunta'), /id="hola"/)
  assert.match(inside('modelos'), /id="ficha"/)
  assert.match(inside('avisame'), /id="precio"/)
})
test('every internal link has a target and the menu has five links at most', () => {
  for (const [, anchor] of html.matchAll(/href="#([^"]*)"/g))
    assert.ok(anchor && html.includes('id="' + anchor + '"'), anchor)
  const menu = html.match(/<nav aria-label="Principal">([\s\S]*?)<\/nav>/)[1]
  assert.ok(menu.match(/<a /g).length <= 5)
})
test('every dynamic text exists in both languages', () => {
  const walk = (value, path) => {
    if (Array.isArray(value) && value.length === 2 && value.every((v) => typeof v === 'string')) {
      assert.ok(value[0].trim() && value[1].trim(), path)
      return 1
    }
    if (!value || typeof value !== 'object') return 0
    return Object.entries(value).reduce((n, [k, v]) => n + walk(v, path + '.' + k), 0)
  }
  assert.ok(walk({ ...content }, 'content') > 90)
})
test('nothing on the page promises what the prototype cannot back up', async () => {
  const text = html + (await readFile('src/content.js', 'utf8')) + (await readFile('src/main.js', 'utf8'))
  for (const word of [/revolucionari/i, /inteligente/i, /experiencia única/i, /últimas unidades/i, /\bR2\b/])
    assert.doesNotMatch(text, word)
  assert.equal(text.match(/aún por decidir/gi).length, 1)
  assert.match(text, /No llama al 112/)
  assert.ok(content.alerts.length <= 6)
  assert.ok(content.compare.some((row) => row[2].includes('84,4 mm')))
  for (const [, price] of content.plans) assert.match(price[0], /^(5,99|20|40) €$/)
})
