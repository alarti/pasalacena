export type GamePhase = 'title' | 'playing' | 'paused' | 'gameover' | 'victory';

export type RoundPhase = 'intro' | 'active' | 'resolved';

export type MechanicType = 'swipe-left' | 'swipe-right' | 'tap-rapid' | 'hold';

export type LightsState = 'normal' | 'flicker' | 'blackout' | 'disco';

export type ControlMode = 'dock' | 'object';

export type ButtonAnchor =
  | 'bottom-center'
  | 'bottom-left'
  | 'bottom-right'
  | 'mid-left'
  | 'mid-right'
  | 'upper-left'
  | 'upper-right';

export type ScenarioId =
  | 'politica'
  | 'polvoron'
  | 'vino'
  | 'gambas'
  | 'loteria'
  | 'cuentachistes'
  | 'suegra_receta'
  | 'perro_jamon'
  | 'plomos'
  | 'cripto_primo'
  | 'bingo'
  | 'pacharan'
  | 'amigo_invisible'
  | 'cunado_guitarra'
  | 'suegro_siesta'
  | 'sobras_taper'
  | 'karaoke_micro'
  | 'novia_sobrino'
  | 'policia'
  | 'cava'
  | 'turron'
  | 'villancico'
  | 'platos'
  | 'discurso'
  | 'ia'
  | 'whatsapp'
  | 'vuelta_casa'
  | 'guardia_civil'
  | 'alcoholemia';

export type PowerUpId = 'cafe_anis' | 'taper_croquetas' | 'zambomba_loca';

export type PowerUpInventory = Record<PowerUpId, number>;

export type CrazyEventId = 'fiesta' | 'doble_puntos' | 'mesa_loca' | 'apagon';

export type MissionKind = 'streak' | 'perfects' | 'powerups' | 'rounds' | 'wine';

export interface ActiveMission {
  id: string;
  kind: MissionKind;
  label: string;
  progress: number;
  target: number;
  rewardPoints: number;
}

export type CharacterId = 'cunado' | 'abuela' | 'tio' | 'mujer' | 'policia' | 'guardia' | 'mesa';

export interface ScenarioDefinition {
  id: ScenarioId;
  speaker: string;
  character: CharacterId;
  situation: string;
  instruction: string;
  shortAction: string;
  keyHint: string;
  mechanic: MechanicType;
  baseDuration: number; // seconds at 1.0x speed
  minLevel?: number; // unlocks at difficulty level (1..8)
  requiredTaps?: number; // for tap-rapid
  holdTargetRatio?: number; // fraction of round to keep holding
  winQuips: string[];
  failQuips: string[];
  accentHex: string;
}

export type PlayerInputEvent =
  | { type: 'swipe-left' }
  | { type: 'swipe-right' }
  | { type: 'tap' }
  | { type: 'hold-start' }
  | { type: 'hold-end' };

export type OutcomeKind = 'none' | 'win' | 'fail';

export type PhysicsTrigger =
  | { type: 'round-start'; scenarioId: ScenarioId; speedMultiplier: number; crazyEvent?: CrazyEventId | null; lightsState?: LightsState; controlMode?: ControlMode }
  | { type: 'tap-progress'; scenarioId: ScenarioId; progress: number }
  | { type: 'hold-state'; scenarioId: ScenarioId; holding: boolean; progress: number }
  | { type: 'round-win'; scenarioId: ScenarioId; streak: number; partyMode: boolean; perfect: boolean }
  | { type: 'round-fail'; scenarioId: ScenarioId; reason: 'timeout' | 'wrong-input' }
  | { type: 'shield-saved'; scenarioId: ScenarioId }
  | { type: 'speed-up'; tier: number; label: string; levelName: string }
  | { type: 'grandma-wine'; wineCount: number; duration: number; quip: string; drunkLevel: number }
  | { type: 'lights-change'; state: LightsState }
  | { type: 'powerup-used'; powerUpId: PowerUpId; label: string }
  | { type: 'powerup-earned'; powerUpId: PowerUpId; label: string }
  | { type: 'fever-start'; rounds: number }
  | { type: 'mission-complete'; label: string; rewardPoints: number }
  | { type: 'crazy-event'; eventId: CrazyEventId; label: string }
  | { type: 'million-victory'; finalScore: number }
  | { type: 'game-reset' };

export interface RunSummary {
  score: number;
  bestScore: number;
  roundsCleared: number;
  bestRounds: number;
  maxStreak: number;
  perfectCount: number;
  missionsCompleted: number;
  discoveredCount: number;
  totalScenarios: number;
  nextRankHint: string | null;
  speedTier: number;
  levelName: string;
  wineCups: number;
  rankTitle: string;
  rankSubtitle: string;
  isNewRecord: boolean;
  isMillionVictory?: boolean;
}

export interface HudSnapshot {
  phase: GamePhase;
  roundPhase: RoundPhase;
  roundNumber: number;
  roundsCleared: number;
  score: number;
  targetScore: number; // 1,000,000 pts triggers Movie Credits Finale!
  bestScore: number;
  streak: number;
  maxStreak: number;
  lives: number;
  maxLives: number;
  speedMultiplier: number;
  speedTier: number;
  levelName: string;
  speedBanner: string | null;
  // Persistent escalating drunkenness, room lighting chaos & dynamic control placement
  wineCups: number;
  drunkLevel: number; // 0..1 persistent drunkenness that never fades once started (paused briefly by Café con Anís)
  drunkLabel: string; // e.g. "Sobrio", "Achispado", "Borrachera Permanente", "Ves Doble", "Coma de Polvorón"
  lightsState: LightsState; // 'normal' | 'flicker' | 'blackout' | 'disco'
  controlMode: ControlMode; // 'dock' (screen zones) or 'object' (the 3D game prop itself is the button!)
  buttonAnchor: ButtonAnchor; // relocating screen zone per level when controlMode === 'dock'
  targetObjectLabel: string; // Spanish name of the 3D prop that becomes the button in 'object' mode
  doubleVision: boolean; // renders ghostly duplicate button/card shimmer at high drunk levels
  buttonDodgeChance: number; // 0..1 playful dodge chance when hovering action button
  buttonScale: number; // shrinks/breathes slightly at higher levels
  tipsyRemaining: number;
  tipsyDuration: number;
  tipsyBanner: string | null;
  tipsyShiftX: number; // -1..1 offset factor for moving action buttons while drunk
  tipsyShiftY: number; // -1..1 offset factor
  // Mejoras (Power-Ups), Fiebre Navideña, Live Mission & Album Progress
  powerUps: PowerUpInventory;
  slowMoActive: boolean;
  shieldActive: boolean;
  doublePointsRounds: number;
  partyMode: boolean;
  feverCharge: number; // 0..4
  feverRounds: number; // > 0 when ¡FIEBRE NAVIDEÑA ×3! is active
  scoreMultiplier: number; // live total multiplier (level score boost * double * fever)
  levelScoreBoost: number; // escalating level multiplier so 1,000,000 pts is thrillingly reachable
  lastPointsAwarded: number;
  lastWasPerfect: boolean;
  isNewStory: boolean;
  discoveredCount: number;
  totalScenarios: number;
  activeMission: ActiveMission | null;
  missionBanner: string | null;
  powerUpBanner: string | null;
  crazyEvent: CrazyEventId | null;
  crazyEventBanner: string | null;
  scenario: ScenarioDefinition | null;
  progress: number; // 0..1 progress of current tap or hold mechanic
  isHolding: boolean;
  tapsDone: number;
  tapsRequired: number;
  outcome: OutcomeKind;
  outcomeQuip: string;
  timeRemaining: number;
  roundDuration: number;
  summary: RunSummary | null;
}
