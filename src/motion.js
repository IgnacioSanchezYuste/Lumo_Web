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
      } else if (e.key.startsWith('Arrow')) {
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
      if (pointer && !reduced.matches && slot.id !== 'exploded' && !dragging) {
        const r = slot.getBoundingClientRect()
        gx = clamp(((pointer.x - r.left - r.width / 2) * 2) / innerWidth, -1, 1)
        gy = clamp(((pointer.y - r.top - r.height / 2) * 2) / innerHeight, -1, 1)
      }
      return { turn: turn + gx * 0.21, pitch: pitch + gy * 0.07, gx, gy }
    },
  }
}
