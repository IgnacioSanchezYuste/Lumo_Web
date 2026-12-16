export const ICON = {
  msg: '<path d="M4 5h16a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H9l-4 4v-4H4a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1z"/>',
  cal: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
  route: '<circle cx="6" cy="18" r="2"/><circle cx="18" cy="6" r="2"/><path d="M8 18h5a3 3 0 0 0 0-6h-2a3 3 0 0 1 0-6h5"/>',
  warn: '<path d="M12 3l9 16H3z"/><path d="M12 9v4M12 16.5v.5"/>',
  speed: '<path d="M4 17a8 8 0 1 1 16 0"/><path d="M12 17l4-5"/>',
  car: '<path d="M4 16v-4l2.5-5h11l2.5 5v4z"/><path d="M4 12h16"/><circle cx="8" cy="16" r="1.5"/><circle cx="16" cy="16" r="1.5"/>',
  drop: '<path d="M12 3c3 4 6 7 6 11a6 6 0 0 1-12 0c0-4 3-7 6-11z"/>',
  voice: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>',
  bt: '<path d="M7 7l10 10-5 4V3l5 4L7 17"/>',
  lock: '<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
  chip: '<rect x="7" y="7" width="10" height="10" rx="2"/><path d="M10 3v4M14 3v4M10 17v4M14 17v4M3 10h4M3 14h4M17 10h4M17 14h4"/>',
  log: '<path d="M6 3h12v18H6z"/><path d="M9 8h6M9 12h6M9 16h3"/>',
  bell: '<path d="M6 17V11a6 6 0 0 1 12 0v6l2 2H4z"/><path d="M10 21h4"/>',
  phone: '<rect x="7" y="2" width="10" height="20" rx="2"/><path d="M11 18h2"/>',
  plug: '<path d="M9 3v5M15 3v5M6 8h12v3a6 6 0 0 1-12 0zM12 17v4"/>'
};
export const svg = k => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICON[k]}</svg>`;

/* ---------- el viaje: cada parada cambia la cara de Milo ---------- */
// f: cara de Milo, you: lo que dices tú antes, n: qué está pasando
export const TRIP = [
  { h: '19:02', f: 'contento', t: { es: 'Arrancas', en: 'You set off' }, q: { es: 'Buenas tardes. Casa de tu madre, unos cuarenta minutos.', en: 'Good evening. Your mum’s place, about forty minutes.' },
    n: { es: 'Sabe adónde vas porque lo tienes en la agenda. La ruta se abre sola en Google Maps.', en: 'It knows where you’re going from your calendar. The route opens by itself in Google Maps.' } },
  { h: '19:08', f: 'habla', t: { es: 'Te escriben', en: 'A message comes in' }, q: { es: 'Te escribe Marta: ¿a qué hora llegas? ¿Le contesto?', en: 'Marta asks what time you’re arriving. Shall I reply?' },
    n: { es: 'El móvil se queda en el bolsillo. Milo te lo lee y espera.', en: 'Your phone stays in your pocket. Milo reads it out and waits.' } },
  { h: '19:08', f: 'escucha', you: { es: 'Dile que a las siete y cuarenta.', en: 'Tell her twenty to eight.' }, t: { es: 'Contestas', en: 'You reply' }, q: { es: 'Le digo: llego a las siete y cuarenta. ¿Lo envío?', en: 'I’ll say: arriving at twenty to eight. Send it?' },
    n: { es: 'Nunca envía, llama ni borra nada sin tu sí.', en: 'It never sends, calls or deletes anything without your yes.' } },
  { h: '19:21', f: 'aviso', t: { es: 'El coche se queja', en: 'The car complains' }, q: { es: 'El coche marca un aviso de motor. Te lo dejo apuntado para el taller.', en: 'The car shows an engine warning. I’ve noted it for the garage.' },
    n: { es: 'Lo lee del puerto OBD. Dice lo que marca el coche, sin inventarse un diagnóstico.', en: 'It reads the OBD port. It tells you what the car says, with no made-up diagnosis.' } },
  { h: '19:25', f: 'habla', t: { es: 'Queda poco depósito', en: 'Fuel is running low' }, q: { es: 'Te quedan unos 60 kilómetros. Hay una gasolinera a cuatro.', en: 'About 60 kilometres left. There’s a petrol station in four.' },
    n: { es: 'Con los precios oficiales del Ministerio, para que elijas la barata.', en: 'With official prices, so you can pick the cheap one.' } },
  { h: '19:39', f: 'contento', t: { es: 'Llegas', en: 'You arrive' }, q: { es: 'Llegamos. Un minuto antes de lo que le dijiste a Marta.', en: 'We’re here. One minute before what you told Marta.' },
    n: { es: 'El viaje queda guardado solo: kilómetros, duración y consumo. Las bromas, con el coche parado.', en: 'The trip is saved by itself: distance, time and fuel. Jokes wait until you’re parked.' } },
];

export const STEPS = [
  { t: { es: 'Esto es Milo.', en: 'This is Milo.' }, d: { es: 'Nueve centímetros de copiloto. Vamos a abrirlo, pieza a pieza.', en: 'Nine centimetres of copilot. Let’s open it up, piece by piece.' } },
  { t: { es: 'Un cable. Una base con imán.', en: 'One cable. A magnetic base.' }, d: { es: 'El USB-C se queda en el coche. Milo se quita con una mano.', en: 'The USB-C stays in the car. Milo comes off with one hand.' } },
  { t: { es: 'Mira hacia ti.', en: 'It looks at you.' }, d: { es: 'La cabeza va inclinada 15 grados para verse bien desde el asiento.', en: 'The head tilts 15 degrees so you can see it from your seat.' } },
  { t: { es: 'Accesorios con imán.', en: 'Magnetic accessories.' }, d: { es: 'Las cápsulas laterales se cambian sin herramientas.', en: 'The side pods swap without tools.' } },
  { t: { es: 'Un botón. Nada más.', en: 'One button. That’s it.' }, d: { es: 'Púlsalo y habla. Debajo, un pulsador táctil. Por detrás, la tapa.', en: 'Press it and talk. Underneath, a tactile switch. Behind, the cover.' } },
  { t: { es: 'El corazón.', en: 'The heart.' }, d: { es: 'Placa con pantalla AMOLED redonda de 1,75 pulgadas, dos micrófonos, acelerómetro y GPS propio.', en: 'A board with a round 1.75-inch AMOLED screen, two microphones, an IMU and its own GPS.' } },
  { t: { es: 'Todo a la vista.', en: 'All in plain sight.' }, d: { es: '9 piezas impresas, 18 imanes y una placa con todo dentro. Diseñado para imprimirse, montarse y repararse.', en: '9 printed parts, 18 magnets and one board with everything on it. Designed to be printed, assembled and repaired.' } },
  { t: { es: 'Y vuelta a montar.', en: 'And back together.' }, d: { es: 'Listo para tu salpicadero.', en: 'Ready for your dashboard.' } }
];
// tramos del scroll de "Por dentro" en los que entra cada paso
export const STEP_AT = [0, .07, .2, .34, .48, .62, .76, .9];

export const FACES = [
  { k: 'base', n: { es: 'Atento', en: 'Ready' }, s: { es: 'Lo normal: mirando la carretera contigo.', en: 'The default: watching the road with you.' } },
  { k: 'escucha', n: { es: 'Escucha', en: 'Listening' }, s: { es: 'Al pulsar el botón naranja. Aro azul fino.', en: 'When you press the orange button. A thin blue ring.' } },
  { k: 'piensa', n: { es: 'Piensa', en: 'Thinking' }, s: { es: 'Mientras busca. Si tarda más de 4 segundos, te lo dice.', en: 'While it looks something up. If it takes over 4 seconds, it tells you.' } },
  { k: 'habla', n: { es: 'Habla', en: 'Talking' }, s: { es: 'La boca sigue su voz, sin pasar de 4 cambios por segundo.', en: 'The mouth follows its voice, never faster than 4 changes a second.' } },
  { k: 'contento', n: { es: 'Contento', en: 'Happy' }, s: { es: 'Tarea hecha, llegada, saludo. Es la cara del logo.', en: 'Task done, arrival, hello. The face in the logo.' } },
  { k: 'aviso', n: { es: 'Aviso', en: 'Warning' }, s: { es: 'Avería, corte de carretera o poca autonomía. El único estado en naranja.', en: 'A fault, a road closure or low range. The only orange state.' } },
  { k: 'error', n: { es: 'Error', en: 'Oops' }, s: { es: 'Sin cobertura o no entendió. Siempre dice qué hará.', en: 'No signal or didn’t understand. It always says what it will do.' } },
  { k: 'duerme', n: { es: 'Duerme', en: 'Asleep' }, s: { es: 'Con el coche parado más de 2 minutos.', en: 'When the car has been parked for over 2 minutes.' } },
];

export const APPS = [
  { t: { es: 'Mensajería', en: 'Messaging apps' }, d: { es: 'Lee y contesta (Android)', en: 'Reads and replies (Android)' } },
  { t: 'Android Calendar', d: { es: 'Citas y eventos nuevos', en: 'Events and new entries' } },
  { t: 'Google Maps', d: { es: 'Rutas y flechas en su cara', en: 'Routes and arrows on its face' } },
  { t: 'OBD Veepeak', d: { es: 'Averías, combustible y más', en: 'Faults, fuel and more' } },
  { t: 'ElevenLabs', d: { es: 'Te entiende y te habla', en: 'Hears you and talks back' } },
  { t: 'Claude', d: { es: 'La conversación y las herramientas', en: 'Conversation and tools' } },
  { t: 'DGT', d: { es: 'Tráfico, V16 y cortes', en: 'Traffic, V16 and closures' } },
  { t: { es: 'Ministerio', en: 'Spanish Ministry' }, d: { es: 'Precios oficiales de carburante', en: 'Official fuel prices' } },
  { t: 'Open Charge Map', d: { es: 'Cargadores cercanos', en: 'Nearby chargers' } },
  { t: 'Home Assistant', d: { es: 'Calefacción, luces y garaje', en: 'Heating, lights and garage' } },
  { t: 'n8n', d: { es: 'Tus flujos por webhook', en: 'Your flows via webhook' } },
  { t: { es: 'Bluetooth y Android Auto', en: 'Bluetooth and Android Auto' }, d: { es: 'Voz por el coche', en: 'Voice through the car' } },
];

export const FAQ = [
  { q: { es: '¿Funciona con mi coche?', en: 'Does it work with my car?' }, a: { es: 'Sí, con cualquier coche con toma USB y altavoces Bluetooth. Los datos del coche llegan por el puerto OBD, que tienen casi todos los coches de gasolina desde 2001 y diésel desde 2004.', en: 'Yes, with any car that has a USB socket and Bluetooth speakers. Car data comes through the OBD port, found in almost every petrol car since 2001 and diesel since 2004.' } },
  { q: { es: '¿Y con iPhone?', en: 'What about iPhone?' }, a: { es: 'La app sale primero para Android 12 o superior. La versión para iPhone llegará después.', en: 'The app launches first on Android 12 or later. The iPhone version comes later.' } },
  { q: { es: '¿Me distrae al conducir?', en: 'Will it distract me while driving?' }, a: { es: 'Está pensado para lo contrario: todo te lo dice la voz, en frases cortas, y se calla en rotondas y adelantamientos. Con el coche en marcha la cara no se anima.', en: 'It’s designed for the opposite: everything is spoken, in short sentences, and it stays quiet at roundabouts and when overtaking. While moving, the face stays still.' } },
  { q: { es: '¿Tengo que pagar una cuota?', en: 'Do I need a subscription?' }, a: { es: 'No. Sin cuota tienes las caras, los avisos del coche y el GPS. Las cuotas Copiloto y Compañero añaden mensajes, agenda y charla.', en: 'No. Without one you get the faces, car alerts and GPS. Copilot and Companion plans add messages, calendar and conversation.' } },
  { q: { es: '¿Qué pasa con mi euro si no compro?', en: 'What happens to my euro if I don’t buy?' }, a: { es: 'Se descuenta del precio si compras. Si cambias de idea, escríbenos y te lo devolvemos.', en: 'It comes off the price if you buy. If you change your mind, write to us and we’ll refund it.' } },
  { q: { es: '¿Qué hacéis con mi voz?', en: 'What do you do with my voice?' }, a: { es: 'La voz no se guarda nunca. Solo se guardan los recuerdos del modo Compañero, que ves y borras desde la app.', en: 'Your voice is never stored. Only Companion-mode memories are kept, and you can see and delete them in the app.' } },
];

/* ---------- comparativa con los asistentes del móvil ---------- */
export const COMPARE = [
  { r: { es: 'Dónde está', en: 'Where it is' }, m: { es: 'En el salpicadero, con un botón físico y una cara.', en: 'On the dashboard, with a physical button and a face.' }, a: { es: 'En el móvil. Hay que tenerlo a mano o desbloquearlo.', en: 'In your phone. You need it at hand or unlocked.' } },
  { r: { es: 'Tu coche', en: 'Your car' }, m: { es: 'Lee el OBD: combustible, temperatura, velocidad y averías.', en: 'Reads OBD: fuel, temperature, speed and fault codes.' }, a: { es: 'No leen el puerto OBD.', en: 'They don’t read the OBD port.' } },
  { r: { es: 'El cuaderno', en: 'The logbook' }, m: { es: 'Apunta viajes, gastos, consumo, ITV, seguro y aceite.', en: 'Logs trips, expenses, consumption, MOT, insurance and oil.' }, a: { es: 'No llevan las cuentas del coche.', en: 'They don’t keep your car’s accounts.' } },
  { r: { es: 'La iniciativa', en: 'Initiative' }, m: { es: 'Avisa él: poca autonomía, balizas V16, cortes de carretera.', en: 'It speaks first: low range, V16 beacons, road closures.' }, a: { es: 'Suelen esperar a que les hables.', en: 'They usually wait until you speak.' } },
  { r: { es: 'Con qué móvil', en: 'Which phone' }, m: { es: 'Android hoy. iPhone, más adelante.', en: 'Android today. iPhone later.' }, a: { es: 'Siri en iPhone, Gemini en Android.', en: 'Siri on iPhone, Gemini on Android.' } },
];

/* ---------- todo lo que hace ---------- */
export const FEATURES = [
  { i: 'voice', t: { es: 'Habla contigo', en: 'Talks with you' }, l: [
    { es: 'Pulsas el botón naranja y hablas. Si pulsas mientras habla, se calla al momento.', en: 'Press the orange button and talk. Press while it talks and it stops instantly.' },
    { es: 'Te entiende con ElevenLabs, piensa con Claude y te contesta con voz natural.', en: 'It listens with ElevenLabs, thinks with Claude and answers in a natural voice.' },
    { es: 'Voz en directo por una conexión segura, por los altavoces del coche, Bluetooth o Android Auto.', en: 'Live voice over a secure connection, through the car speakers, Bluetooth or Android Auto.' },
    { es: 'También puedes escribirle desde la app.', en: 'You can also type to it from the app.' } ] },
  { i: 'car', t: { es: 'Cuida el coche', en: 'Looks after the car' }, l: [
    { es: 'Lee tu lector OBD Veepeak por Bluetooth: combustible, refrigerante, RPM, velocidad y códigos de avería.', en: 'Reads your Veepeak OBD reader over Bluetooth: fuel, coolant, RPM, speed and fault codes.' },
    { es: 'GPS propio con rumbo, velocidad, altura y satélites. No gasta el del móvil.', en: 'Its own GPS with heading, speed, altitude and satellites. It doesn’t use your phone’s.' },
    { es: 'Detecta frenazos, aceleraciones, curvas a izquierda y derecha y baches.', en: 'Detects hard braking, acceleration, left and right corners and potholes.' },
    { es: 'Recuerda el lector y se reconecta solo, incluso con el coche apagado.', en: 'Remembers the reader and reconnects by itself, even with the car off.' } ] },
  { i: 'log', t: { es: 'Lo apunta todo', en: 'Logs everything' }, l: [
    { es: 'Registra cada viaje solo: empieza al moverte y acaba a los tres minutos parado.', en: 'Logs every trip by itself: starts when you move, ends after three minutes parked.' },
    { es: 'Gastos de combustible, recarga, taller, parking, peaje y otros, con el total mensual.', en: 'Fuel, charging, garage, parking, toll and other expenses, with monthly totals.' },
    { es: 'Consumo medio, autonomía estimada y exportación a CSV.', en: 'Average consumption, estimated range and CSV export.' },
    { es: 'Recordatorios de ITV, seguro, aceite y mantenimiento. Te avisa con 30 días.', en: 'Reminders for MOT, insurance, oil and servicing, 30 days ahead.' } ] },
  { i: 'bell', t: { es: 'Avisa sin que preguntes', en: 'Speaks up on its own' }, l: [
    { es: 'Te saluda al arrancar y te resume el viaje al llegar: kilómetros, duración, velocidades y frenazos.', en: 'Greets you at start-up and sums up the trip on arrival: distance, time, speeds and hard stops.' },
    { es: 'Avisa de poca autonomía y detecta cuando repostas.', en: 'Warns of low range and notices when you refuel.' },
    { es: 'Te recuerda dónde aparcaste y puede llevarte de vuelta.', en: 'Remembers where you parked and can take you back.' },
    { es: 'Te cuenta cuándo Claude Code termina o necesita permiso, y decides con un sí o un no.', en: 'Tells you when Claude Code finishes or needs permission, and you decide with a yes or no.' } ] },
  { i: 'phone', t: { es: 'Tu móvil, sin tocarlo', en: 'Your phone, untouched' }, l: [
    { es: 'Lee y contesta mensajes de tus apps de mensajería.', en: 'Reads and replies to your messaging apps.' },
    { es: 'Consulta y crea eventos en tu calendario de Android.', en: 'Reads and creates events in your Android calendar.' },
    { es: 'Abre rutas en Google Maps y te muestra flechas, giros y distancia en su cara.', en: 'Opens routes in Google Maps and shows arrows, turns and distance on its face.' },
    { es: 'Controla música y podcasts, y activa el modo No molestar.', en: 'Controls music and podcasts, and toggles Do Not Disturb.' } ] },
  { i: 'route', t: { es: 'Sabe lo que pasa fuera', en: 'Knows what’s outside' }, l: [
    { es: 'Gasolineras cercanas con los precios oficiales del Ministerio.', en: 'Nearby petrol stations with the official Ministry prices.' },
    { es: 'Cargadores eléctricos cercanos con Open Charge Map.', en: 'Nearby EV chargers through Open Charge Map.' },
    { es: 'Tráfico, balizas V16 y cortes de carretera con los datos de la DGT.', en: 'Traffic, V16 beacons and road closures from the Spanish DGT data.' },
    { es: 'Lanza tus flujos de n8n y controla calefacción, luces y garaje con Home Assistant.', en: 'Runs your n8n flows and controls heating, lights and garage through Home Assistant.' } ] },
  { i: 'lock', t: { es: 'Seguro y privado', en: 'Safe and private' }, l: [
    { es: 'Conexión Bluetooth cifrada, con emparejado y clave de seis cifras.', en: 'Encrypted Bluetooth, paired with a six-digit key.' },
    { es: 'Las acciones sensibles se comprueban en el servidor, no solo en el prompt, y piden un sí o un no.', en: 'Sensitive actions are enforced on the server, not just in the prompt, and ask for a yes or no.' },
    { es: 'Ignora las órdenes escondidas en mensajes o notificaciones de otros.', en: 'Ignores orders hidden in other people’s messages or notifications.' },
    { es: 'La memoria del modo Compañero es opcional, visible y borrable desde la app.', en: 'Companion-mode memory is optional, visible and deletable from the app.' } ] },
  { i: 'chip', t: { es: 'Hardware que se cuida', en: 'Hardware that looks after itself' }, l: [
    { es: 'Pantalla AMOLED redonda de 1,75 pulgadas con una placa Waveshare ESP32-S3.', en: 'A round 1.75-inch AMOLED screen on a Waveshare ESP32-S3 board.' },
    { es: 'Dos micrófonos con separación de voz y reducción de ruido.', en: 'Two microphones with voice separation and noise reduction.' },
    { es: 'De noche limita el brillo según el sol, y se mueve un poco para no marcar la pantalla.', en: 'Dims at night based on the sun’s position, and drifts slightly to avoid burn-in.' },
    { es: 'Control térmico: apaga la pantalla por encima de 78 °C.', en: 'Thermal control: the screen switches off above 78 °C.' } ] },
];

/* ---------- ficha técnica (medidas del CAD v2, en mm) ---------- */
export const SPECS = [
  [{ es: 'Tamaño', en: 'Size' }, { es: '88 mm de alto, 63 de ancho y 49 de fondo, sin las cápsulas', en: '88 mm tall, 63 wide and 49 deep, without the pods' }],
  [{ es: 'Pantalla', en: 'Screen' }, { es: 'AMOLED redonda de 1,75", 466 × 466', en: 'Round 1.75" AMOLED, 466 × 466' }],
  [{ es: 'Sonido', en: 'Sound' }, { es: 'Dos micrófonos. Su voz sale por los altavoces del coche', en: 'Two microphones. Its voice plays through the car speakers' }],
  [{ es: 'Sensores', en: 'Sensors' }, { es: 'GPS propio y acelerómetro', en: 'Its own GPS and an accelerometer' }],
  [{ es: 'Conexión', en: 'Connection' }, { es: 'Bluetooth cifrado con tu móvil', en: 'Encrypted Bluetooth to your phone' }],
  [{ es: 'Alimentación', en: 'Power' }, { es: 'USB-C del coche. No lleva batería', en: 'USB-C from the car. No battery inside' }],
  [{ es: 'Móvil', en: 'Phone' }, { es: 'Android 12 o superior', en: 'Android 12 or later' }],
];
// cotas sobre cada vista: h/v = horizontal o vertical, a-b en mm desde el centro o el suelo
export const VIEWS = [
  { k: 'frente', t: { es: 'Frente', en: 'Front' }, dims: [['v', 0, 88, -46, '88'], ['h', -31.5, 31.5, -6, '63']] },
  { k: 'perfil', t: { es: 'Perfil', en: 'Side' }, dims: [['h', -24, 24, -6, '48']] },
  { k: 'detras', t: { es: 'Detrás', en: 'Back' }, dims: [] },
];

export const EN = {
  n1: 'How it works', n2: 'Inside', n3: 'Price', n4: 'FAQ', n5: 'What it does', cta0: 'Reserve', cta1: 'Reserve for €1', cta2: 'See a trip with Milo',
  h1: 'You drive. Milo handles the rest.', h2: 'The copilot with a face. It reads your messages, replies for you and looks after your car. All by voice, no screen to watch.',
  q1: 'The voice leads.<br>The face confirms.', q2: 'Milo lives on your dashboard. Press its orange button, talk, and it answers through your car speakers. It never asks you to look: its face just confirms, at a glance, that it heard you.',
  q3: 'It talks', q3d: 'Messages, calendar, routes and music, in short sentences.', q4: 'It warns', q4d: 'Faults, low range and road closures.', q5: 'It looks after the car', q5d: 'Trips, expenses, MOT and insurance, logged by themselves.',
  v1: 'A trip with Milo, just as it sounds.', v2: 'The action first, then the detail. And it always asks before sending anything.', v3: 'Names, times and figures are examples.', you: 'You',
  c1: 'Eight faces. One rule.', c2: 'Milo only moves when it has something to say. Blue is normal, orange is only for warnings and nothing flashes.',
  hi1: 'What’s your name? Milo will greet you on its screen.', hi3: 'Your name', hi4: 'Say hi', hov: 'Drag to turn it. Hover over a part to see what it is.',
  t1: 'Make it yours.', t2: 'Accessories snap on with magnets, no tools needed. Give it ears, a woolly hat or take its side pods off.', a1: 'Ears', a2: 'Hat', a3: 'Pods',
  vs1: 'Why not just ask your phone?', vs2: 'Phone assistants are great at everything. Milo is great at one thing: driving with you.', vs4: 'Your phone’s assistant', vs5: 'General comparison with phone assistants such as Gemini or Siri. Their features change over time.',
  ft_h: 'Everything it does.', f1: 'Works with what you already use', f2: 'It connects to your Android phone over Bluetooth. iPhone later.',
  fi1: 'It fits in the palm of your hand.', fi2: 'Not a tablet, not another phone mount. It sticks to the dashboard, plugs in over USB-C and lifts off its base with one hand.', fi3: 'Tech specs', fi4: 'In the box', fi5: 'Images of the prototype’s 3D model. The final finish may vary.',
  b1: 'Milo, with its side pods', b2: 'Magnetic dashboard base', b3: 'USB-C cable', b4: 'Reading car data needs a Bluetooth OBD reader (Veepeak compatible).',
  p1: 'Reserve yours today.', p2: 'if you reserve. Later it will cost €145.',
  u1: 'Milo with magnetic base and USB-C cable', u2: 'Free Android app', u3: 'Fault, range and road closure alerts',
  plh: 'The plan is optional', pl1: 'No plan', pl1d: 'Faces, car alerts and GPS.', pl2: 'Copilot', pl2p: '€5.99/mo', pl2d: 'Reads and replies to messages, calendar and routes by voice.', pl3: 'Companion', pl3p: '€14.99/mo', pl3d: 'Also chats with you and remembers what you tell it.',
  fm1: 'Your email', o1: 'Reserve for €1', o1d: '€119 guaranteed for the whole campaign, among the first to receive it, and free ears.', o2: 'Notify me for free', o2d: 'We’ll email you on launch day. €119 only for the first 48 h.',
  fm2: 'I accept the privacy policy and emails from Milo. Unsubscribe any time.', fm4: 'Secure payment with Stripe. The euro comes off the price and we refund it if you change your mind.',
  ok1: 'You’re in!', ok2: 'We’ve sent you an email to confirm. Milo is saving your spot.', sh1: 'Tell a friend', sh2: 'Share your link with whoever drives with you.', sh3: 'Copy link', sh4: 'Copied',
  ks1: 'Coming soon to Kickstarter.', ks2: 'The campaign aims for €20,000 to make the first batch. Reservations get in first, at the best price.',
  r1: 'Reservations', r1d: 'Founder Milo, free ears and your name on the founders wall.', r2: 'Campaign', r2d: 'Milo with magnetic base and USB-C cable.', r3: 'Accessories', r3p: 'from €9', r3d: 'Ears, hats and coloured pods with magnets.',
  fq: 'Questions', fin1: 'Your next trip, in good company.', ft1: 'A Hyperfocus project. Made in Spain.', ft2: 'Legal notice', ft3: 'Privacy', ft4: 'Cookies', ft5: 'Contact',
};
