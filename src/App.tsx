import { useCallback, useEffect, useRef, useState } from 'react';
import { GameHud } from './components/GameHud';
import { OfflineIndicator } from './components/OfflineIndicator';
import { StatusModal } from './components/StatusModal';
import { TitleOverlay } from './components/TitleOverlay';
import { VictoryCredits } from './components/VictoryCredits';
import { SobremesaAudio } from './game/audio';
import { SobremesaEngine } from './game/engine';
import { SobremesaScene } from './game/scene';
import type {
  ButtonAnchor,
  ControlMode,
  HudSnapshot,
  LightsState,
  PhysicsTrigger,
  PlayerInputEvent,
  PowerUpId,
  ScenarioId,
} from './game/types';

const STORAGE_BEST_SCORE_KEY = 'sobremesa_best_score_v1';
const STORAGE_BEST_ROUNDS_KEY = 'sobremesa_best_rounds_v1';
const STORAGE_ALBUM_KEY = 'sobremesa_album_v1';

function readStoredInt(key: string): number {
  try {
    const raw = window.localStorage.getItem(key);
    const parsed = raw ? parseInt(raw, 10) : 0;
    return Number.isFinite(parsed) && parsed > 0 ? parsed : 0;
  } catch {
    return 0;
  }
}

function readStoredAlbum(): ScenarioId[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_ALBUM_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as ScenarioId[]) : [];
  } catch {
    return [];
  }
}

function saveStoredAlbum(discovered: ScenarioId[]): void {
  try {
    window.localStorage.setItem(STORAGE_ALBUM_KEY, JSON.stringify(discovered));
  } catch {
    // Ignore storage errors
  }
}

function saveStoredBest(score: number, rounds: number): void {
  try {
    window.localStorage.setItem(STORAGE_BEST_SCORE_KEY, String(Math.round(score)));
    window.localStorage.setItem(STORAGE_BEST_ROUNDS_KEY, String(Math.round(rounds)));
  } catch {
    // Ignore storage errors in private sandboxes
  }
}

export default function App() {
  const canvasMountRef = useRef<HTMLDivElement | null>(null);
  const timerBarRef = useRef<HTMLDivElement | null>(null);
  const flashlightRef = useRef<HTMLDivElement | null>(null);
  const objectTargetRef = useRef<HTMLDivElement | null>(null);
  const sceneRef = useRef<SobremesaScene | null>(null);
  const audioRef = useRef<SobremesaAudio | null>(null);

  const engineRef = useRef<SobremesaEngine | null>(null);
  if (!engineRef.current) {
    engineRef.current = new SobremesaEngine({
      initialBestScore: typeof window !== 'undefined' ? readStoredInt(STORAGE_BEST_SCORE_KEY) : 0,
      initialBestRounds: typeof window !== 'undefined' ? readStoredInt(STORAGE_BEST_ROUNDS_KEY) : 0,
      initialDiscoveredScenarios: typeof window !== 'undefined' ? readStoredAlbum() : [],
      onSaveBest: saveStoredBest,
      onSaveDiscovered: saveStoredAlbum,
    });
  }

  const [hud, setHud] = useState<HudSnapshot>(() => engineRef.current!.getSnapshot());
  const [muted, setMuted] = useState(false);
  const [webglError, setWebglError] = useState(false);

  // Track last integer countdown tick for urgency audio & throttled HUD sync
  const lastSecondRef = useRef<number>(99);
  const lastHudSyncRef = useRef<number>(0);
  const lastPhaseKeyRef = useRef<string>('');
  const gestureRef = useRef<{
    active: boolean;
    startX: number;
    startY: number;
    swiped: boolean;
    pointerId: number | null;
  }>({
    active: false,
    startX: 0,
    startY: 0,
    swiped: false,
    pointerId: null,
  });
  const holdKeyDownRef = useRef<boolean>(false);

  const processTriggers = useCallback((triggers: PhysicsTrigger[]) => {
    const scene = sceneRef.current;
    const audio = audioRef.current;
    for (const trigger of triggers) {
      scene?.handleTrigger(trigger);

      if (!audio) continue;
      if (trigger.type === 'tap-progress') {
        if (trigger.scenarioId === 'alcoholemia') {
          audio.playTick(trigger.progress > 0.7);
        } else {
          audio.playCrunch(trigger.progress);
        }
      } else if (trigger.type === 'round-win') {
        if (trigger.scenarioId === 'politica') audio.playWinePour();
        else if (trigger.scenarioId === 'cava') audio.playCorkPop();
        else if (trigger.scenarioId === 'vino') audio.playGlassClink(1.1);
        else if (trigger.scenarioId === 'villancico') audio.playTambourineTick();
        else if (trigger.scenarioId === 'vuelta_casa') audio.playCarScreech();
        else if (trigger.scenarioId === 'alcoholemia') audio.playBreathalyzerBeep(true);
        audio.playWinJingle(trigger.streak);
      } else if (trigger.type === 'round-fail') {
        if (trigger.scenarioId === 'alcoholemia') {
          audio.playBreathalyzerBeep(false);
          audio.playPoliceSiren();
        } else if (trigger.scenarioId === 'guardia_civil' || trigger.scenarioId === 'policia') {
          audio.playPoliceSiren();
          if (trigger.scenarioId === 'guardia_civil') audio.playCarScreech();
        } else {
          audio.playTableSlamFail();
          if (trigger.scenarioId === 'vino') audio.playGlassClink(0.75);
        }
      } else if (trigger.type === 'speed-up') {
        audio.playSpeedUpFanfare();
      } else if (trigger.type === 'grandma-wine') {
        audio.playWinePour();
        audio.playGlassClink(1.18);
      } else if (trigger.type === 'powerup-used') {
        if (trigger.powerUpId === 'zambomba_loca') {
          audio.playPartyHorn();
          audio.playTambourineTick();
        } else {
          audio.playPowerUpFanfare();
        }
      } else if (trigger.type === 'powerup-earned' || trigger.type === 'mission-complete') {
        audio.playPowerUpFanfare();
      } else if (trigger.type === 'fever-start') {
        audio.playPartyHorn();
        audio.playPowerUpFanfare();
      } else if (trigger.type === 'shield-saved') {
        audio.playShieldSave();
      } else if (trigger.type === 'lights-change') {
        if (trigger.state === 'blackout') audio.playPowerOutage();
      } else if (trigger.type === 'million-victory') {
        audio.playVictoryFanfare();
      } else if (trigger.type === 'round-start') {
        if (trigger.lightsState === 'blackout' && trigger.scenarioId !== 'plomos') {
          audio.playPowerOutage();
        }
        if (trigger.scenarioId === 'vino' || trigger.scenarioId === 'platos' || trigger.scenarioId === 'pacharan') {
          audio.playGlassClink(0.95);
        } else if (
          trigger.scenarioId === 'villancico' ||
          trigger.scenarioId === 'bingo' ||
          trigger.scenarioId === 'karaoke_micro'
        ) {
          audio.playTambourineTick();
        } else if (trigger.scenarioId === 'novia_sobrino') {
          audio.playDoorbell();
        } else if (trigger.scenarioId === 'plomos') {
          audio.playPowerOutage();
        } else if (trigger.scenarioId === 'guardia_civil' || trigger.scenarioId === 'policia') {
          audio.playPoliceSiren();
        } else if (trigger.scenarioId === 'vuelta_casa') {
          audio.playCarScreech();
        }
      }
    }
  }, []);

  const syncHudImmediate = useCallback(() => {
    const engine = engineRef.current!;
    const snap = engine.getSnapshot();
    document.body.dataset.state = snap.phase;
    sceneRef.current?.setGamePhase(snap.phase);
    sceneRef.current?.setChaosState(snap.drunkLevel, snap.lightsState, snap.controlMode);
    setHud(snap);
  }, []);

  const handleButtonDodge = useCallback(() => {
    const dodged = engineRef.current?.dodgeActionButton();
    if (dodged) {
      syncHudImmediate();
    }
  }, [syncHudImmediate]);

  const dispatchInput = useCallback(
    (event: PlayerInputEvent) => {
      audioRef.current?.unlock();
      const engine = engineRef.current!;
      const triggers = engine.handleInput(event);
      if (triggers.length > 0) {
        processTriggers(triggers);
        syncHudImmediate();
      }
    },
    [processTriggers, syncHudImmediate],
  );

  const handleUsePowerUp = useCallback(
    (powerUpId: PowerUpId) => {
      audioRef.current?.unlock();
      const engine = engineRef.current!;
      const triggers = engine.usePowerUp(powerUpId);
      if (triggers.length > 0) {
        processTriggers(triggers);
        syncHudImmediate();
      }
    },
    [processTriggers, syncHudImmediate],
  );

  const handleStart = useCallback(() => {
    audioRef.current?.unlock();
    audioRef.current?.playGlassClink(1.0);
    holdKeyDownRef.current = false;
    gestureRef.current.active = false;
    const triggers = engineRef.current!.startNewRun();
    lastSecondRef.current = 99;
    processTriggers(triggers);
    syncHudImmediate();
  }, [processTriggers, syncHudImmediate]);

  const handlePause = useCallback(() => {
    holdKeyDownRef.current = false;
    gestureRef.current.active = false;
    engineRef.current!.pause();
    syncHudImmediate();
  }, [syncHudImmediate]);

  const handleResume = useCallback(() => {
    audioRef.current?.unlock();
    holdKeyDownRef.current = false;
    gestureRef.current.active = false;
    engineRef.current!.resume();
    syncHudImmediate();
  }, [syncHudImmediate]);

  const handleReturnTitle = useCallback(() => {
    holdKeyDownRef.current = false;
    gestureRef.current.active = false;
    const triggers = engineRef.current!.returnToTitle();
    processTriggers(triggers);
    syncHudImmediate();
  }, [processTriggers, syncHudImmediate]);

  const handleToggleMute = useCallback(() => {
    if (!audioRef.current) return;
    const nextMuted = audioRef.current.toggleMute();
    setMuted(nextMuted);
  }, []);

  // Mount Three.js + Cannon-es scene once inside isolated ref container
  useEffect(() => {
    audioRef.current = new SobremesaAudio();
    const mount = canvasMountRef.current;
    if (!mount) return;

    let scene: SobremesaScene | null = null;
    try {
      scene = new SobremesaScene(mount);
      sceneRef.current = scene;
    } catch {
      setWebglError(true);
      return;
    }

    const canvas = mount.querySelector('canvas');
    const onContextLost = (e: Event) => {
      e.preventDefault();
    };
    canvas?.addEventListener('webglcontextlost', onContextLost);

    // Support ?autostart=1 (plus optional ?scenario=, ?tier=, ?lights=, ?control=, ?anchor=, ?score=, ?victory=1)
    const params = new URLSearchParams(window.location.search);
    if (params.get('autostart') === '1' || params.get('victory') === '1') {
      const forcedScenario = params.get('scenario') as ScenarioId | null;
      const tierParam = params.get('tier');
      const scoreParam = params.get('score');
      const lightsParam = params.get('lights') as LightsState | null;
      const controlParam = params.get('control') as ControlMode | null;
      const anchorParam = params.get('anchor') as ButtonAnchor | null;
      const immediateVictory = params.get('victory') === '1';
      const validAnchors: ButtonAnchor[] = [
        'bottom-center',
        'bottom-left',
        'bottom-right',
        'mid-left',
        'mid-right',
        'upper-left',
        'upper-right',
      ];
      const triggers = engineRef.current!.startNewRun(forcedScenario ?? undefined, {
        startTier: tierParam ? parseInt(tierParam, 10) : undefined,
        startScore: scoreParam ? parseInt(scoreParam, 10) : undefined,
        forceLights:
          lightsParam && ['normal', 'flicker', 'blackout', 'disco'].includes(lightsParam)
            ? lightsParam
            : undefined,
        forceControlMode:
          controlParam && (controlParam === 'dock' || controlParam === 'object')
            ? controlParam
            : undefined,
        forceAnchor:
          anchorParam && validAnchors.includes(anchorParam)
            ? anchorParam
            : undefined,
        immediateVictory,
      });
      processTriggers(triggers);
    }
    syncHudImmediate();

    scene.startLoop((dt) => {
      const engine = engineRef.current!;
      const triggers = engine.step(dt);
      if (triggers.length > 0) {
        processTriggers(triggers);
      }

      const snap = engine.getSnapshot();
      document.body.dataset.state = snap.phase;
      scene?.setGamePhase(snap.phase);
      scene?.setChaosState(snap.drunkLevel, snap.lightsState, snap.controlMode);

      // Update countdown bar via direct DOM ref at full frame rate (zero React re-renders)
      if (timerBarRef.current && snap.roundDuration > 0) {
        const ratio = Math.max(0, Math.min(1, snap.timeRemaining / snap.roundDuration));
        timerBarRef.current.style.transform = `scaleX(${ratio})`;
      }

      // Sync 3D world-projected object button directly via CSS vars at full frame rate (zero React re-renders!)
      if (objectTargetRef.current && snap.controlMode === 'object' && scene) {
        const proj = scene.getProjectedTargetScreenPos();
        if (proj.visible) {
          objectTargetRef.current.style.setProperty('--ox', `${Math.round(proj.x)}px`);
          objectTargetRef.current.style.setProperty('--oy', `${Math.round(proj.y)}px`);
        }
      }

      // Urgency tick in final 2 seconds of an active round
      if (snap.phase === 'playing' && snap.roundPhase === 'active') {
        const ceilSec = Math.ceil(snap.timeRemaining);
        if (ceilSec <= 2 && ceilSec > 0 && ceilSec < lastSecondRef.current) {
          lastSecondRef.current = ceilSec;
          audioRef.current?.playTick(ceilSec === 1);
        } else if (ceilSec > 2) {
          lastSecondRef.current = ceilSec;
        }
      }

      // Throttle React HUD updates to discrete state changes or <= 10Hz for timers/progress
      const now = performance.now();
      const tipsyKey = `${snap.wineCups}|${snap.drunkLevel.toFixed(2)}|${snap.lightsState}|${snap.controlMode}|${snap.buttonAnchor}|${snap.tipsyRemaining > 0 ? 1 : 0}|${snap.tipsyShiftX.toFixed(2)},${snap.tipsyShiftY.toFixed(2)}`;
      const perkKey = `${snap.powerUps.cafe_anis},${snap.powerUps.taper_croquetas},${snap.powerUps.zambomba_loca}|${snap.slowMoActive ? 1 : 0}|${snap.shieldActive ? 1 : 0}|${snap.doublePointsRounds}|${snap.feverCharge},${snap.feverRounds}|${snap.activeMission?.progress ?? 0}|${snap.missionBanner ?? ''}|${snap.powerUpBanner ?? ''}|${snap.crazyEvent ?? ''}|${snap.lastPointsAwarded}`;
      const phaseKey = `${snap.phase}|${snap.roundPhase}|${snap.roundNumber}|${snap.lives}|${snap.score}|${snap.outcome}|${snap.tapsDone}|${snap.isHolding}|${snap.speedBanner ?? ''}|${tipsyKey}|${perkKey}`;
      if (phaseKey !== lastPhaseKeyRef.current || now - lastHudSyncRef.current >= 100) {
        lastPhaseKeyRef.current = phaseKey;
        lastHudSyncRef.current = now;
        setHud(snap);
      }
    });

    return () => {
      canvas?.removeEventListener('webglcontextlost', onContextLost);
      scene?.dispose();
      sceneRef.current = null;
    };
  }, [processTriggers, syncHudImmediate]);

  // Unified keyboard listener + focus-loss input release hygiene
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const phase = engineRef.current!.getPhase();

      if (e.code === 'KeyM') {
        handleToggleMute();
        return;
      }

      if (phase === 'title') {
        if (e.code === 'Enter' || e.code === 'Space') {
          e.preventDefault();
          handleStart();
        }
        return;
      }

      if (phase === 'gameover') {
        if (e.code === 'Enter' || e.code === 'Space' || e.code === 'KeyR') {
          e.preventDefault();
          handleStart();
        }
        return;
      }

      if (phase === 'victory') {
        if (e.code === 'KeyR') {
          e.preventDefault();
          handleStart();
        } else if (e.code === 'Escape') {
          e.preventDefault();
          handleReturnTitle();
        }
        return;
      }

      if (e.code === 'Escape' || e.code === 'KeyP') {
        e.preventDefault();
        if (phase === 'playing') handlePause();
        else if (phase === 'paused') handleResume();
        return;
      }

      if (e.code === 'KeyR' && (phase === 'playing' || phase === 'paused')) {
        e.preventDefault();
        handleStart();
        return;
      }

      if (phase !== 'playing') return;

      // Instant keyboard hotkeys 1 / 2 / 3 for Mejoras de Sobremesa!
      if (e.code === 'Digit1' && !e.repeat) {
        e.preventDefault();
        handleUsePowerUp('cafe_anis');
        return;
      }
      if (e.code === 'Digit2' && !e.repeat) {
        e.preventDefault();
        handleUsePowerUp('taper_croquetas');
        return;
      }
      if (e.code === 'Digit3' && !e.repeat) {
        e.preventDefault();
        handleUsePowerUp('zambomba_loca');
        return;
      }

      const scenario = engineRef.current!.getSnapshot().scenario;
      if (!scenario) return;

      if (e.code === 'ArrowLeft' || e.code === 'KeyA') {
        e.preventDefault();
        if (!e.repeat) dispatchInput({ type: 'swipe-left' });
      } else if (e.code === 'ArrowRight' || e.code === 'KeyD') {
        e.preventDefault();
        if (!e.repeat) dispatchInput({ type: 'swipe-right' });
      } else if (e.code === 'Space' || e.code === 'Enter' || e.code === 'ArrowUp' || e.code === 'KeyW') {
        e.preventDefault();
        if (scenario.mechanic === 'tap-rapid') {
          if (!e.repeat) dispatchInput({ type: 'tap' });
        } else if (scenario.mechanic === 'hold') {
          if (!holdKeyDownRef.current) {
            holdKeyDownRef.current = true;
            dispatchInput({ type: 'hold-start' });
          }
        }
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      if (e.code === 'Space' || e.code === 'Enter' || e.code === 'ArrowUp' || e.code === 'KeyW') {
        if (holdKeyDownRef.current) {
          holdKeyDownRef.current = false;
          dispatchInput({ type: 'hold-end' });
        }
      }
    };

    const releaseAllInputs = () => {
      if (holdKeyDownRef.current) {
        holdKeyDownRef.current = false;
        dispatchInput({ type: 'hold-end' });
      }
      if (gestureRef.current.active) {
        gestureRef.current.active = false;
        dispatchInput({ type: 'hold-end' });
      }
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', releaseAllInputs);
    document.addEventListener('visibilitychange', releaseAllInputs);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', releaseAllInputs);
      document.removeEventListener('visibilitychange', releaseAllInputs);
    };
  }, [dispatchInput, handlePause, handleResume, handleReturnTitle, handleStart, handleToggleMute, handleUsePowerUp]);

  // Direct canvas pointer/touch gesture recognizer (in 'object' mode, raycasts directly onto the 3D prop!)
  const onStagePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    const snap = engineRef.current!.getSnapshot();
    if (snap.phase !== 'playing' || !snap.scenario) return;

    if (snap.controlMode === 'object') {
      const hitProp = sceneRef.current?.hitTestTargetObject(e.clientX, e.clientY) ?? false;
      if (!hitProp) return; // Must click/drag directly on the glowing 3D object!
    }

    gestureRef.current = {
      active: true,
      startX: e.clientX,
      startY: e.clientY,
      swiped: false,
      pointerId: e.pointerId,
    };

    if (snap.scenario.mechanic === 'tap-rapid') {
      dispatchInput({ type: 'tap' });
    } else if (snap.scenario.mechanic === 'hold') {
      dispatchInput({ type: 'hold-start' });
    }
  };

  const onStagePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    if (rect.width > 0 && rect.height > 0) {
      const px = ((e.clientX - rect.left) / rect.width) * 100;
      const py = ((e.clientY - rect.top) / rect.height) * 100;
      if (flashlightRef.current) {
        flashlightRef.current.style.setProperty('--lx', `${px.toFixed(1)}%`);
        flashlightRef.current.style.setProperty('--ly', `${py.toFixed(1)}%`);
      }
      const nx = (px / 100) * 2 - 1;
      const ny = (py / 100) * 2 - 1;
      sceneRef.current?.setPointerTilt(nx, ny);
    }

    const g = gestureRef.current;
    if (!g.active || g.swiped) return;
    const dx = e.clientX - g.startX;
    const dy = e.clientY - g.startY;
    // Require a genuine horizontal swipe drag (>= 42px and predominantly horizontal)
    if (Math.abs(dx) >= 42 && Math.abs(dx) > Math.abs(dy) * 1.1) {
      g.swiped = true;
      dispatchInput({ type: dx < 0 ? 'swipe-left' : 'swipe-right' });
    }
  };

  const onStagePointerUp = () => {
    if (!gestureRef.current.active) return;
    gestureRef.current.active = false;
    gestureRef.current.pointerId = null;
    dispatchInput({ type: 'hold-end' });
  };

  // Persistent escalating drunk blur + intense wine-pour blur spike!
  const tipsyElapsed =
    hud.phase === 'playing' && hud.tipsyRemaining > 0
      ? Math.max(0, hud.tipsyDuration - hud.tipsyRemaining)
      : 999;
  const blurPulse =
    hud.phase === 'playing' && hud.tipsyRemaining > 0 && tipsyElapsed < 1.35
      ? Math.sin((tipsyElapsed / 1.35) * Math.PI)
      : 0;
  const persistentBlur =
    hud.phase === 'playing' && hud.drunkLevel > 0.14
      ? (hud.drunkLevel - 0.14) * 2.4
      : 0;
  const totalBlur = persistentBlur + blurPulse * 3.4;
  const isDrunk = hud.phase === 'playing' && (hud.drunkLevel > 0.08 || hud.tipsyRemaining > 0);
  const canvasScale = isDrunk ? (1.015 + hud.drunkLevel * 0.045).toFixed(3) : '1';

  return (
    <main className="relative w-full h-full overflow-hidden bg-[#160c0e]">
      {/* Dedicated isolated WebGL canvas container (never re-rendered by React HUD updates) */}
      <div
        ref={canvasMountRef}
        onPointerDown={onStagePointerDown}
        onPointerMove={onStagePointerMove}
        onPointerUp={onStagePointerUp}
        onPointerCancel={onStagePointerUp}
        data-tipsy={isDrunk ? 'true' : 'false'}
        data-lights={hud.lightsState}
        className="fixed inset-0 z-10 w-full h-full cursor-grab active:cursor-grabbing transition-transform duration-300"
        style={{
          filter:
            totalBlur > 0.08
              ? `blur(${totalBlur.toFixed(2)}px) saturate(${(1.08 + hud.drunkLevel * 0.25).toFixed(2)})`
              : 'none',
          transform: `scale(${canvasScale})`,
        }}
      />

      {webglError && (
        <div className="fixed inset-0 z-40 flex items-center justify-center p-6 bg-[#1b0d10] text-center">
          <div className="max-w-md rounded-xl border border-[#deb660]/50 bg-[#261116] p-6">
            <h1 className="font-display text-2xl font-bold text-[#f4c96b]">
              Sobrevive a la Sobremesa
            </h1>
            <p className="mt-2 text-sm text-[#e6d0b1]">
              Tu navegador no pudo inicializar WebGL para la mesa 3D. Recarga la página o activa la aceleración por hardware.
            </p>
          </div>
        </div>
      )}

      {hud.phase === 'title' && (
        <TitleOverlay
          bestScore={hud.bestScore}
          bestRounds={readStoredInt(STORAGE_BEST_ROUNDS_KEY)}
          discoveredCount={hud.discoveredCount}
          totalScenarios={hud.totalScenarios}
          onStart={handleStart}
        />
      )}

      {(hud.phase === 'playing' || hud.phase === 'paused') && (
        <GameHud
          hud={hud}
          muted={muted}
          timerBarRef={timerBarRef}
          flashlightRef={flashlightRef}
          objectTargetRef={objectTargetRef}
          onToggleMute={handleToggleMute}
          onPause={handlePause}
          onRestart={handleStart}
          onUsePowerUp={handleUsePowerUp}
          onButtonDodge={handleButtonDodge}
          onDirectSwipeLeft={() => dispatchInput({ type: 'swipe-left' })}
          onDirectSwipeRight={() => dispatchInput({ type: 'swipe-right' })}
          onDirectTap={() => dispatchInput({ type: 'tap' })}
          onDirectHoldStart={() => dispatchInput({ type: 'hold-start' })}
          onDirectHoldEnd={() => dispatchInput({ type: 'hold-end' })}
        />
      )}

      {(hud.phase === 'paused' || hud.phase === 'gameover') && (
        <StatusModal
          phase={hud.phase}
          score={hud.score}
          roundNumber={hud.roundNumber}
          summary={hud.summary}
          onResume={handleResume}
          onRestart={handleStart}
          onReturnTitle={handleReturnTitle}
        />
      )}

      {hud.phase === 'victory' && hud.summary && (
        <VictoryCredits
          summary={hud.summary}
          onRestart={handleStart}
          onReturnTitle={handleReturnTitle}
        />
      )}

      <OfflineIndicator />
    </main>
  );
}
