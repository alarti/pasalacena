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
};

export const OPENING_SCENARIO_ORDER: ScenarioId[] = [
  'politica',
  'polvoron',
  'vino',
];

export const ALL_SCENARIO_IDS: ScenarioId[] = [
  'politica',
  'polvoron',
  'vino',
  'platos',
  'turron',
  'discurso',
  'ia',
  'cava',
  'villancico',
  'whatsapp',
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
  { tier: 4, minCleared: 10, multiplier: 1.58, levelName: 'Nivel 4 · Sobremesa Extrema', banner: '¡NIVEL 4: SOBREMESA EN LLAMAS!' },
  { tier: 5, minCleared: 14, multiplier: 1.8, levelName: 'Nivel 5 · Caos de Madrugada', banner: '¡NIVEL 5: CAOS TOTAL!' },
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
  if (roundsCleared >= 16) {
    return {
      title: 'Leyenda de Nochebuena',
      subtitle: 'Ni diez cuñados, ni la IA ni cinco copas de la abuela pueden contigo.',
    };
  }
  if (roundsCleared >= 11) {
    return {
      title: 'Maestro del Polvorón',
      subtitle: 'Esquivaste el Discurso del Rey, corchos y preguntas incómodas con clase.',
    };
  }
  if (roundsCleared >= 6) {
    return {
      title: 'Superviviente del Turrón',
      subtitle: 'Llegaste hasta las copas con el mantel casi intacto y sonrisa firme.',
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
