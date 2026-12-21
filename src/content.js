export const names = { milo: ['Milo', 'Milo'], portatil: ['Milo Portátil', 'Milo Portable'] }
export const pitch = {
  milo: ['Un sitio para Milo en tu salpicadero', 'A place for Milo on your dashboard'],
  portatil: ['Aparcas. Lo retiras. Te lo llevas.', 'Park. Lift it off. Take it with you.'],
}
export const trip = [
  [
    '08:10',
    'base',
    ['«Llévame al trabajo»', '“Take me to work”'],
    [
      'Pulsas el botón naranja. Milo busca la ruta al destino que guardaste como Trabajo.',
      'Press the orange button. Milo finds a route to the place you saved as Work.',
    ],
  ],
  [
    '08:16',
    'escucha',
    ['«¿Traes las llaves?»', '“Got the keys?”'],
    [
      'Llega un mensaje de Ana. Dictas «Sí, las llevo». Milo te lee la respuesta y espera tu confirmación para enviarla.',
      'Ana sends a message. You dictate “Yes, I have them.” Milo reads it back and waits for you to confirm before sending.',
    ],
  ],
  [
    '08:24',
    'aviso',
    ['Obras en la avenida', 'Roadworks ahead'],
    [
      'Milo te avisa de un corte en el recorrido según la información de tráfico disponible.',
      'Milo flags a closure on your route using available traffic information.',
    ],
  ],
  [
    '08:38',
    'contento',
    ['Viaje guardado', 'Trip saved'],
    [
      'Aparcas. El trayecto aparece en el historial del móvil.',
      'You park. The trip appears in your phone’s history.',
    ],
  ],
]
export const media = [
  ['ambos', ['Mapa', 'Map'], ['El Golf y La Furgo en Madrid.', 'El Golf and La Furgo in Madrid.']],
  [
    'detalle',
    ['Viaje', 'Trip'],
    ['Un recorrido de 14,1 km en 23 minutos.', 'A 14.1 km drive in 23 minutes.'],
  ],
  [
    'ficha',
    ['El Golf', 'El Golf'],
    [
      'Velocidad, revoluciones, combustible y temperatura del motor.',
      'Speed, RPM, fuel level and engine temperature.',
    ],
  ],
  [
    'mapa',
    ['Ver vídeo', 'Watch video'],
    ['Del mapa a los datos de El Golf en la app.', 'From the map to El Golf’s live readings in the app.'],
  ],
]
export const faces = {
  base: ['Hola', 'Hello'],
  escucha: ['Escucho', 'Listening'],
  piensa: ['Pienso', 'Thinking'],
  habla: ['Hablo', 'Talking'],
  contento: ['Feliz', 'Happy'],
  aviso: ['Aviso', 'Alert'],
  error: ['Error', 'Error'],
  duerme: ['Duermo', 'Sleeping'],
}
export const extras = {
  none: ['Sin accesorios', 'No extras'],
  oreja: ['Orejas', 'Ears'],
  gorro: ['Gorro', 'Hat'],
}
export const responses = {
  base: ['¿Adónde vamos hoy?', 'Where are we headed today?'],
  escucha: ['Te escucho. ¿Qué necesitas?', 'I’m listening. What do you need?'],
  piensa: ['Un momento, estoy buscando la ruta…', 'One moment, I’m finding the route…'],
  habla: ['¿Quieres que lea la respuesta?', 'Shall I read the reply back?'],
  contento: ['¡Hemos llegado!', 'We’re here!'],
  aviso: ['Hay un corte en la carretera.', 'There’s a road closure ahead.'],
  error: ['No te he entendido. ¿Lo repetimos?', 'I missed that. Try again?'],
  duerme: ['Hasta el próximo viaje…', 'Until the next trip…'],
}
export const specs = {
  milo: [
    'Base de 50 × 42 mm y cabeza inclinada 10°. Las cápsulas laterales y las orejas o el gorro cambian su silueta.',
    '50 × 42 mm base and a 10° head tilt. Side pods, ears or a hat change Milo’s silhouette.',
  ],
  portatil: [
    'Cuerpo de 58 mm de diámetro y 21 mm de fondo. Base incluida. Funciona conectado por USB-C. El alojamiento del conector de la base sigue en pruebas.',
    '58 mm diameter and 21 mm depth. Base included. Requires USB-C power. The base connector housing is still being tested.',
  ],
}
export const views = { frente: ['Frente', 'Front'], perfil: ['Perfil', 'Side'], detras: ['Detrás', 'Rear'] }
const last = [
  ['Todo en su sitio', 'Back together'],
  ['Las piezas vuelven a encajar sobre la base.', 'The parts come back together on the base.'],
]
const layers = [
  ['Detrás de la mirada', 'Behind the eyes'],
  [
    'Tras el cristal están la placa con su puerto USB-C, el chasis y la antena GPS.',
    'Behind the glass sit the board with its USB-C port, the chassis and the GPS antenna.',
  ],
]
export const steps = {
  milo: [
    [
      ['Sobre el salpicadero', 'On the dashboard'],
      [
        'Gíralo para ver las cápsulas y la rejilla trasera.',
        'Turn Milo to see the side pods and the rear grille.',
      ],
    ],
    [
      ['De abajo arriba', 'From the bottom up'],
      [
        'La base se separa del cuello, que sostiene la cabeza inclinada.',
        'The base separates from the neck that supports the tilted head.',
      ],
    ],
    [
      ['El botón naranja', 'The orange button'],
      [
        'Se apartan las cápsulas con sus franjas y se abre la carcasa en dos mitades.',
        'The striped side pods move aside and the shell opens in two halves.',
      ],
    ],
    layers,
    [
      ['Pieza a pieza', 'Piece by piece'],
      ['El chasis sostiene la antena detrás de la placa.', 'The chassis holds the antenna behind the board.'],
    ],
    last,
  ],
  portatil: [
    [
      ['Milo Portátil', 'Milo Portable'],
      ['El cuerpo compacto descansa en su base incluida.', 'The compact body sits on its included base.'],
    ],
    [
      ['Dentro de la base', 'Inside the base'],
      [
        'La tapa inferior bascula y se desliza. El conector y su tope se quedan con el cuello.',
        'The bottom cover tilts and slides. The connector and stop stay with the neck.',
      ],
    ],
    [
      ['Del botón a la tapa', 'From button to cover'],
      [
        'La carcasa se abre y deja a la vista el anillo magnético trasero.',
        'The shell opens to reveal the rear magnetic ring.',
      ],
    ],
    layers,
    [
      ['Un disco por capas', 'Layers of a disc'],
      ['La tapa trasera aloja el anillo y la antena.', 'The back cover houses the ring and antenna.'],
    ],
    last,
  ],
}
export const stepAt = [0, 0.08, 0.38, 0.55, 0.76, 0.88]
export const plans = [
  [
    ['Individual', 'Individual'],
    ['Una persona y un coche.', 'One person and one car.'],
    ['5,99 €/mes', '€5.99/month'],
  ],
  [
    ['Familia', 'Family'],
    ['Hasta cuatro personas y dos coches por grupo.', 'Up to four people and two cars per group.'],
    ['20 €/mes por grupo', '€20/month per group'],
  ],
  [
    ['Familia + conversación', 'Family + conversation'],
    [
      'Hasta cuatro personas y dos coches, con conversación y memoria personal.',
      'Up to four people and two cars, with conversation and personal memory.',
    ],
    ['40 €/mes por grupo', '€40/month per group'],
  ],
]
export const faq = [
  [
    ['¿Qué pago hoy?', 'What do I pay today?'],
    [
      '1 € por cada Milo en un solo pago. La base del Portátil está incluida. La reserva no activa un plan de la app.',
      '€1 per device in a single payment. The Portable base is included. Reserving does not activate an app plan.',
    ],
  ],
  [
    ['¿Cuándo sabré el precio final?', 'When will I know the final price?'],
    [
      'El precio final del dispositivo y la fecha de anuncio están pendientes.',
      'The final device price and announcement date are still pending.',
    ],
  ],
  [
    ['¿Cómo funciona con mi móvil?', 'How does it work with my phone?'],
    [
      'Milo se conecta por Bluetooth a Android 12 o superior. Necesita permiso de micrófono para la voz y acceso a las notificaciones para leer mensajes. Solo puedes responder si la app permite respuesta directa. Confirmas antes de enviar.',
      'Milo connects via Bluetooth to Android 12 or later. Voice needs microphone permission and reading messages requires notification access. Replies require an app that supports direct replies. You confirm before sending.',
    ],
  ],
  [
    ['¿Necesito un lector OBD?', 'Do I need an OBD reader?'],
    [
      'Para consultar datos del motor necesitas un lector OBD Bluetooth compatible. Los datos disponibles dependen del coche y del lector. No hace falta para pedir una ruta.',
      'Engine readings require a compatible Bluetooth OBD reader. Available readings vary by car and reader. You can ask for directions without one.',
    ],
  ],
  [
    ['¿Qué ve mi familia?', 'What can my family see?'],
    [
      'El grupo comparte la ubicación de los coches, los viajes y los avisos. Revisa a quién invitas. Cada dispositivo se vincula a un coche.',
      'The group shares car locations, trips and alerts. Check who you invite. Each device links to one car.',
    ],
  ],
  [
    ['¿Cómo se tratan mis datos?', 'How is my data handled?'],
    [
      'Las funciones de voz usan un servidor para transcribir tus peticiones. El mapa y los viajes usan datos de ubicación. El nombre del saludo de esta página solo se muestra aquí.',
      'Voice features use a server to transcribe requests. Maps and trips use location data. The greeting name on this page stays here.',
    ],
  ],
]
