import {
  ALL_SCENARIO_IDS,
  CRAZY_EVENT_LABELS,
  GRANDMA_WINE_QUIPS,
  OPENING_SCENARIO_ORDER,
  POWERUP_META,
  POWERUP_ORDER,
  ROAD_TRIP_SEQUENCE,
  SCENARIOS,
  getSpeedTierConfig,
  getSurvivalRank,
} from './scenarios';
import type {
  CrazyEventId,
  GamePhase,
  HudSnapshot,
  OutcomeKind,
  PhysicsTrigger,
  PlayerInputEvent,
  PowerUpId,
  PowerUpInventory,
  RoundPhase,
  RunSummary,
  ScenarioDefinition,
  ScenarioId,
} from './types';

export interface EngineOptions {
  maxLives?: number;
  initialBestScore?: number;
  initialBestRounds?: number;
  wineInterval?: number; // rounds cleared between Grandma wine refills (default 3)
  rng?: () => number;
  onSaveBest?: (bestScore: number, bestRounds: number) => void;
}

const INTRO_DELAY = 0.25;
const RESOLVED_DELAY = 1.05;
const MIN_ROUND_DURATION = 2.9;
const SPEED_BANNER_DURATION = 1.6;
const POWERUP_BANNER_DURATION = 1.9;
const TIPSY_BASE_DURATION = 4.2;
const MAX_POWERUP_STACK = 3;

export class SobremesaEngine {
  private phase: GamePhase = 'title';
  private roundPhase: RoundPhase = 'intro';
  private roundNumber = 0;
  private roundsCleared = 0;
  private score = 0;
  private bestScore = 0;
  private bestRounds = 0;
  private streak = 0;
  private maxStreak = 0;
  private lives: number;
  private readonly maxLives: number;
  private readonly wineInterval: number;

  private speedMultiplier = 1.0;
  private speedTier = 1;
  private levelName = getSpeedTierConfig(0).levelName;
  private speedBanner: string | null = null;
  private speedBannerTimer = 0;

  // Grandma wine / tipsy system
  private wineCups = 0;
  private tipsyRemaining = 0;
  private tipsyDuration = TIPSY_BASE_DURATION;
  private tipsyBanner: string | null = null;
  private tipsyShiftX = 0;
  private tipsyShiftY = 0;
  private tipsyShuffleTimer = 0;

  // Mejoras (Power-Ups) & Crazy Fiesta Modifiers
  private powerUps: PowerUpInventory = {
    cafe_anis: 1,
    taper_croquetas: 1,
    zambomba_loca: 1,
  };
  private slowMoActive = false;
  private shieldActive = false;
  private doublePointsRounds = 0;
  private powerUpBanner: string | null = null;
  private powerUpBannerTimer = 0;
  private crazyEvent: CrazyEventId | null = null;
  private crazyEventBanner: string | null = null;
  private rewardCursor = 0;

  private currentScenario: ScenarioDefinition | null = null;
  private lastScenarioId: ScenarioId | null = null;
  private roadTripQueueIndex = 0;
  private roundDuration = 5.5;
  private timeRemaining = 5.5;
  private phaseTimer = 0;

  private tapsDone = 0;
  private tapsRequired = 4;
  private isHolding = false;
  private holdAccumulated = 0;
  private holdTargetSeconds = 2.1;
  private progress = 0;

  private outcome: OutcomeKind = 'none';
  private outcomeQuip = '';
  private summary: RunSummary | null = null;
  private quipCounter = 0;

  private readonly rng: () => number;
  private readonly onSaveBest?: (bestScore: number, bestRounds: number) => void;
  private pendingTriggers: PhysicsTrigger[] = [];

  constructor(options: EngineOptions = {}) {
    this.maxLives = options.maxLives ?? 4;
    this.lives = this.maxLives;
    this.wineInterval = options.wineInterval ?? 3;
    this.bestScore = options.initialBestScore ?? 0;
    this.bestRounds = options.initialBestRounds ?? 0;
    this.rng = options.rng ?? Math.random;
    this.onSaveBest = options.onSaveBest;
  }

  public getPhase(): GamePhase {
    return this.phase;
  }

  public startNewRun(forcedFirstScenario?: ScenarioId): PhysicsTrigger[] {
    this.phase = 'playing';
    this.roundNumber = 0;
    this.roundsCleared = 0;
    this.score = 0;
    this.streak = 0;
    this.maxStreak = 0;
    this.lives = this.maxLives;
    this.speedMultiplier = 1.0;
    this.speedTier = 1;
    this.levelName = getSpeedTierConfig(0).levelName;
    this.speedBanner = null;
    this.speedBannerTimer = 0;

    this.wineCups = 0;
    this.tipsyRemaining = 0;
    this.tipsyDuration = TIPSY_BASE_DURATION;
    this.tipsyBanner = null;
    this.tipsyShiftX = 0;
    this.tipsyShiftY = 0;
    this.tipsyShuffleTimer = 0;

    // Start every run with 1 charge of each festive Mejora so players can play wild right away!
    this.powerUps = {
      cafe_anis: 1,
      taper_croquetas: 1,
      zambomba_loca: 1,
    };
    this.slowMoActive = false;
    this.shieldActive = false;
    this.doublePointsRounds = 0;
    this.powerUpBanner = null;
    this.powerUpBannerTimer = 0;
    this.crazyEvent = null;
    this.crazyEventBanner = null;
    this.rewardCursor = 0;

    this.lastScenarioId = null;
    this.roadTripQueueIndex = 0;
    this.summary = null;
    this.outcome = 'none';
    this.outcomeQuip = '';
    this.isHolding = false;
    this.pendingTriggers = [{ type: 'game-reset' }];

    this.beginNextRound(forcedFirstScenario);
    return this.flushTriggers();
  }

  public returnToTitle(): PhysicsTrigger[] {
    this.phase = 'title';
    this.currentScenario = null;
    this.isHolding = false;
    this.outcome = 'none';
    this.outcomeQuip = '';
    this.speedBanner = null;
    this.tipsyRemaining = 0;
    this.tipsyBanner = null;
    this.tipsyShiftX = 0;
    this.tipsyShiftY = 0;
    this.slowMoActive = false;
    this.shieldActive = false;
    this.doublePointsRounds = 0;
    this.powerUpBanner = null;
    this.crazyEvent = null;
    this.crazyEventBanner = null;
    this.summary = null;
    this.pendingTriggers.push({ type: 'game-reset' });
    return this.flushTriggers();
  }

  public pause(): void {
    if (this.phase === 'playing') {
      this.phase = 'paused';
      this.isHolding = false;
    }
  }

  public resume(): void {
    if (this.phase === 'paused') {
      this.phase = 'playing';
    }
  }

  public usePowerUp(id: PowerUpId): PhysicsTrigger[] {
    if (this.phase !== 'playing' || !this.currentScenario) {
      return [];
    }
    if (this.powerUps[id] <= 0) {
      return [];
    }

    if (id === 'cafe_anis') {
      // Prevent wasting if slowMo is already active and player isn't tipsy
      if (this.slowMoActive && this.tipsyRemaining <= 0) {
        return [];
      }
      this.powerUps.cafe_anis -= 1;
      this.slowMoActive = true;
      this.tipsyRemaining = 0;
      this.tipsyBanner = null;
      this.tipsyShiftX = 0;
      this.tipsyShiftY = 0;
      const label = '☕ Café con Anís: ¡Reloj frenado y mareo fuera!';
      this.powerUpBanner = label;
      this.powerUpBannerTimer = POWERUP_BANNER_DURATION;
      this.pendingTriggers.push({ type: 'powerup-used', powerUpId: id, label });
      return this.flushTriggers();
    }

    if (id === 'taper_croquetas') {
      if (this.lives >= this.maxLives && this.shieldActive) {
        return [];
      }
      this.powerUps.taper_croquetas -= 1;
      this.score += 120;
      let label: string;
      if (this.lives < this.maxLives) {
        this.lives = Math.min(this.maxLives, this.lives + 1);
        label = '🥟 Táper de Croquetas: ¡+1 Paciencia y +120 pts!';
      } else {
        this.shieldActive = true;
        label = '🛡️ Táper de Croquetas: ¡Escudo contra el próximo drama!';
      }
      this.powerUpBanner = label;
      this.powerUpBannerTimer = POWERUP_BANNER_DURATION;
      this.pendingTriggers.push({ type: 'powerup-used', powerUpId: id, label });
      return this.flushTriggers();
    }

    if (id === 'zambomba_loca') {
      if (this.roundPhase === 'resolved') {
        return [];
      }
      this.powerUps.zambomba_loca -= 1;
      if (this.roundPhase === 'intro') {
        this.roundPhase = 'active';
      }
      this.doublePointsRounds = Math.min(4, this.doublePointsRounds + 2);
      const label = '💃 ¡ZAMBOMBA LOCA! Ronda salvada y ×2 puntos';
      this.powerUpBanner = label;
      this.powerUpBannerTimer = POWERUP_BANNER_DURATION;
      this.pendingTriggers.push({ type: 'powerup-used', powerUpId: id, label });
      this.progress = 1;
      this.resolveRoundWin(true);
      return this.flushTriggers();
    }

    return [];
  }

  public handleInput(event: PlayerInputEvent): PhysicsTrigger[] {
    if (this.phase !== 'playing' || !this.currentScenario) {
      return [];
    }

    if (event.type === 'hold-end') {
      this.isHolding = false;
      if (this.roundPhase === 'active' && this.currentScenario.mechanic === 'hold') {
        this.pendingTriggers.push({
          type: 'hold-state',
          scenarioId: this.currentScenario.id,
          holding: false,
          progress: this.progress,
        });
      }
      return this.flushTriggers();
    }

    if (this.roundPhase === 'intro') {
      this.roundPhase = 'active';
      this.phaseTimer = 0;
    }

    if (this.roundPhase !== 'active') {
      return [];
    }

    const scenario = this.currentScenario;

    if (scenario.mechanic === 'swipe-left') {
      if (event.type === 'swipe-left') {
        this.progress = 1;
        this.resolveRoundWin();
      } else if (event.type === 'swipe-right') {
        this.resolveRoundFail('wrong-input');
      }
    } else if (scenario.mechanic === 'swipe-right') {
      if (event.type === 'swipe-right') {
        this.progress = 1;
        this.resolveRoundWin();
      } else if (event.type === 'swipe-left') {
        this.resolveRoundFail('wrong-input');
      }
    } else if (scenario.mechanic === 'tap-rapid') {
      if (event.type === 'tap') {
        this.tapsDone += 1;
        this.progress = Math.min(1, this.tapsDone / this.tapsRequired);
        this.pendingTriggers.push({
          type: 'tap-progress',
          scenarioId: scenario.id,
          progress: this.progress,
        });
        if (this.tapsDone >= this.tapsRequired) {
          this.resolveRoundWin();
        }
      }
    } else if (scenario.mechanic === 'hold') {
      if (event.type === 'hold-start') {
        this.isHolding = true;
        this.pendingTriggers.push({
          type: 'hold-state',
          scenarioId: scenario.id,
          holding: true,
          progress: this.progress,
        });
      }
    }

    return this.flushTriggers();
  }

  public step(rawDt: number): PhysicsTrigger[] {
    if (this.phase !== 'playing') {
      return [];
    }

    // Clamp only tab-switch stalls; keep real-time pacing accurate even at ~10fps software WebGL
    const dt = Math.min(Math.max(rawDt, 0), 0.25);

    if (this.speedBannerTimer > 0) {
      this.speedBannerTimer = Math.max(0, this.speedBannerTimer - dt);
      if (this.speedBannerTimer === 0) {
        this.speedBanner = null;
      }
    }

    if (this.powerUpBannerTimer > 0) {
      this.powerUpBannerTimer = Math.max(0, this.powerUpBannerTimer - dt);
      if (this.powerUpBannerTimer === 0) {
        this.powerUpBanner = null;
      }
    }

    // Tick down Grandma's wine tipsy blur & moving controls effect
    if (this.tipsyRemaining > 0) {
      this.tipsyRemaining = Math.max(0, this.tipsyRemaining - dt);
      this.tipsyShuffleTimer -= dt;
      if (this.tipsyShuffleTimer <= 0 && this.tipsyRemaining > 0.35) {
        this.tipsyShuffleTimer = 1.45;
        this.pickTipsyButtonOffset();
      }
      if (this.tipsyRemaining === 0) {
        this.tipsyBanner = null;
        this.tipsyShiftX = 0;
        this.tipsyShiftY = 0;
      }
    }

    if (this.roundPhase === 'intro') {
      this.phaseTimer -= dt;
      if (this.phaseTimer <= 0) {
        this.roundPhase = 'active';
      }
      return this.flushTriggers();
    }

    if (this.roundPhase === 'active' && this.currentScenario) {
      // Café con Anís slows down the round fuse dramatically while letting hold progress fill at full speed!
      const timerScale = this.slowMoActive ? 0.42 : 1.0;
      this.timeRemaining = Math.max(0, this.timeRemaining - dt * timerScale);

      if (this.currentScenario.mechanic === 'hold') {
        if (this.isHolding) {
          this.holdAccumulated = Math.min(
            this.holdTargetSeconds,
            this.holdAccumulated + dt,
          );
        } else {
          // Forgiving gentle decay when released
          this.holdAccumulated = Math.max(0, this.holdAccumulated - dt * 0.25);
        }

        this.progress = Math.min(1, this.holdAccumulated / this.holdTargetSeconds);
        this.pendingTriggers.push({
          type: 'hold-state',
          scenarioId: this.currentScenario.id,
          holding: this.isHolding,
          progress: this.progress,
        });

        if (this.holdAccumulated >= this.holdTargetSeconds) {
          this.resolveRoundWin();
          return this.flushTriggers();
        }
      }

      if (this.timeRemaining <= 0) {
        this.resolveRoundFail('timeout');
      }

      return this.flushTriggers();
    }

    if (this.roundPhase === 'resolved') {
      this.phaseTimer -= dt;
      if (this.phaseTimer <= 0) {
        if (this.lives <= 0) {
          this.enterGameOver();
        } else {
          this.beginNextRound();
        }
      }
    }

    return this.flushTriggers();
  }

  public getSnapshot(): HudSnapshot {
    return {
      phase: this.phase,
      roundPhase: this.roundPhase,
      roundNumber: this.roundNumber,
      roundsCleared: this.roundsCleared,
      score: Math.round(this.score),
      bestScore: Math.round(this.bestScore),
      streak: this.streak,
      maxStreak: this.maxStreak,
      lives: this.lives,
      maxLives: this.maxLives,
      speedMultiplier: this.speedMultiplier,
      speedTier: this.speedTier,
      levelName: this.levelName,
      speedBanner: this.speedBanner,
      wineCups: this.wineCups,
      tipsyRemaining: this.tipsyRemaining,
      tipsyDuration: this.tipsyDuration,
      tipsyBanner: this.tipsyBanner,
      tipsyShiftX: this.tipsyShiftX,
      tipsyShiftY: this.tipsyShiftY,
      powerUps: { ...this.powerUps },
      slowMoActive: this.slowMoActive,
      shieldActive: this.shieldActive,
      doublePointsRounds: this.doublePointsRounds,
      partyMode: this.streak >= 3,
      powerUpBanner: this.powerUpBanner,
      crazyEvent: this.crazyEvent,
      crazyEventBanner: this.crazyEventBanner,
      scenario: this.currentScenario,
      progress: this.progress,
      isHolding: this.isHolding,
      tapsDone: this.tapsDone,
      tapsRequired: this.tapsRequired,
      outcome: this.outcome,
      outcomeQuip: this.outcomeQuip,
      timeRemaining: this.timeRemaining,
      roundDuration: this.roundDuration,
      summary: this.summary,
    };
  }

  private pickNextScenario(): ScenarioDefinition {
    const idx = this.roundNumber;
    if (idx < OPENING_SCENARIO_ORDER.length) {
      return SCENARIOS[OPENING_SCENARIO_ORDER[idx]];
    }

    // Upon reaching Level 4 (Vuelta a Casa), guarantee the full Road Trip -> Guardia Civil -> Breathalyzer sequence!
    if (this.speedTier >= 4 && this.roadTripQueueIndex < ROAD_TRIP_SEQUENCE.length) {
      const roadId = ROAD_TRIP_SEQUENCE[this.roadTripQueueIndex];
      this.roadTripQueueIndex += 1;
      return SCENARIOS[roadId];
    }

    // Unlock progressively wilder scenarios by level tier
    const unlocked = ALL_SCENARIO_IDS.filter((id) => {
      const def = SCENARIOS[id];
      return (def.minLevel ?? 1) <= this.speedTier && id !== this.lastScenarioId;
    });
    const pool = unlocked.length > 0 ? unlocked : ALL_SCENARIO_IDS.filter((id) => id !== this.lastScenarioId);
    const chosenId = pool[Math.floor(this.rng() * pool.length)] ?? pool[0];
    return SCENARIOS[chosenId];
  }

  private pickTipsyButtonOffset(): void {
    // Playful, gentler on-screen-safe wobble so the dizzy controls are funny rather than punishing
    const signX = this.tipsyShiftX >= 0 ? -1 : 1;
    const magX = 0.42 + this.rng() * 0.38;
    const magY = -0.22 - this.rng() * 0.45;
    this.tipsyShiftX = signX * magX;
    this.tipsyShiftY = magY;
  }

  private triggerGrandmaWine(): void {
    this.wineCups += 1;
    const duration = Math.min(6.2, TIPSY_BASE_DURATION + (this.wineCups - 1) * 0.45);
    this.tipsyDuration = duration;
    this.tipsyRemaining = duration;
    this.tipsyShuffleTimer = 1.35;
    const quip = GRANDMA_WINE_QUIPS[(this.wineCups - 1) % GRANDMA_WINE_QUIPS.length];
    this.tipsyBanner = quip;
    this.pickTipsyButtonOffset();

    this.pendingTriggers.push({
      type: 'grandma-wine',
      wineCount: this.wineCups,
      duration,
      quip,
    });
  }

  private awardPowerUpDrop(): void {
    // Prioritize Táper de Croquetas when below max patience, otherwise cycle through all 3 Mejoras
    let chosen: PowerUpId;
    if (this.lives < this.maxLives && this.powerUps.taper_croquetas < MAX_POWERUP_STACK) {
      chosen = 'taper_croquetas';
    } else {
      const candidate = POWERUP_ORDER[this.rewardCursor % POWERUP_ORDER.length];
      this.rewardCursor += 1;
      chosen =
        this.powerUps[candidate] < MAX_POWERUP_STACK
          ? candidate
          : POWERUP_ORDER.find((id) => this.powerUps[id] < MAX_POWERUP_STACK) ?? candidate;
    }

    if (this.powerUps[chosen] < MAX_POWERUP_STACK) {
      this.powerUps[chosen] += 1;
      const meta = POWERUP_META[chosen];
      const label = `🎁 ¡Mejora ganada! +1 ${meta.name}`;
      this.powerUpBanner = label;
      this.powerUpBannerTimer = POWERUP_BANNER_DURATION;
      this.pendingTriggers.push({
        type: 'powerup-earned',
        powerUpId: chosen,
        label,
      });
    }
  }

  private rollCrazyEvent(scenarioId: ScenarioId): CrazyEventId | null {
    if (scenarioId === 'plomos') {
      return 'apagon';
    }
    if (
      scenarioId === 'vuelta_casa' ||
      scenarioId === 'guardia_civil' ||
      scenarioId === 'alcoholemia' ||
      this.roundNumber < 4
    ) {
      return null;
    }
    const roll = this.rng();
    if (roll < 0.16) return 'doble_puntos';
    if (roll < 0.30) return 'mesa_loca';
    if (roll < 0.42) return 'fiesta';
    return null;
  }

  private beginNextRound(forcedScenarioId?: ScenarioId): void {
    const scenario =
      forcedScenarioId && SCENARIOS[forcedScenarioId]
        ? SCENARIOS[forcedScenarioId]
        : this.pickNextScenario();
    this.roundNumber += 1;
    this.currentScenario = scenario;
    this.lastScenarioId = scenario.id;
    this.slowMoActive = false;

    const scaledDuration = Math.max(
      MIN_ROUND_DURATION,
      scenario.baseDuration / this.speedMultiplier,
    );
    this.roundDuration = scaledDuration;
    this.timeRemaining = scaledDuration;
    this.roundPhase = 'intro';
    this.phaseTimer = Math.max(0.16, INTRO_DELAY / this.speedMultiplier);

    this.tapsDone = 0;
    const extraTaps = this.speedTier >= 5 ? 2 : this.speedTier >= 3 ? 1 : 0;
    // Breathalyzer gets fun extra puffs for Grandma's wine, capped kindly at +2
    const winePenaltyTaps = scenario.id === 'alcoholemia' ? Math.min(2, this.wineCups) : 0;
    this.tapsRequired = (scenario.requiredTaps ?? 4) + extraTaps + winePenaltyTaps;

    this.isHolding = false;
    this.holdAccumulated = 0;
    this.holdTargetSeconds = Math.max(
      0.95,
      scaledDuration * (scenario.holdTargetRatio ?? 0.47),
    );
    this.progress = 0;
    this.outcome = 'none';
    this.outcomeQuip = '';

    // Roll a wild festive modifier for extra Spanish Nochebuena chaos!
    this.crazyEvent = this.rollCrazyEvent(scenario.id);
    this.crazyEventBanner = this.crazyEvent ? CRAZY_EVENT_LABELS[this.crazyEvent] : null;
    if (this.crazyEvent) {
      this.pendingTriggers.push({
        type: 'crazy-event',
        eventId: this.crazyEvent,
        label: CRAZY_EVENT_LABELS[this.crazyEvent],
      });
    }

    // If still tipsy entering a new round, shift buttons gently
    if (this.tipsyRemaining > 0.35) {
      this.pickTipsyButtonOffset();
    }

    this.pendingTriggers.push({
      type: 'round-start',
      scenarioId: scenario.id,
      speedMultiplier: this.speedMultiplier,
      crazyEvent: this.crazyEvent,
    });
  }

  private resolveRoundWin(viaZambomba = false): void {
    if (!this.currentScenario || this.roundPhase === 'resolved') return;

    this.roundsCleared += 1;
    this.streak += 1;
    if (this.streak > this.maxStreak) {
      this.maxStreak = this.streak;
    }

    const speedRatio = this.roundDuration > 0 ? this.timeRemaining / this.roundDuration : 0;
    const basePoints = 100;
    const reflexBonus = Math.round(speedRatio * 60);
    const streakBonus = Math.min(160, (this.streak - 1) * 25);
    const tierBonus = (this.speedTier - 1) * 30;
    const tipsyBonus = this.tipsyRemaining > 0 ? 50 : 0;
    const partyBonus = this.streak >= 3 ? 40 : 0;
    const isDouble = this.doublePointsRounds > 0 || this.crazyEvent === 'doble_puntos';
    const multiplier = isDouble ? 2 : 1;

    this.score += (basePoints + reflexBonus + streakBonus + tierBonus + tipsyBonus + partyBonus) * multiplier;

    if (!viaZambomba && this.doublePointsRounds > 0) {
      this.doublePointsRounds = Math.max(0, this.doublePointsRounds - 1);
    }

    this.outcome = 'win';
    this.outcomeQuip = viaZambomba
      ? '¡ZAMBOMBAZO MAESTRO! Toda la mesa se puso a bailar y el problema voló.'
      : this.pickQuip(this.currentScenario.winQuips);
    this.roundPhase = 'resolved';
    this.phaseTimer = Math.max(0.75, RESOLVED_DELAY / Math.sqrt(this.speedMultiplier));
    this.isHolding = false;
    this.slowMoActive = false;

    this.pendingTriggers.push({
      type: 'round-win',
      scenarioId: this.currentScenario.id,
      streak: this.streak,
      partyMode: this.streak >= 3 || viaZambomba,
    });

    // Check difficulty level / tempo escalation (gentler & smoother endless ramp!)
    const nextTier = getSpeedTierConfig(this.roundsCleared);
    if (nextTier.tier > this.speedTier) {
      this.speedTier = nextTier.tier;
      this.speedMultiplier = nextTier.multiplier;
      this.levelName = nextTier.levelName;
      this.speedBanner = nextTier.banner;
      this.speedBannerTimer = SPEED_BANNER_DURATION;
      this.pendingTriggers.push({
        type: 'speed-up',
        tier: nextTier.tier,
        label: nextTier.banner,
        levelName: nextTier.levelName,
      });
    } else if (this.roundsCleared >= 14) {
      this.speedMultiplier = Math.min(1.85, Number((this.speedMultiplier + 0.03).toFixed(3)));
    }

    // Award a new festive Mejora every 2 cleared rounds!
    if (this.roundsCleared % 2 === 0) {
      this.awardPowerUpDrop();
    }

    // Grandma refills your wine every `wineInterval` cleared rounds!
    if (this.wineInterval > 0 && this.roundsCleared % this.wineInterval === 0) {
      this.triggerGrandmaWine();
    }
  }

  private resolveRoundFail(reason: 'timeout' | 'wrong-input'): void {
    if (!this.currentScenario || this.roundPhase === 'resolved') return;

    // Golden Croquetas Shield absorbs a mistake without losing Patience!
    if (this.shieldActive) {
      this.shieldActive = false;
      this.outcome = 'win';
      this.outcomeQuip = '🛡️ ¡Escudo de croquetas! La abuela te tapó el fallo y no pierdes paciencia.';
      this.roundPhase = 'resolved';
      this.phaseTimer = 1.05;
      this.isHolding = false;
      this.slowMoActive = false;
      this.pendingTriggers.push({
        type: 'shield-saved',
        scenarioId: this.currentScenario.id,
      });
      return;
    }

    this.lives = Math.max(0, this.lives - 1);
    this.streak = 0;
    this.outcome = 'fail';
    this.outcomeQuip = this.pickQuip(this.currentScenario.failQuips);
    this.roundPhase = 'resolved';
    this.phaseTimer = this.lives <= 0 ? 0.65 : 1.05;
    this.isHolding = false;
    this.slowMoActive = false;

    this.pendingTriggers.push({
      type: 'round-fail',
      scenarioId: this.currentScenario.id,
      reason,
    });
  }

  private enterGameOver(): void {
    this.phase = 'gameover';
    this.tipsyRemaining = 0;
    this.tipsyBanner = null;
    this.tipsyShiftX = 0;
    this.tipsyShiftY = 0;
    this.slowMoActive = false;
    this.crazyEvent = null;
    this.crazyEventBanner = null;

    const finalScore = Math.round(this.score);
    const isNewRecord = finalScore > this.bestScore && finalScore > 0;

    if (finalScore > this.bestScore) {
      this.bestScore = finalScore;
    }
    if (this.roundsCleared > this.bestRounds) {
      this.bestRounds = this.roundsCleared;
    }

    this.onSaveBest?.(this.bestScore, this.bestRounds);

    const rank = getSurvivalRank(this.roundsCleared);
    this.summary = {
      score: finalScore,
      bestScore: this.bestScore,
      roundsCleared: this.roundsCleared,
      bestRounds: this.bestRounds,
      maxStreak: this.maxStreak,
      speedTier: this.speedTier,
      levelName: this.levelName,
      wineCups: this.wineCups,
      rankTitle: rank.title,
      rankSubtitle: rank.subtitle,
      isNewRecord,
    };
  }

  private pickQuip(list: string[]): string {
    this.quipCounter += 1;
    return list[this.quipCounter % list.length];
  }

  private flushTriggers(): PhysicsTrigger[] {
    if (this.pendingTriggers.length === 0) return [];
    const copy = this.pendingTriggers;
    this.pendingTriggers = [];
    return copy;
  }
}
