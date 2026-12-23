// Capturas de la app Android, en español y con datos ficticios. Textos en pares [español, inglés].
// `plan` avisa de lo que no entra en Individual. Nunca enseñes el Milo del móvil: solo existe en la cuenta Demo.
const family = ['Planes de Familia', 'Family plans']

export const topics = [
  {
    key: 'mapa',
    icon: 'M3 5l6-3 6 3 6-3v17l-6 3-6-3-6 3z M9 2v17 M15 5v17',
    label: ['Mapa', 'Map'],
    views: [
      {
        image: 'mapa',
        plan: family,
        label: ['Todos', 'All cars'],
        title: ['¿Dónde está la furgo?', 'Where’s the van?'],
        copy: [
          'Los coches de casa, en el mismo mapa. Guarda lugares como Casa o el cole y te avisa cuando un coche llegue o salga.',
          'Your family’s cars on one map. Save places like Home or school and get an alert when a car arrives or leaves.',
        ],
        alt: [
          'Mapa de Madrid con El Golf, La Furgo y los lugares guardados.',
          'Madrid map with El Golf, La Furgo and saved places.',
        ],
      },
      {
        image: 'seguir',
        label: ['Seguir un coche', 'Follow a car'],
        title: ['Síguelo por el camino', 'Follow it along the way'],
        copy: [
          'Toca un coche para ver quién conduce y a qué velocidad va. Desde ahí le escribes, abres su ficha o miras cómo llegar hasta él.',
          'Tap a car to see who’s driving and how fast. From there you can message it, open its page or get directions to it.',
        ],
        alt: [
          'El Golf en marcha a 39 km/h con Lucía al volante.',
          'El Golf driving at 39 km/h with Lucía at the wheel.',
        ],
      },
    ],
  },
  {
    key: 'viajes',
    icon: 'M8 5a3 3 0 1 1-6 0 3 3 0 0 1 6 0ZM22 19a3 3 0 1 1-6 0 3 3 0 0 1 6 0ZM8 5h9a3.5 3.5 0 0 1 0 7H7a3.5 3.5 0 0 0 0 7h9',
    label: ['Viajes', 'Trips'],
    views: [
      {
        image: 'viajes',
        label: ['Historial', 'History'],
        title: ['Los viajes se apuntan solos', 'Trips log themselves'],
        copy: [
          'Empiezan al arrancar y acaban al aparcar. Filtra por fecha, coche, conductor, distancia o velocidad, y llévate los datos a Excel.',
          'They start when you set off and end when you park. Filter by date, car, driver, distance or speed, and export the data to Excel.',
        ],
        alt: [
          'Historial de 504 viajes con filtros y resumen de consumos.',
          'History of 504 trips with filters and a consumption summary.',
        ],
      },
      {
        image: 'ruta',
        label: ['Recorrido', 'Route'],
        title: ['Vuelve a ver el camino', 'See the route again'],
        copy: [
          'Cada viaje guarda su ruta, pintada por tramos de velocidad, con los kilómetros, el tiempo, la media y la máxima.',
          'Each trip keeps its route, coloured by speed, with distance, time, average and top speed.',
        ],
        alt: [
          'Ruta del Golf de 24,4 km en 29 minutos, por tramos de velocidad.',
          'El Golf’s 24.4 km route in 29 minutes, coloured by speed.',
        ],
      },
      {
        image: 'consumo',
        label: ['Consumo', 'Fuel use'],
        title: ['¿Cuánto gastó ese viaje?', 'What did that trip use?'],
        copy: [
          'Combustible, consumo medio, temperaturas, tiempo parado en marcha y la velocidad minuto a minuto. El consumo y los datos del motor necesitan un lector OBD.',
          'Fuel, average consumption, temperatures, idling time and speed minute by minute. Fuel use and engine data need an OBD reader.',
        ],
        alt: [
          'El viaje gastó 1,7 litros, 6,9 l/100 km. Debajo, la gráfica de velocidad.',
          'The trip used 1.7 litres, 6.9 l/100 km. Below, the speed chart.',
        ],
      },
      {
        postcard: true,
        label: ['Postal', 'Postcard'],
        title: ['Una postal del camino', 'A postcard of the route'],
        copy: [
          'Para enseñar el viaje sin enseñar dónde vives. Lleva el dibujo del camino, sin el principio ni el final.',
          'Show off the trip without showing where you live. It has the shape of the route, without the start or the end.',
        ],
        alt: [
          'Postal de ejemplo: el dibujo del camino, 14,1 km y 23 minutos. Sin mapa, calles, principio ni final.',
          'Sample postcard: the shape of the route, 14.1 km and 23 minutes. No map, streets, start or end.',
        ],
      },
    ],
  },
  {
    key: 'coche',
    icon: 'M3 11l2-6h14l2 6v8h-3v-2H6v2H3z M3 11h18 M6 14h2 M16 14h2',
    label: ['Mi coche', 'My car'],
    views: [
      {
        image: 'garaje',
        label: ['Garaje', 'Garage'],
        title: ['Tus coches, de un vistazo', 'Your cars at a glance'],
        copy: [
          'Quién está aparcado, quién va en marcha y qué toca pronto. El depósito, la batería y la autonomía necesitan un lector OBD y dependen del coche.',
          'Which is parked, which is on the road and what’s due soon. Fuel, battery and range need an OBD reader and depend on the car.',
        ],
        alt: [
          'El Golf aparcado con la ITV a 17 días y La Furgo en marcha con Marcos.',
          'El Golf parked with its inspection due in 17 days, and La Furgo on the road with Marcos.',
        ],
      },
      {
        image: 'motor',
        label: ['En directo', 'Live'],
        title: ['¿Me queda gasolina?', 'How much fuel is left?'],
        copy: [
          'Velocidad, revoluciones, depósito y temperatura, en directo, y los kilómetros que te quedan. Necesita un lector OBD compatible.',
          'Live speed, RPM, fuel and temperature, plus the range you have left. Needs a compatible OBD reader.',
        ],
        alt: [
          'El Golf a 40 km/h con un 15 % de depósito y 109 km de autonomía.',
          'El Golf at 40 km/h with 15% fuel and 109 km of range.',
        ],
      },
      {
        image: 'sensores',
        label: ['Motor', 'Engine'],
        title: ['Lo que cuenta el motor', 'What the engine reports'],
        copy: [
          'Aceite, batería de 12 V, consumo del momento o temperatura de la calle. Más abajo verás si hay averías guardadas. Los datos dependen del coche y del lector OBD.',
          'Oil, 12 V battery, current fuel use or outside temperature. Further down you’ll see any stored faults. Data depends on the car and the OBD reader.',
        ],
        alt: [
          'Aceite a 95 grados, batería a 14 voltios y consumo de 3 litros por hora.',
          'Oil at 95 degrees, battery at 14 volts and fuel use of 3 litres per hour.',
        ],
      },
      {
        image: 'gastos',
        label: ['Gastos e ITV', 'Costs'],
        title: ['¿Cuándo toca la ITV?', 'When’s the inspection due?'],
        copy: [
          'Apunta la ITV, el seguro o el aceite y Milo te avisa cuando quede un mes. También los repostajes, peajes y talleres, con el total del mes.',
          'Note the inspection, insurance or oil change and Milo reminds you a month ahead. Log fuel, tolls and repairs too, with a monthly total.',
        ],
        alt: [
          'ITV en 17 días, cambio de aceite en 69 y 160,88 € de gastos este mes.',
          'Inspection due in 17 days, oil change in 69 and €160.88 spent this month.',
        ],
      },
    ],
  },
  {
    key: 'familia',
    icon: 'M15 20v-2a6 5 0 0 0-12 0v2 M13 6a4 4 0 1 1-8 0 4 4 0 0 1 8 0ZM17 3a4 4 0 0 1 0 7 M17 13q5 1 5 6',
    label: ['Familia', 'Family'],
    views: [
      {
        image: 'familia',
        plan: family,
        label: ['Personas', 'People'],
        title: ['¿Quién puede conducir?', 'Who can drive?'],
        copy: [
          'Invita con un código y decide si cada persona administra, conduce o solo mira. También puedes poner un límite para el aviso de velocidad.',
          'Invite people with a code and choose who is an admin, a driver or view only. You can also set the limit for speed alerts.',
        ],
        alt: [
          'Laura administra, Marcos conduce y Ana solo mira. Aviso de velocidad a 120 km/h.',
          'Laura is the admin, Marcos drives and Ana can only view. Speed alert at 120 km/h.',
        ],
      },
      {
        image: 'mensajes',
        plan: family,
        label: ['Mensajes', 'Messages'],
        title: ['«¿Traes las llaves?»', '“Got the keys?”'],
        copy: [
          'Escribe al coche desde la app y Milo lo lee en voz alta allí. Si está aparcado, lo guarda hasta que arranque, 12 horas como mucho. Lo ve toda la familia.',
          'Text the car from the app and Milo reads it out there. If it’s parked, the message waits until it starts, up to 12 hours. The whole family can see it.',
        ],
        alt: [
          'Marcos pregunta por las llaves y contestan desde El Golf.',
          'Marcos asks about the keys and gets a reply from El Golf.',
        ],
      },
      {
        image: 'historial',
        plan: family,
        label: ['Avisos', 'Alerts'],
        title: ['¿Han llegado ya?', 'Are they there yet?'],
        copy: [
          'Llegadas, salidas, excesos de velocidad, frenazos o poca gasolina. Queda todo apuntado, con la hora y quién conducía.',
          'Arrivals, departures, speeding, hard braking or low fuel. It’s all logged with the time and who was driving.',
        ],
        alt: [
          'Avisos del día: El Golf ha llegado a Casa y a La Furgo le queda poco.',
          'Today’s alerts: El Golf arrived at Home and La Furgo is running low.',
        ],
      },
      {
        image: 'avisos',
        label: ['Elegir avisos', 'Choose alerts'],
        title: ['Solo lo que te interesa', 'Only what matters to you'],
        copy: [
          'Cada persona elige qué avisos le llegan al móvil y a qué horas prefiere que no la molesten.',
          'Each person chooses which alerts reach their phone and when they’d rather not be disturbed.',
        ],
        alt: [
          'Interruptores por tipo de aviso y horario de descanso de 22:00 a 07:30.',
          'A switch for each alert type and quiet hours from 22:00 to 07:30.',
        ],
      },
    ],
  },
  {
    key: 'caracter',
    icon: 'M6 4a9 9 0 1 0 12 0 M10 2h4 M9 10v1 M15 10v1 M9 15q3 3 6 0',
    label: ['Tu Milo', 'Your Milo'],
    views: [
      {
        image: 'caracter',
        label: ['Voz y carácter', 'Voice and style'],
        title: ['¿Cómo quieres que sea?', 'What should Milo be like?'],
        copy: [
          'Dile cómo te llamas y elige voz y carácter: tranquilo, gracioso, sargento o a tu gusto. Así te hablará en el coche.',
          'Tell Milo your name and pick a voice and personality: calm, funny, drill sergeant or your own. That’s how Milo will talk in the car.',
        ],
        alt: [
          'Apodo Lau, carácter Gracioso y selección de voz.',
          'Nickname Lau, Funny personality and voice selection.',
        ],
      },
      {
        image: 'tono',
        label: ['Ajustes finos', 'Fine tuning'],
        title: ['Un poco menos de charla', 'A little less chat'],
        copy: [
          'Ajusta el humor, la confianza, las ganas de hablar, la iniciativa y la velocidad de la voz. También puedes decirle de qué no hablar.',
          'Adjust humour, familiarity, chattiness, initiative and speaking speed. You can also list topics to avoid.',
        ],
        alt: [
          'Controles de humor, confianza, ganas de hablar, iniciativa y velocidad.',
          'Controls for humour, familiarity, chattiness, initiative and speed.',
        ],
      },
      {
        image: 'memoria',
        plan: ['Familia + conversación', 'Family + conversation'],
        label: ['Recuerdos', 'Memories'],
        title: ['Tú decides qué recuerda', 'You decide what Milo remembers'],
        copy: [
          'Con «Charlar y recordar», Milo conversa en el coche y se acuerda de tus gustos. Aquí los ves y los borras, uno a uno o todos.',
          'With “Chat and remember”, Milo chats in the car and remembers what you like. See it all here and delete one memory or everything.',
        ],
        alt: [
          'Conversación activada, dos recuerdos y opciones para olvidarlos.',
          'Conversation turned on, two memories and options to forget them.',
        ],
      },
    ],
  },
  {
    key: 'conducir',
    icon: 'M2 12a10 10 0 1 0 20 0a10 10 0 1 0-20 0 M2 11Q12 8 22 11 M2 12Q10 13 10 22 M22 12Q14 13 14 22',
    label: ['Al volante', 'Driving'],
    views: [
      {
        image: 'conducir',
        label: ['Sonidos y golpes', 'Sounds and safety'],
        title: ['Que hable lo justo', 'Just enough talking'],
        copy: [
          'Elige cuándo suena, si dice los radares y si va sin bromas. Tras un golpe fuerte puede avisar a tu familia. Es una ayuda: puede fallar y no llama al 112.',
          'Choose when Milo makes sounds, announces speed cameras or skips the jokes. After a hard impact it can alert your family. It’s only an aid: it can fail and doesn’t call 112.',
        ],
        alt: [
          'Ajustes de ruiditos, radares en voz alta, modo sobrio y aviso tras un golpe fuerte.',
          'Settings for sounds, spoken speed cameras, plain mode and hard impact alerts.',
        ],
      },
      {
        image: 'recados',
        label: ['Recados', 'Reminders'],
        title: ['«Al llegar a casa, recuérdame…»', '“When I get home, remind me…”'],
        copy: [
          'Se lo pides a Milo en el coche y aquí ves la lista. Apunta también lo que siempre te dejas en el asiento. Si quieres, aprende a dónde sueles ir.',
          'Ask Milo in the car and see the list here. Add the things you always leave on the seat too. Milo can also learn your usual trips, if you want.',
        ],
        alt: [
          'Gafas y mochila en «No te dejes…» y un recado para cuando llegues a Casa.',
          'Sunglasses and backpack to remember, and a reminder for when you get home.',
        ],
      },
      {
        image: 'permisos',
        label: ['Permisos', 'Permissions'],
        title: ['Tú decides a qué llega', 'You decide what Milo can use'],
        copy: [
          'Elige qué mensajes te lee Milo en el coche y si puede usar tu calendario o llamar a tus contactos. La app explica para qué sirve cada permiso.',
          'Choose which messages Milo reads in the car and whether it can use your calendar or call your contacts. The app explains each permission.',
        ],
        alt: [
          'WhatsApp y Mensajes de Google activados y la lista de permisos con su explicación.',
          'WhatsApp and Google Messages enabled, and a list of permissions with explanations.',
        ],
      },
    ],
  },
]
