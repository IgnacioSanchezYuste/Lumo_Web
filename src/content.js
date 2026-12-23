// Textos variables en pares [español, inglés].
// Todo lo que se afirma aquí sale de Hyper_Pilot: docs/arquitectura.md, family.py, tools.py y phrases.py.
export const names = { milo: ['Milo', 'Milo'], portatil: ['Milo Portátil', 'Milo Portable'] }

export const greeting = ['¿Adónde vamos hoy?', 'Where are we headed today?']
export const heard = ['Escuchando…', 'Listening…']
export const asks = [
  [
    ['Llévame a casa', 'Take me home'],
    ['Ruta a casa. Veintidós minutos.', 'Route home. Twenty-two minutes.'],
  ],
  [
    ['¿Quién me ha escrito?', 'Who messaged me?'],
    ['Ana: «¿Traes las llaves?». ¿Le contesto?', 'Ana: “Got the keys?” Shall I reply?'],
  ],
  [
    ['¿Dónde echo gasolina barata?', 'Where can I get cheap petrol?'],
    ['Hay una abierta a dos kilómetros. ¿Te llevo?', 'There’s one open two kilometres away. Shall I take you?'],
  ],
  [
    ['¿Qué tengo esta tarde?', 'What’s on this afternoon?'],
    ['A las seis tienes pádel.', 'You have padel at six.'],
  ],
  [
    ['Cállate un rato', 'Be quiet for a bit'],
    ['Vale. Aquí estoy.', 'Okay. I’m here.'],
  ],
]
export const extras = {
  none: ['Sin accesorios', 'No extras'],
  oreja: ['Orejas', 'Ears'],
  gorro: ['Gorro', 'Hat'],
}

// Hora, cara, título y texto. Cada momento oscurece un poco más el paisaje.
export const trip = [
  [
    '19:40',
    'escucha',
    ['«Llévame a casa»', '“Take me home”'],
    [
      'Pulsas el botón naranja y lo dices. Milo pone la ruta en Google Maps.',
      'Press the orange button and say it. Milo starts the route in Google Maps.',
    ],
  ],
  [
    '19:46',
    'habla',
    ['«Ana: ¿Traes pan?»', '“Ana: Can you bring bread?”'],
    [
      'Milo te lo lee. Le dictas la respuesta, la repite y no la envía hasta que dices que sí.',
      'Milo reads it out. You dictate a reply, Milo repeats it and only sends it once you say yes.',
    ],
  ],
  [
    '19:58',
    'aviso',
    ['«Carretera cortada más adelante»', '“Road closed ahead”'],
    [
      'Te lo dice antes de que llegues, con los datos de la DGT.',
      'You hear about it before you get there, using Spanish traffic authority data.',
    ],
  ],
  [
    '20:09',
    'contento',
    ['«No te dejes la mochila»', '“Don’t leave your backpack behind”'],
    [
      'Has llegado a casa. Y te recuerda lo que siempre se queda en el asiento.',
      'You’re home. And Milo reminds you of the thing you always leave on the seat.',
    ],
  ],
]
export const endings = {
  milo: ['Milo se queda en su base.', 'Milo stays on its base.'],
  portatil: ['Quitas el Portátil y la base se queda.', 'Lift off the Portable and the base stays.'],
}

// Cara, título, frase y lo que diría Milo.
export const alerts = [
  [
    'aviso',
    ['Radares y cortes', 'Speed cameras and closures'],
    [
      'Radares fijos y de tramo, balizas V16 y cortes. Datos oficiales de la DGT, solo en España.',
      'Fixed and average-speed cameras, V16 beacons and closures. Official data, Spain only.',
    ],
    ['Radar fijo en un kilómetro.', 'Fixed speed camera in one kilometre.'],
  ],
  [
    'habla',
    ['Gasolina que compensa', 'Fuel worth the detour'],
    [
      'Las que están abiertas y salen a cuenta, sumando lo que gastas en ir. También cargadores.',
      'Stations that are open and worth it, counting what it costs to get there. Chargers too.',
    ],
    ['La de al lado sale igual. Quédate con esa.', 'The nearest one works out the same. Go with that.'],
  ],
  [
    'habla',
    ['Un descanso a tiempo', 'A well-timed break'],
    [
      'Cada dos horas te propone parar. Con lector OBD, avisa si puede haber hielo o no te llega el depósito.',
      'Suggests a stop every two hours. With an OBD reader, it warns of possible ice or not enough fuel.',
    ],
    [
      'Llevamos dos horas. ¿Paramos a estirar las piernas?',
      'That’s two hours. Shall we stop and stretch our legs?',
    ],
  ],
  [
    'aviso',
    ['Averías, en cristiano', 'Faults in plain words'],
    [
      'Te cuenta qué significa el aviso del coche, sin tecnicismos. Necesita lector OBD.',
      'Tells you what the car’s warning means, no jargon. Needs an OBD reader.',
    ],
    ['El coche marca un aviso. Que lo mire un taller.', 'The car reports something. Have a garage look at it.'],
  ],
  [
    'contento',
    ['«Cuando llegue a casa…»', '“When I get home…”'],
    [
      'Pídele un recado para cuando llegues a un sitio guardado o salgas de él.',
      'Ask for a reminder for when you reach a saved place, or leave it.',
    ],
    ['Me pediste que te recordara: sacar la basura.', 'You asked me to remind you: take the bins out.'],
  ],
  [
    'sorpresa',
    ['Ya han llegado', 'They’ve arrived'],
    [
      'Tu familia recibe un aviso en el móvil cuando el coche llega a un sitio guardado o sale de él.',
      'Your family gets a phone alert when the car reaches or leaves a saved place.',
    ],
    ['El Golf ha llegado a Casa.', 'El Golf arrived at Home.'],
  ],
]

// Comparativa: fila, Milo y Portátil.
export const compare = [
  [
    ['Forma', 'Shape'],
    ['Cabeza redonda con cápsulas a los lados', 'Round head with side pods'],
    ['Disco fino con base', 'Slim disc with a base'],
  ],
  [
    ['Altura con base', 'Height with base'],
    ['80,6 mm', '80.6 mm'],
    ['84,4 mm', '84.4 mm'],
  ],
  [
    ['Cuerpo', 'Body'],
    ['Ø 58 × 34,9 mm', 'Ø 58 × 34.9 mm'],
    ['Ø 58 × 21 mm', 'Ø 58 × 21 mm'],
  ],
  [
    ['Base', 'Base'],
    ['50 × 42 mm', '50 × 42 mm'],
    ['50 × 44 mm', '50 × 44 mm'],
  ],
  [
    ['Sin la base', 'Without the base'],
    ['No se separa', 'Doesn’t come off'],
    [
      'Con cable USB-C, en un soporte magnético (en pruebas)',
      'With a USB-C cable, on a magnetic mount (being tested)',
    ],
  ],
  [
    ['Accesorios', 'Accessories'],
    ['Orejas o gorro', 'Ears or a hat'],
    ['Ninguno por ahora', 'None for now'],
  ],
]
export const views = { frente: ['Frente', 'Front'], perfil: ['Perfil', 'Side'], detras: ['Detrás', 'Rear'] }

// Por dentro: nombre, para qué sirve y etiqueta sobre la pieza.
const button = [
  ['El botón', 'The button'],
  [
    'Púlsalo y habla. No escucha hasta que tú quieres. Si Milo te pregunta algo, te deja unos segundos para contestar.',
    'Press it and talk. It doesn’t listen until you want it to. If Milo asks you something, you get a few seconds to answer.',
  ],
  'tapa_boton',
]
const face = [
  ['La cara', 'The face'],
  [
    'Para saber que Milo está contigo. No hace falta mirarla: lo importante te lo dice con la voz.',
    'So you know Milo is with you. No need to look: anything important is said out loud.',
  ],
  'pantalla',
]
const gps = [
  ['El GPS', 'The GPS'],
  [
    'Milo sabe por dónde vas sin usar el GPS del móvil. De aquí salen los avisos y tus viajes.',
    'Milo knows where you are without using your phone’s GPS. Your alerts and trips start here.',
  ],
  'antena',
]
export const steps = {
  milo: [
    button,
    face,
    gps,
    [
      ['La base', 'The base'],
      [
        'Sujeta a Milo en el salpicadero y le da corriente por USB-C.',
        'It holds Milo on the dashboard and powers it over USB-C.',
      ],
      'base',
    ],
  ],
  portatil: [
    button,
    face,
    gps,
    [
      ['La base', 'The base'],
      [
        'Le da corriente por USB-C. Al aparcar, te llevas el Portátil y ella se queda en el coche.',
        'It powers the Portable over USB-C. When you park, you take the Portable and the base stays in the car.',
      ],
      'base',
    ],
  ],
}

// Límites y conversación: PLANS en family.py y companion_only en tools.py.
export const plans = [
  [
    ['Individual', 'Individual'],
    ['5,99 €', '€5.99'],
    ['al mes', 'per month'],
    ['Si el coche lo llevas tú.', 'If you’re the one who drives.'],
    [
      ['1 persona y 1 coche', '1 person and 1 car'],
      ['Rutas, mensajes, agenda y música por voz', 'Directions, messages, calendar and music by voice'],
      ['Avisos de carretera, gasolineras y cargadores', 'Road alerts, petrol stations and chargers'],
      ['Tus viajes y gastos, en la app', 'Your trips and expenses in the app'],
    ],
  ],
  [
    ['Familia', 'Family'],
    ['20 €', '€20'],
    ['al mes por grupo', 'per month per group'],
    ['Si en casa hay más de un conductor.', 'If there’s more than one driver at home.'],
    [
      ['Hasta 4 personas y 2 coches', 'Up to 4 people and 2 cars'],
      ['Lo de Individual, para todos', 'Everything in Individual, for everyone'],
      ['Mapa compartido y avisos al llegar o salir', 'Shared map and arrival or departure alerts'],
      ['Recados de un coche a otro', 'Messages from one car to another'],
    ],
  ],
  [
    ['Familia + conversación', 'Family + conversation'],
    ['40 €', '€40'],
    ['al mes por grupo', 'per month per group'],
    ['Si además te apetece charlar por el camino.', 'If you also fancy a chat on the way.'],
    [
      ['Hasta 4 personas y 2 coches', 'Up to 4 people and 2 cars'],
      ['Todo lo de Familia', 'Everything in Family'],
      ['Milo charla y propone juegos de voz', 'Milo chats and suggests voice games'],
      ['Recuerda tus gustos. Los ves y los borras tú', 'Remembers what you like. You can see and delete it'],
    ],
  ],
]

export const faq = [
  [
    ['¿Funciona con iPhone?', 'Does it work with iPhone?'],
    [
      'De momento, no. Necesitas un móvil con Android 12 o superior.',
      'Not for now. You need a phone with Android 12 or later.',
    ],
  ],
  [
    ['¿Vale para mi coche?', 'Will it work in my car?'],
    [
      'Necesitas corriente USB-C en el coche y tener el móvil conectado al audio por Bluetooth o Android Auto. Aún no hemos probado los modelos actuales en un coche, así que no tenemos una lista de coches compatibles.',
      'You need USB-C power in the car and your phone connected to the car audio via Bluetooth or Android Auto. We haven’t tested the current models in a car yet, so there’s no list of compatible cars.',
    ],
  ],
  [
    ['¿Cuánto costará y cuándo sale?', 'How much will it cost and when is it out?'],
    [
      'Aún por decidir. Antes queremos montar los dos prototipos y probarlos en el coche.',
      'Still to be decided. First we want to build both prototypes and test them in the car.',
    ],
  ],
  [
    ['¿Está siempre escuchando?', 'Is it always listening?'],
    [
      'No. Escucha cuando pulsas el botón. Si Milo te pregunta algo, abre el micrófono unos segundos para que contestes y lo cierra.',
      'No. It listens when you press the button. If Milo asks you something, it opens the microphone for a few seconds so you can answer, then closes it.',
    ],
  ],
  [
    ['¿Por dónde se oye?', 'Where does the sound come out?'],
    [
      'Por los altavoces del coche, a través del móvil. Milo no lleva altavoz.',
      'Through the car speakers, via your phone. Milo has no speaker of its own.',
    ],
  ],
  [
    ['¿Funciona sin internet?', 'Does it work without internet?'],
    [
      'La voz y los avisos de carretera necesitan conexión. Sin ella, en la app ves lo último guardado, y los viajes y gastos se envían cuando vuelve.',
      'Voice and road alerts need a connection. Without one, the app shows the last saved data, and trips and expenses are sent when it’s back.',
    ],
  ],
  [
    ['¿Tiene batería?', 'Does it have a battery?'],
    [
      'No, ninguno de los dos. Funcionan con la corriente del coche. Sin corriente, se apagan y no siguen la ubicación.',
      'No, neither model does. They run on power from the car. Without it, they switch off and stop tracking location.',
    ],
  ],
  [
    ['¿Necesito un lector OBD?', 'Do I need an OBD reader?'],
    [
      'El lector OBD va aparte si quieres datos del motor. Aún no hemos decidido si vendrá en la caja. Los datos que se pueden leer dependen del coche y del lector.',
      'An OBD reader is separate, if you want engine data. We haven’t decided whether it will come in the box. The data you can read depends on the car and the reader.',
    ],
  ],
  [
    ['¿Funciona fuera de España?', 'Does it work outside Spain?'],
    [
      'Los radares, los cortes, los precios de la gasolina y los cargadores salen de datos oficiales de España. Fuera no los tendrás.',
      'Speed cameras, closures, fuel prices and chargers come from official Spanish data. You won’t have them abroad.',
    ],
  ],
  [
    ['¿Qué ve mi familia?', 'What can my family see?'],
    [
      'En los planes de Familia, el grupo ve dónde están los coches, los viajes y los avisos. Tú decides a quién invitas.',
      'On the Family plans, the group sees where the cars are, the trips and the alerts. You choose who to invite.',
    ],
  ],
  [
    ['¿Cuánto se guardan mis viajes?', 'How long are my trips kept?'],
    [
      'El recorrido en el mapa, 12 meses. Después queda solo el resumen de cada viaje.',
      'The route on the map, 12 months. After that, only a summary of each trip remains.',
    ],
  ],
  [
    ['¿Cómo se tratan mis datos?', 'How is my data handled?'],
    [
      'La voz y las peticiones pasan por servicios externos para entenderte y contestarte. La ubicación, los viajes y los datos del coche van a nuestro servidor. En Familia, la ubicación se comparte con el grupo. Puedes borrar tu cuenta desde los ajustes de la app.',
      'Voice and requests go through external services that understand and answer you. Location, trips and car data go to our server. On Family, location is shared with the group. You can delete your account in the app settings.',
    ],
  ],
]

// «¿Me sirve?»: pregunta y qué pasa si la respuesta es no.
export const fits = [
  [
    ['¿Tu móvil tiene Android 12 o superior?', 'Is your phone on Android 12 or later?'],
    ['Con iPhone o un Android más antiguo, de momento no.', 'With an iPhone or an older Android, not for now.'],
  ],
  [
    ['¿Tu móvil se oye por los altavoces del coche?', 'Does your phone play through the car speakers?'],
    [
      'Milo no lleva altavoz. Necesita que el móvil suene en el coche, por Bluetooth o Android Auto.',
      'Milo has no speaker. Your phone needs to play in the car, via Bluetooth or Android Auto.',
    ],
  ],
  [
    ['¿Tienes corriente USB-C en el coche?', 'Is there USB-C power in the car?'],
    ['Milo no tiene batería. Sin corriente USB-C no se enciende.', 'Milo has no battery. Without USB-C power it won’t turn on.'],
  ],
]
export const fitsYes = [
  'Tienes lo que hace falta. Aún tenemos que probar Milo en coches de verdad.',
  'You have what it takes. We still need to test Milo in real cars.',
]

// Portada: la luz de fuera. El salpicadero es siempre negro.
export const lights = {
  day: ['de día', 'day'],
  night: ['de noche', 'night'],
  rain: ['con lluvia', 'rain'],
}

// Ideas para después. Todo en condicional: no están hechas ni prometidas.
export const ideas = [
  [
    './cam.webp',
    ['Una dashcam de Milo', 'A Milo dashcam'],
    [
      'Una cámara para el parabrisas, conectada con la app. Si tú le das permiso, tu familia vería la carretera en directo. Antes hay que probarla y resolver la parte legal.',
      'A windscreen camera connected to the app. With your permission, your family would see the road live. First we need to test it and sort out the legal side.',
    ],
  ],
  [
    './vistas/portatil-montado.webp',
    ['Milo fuera del coche', 'Milo out of the car'],
    [
      'Con una batería, el Portátil seguiría encendido al sacarlo del coche. Y tendría cosas que hacer también fuera.',
      'With a battery, the Portable would stay on when you take it out of the car. And it would have things to do out there too.',
    ],
  ],
]
