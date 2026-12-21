const clamp = (v, min, max) => Math.min(max, Math.max(min, v))
const empty = () => ({ turn: 0, pitch: 0, vx: 0, vy: 0 })

// Un gesto horizontal sigue dejando libre el desplazamiento vertical en pantallas táctiles.
export function controls(slots, schedule, reduced) {
  const orientations = new Map()
  let dragging,
    pointer,
    lastTime = 0
  const stop = () => {
    pointer = null
    schedule()
  }
  document.addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse' || dragging || reduced.matches) return
    pointer = { x: e.clientX, y: e.clientY }
    schedule()
  })
  document.documentElement.addEventListener('pointerleave', stop)
  for (const slot of slots) {
    const pose = empty()
    orientations.set(slot, pose)
    const handle = slot.closest('button') || slot
    let ignoreClick = false
    handle.addEventListener('click', (e) => {
      if (ignoreClick && e.detail) {
        e.stopPropagation()
        e.preventDefault()
      }
      ignoreClick = false
    })
    handle.onpointerdown = (e) => {
      ignoreClick = false
      if (!e.isPrimary || e.button !== 0 || !slot.classList.contains('ready')) return
      if (handle !== slot && !slot.contains(e.target)) return
      handle.setPointerCapture(e.pointerId)
      dragging = { slot, x: e.clientX, y: e.clientY, time: e.timeStamp }
      pose.vx = pose.vy = 0
      stop()
    }
    handle.onpointermove = (e) => {
      if (!e.isPrimary || dragging?.slot !== slot) return
      const x = e.clientX - dragging.x,
        y = e.clientY - dragging.y
      if (!ignoreClick && Math.hypot(x, y) < 4) return
      ignoreClick = true
      const dt = Math.max(10, e.timeStamp - dragging.time)
      const scale = (Math.PI * 2) / Math.min(380, slot.clientWidth * 1.2)
      pose.turn += x * scale
      pose.vx = clamp((x * scale) / dt, -0.008, 0.008)
      if (e.pointerType !== 'touch') {
        pose.pitch = clamp(pose.pitch + y * 0.012, -1.92, 1.18)
        pose.vy = clamp((y * 0.012) / dt, -0.004, 0.004)
      }
      dragging = { slot, x: e.clientX, y: e.clientY, time: e.timeStamp }
      schedule()
    }
    handle.onlostpointercapture = (e) => {
      if (dragging?.slot !== slot) return
      if (e.timeStamp - dragging.time > 80 || reduced.matches) pose.vx = pose.vy = 0
      dragging = null
      schedule()
    }
    handle.onkeydown = (e) => {
      if (e.key === 'Home') {
        pointer = null
        Object.assign(pose, empty())
      }
      else if (e.key.startsWith('Arrow')) {
        pose.vx = pose.vy = 0
        if (e.key === 'ArrowRight' || e.key === 'ArrowLeft')
          pose.turn += ((e.key === 'ArrowRight' ? 1 : -1) * Math.PI) / 6
        else pose.pitch = clamp(pose.pitch + (e.key === 'ArrowUp' ? -1 : 1) * 0.32, -1.92, 1.18)
      } else return
      e.preventDefault()
      schedule()
    }
  }
  return {
    adjust(slot, action) {
      const pose = orientations.get(slot)
      pose.vx = pose.vy = 0
      if (action === 'reset') {
        pointer = null
        Object.assign(pose, empty())
      }
      else if (action === 'rotate') pose.turn += Math.PI / 4
      else pose.pitch = clamp(pose.pitch + Number(action) * 0.4, -1.92, 1.18)
      schedule()
    },
    advance(now) {
      const dt = Math.min(48, now - lastTime)
      lastTime = now
      for (const [slot, pose] of orientations) {
        if (dragging?.slot === slot) continue
        if (reduced.matches || Math.abs(pose.vx) + Math.abs(pose.vy) < 0.00008) {
          pose.vx = pose.vy = 0
          continue
        }
        pose.turn += pose.vx * dt
        pose.pitch = clamp(pose.pitch + pose.vy * dt, -1.92, 1.18)
        pose.vx *= Math.exp(-dt / 145)
        pose.vy *= Math.exp(-dt / 145)
        schedule()
      }
    },
    state(slot) {
      const { pitch, turn } = orientations.get(slot) || empty()
      let gx = 0,
        gy = 0
      if (
        pointer &&
        !reduced.matches &&
        slot.id !== 'exploded' &&
        !dragging &&
        !slot.classList.contains('away')
      ) {
        const r = slot.getBoundingClientRect()
        gx = clamp(((pointer.x - r.left - r.width / 2) * 2) / innerWidth, -1, 1)
        gy = clamp(((pointer.y - r.top - r.height / 2) * 2) / innerHeight, -1, 1)
      }
      return { turn: turn + gx * 0.21, pitch: pitch + gy * 0.07, gx, gy }
    },
  }
}

// En los tramos sin hueco de producto, Milo se recoge al lado del logotipo.
// Durante un cambio de destino se interpola desde su última posición en pantalla.
export function companion(dock, slots, schedule, reduced) {
  let active, last, start, from
  const flight = document.createElement('canvas')
  flight.id = 'flight'
  flight.hidden = true
  flight.setAttribute('aria-hidden', 'true')
  document.body.append(flight)
  return (hero, now) => {
    const anchors = [hero, ...slots]
    const mid = innerHeight * 0.54
    const top = Math.max(0, document.querySelector('header').getBoundingClientRect().bottom)
    let target = dock,
      nearest = Infinity
    for (const slot of anchors) {
      const r = slot.getBoundingClientRect()
      const y = r.top + r.height / 2
      const distance = Math.abs(y - mid)
      if ((slot === hero && scrollY < 30) || (y > top + 12 && y < innerHeight - 12 && distance < nearest)) {
        target = slot
        nearest = distance
      }
    }
    if (target !== active) {
      const switchingHero = target === hero && active?.closest('.pair')
      from = !switchingHero && last && target.classList.contains('ready') ? last : null
      start = now
      active?.classList.remove('travelling', 'away')
      active = target
    }
    for (const slot of [...document.querySelectorAll('.pair .slot'), ...slots, dock]) {
      const away = slot !== target && (slot === hero || !slot.closest('.pair'))
      slot.classList.toggle('away', away)
    }
    const r = target.getBoundingClientRect()
    const canvas = target.querySelector('canvas')
    const dest = {
      x: r.left + r.width / 2,
      y: r.top + r.height / 2,
      size: Math.min(r.height, (r.width * 124) / 83),
    }
    const u =
      reduced.matches || !from || !canvas.width || !target.classList.contains('ready')
        ? 1
        : Math.min(1, (now - start) / 420)
    const moving = u < 1
    dock.tabIndex = target === dock ? 0 : -1
    target.classList.toggle('travelling', moving)
    flight.hidden = !moving
    if (!moving) {
      last = dest
      from = null
      return
    }
    const blend = (k) => dest[k] + (from[k] - dest[k]) * Math.pow(1 - u, 3)
    last = { x: blend('x'), y: blend('y'), size: blend('size') }
    const scale = last.size / dest.size
    flight.width = canvas.width
    flight.height = canvas.height
    flight.getContext('2d').drawImage(canvas, 0, 0)
    Object.assign(flight.style, {
      width: r.width + 'px',
      height: r.height + 'px',
      transform:
        'translate3d(' +
        (last.x - r.width / 2) +
        'px,' +
        (last.y - r.height / 2) +
        'px,0) scale(' +
        scale +
        ')',
    })
    schedule()
  }
}
