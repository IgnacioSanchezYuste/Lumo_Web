// Euros por unidad. El servidor deberá calcular el importe de forma independiente.
export const prices = { milo: 1, portatil: 2 }
export const models = Object.keys(prices)
export const max = 99
export function quantity(value) {
  return /^(0|[1-9]\d?)$/.test(String(value)) ? Number(value) : null
}
export function cart(saved) {
  let edited = models.every((k) => Number.isInteger(saved?.[k]) && quantity(saved[k]) !== null)
  const items = edited ? { milo: saved.milo, portatil: saved.portatil } : { milo: 1, portatil: 0 }
  return {
    items,
    select(id) {
      if (!edited) for (const k of models) items[k] = Number(id === k)
    },
    set(id, value) {
      if (!models.includes(id) || quantity(value) === null) return false
      edited = true
      items[id] = Number(value)
      return true
    },
    get total() {
      return models.reduce((total, id) => total + prices[id] * items[id], 0)
    },
    get edited() {
      return edited
    },
  }
}
export function publicLink(raw) {
  try {
    const url = new URL(raw)
    if (url.protocol === 'https:' && !url.username && !url.password) return url.href
  } catch {}
}
export function checkout(request, navigate) {
  let busy = false
  return async (items, locale) => {
    if (
      !request ||
      busy ||
      !models.every((k) => Number.isInteger(items[k]) && quantity(items[k]) !== null) ||
      !(items.milo + items.portatil)
    )
      return
    busy = true
    try {
      const response = await request({ quantities: { milo: items.milo, portatil: items.portatil }, locale })
      const link = publicLink(response.url)
      if (!link || new URL(link).origin !== 'https://checkout.stripe.com') throw Error('checkout')
      navigate(link)
    } finally {
      busy = false
    }
  }
}
// El carrito se ve con las reservas abiertas o, en desarrollo, con el simulador.
export function cartVisible(env) {
  return env.VITE_RESERVATIONS_OPEN === 'true' || !!(env.DEV && env.VITE_RESERVATION_MOCK)
}
export function returnState(search) {
  const value = new URLSearchParams(search).get('reserva')
  if (value === 'cancel' || value === 'cancelada') return 'cancel'
  return value ? 'check' : ''
}
const messages = {
  cancel: [
    'Has vuelto sin terminar. Puedes revisar tu pedido.',
    'You returned without finishing. Review your order.',
  ],
  check: [
    'Comprueba el justificante de Stripe. Esta página no puede verificar el cobro.',
    'Check your Stripe receipt. This page cannot verify payment.',
  ],
  off: [
    'Puedes calcular el importe. Aún no se guarda ninguna reserva ni se realiza ningún cobro.',
    'You can check the total. No reservation is placed and no payment is taken yet.',
  ],
  error: ['No se pudo abrir el pago. Vuelve a intentarlo.', 'Could not open checkout. Please try again.'],
  invalid: ['Usa un número entero de 0 a 99.', 'Enter a whole number from 0 to 99.'],
  pending: ['Preparando la prueba…', 'Preparing test…'],
  test: ['Simulación local. No se realizará ningún cobro.', 'Local simulation. No money will be collected.'],
}
export function mountCart(names, t, open) {
  let suggestion
  try {
    suggestion = sessionStorage.getItem('milo.suggestion')
  } catch {}
  const initial = models.includes(suggestion) ? suggestion : 'milo'
  const remember = (id) => {
    try {
      sessionStorage.setItem('milo.suggestion', id)
    } catch {}
  }
  if (!open) return { initial, select: remember }
  document
    .querySelector('#cartPlace')
    .append(document.querySelector('#cartTemplate').content.cloneNode(true))
  const form = document.querySelector('#cart')
  let saved
  try {
    saved = JSON.parse(sessionStorage.getItem('milo.cart'))
  } catch {}
  const returning = returnState(location.search)
  const order = cart(saved)
  const mock =
    import.meta.env.DEV && ['success', 'error'].includes(import.meta.env.VITE_RESERVATION_MOCK)
      ? import.meta.env.VITE_RESERVATION_MOCK
      : null
  let state = '',
    busy = false
  const submit = checkout(
    mock
      ? async () => {
          await new Promise((resolve) => setTimeout(resolve, 500))
          if (mock === 'error') throw Error('mock')
          return { url: 'https://checkout.stripe.com/test?mock=1' }
        }
      : null,
    () => {
      state = 'test'
    },
  )
  const money = (n) => t([n + ' €', '€' + n])
  const descriptions = {
    milo: ['Se queda en el salpicadero.', 'Stays on your dashboard.'],
    portatil: ['Te lo llevas. La base se queda.', 'Take Milo with you. Leave the base.'],
  }
  const rows = models.map((id) => {
    const row = document.createElement('div')
    row.className = 'row'
    row.dataset.product = id
    row.innerHTML = `
      <div class="product-art">
        <img src="./vistas/${id}-frente.webp" width="720" height="960" loading="lazy" alt="">
      </div>
      <label for="${id}"></label>
      <span class="product-detail"></span>
      <b class="unit-price"></b>
      <div class="quantity">
        <button type="button">−</button>
        <input id="${id}" inputmode="numeric" autocomplete="off">
        <button type="button">+</button>
      </div>`
    form.querySelector('#rows').append(row)
    const line = document.createElement('div')
    line.innerHTML = '<span></span><b></b>'
    form.querySelector('#breakdown').append(line)
    const input = row.querySelector('input'),
      [minus, plus] = row.querySelectorAll('button')
    function set(value) {
      state = order.set(id, value) ? '' : 'invalid'
      if (order.edited)
        try {
          sessionStorage.setItem('milo.cart', JSON.stringify(order.items))
        } catch {}
      render()
    }
    input.oninput = () => set(input.value)
    input.onfocus = () => input.select()
    minus.onclick = () => set(order.items[id] - 1)
    plus.onclick = () => set(order.items[id] + 1)
    return { id, row, line, input, minus, plus }
  })
  function render() {
    for (const { id, row, line, input, minus, plus } of rows) {
      const name = t(names[id])
      const count = order.items[id]
      row.classList.toggle('selected', count > 0)
      row.querySelector('label').textContent = name
      row.querySelector('.product-detail').textContent = t(descriptions[id])
      row.querySelector('.unit-price').textContent = money(prices[id]) + t([' por unidad', ' per unit'])
      line.firstElementChild.textContent = count + ' × ' + name
      line.lastElementChild.textContent = money(count * prices[id])
      input.value = count
      input.disabled = busy
      minus.disabled = busy || !order.items[id]
      plus.disabled = busy || order.items[id] >= max
      minus.setAttribute('aria-label', t(['Quitar ', 'Remove ']) + name)
      plus.setAttribute('aria-label', t(['Añadir ', 'Add ']) + name)
    }
    const amount = money(order.total)
    const total = form.querySelector('output')
    total.textContent = t(['Reserva', 'Reservation'])
    total.append(Object.assign(document.createElement('b'), { textContent: amount }))
    const button = form.querySelector('[type=submit]')
    button.disabled = busy || !order.total || !mock
    button.textContent = mock
      ? t(['Simular reserva de ', 'Simulate reservation for ']) + amount
      : t(['Reservas aún cerradas', 'Reservations not open yet'])
    form.querySelector('#status').textContent = [returning, state, !mock ? 'off' : state ? '' : 'test']
      .filter(Boolean)
      .map((k) => t(messages[k]))
      .join(' ')
  }
  form.onsubmit = async (e) => {
    e.preventDefault()
    if (busy || !mock || !order.total) return
    busy = true
    state = 'pending'
    render()
    try {
      await submit(order.items, document.documentElement.lang)
    } catch {
      state = 'error'
    } finally {
      busy = false
      render()
    }
  }
  if (returning) requestAnimationFrame(() => form.scrollIntoView({ block: 'center' }))
  return {
    initial,
    select(id) {
      order.select(id)
      remember(id)
      render()
    },
  }
}
