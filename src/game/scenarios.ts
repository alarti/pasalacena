import type { CrazyEventId, PowerUpId, ScenarioDefinition, ScenarioId } from './types';

export interface PowerUpMeta {
  id: PowerUpId;
  name: string;
  shortName: string;
  description: string;
  keyHint: string;
  accentHex: string;
}

export const POWERUP_ORDER: PowerUpId[] = ['cafe_anis', 'taper_croquetas', 'zambomba_loca'];

export const POWERUP_META: Record<PowerUpId, PowerUpMeta> = {
  cafe_anis: {
    id: 'cafe_anis',
    name: 'Café con Anís',
    shortName: 'Café Anís',
    description: 'Frena el reloj y quita el mareo del vino',
    keyHint: '1',
    accentHex: '#d97706',
  },
  taper_croquetas: {
    id: 'taper_croquetas',
    name: 'Táper de Croquetas',
    shortName: 'Croquetas',
    description: '+1 Paciencia o Escudo si vas lleno',
    keyHint: '2',
    accentHex: '#15803d',
  },
  zambomba_loca: {
    id: 'zambomba_loca',
    name: 'Zambomba Loca',
    shortName: 'Zambomba',
    description: '¡Salva la ronda al instante y activa ×2 puntos!',
    keyHint: '3',
    accentHex: '#be185d',
  },
};

export const CRAZY_EVENT_LABELS: Record<CrazyEventId, string> = {
  fiesta: '¡MODO FIESTA! Confeti y props saltarines',
  doble_puntos: '¡RONDA DORADA! Puntos ×2 en esta escena',
  mesa_loca: '¡MESA BAILONA! Todos se han venido arriba',
  apagon: '¡APAGÓN NAVIDEÑO! Solo alumbran las velas',
};

export const SCENARIOS: Record<ScenarioId, ScenarioDefinition> = {
  politica: {
    id: 'politica',
    speaker: 'El Cuñado',
    character: 'cunado',
    situation: 'El cuñado saca el tema de la política',
    instruction: 'Desliza a la izquierda para rellenarle la copa y distraerlo',
    shortAction: 'DESLIZA ←',
    keyHint: '← / A',
    mechanic: 'swipe-left',
    baseDuration: 5.5,
    minLevel: 1,
    winQuips: [
      '¡Salvado! Se distrajo alabando el Rioja.',
      '¡Copa llena, debate cancelado!',
      '«¡Uy, qué buen caldo!» Crisis evitada.',
    ],
    failQuips: [
      'Demasiado tarde… ya sacó el gráfico en el móvil.',
      '¡Puñetazo en la mesa! Se abrió el melón político.',
      '«Pues yo te voy a decir una cosa…» (-1 Paciencia)',
    ],
    accentHex: '#b91c1c',
  },
  polvoron: {
    id: 'polvoron',
    speaker: 'La Abuela',
    character: 'abuela',
    situation: 'La abuela te pregunta si vas a echar novia/o',
    instruction: 'Pulsa rápido para comerte un polvorón y no poder contestar',
    shortAction: 'PULSA RÁPIDO',
    keyHint: 'CLIC / ESPACIO',
    mechanic: 'tap-rapid',
    baseDuration: 5.6,
    minLevel: 1,
    requiredTaps: 4,
    winQuips: [
      '«¡Mmfph! ¡Mmmf!» Imposible hablar, abuela.',
      'Boca llena de canela: silencio estratégico.',
      '¡Polvorón ninja! Pregunta esquivada.',
    ],
    failQuips: [
      'Te quedaste callado y ya te busca cita con el vecino.',
      '«¡Que se te pasa el arroz, hijo!» (-1 Paciencia)',
      'Media mesa te mira esperando respuesta…',
    ],
    accentHex: '#d97706',
  },
  vino: {
    id: 'vino',
    speaker: '¡Cuidado!',
    character: 'mesa',
    situation: 'Se derrama el vino sobre el mantel bueno',
    instruction: 'Mantén pulsado para sujetar la copa antes de que caiga',
    shortAction: 'MANTÉN PULSADO',
    keyHint: 'MANTÉN CLIC / ESPACIO',
    mechanic: 'hold',
    baseDuration: 5.3,
    minLevel: 1,
    holdTargetRatio: 0.46,
    winQuips: [
      '¡Reflejos de sommelier! Ni una gota en el mantel.',
      '¡Copa salvada! La abuela ni se enteró.',
      'Pulso de cirujano en plena Nochebuena.',
    ],
    failQuips: [
      '¡Manchón de Rioja en el mantel bordado de 1984!',
      '¡Sal, traed sal! El mantel no sobrevive a esto.',
      '¡Splash! Todos gritan a la vez (-1 Paciencia)',
    ],
    accentHex: '#9f1239',
  },
  gambas: {
    id: 'gambas',
    speaker: 'El Cuñado Hambriento',
    character: 'cunado',
    situation: 'Solo queda la última gamba a la plancha y el cuñado ya apunta el tenedor',
    instruction: 'Pulsa rápido para pelar y zamparte la última gamba antes que él',
    shortAction: '¡PELA LA GAMBA!',
    keyHint: 'CLIC / ESPACIO',
    mechanic: 'tap-rapid',
    baseDuration: 5.5,
    minLevel: 1,
    requiredTaps: 4,
    winQuips: [
      '¡Gamba conquistada! El cuñado se quedó masticando limón.',
      '¡Manos de mariscador profesional! Ni un bigote dejaste.',
      '«¡Oye, que era la de la vergüenza!» ¡Pues ya voló!',
    ],
    failQuips: [
      'El cuñado la cazó al vuelo y encima te chupó la cabeza delante.',
      'Te manchaste la camisa blanca de caldo de marisco (-1 Paciencia)',
      '«¡El que no corre, vuela, chaval!» Gamba perdida.',
    ],
    accentHex: '#ea580c',
  },
  perro_jamon: {
    id: 'perro_jamon',
    speaker: '¡Alerta Canina!',
    character: 'mesa',
    situation: 'El perro de tu prima ha puesto las patas en la mesa y va directo al jamón ibérico',
    instruction: 'Desliza a la izquierda para salvar el plato de jamón a tiempo',
    shortAction: 'SALVA EL JAMÓN ←',
    keyHint: '← / A',
    mechanic: 'swipe-left',
    baseDuration: 5.3,
    minLevel: 1,
    winQuips: [
      '¡Jamón 5J a salvo! El perro se conformó con una corteza de pan.',
      '¡Reflejos de cortador maestro! Ni una loncha tocó el suelo.',
      '«¡Toby, abajo!» Cena de 180€ salvada por los pelos.',
    ],
    failQuips: [
      '¡Toby salió corriendo por el pasillo con media pata de bellota!',
      'El perro cenó mejor que toda la familia junta (-1 Paciencia)',
      '«¡Ay, pobrecito, déjale un trocito!» — ¡SE COMIÓ TODO EL PLATO!',
    ],
    accentHex: '#b45309',
  },
  loteria: {
    id: 'loteria',
    speaker: '¡Fiebre del Gordo!',
    character: 'abuela',
    situation: 'El tío jura que nos tocó la pedrea pero el décimo está debajo de la salsa de gambas',
    instruction: 'Desliza a la izquierda para rescatar el décimo antes de que se emborrone',
    shortAction: 'RESCATA DÉCIMO ←',
    keyHint: '← / A',
    mechanic: 'swipe-left',
    baseDuration: 5.4,
    minLevel: 1,
    winQuips: [
      '¡Décimo intacto! 20 eurazos de reintegro para repartir entre 14.',
      '¡Rescate millonario! Bueno, da justo para los churros de mañana.',
      'La abuela ya lo ha guardado en el monedero bajo llave.',
    ],
    failQuips: [
      'El número ahora parece un mapa de manchas de aceite (-1 Paciencia)',
      '«¡Nos habían tocado 100 euros y los has ahogado en alioli!»',
      'Al final era el décimo del año pasado… pero el drama ya está montado.',
    ],
    accentHex: '#ca8a04',
  },
  cuentachistes: {
    id: 'cuentachistes',
    speaker: 'El Tío Paco',
    character: 'tio',
    situation: 'El tío arranca su chiste verde de 1998 con los sobrinos pequeños mirando',
    instruction: 'Desliza a la derecha para subir la tele a tope y tapar el remate',
    shortAction: 'SUBE LA TELE →',
    keyHint: '→ / D',
    mechanic: 'swipe-right',
    baseDuration: 5.3,
    minLevel: 1,
    winQuips: [
      '¡Volumen al 99! Raphael cantando «El Tamborilero» tapó el peligro.',
      '¡Censura navideña magistral! Los niños ni se enteraron.',
      'El tío se puso a bailar en vez de acabar el chiste.',
    ],
    failQuips: [
      'Silencio sepulcral… y tu sobrino de 6 años preguntó «¿qué significa eso?»',
      'La abuela se santiguó tres veces seguidas (-1 Paciencia)',
      '«¡Paco, por Dios, que hay niños delante!»',
    ],
    accentHex: '#9333ea',
  },
  suegra_receta: {
    id: 'suegra_receta',
    speaker: 'La Abuela Chef',
    character: 'abuela',
    situation: 'Te preguntan delante de todos si este cordero está mejor que el de tu suegra',
    instruction: 'Mantén pulsado para sonreír con diplomacia sin meterte en un jardín',
    shortAction: 'SONRISA DIPLOMÁTICA',
    keyHint: 'MANTÉN CLIC / ESPACIO',
    mechanic: 'hold',
    baseDuration: 5.5,
    minLevel: 1,
    holdTargetRatio: 0.46,
    winQuips: [
      '«¡Cada uno tiene su toque magistral!» Premio Nobel de la Paz familiar.',
      '¡Evasiva de embajador! Ambas cocineras sonríen satisfechas.',
      'Sobreviviste a la pregunta trampa más peligrosa de España.',
    ],
    failQuips: [
      'Dudaste medio segundo y se desató la Guerra Fría del horno.',
      '«¡Ah, o sea que el mío está seco!» (-1 Paciencia)',
      'Te quedaste sin repetir patatas panaderas hasta Reyes.',
    ],
    accentHex: '#c2410c',
  },
  plomos: {
    id: 'plomos',
    speaker: '¡Apagón Navideño!',
    character: 'mesa',
    situation: 'Horno, microondas y 400 luces del árbol a la vez: ¡acaban de saltar los plomos!',
    instruction: 'Pulsa rápido para subir el diferencial a oscuras antes de que se enfríe todo',
    shortAction: '¡SUBE LOS PLOMOS!',
    keyHint: 'CLIC / ESPACIO',
    mechanic: 'tap-rapid',
    baseDuration: 5.5,
    minLevel: 1,
    requiredTaps: 5,
    winQuips: [
      '¡CLAC! ¡Hágase la luz! El cordero sigue crujiente y las luces brillan.',
      '¡Electricista oficial de la Nochebuena! Aplausos en el salón.',
      'Volvió la luz justo antes de que alguien se comiera una vela.',
    ],
    failQuips: [
      'En la oscuridad el cuñado te pisó el pie y tiró el flan (-1 Paciencia)',
      '«¿Quién ha enchufado la freidora de aire a la vez que el horno?»',
      'Cenando a ciegas: acabas de untar turrón con paté.',
    ],
    accentHex: '#eab308',
  },
  cripto_primo: {
    id: 'cripto_primo',
    speaker: 'El Primo «Tiburón»',
    character: 'cunado',
    situation: 'Tu primo intenta meter los ahorros de la abuela en su «criptomoneda de turrón»',
    instruction: 'Desliza a la derecha para esconder la libreta del banco y hablar de fútbol',
    shortAction: 'CAMBIA DE TEMA →',
    keyHint: '→ / D',
    mechanic: 'swipe-right',
    baseDuration: 5.2,
    minLevel: 2,
    winQuips: [
      '¡Herencia a salvo! Ahora discuten sobre el penalti de 2014.',
      '«¡Abuela, guarda el PIN!» Crisis financiera familiar desactivada.',
      'El primo se distrajo explicando el fuera de juego.',
    ],
    failQuips: [
      'La abuela casi compra 400 «PolvorónCoins» con la paga extra (-1 Paciencia)',
      'Tu primo sacó un PowerPoint en la tablet encima de las nueces.',
      '«¡Tío, hazme caso, esto sube hasta la luna antes de Nochevieja!»',
    ],
    accentHex: '#6366f1',
  },
  bingo: {
    id: 'bingo',
    speaker: '¡Bingo Familiar!',
    character: 'abuela',
    situation: '¡Se lía parda en el bingo porque el tío canta línea haciendo trampas con garbanzos!',
    instruction: 'Mantén pulsado para sujetar tu cartón antes de que vuele la mesa',
    shortAction: 'SUJETA EL CARTÓN',
    keyHint: 'MANTÉN CLIC / ESPACIO',
    mechanic: 'hold',
    baseDuration: 5.3,
    minLevel: 2,
    holdTargetRatio: 0.46,
    winQuips: [
      '¡VAR familiar! Revisaste el cartón: ¡el 22 no había salido, tramposo!',
      '¡Cartón intacto y bote de 12 euros en monedas de 20 céntimos!',
      'La abuela cantó «¡BINGO!» y volvió la paz mundial al salón.',
    ],
    failQuips: [
      '¡Lluvia de garbanzos por todo el sofá! Adiós a tu cartón (-1 Paciencia)',
      'El tío se llevó el bote de calderilla riéndose a carcajadas.',
      '«¡Ese 69 estaba dado la vuelta, que yo lo vi!» Caos total.',
    ],
    accentHex: '#e11d48',
  },
  pacharan: {
    id: 'pacharan',
    speaker: 'El Tío Paco',
    character: 'tio',
    situation: 'El tío saca una garrafa sin etiqueta de «pacharán casero del pueblo» y te llena el vaso',
    instruction: 'Desliza a la derecha para dar el cambiazo por agua antes de abrasarte vivo',
    shortAction: 'CAMBIAZO →',
    keyHint: '→ / D',
    mechanic: 'swipe-right',
    baseDuration: 5.2,
    minLevel: 1,
    winQuips: [
      '¡Manos de mago! Brindaste con agua fría y el tío juró que eres un campeón.',
      '¡Garganta a salvo! Ese brebaje tenía más octanos que la gasolina.',
      '«¡Qué suavito entra este año, tío!» Óscar al mejor actor secundario.',
    ],
    failQuips: [
      '¡UFFF! Te lloran hasta las pestañas y hablas con voz de ogro (-1 Paciencia)',
      'Eso no era pacharán, era combustible espacial de 1992.',
      'El tío te palmea la espalda mientras echas humo por las orejas.',
    ],
    accentHex: '#9f1239',
  },
  amigo_invisible: {
    id: 'amigo_invisible',
    speaker: 'Amigo Invisible',
    character: 'abuela',
    situation: 'Abres el regalo del Amigo Invisible: ¡son unos calcetines con renos talla 36!',
    instruction: 'Mantén pulsado para fingir una ilusión digna de un premio Goya',
    shortAction: 'FINGE ILUSIÓN',
    keyHint: 'MANTÉN CLIC / ESPACIO',
    mechanic: 'hold',
    baseDuration: 5.3,
    minLevel: 1,
    holdTargetRatio: 0.45,
    winQuips: [
      '«¡Justo los que quería, qué fantasía!» La tía casi llora de emoción.',
      '¡Interpretación magistral! Nadie notó tu cara de pánico inicial.',
      'Te los pusiste encima de los zapatos y te llevaste una ovación.',
    ],
    failQuips: [
      'Se te escapó un «¿esto tiene ticket regalo?» delante de quien los compró.',
      'Silencio helado alrededor del árbol de Navidad (-1 Paciencia)',
      '«Pues me costaron 18 euros en el mercadillo, desagradecido…»',
    ],
    accentHex: '#15803d',
  },
  cunado_guitarra: {
    id: 'cunado_guitarra',
    speaker: 'El Cuñado Cantautor',
    character: 'cunado',
    situation: 'Tu cuñado se cuelga la guitarra española y amenaza con tocar «Wonderwall» por rumbas',
    instruction: 'Pulsa rápido para aplaudir fortísimo y dar el concierto por terminado',
    shortAction: '¡APLAUDE YA!',
    keyHint: 'CLIC / ESPACIO',
    mechanic: 'tap-rapid',
    baseDuration: 5.3,
    minLevel: 1,
    requiredTaps: 4,
    winQuips: [
      '«¡BRAVO, GENIO, QUÉ TEMAZO!» Se lo creyó y guardó la guitarra orgulloso.',
      '¡Aplauso táctico! Ahorraste a la familia 25 minutos de acordes desafinados.',
      '¡Ovación cerrada antes del segundo rasgueo! Eres un héroe.',
    ],
    failQuips: [
      '¡Tarde! Ya ha pedido a todos que den palmas a destiempo (-1 Paciencia)',
      'Lleva 4 estrofas inventándose la letra en inglés macarrónico.',
      '«¡Ahora el estribillo todos juntos!» No hay escapatoria.',
    ],
    accentHex: '#d97706',
  },
  suegro_siesta: {
    id: 'suegro_siesta',
    speaker: '¡Ronquido Sísmico!',
    character: 'tio',
    situation: 'El abuelo se ha dormido en la silla y sus ronquidos hacen vibrar las copas de cristal',
    instruction: 'Desliza a la izquierda para colocarle el cojín con sigilo ninja',
    shortAction: 'PON EL COJÍN ←',
    keyHint: '← / A',
    mechanic: 'swipe-left',
    baseDuration: 5.2,
    minLevel: 2,
    winQuips: [
      '¡Silencio dorado! Ahora duerme como un angelito sin despertar al bloque.',
      '¡Maniobra ninja de cojín! Las copas dejaron de temblar al instante.',
      'Nadie notó nada y hasta el gato volvió al salón tranquilo.',
    ],
    failQuips: [
      '¡BRRRRUUUM! Se despertó gritando «¡NO ESTABA DORMIDO, ESTABA PENSANDO!»',
      'Una copa cayó rodando por la vibración sónica (-1 Paciencia)',
      'El ronquido activó el asistente de voz de tres móviles a la vez.',
    ],
    accentHex: '#0284c7',
  },
  sobras_taper: {
    id: 'sobras_taper',
    speaker: 'La Abuela',
    character: 'abuela',
    situation: 'La abuela te mete 9 tápers de croquetas y caldo en una bolsa que cruje al límite',
    instruction: 'Mantén pulsado para sujetar la bolsa por debajo antes de que reviente',
    shortAction: 'SUJETA LOS TÁPERS',
    keyHint: 'MANTÉN CLIC / ESPACIO',
    mechanic: 'hold',
    baseDuration: 5.1,
    minLevel: 2,
    holdTargetRatio: 0.46,
    winQuips: [
      '¡Provisiones aseguradas hasta febrero! Ni una gota de caldo derramada.',
      '¡Bíceps de acero! Tienes cena gratis toda la semana.',
      '«Llévate también media barra de pan, hijo.» ¡Misión cumplida!',
    ],
    failQuips: [
      '¡PLAF! Lluvia de croquetas y consomé por todo el rellano (-1 Paciencia)',
      'El asa cedió y los vecinos salieron a ver el río de caldo.',
      'Adiós a tus comidas del lunes, martes y miércoles…',
    ],
    accentHex: '#0f766e',
  },
  karaoke_micro: {
    id: 'karaoke_micro',
    speaker: '¡Karaoke 2:00 AM!',
    character: 'mesa',
    situation: 'Enchufan el micrófono de luces LED y suena «Mi Gran Noche» a volumen de estadio',
    instruction: 'Pulsa rápido para dar el do de pecho y poner a toda la familia a bailar',
    shortAction: '¡CANTA A TOPE!',
    keyHint: 'CLIC / ESPACIO',
    mechanic: 'tap-rapid',
    baseDuration: 5.1,
    minLevel: 2,
    requiredTaps: 5,
    winQuips: [
      '«¿QUÉ PASARÁ, QUÉ MISTERIO HABRÁ?» ¡Hasta la abuela hizo los coros!',
      '¡Estrella del pop navideño! Saliste en 14 historias de Instagram.',
      '¡Acoplamiento evitado y ovación en pie por toda la casa!',
    ],
    failQuips: [
      '¡PIIIIII! Acercaste el micro al altavoz y temblaron las ventanas (-1 Paciencia)',
      'Te dio un gallo épico grabado en 4K por tu primo.',
      'El vecino de arriba contestó golpeando la escoba contra el suelo.',
    ],
    accentHex: '#c026d3',
  },
  novia_sobrino: {
    id: 'novia_sobrino',
    speaker: '¡Visita Sorpresa!',
    character: 'mujer',
    situation: 'La novia del sobrino viene a llevárselo de fiesta y la madre de tu sobrino entra en cólera',
    instruction: 'Mantén pulsado para sujetar a la madre del sobrino y que no le arranque los pelos',
    shortAction: 'SUJETA A SU MADRE',
    keyHint: 'MANTÉN CLIC / ESPACIO',
    mechanic: 'hold',
    baseDuration: 5.4,
    minLevel: 1,
    holdTargetRatio: 0.48,
    winQuips: [
      '¡Uff! Sujetaste a la madre del sobrino mientras él escapaba por la puerta.',
      '«¡Suéltame que solo le digo dos cosas!» Melena intacta, cena salvada.',
      '¡Placaje diplomático! La novia salió de fiesta con todos sus pelos.',
    ],
    failQuips: [
      '¡Se te escapó la madre del sobrino! Volaron extensiones por encima del cordero.',
      '«¡A MI HIJO NO TE LO LLEVAS SIN CENAR!» Caos total en el salón.',
      '¡Tirón de pelos en directo! El sobrino se escondió bajo la mesa.',
    ],
    accentHex: '#db2777',
  },
  policia: {
    id: 'policia',
    speaker: '¡Llega la Policía!',
    character: 'policia',
    situation: 'Los vecinos han llamado a la policía por los villancicos a las 3 de la mañana',
    instruction: 'Desliza a la derecha para esconder la pandereta y fingir silencio absoluto',
    shortAction: 'ESCONDE TODO →',
    keyHint: '→ / D',
    mechanic: 'swipe-right',
    baseDuration: 5.2,
    minLevel: 1,
    winQuips: [
      '«Buenas noches, agente, solo rezábamos antes del turrón.»',
      '¡Pandereta escondida al vuelo! El policía se marcha convencido.',
      'Silencio de biblioteca: ni el cuñado se atrevió a toser.',
    ],
    failQuips: [
      '¡El tío siguió tocando la zambomba delante del agente!',
      '¡Multa por escándalo navideño a las 3 AM! (-1 Paciencia)',
      '«Documentación y bajen esa música, por favor…»',
    ],
    accentHex: '#2563eb',
  },
  platos: {
    id: 'platos',
    speaker: 'La Cocina',
    character: 'mesa',
    situation: 'Toca recoger los platos antes de que se enfríe el café',
    instruction: 'Desliza a la derecha para apilar y llevar la pila sin tirarla',
    shortAction: 'DESLIZA →',
    keyHint: '→ / D',
    mechanic: 'swipe-right',
    baseDuration: 5.2,
    minLevel: 1,
    winQuips: [
      '¡Torre de porcelana a salvo! Te ganaste el postre doble.',
      '¡Equilibrio de camarero profesional en Nochebuena!',
      '«¡Qué apañado es este niño!» Puntos con la familia.',
    ],
    failQuips: [
      '¡CRASH! Cayó la vajilla buena de la boda de la abuela.',
      '¡Se resbaló la salsera encima del turrón! (-1 Paciencia)',
      '«¡Déjalo ya, que lo rompes todo!»',
    ],
    accentHex: '#0f766e',
  },
  discurso: {
    id: 'discurso',
    speaker: 'La Tele',
    character: 'tio',
    situation: 'Empieza el Discurso del Rey y nadie se calla',
    instruction: 'Mantén pulsado para mandar callar y aguantar el silencio solemne',
    shortAction: 'MANTÉN «SHHH»',
    keyHint: 'MANTÉN CLIC / ESPACIO',
    mechanic: 'hold',
    baseDuration: 5.2,
    minLevel: 2,
    holdTargetRatio: 0.48,
    winQuips: [
      '«Me llena de orgullo y satisfacción…» ¡Silencio logrado!',
      'Todos mirando la tele sin masticar. Milagro navideño.',
      '¡Mando dominado y volumen al punto exacto!',
    ],
    failQuips: [
      'El tío gritó «¡Súbelo que no oigo!» y tapó todo el discurso.',
      'Alguien pisó el mando y cambió a una película de acción.',
      '¡Cuchicheo total en el salón! (-1 Paciencia)',
    ],
    accentHex: '#1d4ed8',
  },
  ia: {
    id: 'ia',
    speaker: 'El Cuñado Tech',
    character: 'cunado',
    situation: 'Tu cuñado asegura que la IA va a sustituir hasta al perro',
    instruction: 'Desliza a la izquierda para cambiar de tema y pasarle el turrón',
    shortAction: 'DESLIZA ←',
    keyHint: '← / A',
    mechanic: 'swipe-left',
    baseDuration: 5.0,
    minLevel: 2,
    winQuips: [
      '¡Prompt desviado! Ahora debate si el turrón blando es mejor.',
      'Le llenaste la boca de Jijona antes de hablar de criptomonedas.',
      '¡Alucinación familiar neutralizada a tiempo!',
    ],
    failQuips: [
      'Ya te está enseñando su startup hecha en 5 minutos…',
      '«Mira, le pregunté a la IA por tu futuro y…» (-1 Paciencia)',
      'Media hora de chapa sobre algoritmos en plena cena.',
    ],
    accentHex: '#7c3aed',
  },
  cava: {
    id: 'cava',
    speaker: 'El Tío Paco',
    character: 'tio',
    situation: 'El tío abre el cava apuntando a la lámpara',
    instruction: 'Desliza a la derecha para desviar el corcho a tiempo',
    shortAction: 'DESLIZA →',
    keyHint: '→ / D',
    mechanic: 'swipe-right',
    baseDuration: 5.0,
    minLevel: 2,
    winQuips: [
      '¡Desvío magistral! Lámpara intacta, brindis salvo.',
      '¡Chinchín! Atrapaste el corcho al vuelo.',
      '¡Reflejos de portero en la sobremesa!',
    ],
    failQuips: [
      '¡PUM! El corcho rebotó en la lámpara y cayó en el flan.',
      'Lluvia de espuma por toda la cena (-1 Paciencia)',
      '«¡Ups, estaba caliente!» Media mesa empapada.',
    ],
    accentHex: '#ca8a04',
  },
  turron: {
    id: 'turron',
    speaker: 'Sobremesa',
    character: 'mesa',
    situation: 'Te toca partir el turrón duro de Alicante',
    instruction: 'Pulsa rápido para partirlo antes de doblar el cuchillo',
    shortAction: 'PULSA RÁPIDO',
    keyHint: 'CLIC / ESPACIO',
    mechanic: 'tap-rapid',
    baseDuration: 5.3,
    minLevel: 1,
    requiredTaps: 5,
    winQuips: [
      '¡CRAC! Corte limpio de maestro turronero.',
      '¡Partió a la primera! Aplausos en la mesa.',
      'Almendras intactas y todos los dedos en su sitio.',
    ],
    failQuips: [
      '¡El turrón salió disparado y tiró el salero!',
      'El cuchillo se dobló a 90 grados (-1 Paciencia)',
      'Eso no era turrón, era granito de Alicante.',
    ],
    accentHex: '#b45309',
  },
  villancico: {
    id: 'villancico',
    speaker: 'Toda la Familia',
    character: 'abuela',
    situation: 'Arrancan los villancicos con pandereta a todo volumen',
    instruction: 'Mantén pulsado para aguantar la sonrisa y el compás',
    shortAction: 'MANTÉN PULSADO',
    keyHint: 'MANTÉN CLIC / ESPACIO',
    mechanic: 'hold',
    baseDuration: 5.1,
    minLevel: 2,
    holdTargetRatio: 0.48,
    winQuips: [
      '«¡Pero mira cómo beben!» Dignidad intacta.',
      'Sonrisa de acero inoxidable hasta el estribillo.',
      '¡Ole ese compás navideño!',
    ],
    failQuips: [
      'Se te escapó un bostezo y te pusieron a cantar solo.',
      '¡Te dieron la zambomba por perder el ritmo!',
      'Mirada fulminante de la tía (-1 Paciencia)',
    ],
    accentHex: '#15803d',
  },
  whatsapp: {
    id: 'whatsapp',
    speaker: 'Grupo «Familia 🎄»',
    character: 'mesa',
    situation: 'Llegan 47 stickers de Piolín al móvil en plena cena',
    instruction: 'Pulsa rápido para silenciar el grupo antes de que suene',
    shortAction: 'SILENCIA RÁPIDO',
    keyHint: 'CLIC / ESPACIO',
    mechanic: 'tap-rapid',
    baseDuration: 4.9,
    minLevel: 2,
    requiredTaps: 5,
    winQuips: [
      '¡Modo avión activado! Nadie escuchó el «¡Feliz Navidad!»',
      'Silenciado al milímetro antes del audio de 4 minutos.',
      '¡Dedos supersónicos contra el spam navideño!',
    ],
    failQuips: [
      'Sonó a todo volumen un villancico remix de la tía Paqui.',
      '«¿Quién está con el móvil en la mesa?» (-1 Paciencia)',
      'Tu teléfono vibró hasta caerse en la salsa de gambas.',
    ],
    accentHex: '#059669',
  },
  vuelta_casa: {
    id: 'vuelta_casa',
    speaker: 'Viaje de Vuelta',
    character: 'mesa',
    situation: 'Curva cerrada con niebla y el táper de croquetas resbalando en el salpicadero',
    instruction: 'Desliza a la derecha para tomar la curva sin volcar las croquetas de la abuela',
    shortAction: 'VOLANTAZO →',
    keyHint: '→ / D',
    mechanic: 'swipe-right',
    baseDuration: 4.7,
    minLevel: 4,
    winQuips: [
      '¡Trazada de rally! Ni una croqueta tocó la alfombrilla.',
      '¡Manos de piloto! El maletero lleno de sobras aguantó intacto.',
      '¡Curva superada! Ya queda menos para llegar a casa.',
    ],
    failQuips: [
      '¡Frenazo en seco! Lluvia de croquetas y polvorones por el parabrisas.',
      '¡Bache navideño! El cuñado casi se come el árbol ambientador.',
      '¡Volantazo tarde! Se abrió el táper de caldo en el asiento (-1 Paciencia)',
    ],
    accentHex: '#0284c7',
  },
  guardia_civil: {
    id: 'guardia_civil',
    speaker: 'Guardia Civil',
    character: 'guardia',
    situation: '¡ALTO! Control de la Guardia Civil en la rotonda de vuelta a casa',
    instruction: 'Mantén pulsado para frenar suave en el arcén y poner cara de santo',
    shortAction: 'FRENA Y SONRÍE',
    keyHint: 'MANTÉN CLIC / ESPACIO',
    mechanic: 'hold',
    baseDuration: 4.9,
    minLevel: 4,
    holdTargetRatio: 0.5,
    winQuips: [
      '«Buenas noches, agente, solo comí polvorones y agua con gas.»',
      '¡Frenada impecable! Los papeles estaban justo donde debían.',
      'El agente asiente: «Tenga cuidado con la niebla y feliz Navidad.»',
    ],
    failQuips: [
      '¡Te pasaste dos conos y frenaste encima de la linterna del agente!',
      'Se te caló el coche justo delante del patrulla (-1 Paciencia)',
      '«Baje la ventanilla y salga del vehículo, por favor…»',
    ],
    accentHex: '#15803d',
  },
  alcoholemia: {
    id: 'alcoholemia',
    speaker: 'Control de Alcoholemia',
    character: 'guardia',
    situation: 'El agente te acerca el etilómetro: «Sople fuerte y seguido hasta el pitido»',
    instruction: 'Pulsa rápido para soplar con pulmones de acero y marcar 0,00',
    shortAction: '¡SOPLA RÁPIDO!',
    keyHint: 'CLIC / ESPACIO',
    mechanic: 'tap-rapid',
    baseDuration: 5.0,
    minLevel: 4,
    requiredTaps: 6,
    winQuips: [
      '¡PIIIIP! 0,00 — «Increíble tras esas copas de la abuela. ¡Puede continuar!»',
      '¡Prueba superada! El polvorón absorbió hasta el aroma del Rioja.',
      '¡Etilómetro en verde! Directo a la cama con honores.',
    ],
    failQuips: [
      '¡ERROR DE SOPLIDO! «Caballero, el vino de la abuela ha hecho historia…»',
      'Te quedaste sin aire y el aparato pitó en rojo nuclear (-1 Paciencia)',
      '«Aparque ahí a la derecha y llame al cuñado para que venga a por usted.»',
    ],
    accentHex: '#2563eb',
  },
};

export const OPENING_SCENARIO_ORDER: ScenarioId[] = [
  'politica',
  'polvoron',
  'vino',
  'gambas',
  'novia_sobrino',
  'plomos',
];

export const ROAD_TRIP_SEQUENCE: ScenarioId[] = [
  'vuelta_casa',
  'guardia_civil',
  'alcoholemia',
];

export const ALL_SCENARIO_IDS: ScenarioId[] = [
  'politica',
  'polvoron',
  'vino',
  'gambas',
  'perro_jamon',
  'loteria',
  'cuentachistes',
  'suegra_receta',
  'plomos',
  'cripto_primo',
  'bingo',
  'pacharan',
  'amigo_invisible',
  'cunado_guitarra',
  'suegro_siesta',
  'sobras_taper',
  'karaoke_micro',
  'novia_sobrino',
  'policia',
  'platos',
  'turron',
  'discurso',
  'ia',
  'cava',
  'villancico',
  'whatsapp',
  'vuelta_casa',
  'guardia_civil',
  'alcoholemia',
];

export const GRANDMA_WINE_QUIPS: string[] = [
  'La Abuela te llena la copa: «¡Bebe, que estás muy delgado!»',
  'La Abuela insiste: «¡Otro culín de Rioja, que hoy es Nochebuena!»',
  'La Abuela sonríe: «¡Un poquito más, que el vino alegra el alma!»',
  'La Abuela te sirve a rebosar: «¡Venga, que te veo muy serio!»',
];

export const SCENARIO_OBJECT_LABELS: Record<ScenarioId, string> = {
  politica: 'Botella de Rioja',
  polvoron: 'Bandeja de Polvorones',
  vino: 'Tu Copa de Vino',
  gambas: 'Bandeja de Gambas',
  perro_jamon: 'Plato de Jamón',
  loteria: 'Décimo en la Bandeja',
  cuentachistes: 'El Tío Paco',
  suegra_receta: 'La Abuela',
  plomos: 'El Candelabro',
  cripto_primo: 'Botella de Rioja',
  bingo: 'La Pandereta del Bingo',
  pacharan: 'Tu Copa de Pacharán',
  amigo_invisible: 'Regalo de la Abuela',
  cunado_guitarra: 'La Pandereta',
  suegro_siesta: 'El Tío Paco',
  sobras_taper: 'La Abuela',
  karaoke_micro: 'La Pandereta Karaoke',
  novia_sobrino: 'Madre del Sobrino',
  policia: 'La Pandereta',
  platos: 'Plato de Porcelana',
  turron: 'Turrón de Alicante',
  discurso: 'Tu Copa',
  ia: 'Botella de Rioja',
  cava: 'Botella de Cava',
  villancico: 'La Pandereta',
  whatsapp: 'El Móvil en la Mesa',
  vuelta_casa: 'Táper de Croquetas',
  guardia_civil: 'El Volante',
  alcoholemia: 'El Etilómetro',
};

export const MILLION_TARGET_SCORE = 1_000_000;

export interface SpeedTierConfig {
  tier: number;
  minCleared: number;
  multiplier: number;
  scoreBoost: number; // Escalating arcade multiplier so hitting 1,000,000 pts is epic & achievable!
  baseDrunk: number; // Permanent drunkenness floor (0..1) that never fades from Nivel 2 onward
  levelName: string;
  banner: string;
}

export const SPEED_TIERS: SpeedTierConfig[] = [
  {
    tier: 1,
    minCleared: 0,
    multiplier: 1.0,
    scoreBoost: 1,
    baseDrunk: 0,
    levelName: 'Nivel 1 · Entrantes y Marisco',
    banner: '',
  },
  {
    tier: 2,
    minCleared: 3,
    multiplier: 1.12,
    scoreBoost: 3,
    baseDrunk: 0.3,
    levelName: 'Nivel 2 · Primeros Vinos y Plomos',
    banner: '¡NIVEL 2: LA BORRACHERA YA NO SE VA!',
  },
  {
    tier: 3,
    minCleared: 6,
    multiplier: 1.24,
    scoreBoost: 12,
    baseDrunk: 0.5,
    levelName: 'Nivel 3 · Parpadeo y Botones Bailones',
    banner: '¡NIVEL 3: PARPADEO DE LUCES Y MAREO!',
  },
  {
    tier: 4,
    minCleared: 9,
    multiplier: 1.36,
    scoreBoost: 45,
    baseDrunk: 0.68,
    levelName: 'Nivel 4 · Vuelta a Casa y Guardia Civil',
    banner: '¡NIVEL 4: CARRETERA Y APAGONES!',
  },
  {
    tier: 5,
    minCleared: 13,
    multiplier: 1.48,
    scoreBoost: 140,
    baseDrunk: 0.82,
    levelName: 'Nivel 5 · Visión Doble y Botones Escurridizos',
    banner: '¡NIVEL 5: VES DOBLE Y SALTAN LOS PLOMOS!',
  },
  {
    tier: 6,
    minCleared: 16,
    multiplier: 1.6,
    scoreBoost: 320,
    baseDrunk: 0.92,
    levelName: 'Nivel 6 · 4:00 AM Modo Discoteca y Apagón',
    banner: '¡NIVEL 6: CAOS TOTAL A OSCURAS!',
  },
  {
    tier: 7,
    minCleared: 20,
    multiplier: 1.72,
    scoreBoost: 600,
    baseDrunk: 1.0,
    levelName: 'Nivel 7 · Rumbo al Millón de Puntos',
    banner: '¡NIVEL 7: ÚLTIMO TRAMO AL MILLÓN!',
  },
];

export function getSpeedTierConfig(roundsCleared: number): SpeedTierConfig {
  let current = SPEED_TIERS[0];
  for (const cfg of SPEED_TIERS) {
    if (roundsCleared >= cfg.minCleared) {
      current = cfg;
    }
  }
  return current;
}

export function getDrunkLabel(drunkLevel: number): string {
  if (drunkLevel <= 0.05) return 'Sobrio';
  if (drunkLevel < 0.36) return 'Achispado (fijo)';
  if (drunkLevel < 0.58) return 'Puntillo Permanente';
  if (drunkLevel < 0.78) return '¡Ves Doble!';
  if (drunkLevel < 0.93) return 'Borrachera Nivel Cuñado';
  return '¡Modo 5:00 AM Total!';
}

export function getSurvivalRank(roundsCleared: number, isMillionVictory = false): {
  title: string;
  subtitle: string;
} {
  if (isMillionVictory) {
    return {
      title: '¡Héroe del Millón de Nochebuena!',
      subtitle: 'Llegaste al 1.000.000 de puntos a oscuras, viendo doble y esquivando todos los botones.',
    };
  }
  if (roundsCleared >= 15) {
    return {
      title: 'Leyenda de Nochebuena',
      subtitle: 'Sobreviviste al apagón, a las gambas, a la policía, a la abuela y a la Guardia Civil.',
    };
  }
  if (roundsCleared >= 10) {
    return {
      title: 'Piloto 0,0 de Madrugada',
      subtitle: 'Llegaste a casa con el táper de croquetas intacto y el etilómetro en verde.',
    };
  }
  if (roundsCleared >= 6) {
    return {
      title: 'Superviviente del Turrón',
      subtitle: 'Salvaste el jamón del perro, los plomos y el bingo familiar con honores.',
    };
  }
  if (roundsCleared >= 3) {
    return {
      title: 'Sobrino Diplomático',
      subtitle: 'Aguantaste los entrantes y las gambas, pero el vino de la abuela hizo estragos.',
    };
  }
  return {
    title: 'Víctima del Entrante',
    subtitle: 'Caíste antes de los postres. El año que viene, usa el Café con Anís.',
  };
}

export function getNextRankHint(roundsCleared: number): string | null {
  const milestones: [number, string][] = [
    [3, 'Sobrino Diplomático'],
    [6, 'Superviviente del Turrón'],
    [10, 'Piloto 0,0 de Madrugada'],
    [15, 'Leyenda de Nochebuena'],
  ];
  for (const [target, title] of milestones) {
    if (roundsCleared < target) {
      const diff = target - roundsCleared;
      return `¡Te faltaron solo ${diff} ${diff === 1 ? 'ronda' : 'rondas'} para «${title}»!`;
    }
  }
  return '¡Alcanza 1.000.000 pts para desbloquear los Créditos de Película!';
}
