// Caras de Milo dibujadas en canvas, según la hoja de personaje.
// opts: gx, gy (mirada, -1..1), text (saludo en pantalla), blink
const COL = { blue: '#9FBCD9', or: '#FF5A36', err: '#6F8399', z: '#4A5A6B', w: '#F2F5F8' };
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));

function pill(c, x, y, w, h) { const r = Math.min(w, h) / 2; c.beginPath(); c.roundRect(x - w / 2, y - h / 2, w, h, r); c.fill(); }

export function drawFace(c, S, face, t, o = {}) {
  const R = S / 2, gx = clamp(o.gx || 0, -1, 1), gy = clamp(o.gy || 0, -1, 1);
  c.save(); c.clearRect(0, 0, S, S);
  c.fillStyle = '#0B0D10'; c.beginPath(); c.arc(R, R, R, 0, 7); c.fill();
  c.translate(R + gx * R * .09, R + gy * R * .07); c.rotate(-8 * Math.PI / 180);
  const col = face === 'aviso' ? COL.or : face === 'error' ? COL.err : face === 'duerme' ? COL.z : COL.blue;
  c.fillStyle = col; c.strokeStyle = col; c.lineCap = 'round'; c.lineJoin = 'round';
  const u = R / 74;
  const blink = o.blink !== false && !['duerme', 'contento'].includes(face) && (t % 4.7) < .12 ? .12 : 1;
  const eyes = (h1, h2, dy = 0, dx = 0, w = 17) => {
    const ex = gx * 5, ey = gy * 4;
    pill(c, (-24 + dx + ex) * u, (-14 + dy + ey) * u, w * u, h1 * u * blink);
    pill(c, (22 + dx + ex) * u, (-17 + dy + ey) * u, w * u, h2 * u * blink);
    if (blink > .5) { c.fillStyle = COL.w; c.beginPath(); c.arc((-21 + dx + ex * 1.4) * u, (-14 + dy + ey - h1 / 2 + 8) * u, 3.2 * u, 0, 7); c.arc((25 + dx + ex * 1.4) * u, (-17 + dy + ey - h2 / 2 + 8) * u, 3.2 * u, 0, 7); c.fill(); c.fillStyle = col; }
  };
  const ring = (lw, a) => { c.save(); c.globalAlpha = a; c.lineWidth = lw * u; c.beginPath(); c.arc(-gx * R * .09, -gy * R * .07, (74 - lw / 2 - 1) * u, 0, 7); c.stroke(); c.restore(); };
  switch (face) {
    case 'escucha': {
      const p = 1 + .05 * Math.sin(t * 5.2);
      eyes(30 * p, 34 * p, -4); c.beginPath(); c.arc(8 * u, 30 * u, 5 * u, 0, 7); c.fill();
      ring(4 + 2 * Math.abs(Math.sin(t * 3)), .55); break;
    }
    case 'piensa': {
      eyes(12, 13, -12, 8 * Math.sin(t * 3.5));
      for (let i = 0; i < 3; i++) { c.globalAlpha = .25 + .75 * clamp(Math.sin(t * 7 - i * 1.1)); c.beginPath(); c.arc((-10 + i * 16) * u, 28 * u, 5.5 * u, 0, 7); c.fill(); }
      c.globalAlpha = 1; break;
    }
    case 'habla': {
      eyes(26, 30);
      const k = Math.round(Math.abs(Math.sin(t * 6.5)) * 3) / 3;
      c.beginPath(); c.ellipse(9 * u, 30 * u, 13 * u, (3 + 10 * k) * u, 0, 0, 7); c.fill(); break;
    }
    case 'contento': {
      c.translate(0, 3 * u * Math.sin(t * 4));
      c.lineWidth = 8 * u;
      c.beginPath(); c.arc(-24 * u, -8 * u, 10 * u, Math.PI * 1.1, Math.PI * 1.9); c.stroke();
      c.beginPath(); c.arc(22 * u, -11 * u, 10 * u, Math.PI * 1.1, Math.PI * 1.9); c.stroke();
      c.beginPath(); c.moveTo(-18 * u, 20 * u); c.quadraticCurveTo(8 * u, 52 * u, 34 * u, 16 * u); c.stroke(); break;
    }
    case 'aviso': {
      eyes(34, 36, 0, 0, 20); c.lineWidth = 8 * u; c.beginPath(); c.moveTo(-6 * u, 30 * u); c.lineTo(24 * u, 28 * u); c.stroke();
      ring(12, (t % 4) < 1.2 ? .75 + .25 * Math.sin(t * 5.2) : 1); break;
    }
    case 'error': {
      c.rotate(.05 * Math.sin(t * 4));
      pill(c, -24 * u, -12 * u, 17 * u, 24 * u); pill(c, 22 * u, -10 * u, 17 * u, 10 * u);
      c.lineWidth = 6 * u; c.beginPath(); c.moveTo(-36 * u, -36 * u); c.lineTo(-14 * u, -30 * u); c.stroke();
      c.lineWidth = 7 * u; c.beginPath(); c.moveTo(-12 * u, 30 * u);
      for (let i = 1; i <= 4; i++) c.quadraticCurveTo((-12 + i * 9 - 4.5) * u, (30 + (i % 2 ? -6 : 6)) * u, (-12 + i * 9) * u, 30 * u);
      c.stroke(); break;
    }
    case 'duerme': {
      c.globalAlpha = .85 + .15 * Math.sin(t * 1.57); c.lineWidth = 7 * u;
      c.beginPath(); c.arc(-24 * u, -18 * u, 10 * u, Math.PI * .15, Math.PI * .85); c.stroke();
      c.beginPath(); c.arc(22 * u, -21 * u, 10 * u, Math.PI * .15, Math.PI * .85); c.stroke();
      c.beginPath(); c.arc(8 * u, 30 * u, 4 * u, 0, 7); c.fill();
      c.font = `700 ${22 * u}px Fredoka, sans-serif`; c.fillText('z', 36 * u, -36 * u); c.globalAlpha = 1; break;
    }
    case 'sorpresa': {
      c.beginPath(); c.arc(-24 * u, -14 * u, 12 * u, 0, 7); c.arc(22 * u, -17 * u, 12 * u, 0, 7); c.fill();
      c.lineWidth = 7 * u; c.beginPath(); c.arc(8 * u, 30 * u, 9 * u, 0, 7); c.stroke(); break;
    }
    // La cara mareada del aparato: dos aspas y la boca corta.
    case 'mareo': {
      c.rotate(.06 * Math.sin(t * 9)); c.lineWidth = 8 * u;
      for (const [x, y] of [[-24, -14], [22, -17]]) {
        c.beginPath(); c.moveTo((x - 9) * u, (y - 9) * u); c.lineTo((x + 9) * u, (y + 9) * u);
        c.moveTo((x + 9) * u, (y - 9) * u); c.lineTo((x - 9) * u, (y + 9) * u); c.stroke();
      }
      pill(c, 8 * u, 29 * u, 24 * u, 7 * u); break;
    }
    case 'saludo': {
      c.translate(0, 2 * u * Math.sin(t * 4));
      // ojos contentos arriba y el nombre debajo
      c.lineWidth = 7 * u;
      c.beginPath(); c.arc(-22 * u, -24 * u, 9 * u, Math.PI * 1.1, Math.PI * 1.9); c.stroke();
      c.beginPath(); c.arc(20 * u, -27 * u, 9 * u, Math.PI * 1.1, Math.PI * 1.9); c.stroke();
      const txt = o.text || '';
      let fs = 22; c.font = `600 ${fs * u}px Fredoka, sans-serif`;
      while (c.measureText(txt).width > 110 * u && fs > 10) { fs -= 1; c.font = `600 ${fs * u}px Fredoka, sans-serif`; }
      c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(txt, 0, 16 * u);
      c.beginPath(); c.moveTo(-10 * u, 38 * u); c.quadraticCurveTo(2 * u, 48 * u, 16 * u, 36 * u); c.stroke(); break;
    }
    default: {
      eyes(26, 30); c.lineWidth = 8 * u; c.beginPath(); c.moveTo(-6 * u, 26 * u); c.quadraticCurveTo(10 * u, 44 * u, 26 * u, 22 * u); c.stroke();
    }
  }
  c.restore();
}
