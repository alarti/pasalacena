export type GamePhase = 'title' | 'playing' | 'paused' | 'gameover';

export type RoundPhase = 'intro' | 'active' | 'resolved';

export type MechanicType = 'swipe-left' | 'swipe-right' | 'tap-rapid' | 'hold';

export type ScenarioId =
  | 'politica'
  | 'polvoron'
  | 'vino'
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
  minLevel?: number; // unlocks at difficulty level (1..5)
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
  | { type: 'round-start'; scenarioId: ScenarioId; speedMultiplier: number }
  | { type: 'tap-progress'; scenarioId: ScenarioId; progress: number }
  | { type: 'hold-state'; scenarioId: ScenarioId; holding: boolean; progress: number }
  | { type: 'round-win'; scenarioId: ScenarioId; streak: number }
  | { type: 'round-fail'; scenarioId: ScenarioId; reason: 'timeout' | 'wrong-input' }
  | { type: 'speed-up'; tier: number; label: string; levelName: string }
  | { type: 'grandma-wine'; wineCount: number; duration: number; quip: string }
  | { type: 'game-reset' };

export interface RunSummary {
  score: number;
  bestScore: number;
  roundsCleared: number;
  bestRounds: number;
  maxStreak: number;
  speedTier: number;
  levelName: string;
  wineCups: number;
  rankTitle: string;
  rankSubtitle: string;
  isNewRecord: boolean;
}

export interface HudSnapshot {
  phase: GamePhase;
  roundPhase: RoundPhase;
  roundNumber: number;
  roundsCleared: number;
  score: number;
  bestScore: number;
  streak: number;
  maxStreak: number;
  lives: number;
  maxLives: number;
  speedMultiplier: number;
  speedTier: number;
  levelName: string;
  speedBanner: string | null;
  // Grandma's wine / tipsy system
  wineCups: number;
  tipsyRemaining: number;
  tipsyDuration: number;
  tipsyBanner: string | null;
  tipsyShiftX: number; // -1..1 offset factor for moving action buttons while dizzy
  tipsyShiftY: number; // -1..1 offset factor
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
