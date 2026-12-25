import type { ScenarioDefinition, ScenarioId } from './types';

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
    baseDuration: 4.8,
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
    baseDuration: 4.9,
    minLevel: 1,
    requiredTaps: 5,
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
    baseDuration: 4.5,
    minLevel: 1,
    holdTargetRatio: 0.56,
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
  novia_sobrino: {
    id: 'novia_sobrino',
    speaker: '¡Visita Sorpresa!',
    character: 'mujer',
    situation: 'La novia del sobrino viene a llevárselo de fiesta y la madre de tu sobrino entra en cólera',
    instruction: 'Mantén pulsado para sujetar a la madre del sobrino y que no le arranque los pelos',
    shortAction: 'SUJETA A SU MADRE',
    keyHint: 'MANTÉN CLIC / ESPACIO',
    mechanic: 'hold',
    baseDuration: 4.8,
    minLevel: 1,
    holdTargetRatio: 0.56,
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
    baseDuration: 4.5,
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
    baseDuration: 4.4,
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
    baseDuration: 4.5,
    minLevel: 2,
    holdTargetRatio: 0.58,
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
    baseDuration: 4.2,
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
    baseDuration: 4.2,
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
    baseDuration: 4.5,
    minLevel: 1,
    requiredTaps: 6,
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
    baseDuration: 4.3,
    minLevel: 2,
    holdTargetRatio: 0.58,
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
    baseDuration: 4.1,
    minLevel: 3,
    requiredTaps: 7,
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
    baseDuration: 3.9,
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
    baseDuration: 4.1,
    minLevel: 4,
    holdTargetRatio: 0.6,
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
    baseDuration: 4.2,
    minLevel: 4,
    requiredTaps: 7,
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
  'novia_sobrino',
  'policia',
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

export interface SpeedTierConfig {
  tier: number;
  minCleared: number;
  multiplier: number;
  levelName: string;
  banner: string;
}

export const SPEED_TIERS: SpeedTierConfig[] = [
  { tier: 1, minCleared: 0, multiplier: 1.0, levelName: 'Nivel 1 · Entrantes', banner: '' },
  { tier: 2, minCleared: 3, multiplier: 1.18, levelName: 'Nivel 2 · Postres y Discurso', banner: '¡NIVEL 2: MÁS RÁPIDO!' },
  { tier: 3, minCleared: 6, multiplier: 1.38, levelName: 'Nivel 3 · Debates e IA', banner: '¡NIVEL 3: SE CALIENTA LA MESA!' },
  { tier: 4, minCleared: 9, multiplier: 1.56, levelName: 'Nivel 4 · Vuelta a Casa y Guardia Civil', banner: '¡NIVEL 4: VIAJE DE VUELTA!' },
  { tier: 5, minCleared: 13, multiplier: 1.82, levelName: 'Nivel 5 · Control Extremo de Madrugada', banner: '¡NIVEL 5: CAOS TOTAL!' },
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

export function getSurvivalRank(roundsCleared: number): {
  title: string;
  subtitle: string;
} {
  if (roundsCleared >= 15) {
    return {
      title: 'Leyenda de Nochebuena',
      subtitle: 'Sobreviviste al cuñado, a la policía, a la abuela y al control de la Guardia Civil.',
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
      subtitle: 'Llegaste hasta las copas y la visita sorpresa con el mantel casi intacto.',
    };
  }
  if (roundsCleared >= 3) {
    return {
      title: 'Sobrino Diplomático',
      subtitle: 'Aguantaste los entrantes, pero el vino de la abuela hizo estragos.',
    };
  }
  return {
    title: 'Víctima del Entrante',
    subtitle: 'Caíste antes de los postres. El año que viene, siéntate junto a la puerta.',
  };
}
