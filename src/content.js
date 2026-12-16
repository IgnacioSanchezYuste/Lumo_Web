export const ICON = {
  msg: '<path d="M4 5h16a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H9l-4 4v-4H4a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1z"/>',
  cal: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
  route: '<circle cx="6" cy="18" r="2"/><circle cx="18" cy="6" r="2"/><path d="M8 18h5a3 3 0 0 0 0-6h-2a3 3 0 0 1 0-6h5"/>',
  warn: '<path d="M12 3l9 16H3z"/><path d="M12 9v4M12 16.5v.5"/>',
  speed: '<path d="M4 17a8 8 0 1 1 16 0"/><path d="M12 17l4-5"/>',
  car: '<path d="M4 16v-4l2.5-5h11l2.5 5v4z"/><path d="M4 12h16"/><circle cx="8" cy="16" r="1.5"/><circle cx="16" cy="16" r="1.5"/>',
  drop: '<path d="M12 3c3 4 6 7 6 11a6 6 0 0 1-12 0c0-4 3-7 6-11z"/>',
  voice: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>',
  bt: '<path d="M7 7l10 10-5 4V3l5 4L7 17"/>'
};
export const svg = k => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICON[k]}</svg>`;

export const STOPS = [
  { i: 'msg', f: 'habla', t: { es: 'Mensaje entrante', en: 'Incoming message' }, q: { es: '«Te escribe Marta: ¿a qué hora llegas? ¿Le contesto?»', en: '“Marta says: what time are you arriving? Shall I reply?”' } },
  { i: 'voice', f: 'escucha', t: { es: 'Contestas sin soltar el volante', en: 'Reply without letting go of the wheel' }, q: { es: '«Le digo: llego a las siete y cuarto. ¿Lo envío?»', en: '“I’ll tell her: arriving at quarter past seven. Send it?”' } },
  { i: 'cal', f: 'piensa', t: { es: 'Tu agenda', en: 'Your calendar' }, q: { es: '«Tienes dentista a las cinco y estás a 25 minutos. ¿Te llevo?»', en: '“Dentist at five and you’re 25 minutes away. Shall I take you?”' } },
  { i: 'speed', f: 'aviso', w: 1, t: { es: 'Radar', en: 'Speed camera' }, q: { es: '«Radar fijo en 500 metros. Límite, 90.»', en: '“Fixed speed camera in 500 metres. Limit, 90.”' } },
  { i: 'car', f: 'aviso', w: 1, t: { es: 'Tu coche, por el OBD', en: 'Your car, through OBD' }, q: { es: '«El coche marca un aviso de motor. Te lo dejo apuntado para el taller.»', en: '“The car shows an engine warning. I’ve noted it for the garage.”' } },
  { i: 'route', f: 'contento', t: { es: 'Llegada', en: 'Arrival' }, q: { es: '«Llegamos. Doce minutos antes de lo previsto: me apunto el mérito.»', en: '“We’re here. Twelve minutes early. I’ll take the credit.”' } }
];

export const STEPS = [
  { t: { es: 'Esto es Milo.', en: 'This is Milo.' }, d: { es: 'Nueve centímetros de copiloto. Ahora, pieza a pieza.', en: 'Nine centimetres of copilot. Now, piece by piece.' } },
  { t: { es: 'Un cable. Una base con imán.', en: 'One cable. A magnetic base.' }, d: { es: 'El USB-C se queda en el coche. Milo se quita con una mano.', en: 'The USB-C stays in the car. Milo comes off with one hand.' } },
  { t: { es: 'Mira hacia ti.', en: 'It looks at you.' }, d: { es: 'La cabeza va inclinada 15 grados para verse bien desde el asiento.', en: 'The head tilts 15 degrees so you can see it from your seat.' } },
  { t: { es: 'Accesorios con imán.', en: 'Magnetic accessories.' }, d: { es: 'Las cápsulas laterales se cambian sin herramientas.', en: 'The side pods swap without tools.' } },
  { t: { es: 'Un botón. Nada más.', en: 'One button. That’s it.' }, d: { es: 'Púlsalo o di «Milo». Por detrás, el altavoz y la rejilla.', en: 'Press it or say “Milo”. Behind, the speaker grille.' } },
  { t: { es: 'El corazón.', en: 'The heart.' }, d: { es: 'Pantalla AMOLED redonda de 1,75 pulgadas, dos micrófonos y GPS propio.', en: 'A round 1.75-inch AMOLED screen, two microphones and its own GPS.' } },
  { t: { es: '12 piezas impresas, todas a la vista.', en: '12 printed parts, all in plain sight.' }, d: { es: 'Diseñado para imprimirse, montarse y repararse.', en: 'Designed to be printed, assembled and repaired.' } },
  { t: { es: 'Y vuelta a montar.', en: 'And back together.' }, d: { es: 'Listo para tu salpicadero.', en: 'Ready for your dashboard.' } }
];
// tramos del scroll de "Por dentro" en los que entra cada paso
export const STEP_AT = [0, .07, .2, .34, .48, .62, .76, .9];

export const FACES = [
  { k: 'base', n: { es: 'Atento', en: 'Ready' }, s: { es: 'Lo normal: mirando la carretera contigo.', en: 'The default: watching the road with you.' } },
  { k: 'escucha', n: { es: 'Escucha', en: 'Listening' }, s: { es: 'Al oír «Milo» o pulsar el botón. Aro azul fino.', en: 'When you say “Milo” or press the button. A thin blue ring.' } },
  { k: 'piensa', n: { es: 'Piensa', en: 'Thinking' }, s: { es: 'Mientras busca. Si tarda más de 4 segundos, te lo dice.', en: 'While it looks something up. If it takes over 4 seconds, it tells you.' } },
  { k: 'habla', n: { es: 'Habla', en: 'Talking' }, s: { es: 'La boca sigue su voz, sin pasar de 4 cambios por segundo.', en: 'The mouth follows its voice, never faster than 4 changes a second.' } },
  { k: 'contento', n: { es: 'Contento', en: 'Happy' }, s: { es: 'Tarea hecha, llegada, saludo. Es la cara del logo.', en: 'Task done, arrival, hello. The face in the logo.' } },
  { k: 'aviso', n: { es: 'Aviso', en: 'Warning' }, s: { es: 'Radar, velocidad o avería. El único estado en naranja.', en: 'Speed camera, speed or a fault. The only orange state.' } },
  { k: 'error', n: { es: 'Error', en: 'Oops' }, s: { es: 'Sin cobertura o no entendió. Siempre dice qué hará.', en: 'No signal or didn’t understand. It always says what it will do.' } },
  { k: 'duerme', n: { es: 'Duerme', en: 'Asleep' }, s: { es: 'Con el coche parado más de 2 minutos.', en: 'When the car has been parked for over 2 minutes.' } },
];

export const APPS = [
  { i: 'msg', t: 'WhatsApp', d: { es: 'Lee y contesta (Android)', en: 'Reads and replies (Android)' } },
  { i: 'msg', t: 'Telegram', d: { es: 'Lee y envía', en: 'Reads and sends' } },
  { i: 'cal', t: 'Google Calendar', d: { es: 'Citas y avisos', en: 'Events and reminders' } },
  { i: 'car', t: 'OBD', d: { es: 'Averías y consumo', en: 'Faults and fuel use' } },
  { i: 'bt', t: 'Bluetooth', d: { es: 'Voz por los altavoces del coche', en: 'Voice through your car speakers' } },
  { i: 'route', t: 'GPS', d: { es: 'Propio, sin gastar el móvil', en: 'Built in, saves your phone' } },
];

export const FAQ = [
  { q: { es: '¿Funciona con mi coche?', en: 'Does it work with my car?' }, a: { es: 'Sí, con cualquier coche con toma USB y altavoces Bluetooth. Los datos del coche llegan por el puerto OBD, que tienen casi todos los coches de gasolina desde 2001 y diésel desde 2004.', en: 'Yes, with any car that has a USB socket and Bluetooth speakers. Car data comes through the OBD port, found in almost every petrol car since 2001 and diesel since 2004.' } },
  { q: { es: '¿Y con iPhone?', en: 'What about iPhone?' }, a: { es: 'La app sale primero para Android 12 o superior. La versión para iPhone llegará después.', en: 'The app launches first on Android 12 or later. The iPhone version comes later.' } },
  { q: { es: '¿Me distrae al conducir?', en: 'Will it distract me while driving?' }, a: { es: 'Está pensado para lo contrario: todo te lo dice la voz, en frases cortas, y se calla en rotondas y adelantamientos. Con el coche en marcha la cara no se anima.', en: 'It’s designed for the opposite: everything is spoken, in short sentences, and it stays quiet at roundabouts and when overtaking. While moving, the face stays still.' } },
  { q: { es: '¿Tengo que pagar una cuota?', en: 'Do I need a subscription?' }, a: { es: 'No. Sin cuota tienes las caras, los avisos del coche y el GPS. Las cuotas Copiloto y Compañero añaden mensajes, agenda y charla.', en: 'No. Without one you get the faces, car alerts and GPS. Copilot and Companion plans add messages, calendar and conversation.' } },
  { q: { es: '¿Qué pasa con mi euro si no compro?', en: 'What happens to my euro if I don’t buy?' }, a: { es: 'Se descuenta del precio si compras. Si cambias de idea, escríbenos y te lo devolvemos.', en: 'It comes off the price if you buy. If you change your mind, write to us and we’ll refund it.' } },
  { q: { es: '¿Qué hacéis con mi voz?', en: 'What do you do with my voice?' }, a: { es: 'La voz no se guarda nunca. Solo se guardan los recuerdos del modo Compañero, que ves y borras desde la app.', en: 'Your voice is never stored. Only Companion-mode memories are kept, and you can see and delete them in the app.' } },
];

export const EN = {
  n1: 'How it works', n2: 'Inside', n3: 'Price', n4: 'FAQ', cta0: 'Reserve', k1: 'Coming soon. Be first in line.',
  h1: 'You drive. Milo handles the rest.', h2: 'The dashboard copilot with a face. It reads your messages, warns you about speed cameras and looks after your car. Eyes on the road.',
  cta1: 'Reserve for €1', cta2: 'Notify me for free', sc: 'Scroll down',
  q1: 'It talks.', q2: 'It warns.', q3: 'It cares.',
  q4: 'Milo lives on your dashboard. Talk to it or press its orange button, and it reads, replies, notes and warns. Its voice plays through your car speakers, and its face tells you at a glance whether it’s listening, thinking or has something important.',
  c1: 'Eight faces. One rule.', c2: 'Milo only moves when it has something to say. Blue is normal, orange is only for warnings and nothing flashes. Tap a face.',
  t1: 'Make it yours.', t2: 'Accessories snap on with magnets and Milo recognises them. Give it ears, a woolly hat or swap its side pods.', a1: 'Ears', a2: 'Hat', a3: 'Pods',
  f1: 'Works with what you already use.', f2: 'It connects to your Android phone over Bluetooth and to your car through the OBD port. iPhone later.',
  p1: 'Reserve yours today.', p2: 'Reserve and pay €119. Later it will cost €145.', p3: 'You save €26',
  u1: 'Milo with magnetic base and USB-C cable', u2: 'Free Android app', u3: 'Speed camera, speed and car fault alerts', u4: 'Messages, calendar and routes by voice',
  pl1: 'No plan', pl1d: 'Faces, car alerts and GPS.', pl2p: '€5.99/mo', pl2d: 'Reads and replies to messages, calendar and routes by voice.', pl3: 'Companion', pl3p: '€14.99/mo', pl3d: 'Also chats with you and remembers what you tell it.', pln: 'Plans are optional. Pay only if you want one.',
  fm1: 'Your email', o1: 'Reserve for €1', o1d: '€119 guaranteed for the whole campaign, among the first to receive it, and free ears.', o2: 'Notify me for free', o2d: 'We’ll email you on launch day. €119 only for the first 48 h.',
  fm2: 'I accept the privacy policy and emails from Milo. Unsubscribe any time.', fm3: 'Reserve for €1', fm4: 'Secure payment with Stripe. The euro comes off the price and we refund it if you change your mind.',
  ok1: 'You’re in!', ok2: 'We’ve sent you an email to confirm. Milo is saving your spot.',
  ks1: 'Milo is coming to Kickstarter.', ks2: 'The campaign aims for €20,000 to make the first batch. Reservations get in first, at the best price.', ks3: 'Goal: €20,000', ks4: 'Launch: very soon',
  r1: 'RESERVATIONS', r1d: 'Founder Milo, free ears and your name on the founders wall.', r2: 'CAMPAIGN', r2d: 'Milo with magnetic base and USB-C cable.', r3: 'ACCESSORIES', r3p: 'from €9', r3d: 'Ears, hats and coloured pods with magnets.',
  fq: 'Questions', fin1: 'Your next trip, in good company.', ft1: 'A Hyperfocus project. Made in Spain.', ft2: 'Legal notice', ft3: 'Privacy', ft4: 'Cookies', ft5: 'Contact', mk: 'Mock-up: forms don’t send yet'
};

// Viaje nocturno: cada parada entra en un tramo del scroll (at)
export const TRIP = [
  { at: .04, f: 'contento', km: 0, v: 0, h: '19:02', who: 'milo', q: { es: 'Buenas noches. Casa de tu madre, unos 40 minutos.', en: 'Good evening. Your mum’s place, about 40 minutes.' } },
  { at: .16, f: 'habla', km: 6, v: 92, h: '19:08', who: 'inc', from: 'Marta', q: { es: '¿A qué hora llegas?', en: 'What time are you arriving?' } },
  { at: .24, f: 'habla', km: 6, v: 94, h: '19:08', who: 'milo', q: { es: 'Te escribe Marta: ¿a qué hora llegas? ¿Le contesto?', en: 'Marta asks what time you’re arriving. Shall I reply?' } },
  { at: .32, f: 'escucha', km: 7, v: 95, h: '19:09', who: 'you', q: { es: 'Dile que a las siete y cuarenta.', en: 'Tell her twenty to eight.' } },
  { at: .40, f: 'contento', km: 7, v: 95, h: '19:09', who: 'milo', q: { es: 'Enviado.', en: 'Sent.' } },
  { at: .52, f: 'aviso', km: 18, v: 104, warn: 1, h: '19:16', who: 'milo', q: { es: 'Radar fijo en 500 metros. Límite, 90.', en: 'Fixed speed camera in 500 metres. Limit, 90.' } },
  { at: .64, f: 'aviso', km: 26, v: 88, warn: 1, h: '19:21', who: 'milo', q: { es: 'El coche marca un aviso de motor. Lo apunto para el taller.', en: 'The car shows an engine warning. I’ve noted it for the garage.' } },
  { at: .76, f: 'piensa', km: 31, v: 90, h: '19:25', who: 'milo', q: { es: 'Llevas el depósito al 12 %. Hay una gasolinera en 4 km.', en: 'Fuel at 12 %. There’s a petrol station in 4 km.' } },
  { at: .88, f: 'contento', km: 38, v: 0, h: '19:39', who: 'milo', q: { es: 'Llegamos. Un minuto antes de lo que le dijiste a Marta.', en: 'We’re here. One minute before what you told Marta.' } },
];

Object.assign(EN, {
  v1: 'A night drive with Milo', v2: 'Scroll and drive. Milo does the rest.', you: 'You',
  hi1: 'Tell Milo your name.', hi2: 'It will greet you on its screen. No strings attached.', hi3: 'Your name', hi4: 'Say hi',
  drag: 'Drag to turn it', hov: 'Hover over a part', km: 'km', sticky: 'Reserve for €1',
  sh1: 'Tell a friend', sh2: 'Share your link with whoever drives with you.', sh3: 'Copy link', sh4: 'Copied',
});
