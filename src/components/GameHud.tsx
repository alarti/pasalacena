import React, { useRef, useState } from 'react';
import { Coffee, Cookie, Flame, PartyPopper, Shield, Sparkles, Target, Timer } from 'lucide-react';
import { POWERUP_META, POWERUP_ORDER } from '../game/scenarios';
import type { HudSnapshot, PowerUpId } from '../game/types';
import {
  ArrowLeftSvg,
  ArrowRightSvg,
  HoldRingSvg,
  PauseIcon,
  RestartIcon,
  SoundIcon,
  TapBurstSvg,
  WineGlassPip,
} from './HudIcons';

interface GameHudProps {
  hud: HudSnapshot;
  muted: boolean;
  timerBarRef: React.RefObject<HTMLDivElement | null>;
  onToggleMute: () => void;
  onPause: () => void;
  onRestart: () => void;
  onUsePowerUp: (id: PowerUpId) => void;
  onDirectSwipeLeft: () => void;
  onDirectSwipeRight: () => void;
  onDirectTap: () => void;
  onDirectHoldStart: () => void;
  onDirectHoldEnd: () => void;
}

interface SwipeTrackProps {
  direction: 'left' | 'right';
  label: string;
  keyHint: string;
  onSwipeLeft: () => void;
  onSwipeRight: () => void;
}

/**
 * Interactive real-swipe gesture track: requires actual horizontal dragging (>= 52px),
 * never completes on a simple tap/click!
 */
const SwipeTrack: React.FC<SwipeTrackProps> = ({
  direction,
  label,
  keyHint,
  onSwipeLeft,
  onSwipeRight,
}) => {
  const [dragDx, setDragDx] = useState(0);
  const [tapWarning, setTapWarning] = useState(false);
  const dragStateRef = useRef<{
    active: boolean;
    startX: number;
    triggered: boolean;
  }>({
    active: false,
    startX: 0,
    triggered: false,
  });

  const SWIPE_THRESHOLD = 42;
  const MAX_VISUAL_DRAG = 84;

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.stopPropagation();
    e.currentTarget.setPointerCapture?.(e.pointerId);
    setTapWarning(false);
    dragStateRef.current = {
      active: true,
      startX: e.clientX,
      triggered: false,
    };
    setDragDx(0);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    e.stopPropagation();
    const st = dragStateRef.current;
    if (!st.active || st.triggered) return;

    const dx = e.clientX - st.startX;
    const clamped = Math.max(-MAX_VISUAL_DRAG, Math.min(MAX_VISUAL_DRAG, dx));
    setDragDx(clamped);

    if (dx <= -SWIPE_THRESHOLD) {
      st.triggered = true;
      st.active = false;
      setDragDx(0);
      onSwipeLeft();
    } else if (dx >= SWIPE_THRESHOLD) {
      st.triggered = true;
      st.active = false;
      setDragDx(0);
      onSwipeRight();
    }
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    e.stopPropagation();
    const st = dragStateRef.current;
    if (st.active && !st.triggered) {
      // User tapped without sliding far enough — nudge them to drag!
      setTapWarning(true);
      window.setTimeout(() => setTapWarning(false), 900);
    }
    st.active = false;
    setDragDx(0);
  };

  const isLeft = direction === 'left';

  return (
    <div className="flex flex-col items-center gap-1">
      {tapWarning && (
        <span
          data-testid="swipe-drag-hint"
          className="text-xs font-bold text-[#fde68a] hud-stroke-sm"
        >
          {isLeft ? '¡Arrastra hacia la izquierda sin soltar!' : '¡Arrastra hacia la derecha sin soltar!'}
        </span>
      )}
      <div
        role="slider"
        tabIndex={0}
        aria-label={isLeft ? 'Desliza hacia la izquierda' : 'Desliza hacia la derecha'}
        aria-valuemin={-100}
        aria-valuemax={100}
        aria-valuenow={Math.round((dragDx / MAX_VISUAL_DRAG) * 100)}
        data-testid={isLeft ? 'action-swipe-left' : 'action-swipe-right'}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        className="relative w-72 sm:w-80 h-14 rounded-xl border-2 border-[#e5be62] shadow-[0_10px_28px_rgba(0,0,0,0.68)] overflow-hidden select-none cursor-grab active:cursor-grabbing flex items-center justify-center touch-none"
        style={{ backgroundColor: 'rgba(130, 18, 36, 0.94)' }}
      >
        {/* Subtle directional chevron cues inside track */}
        <div
          className={`pointer-events-none flex items-center gap-2 text-[#fdf5e6] font-bold text-sm sm:text-base ${
            isLeft ? 'pr-4' : 'pl-4'
          }`}
          style={{
            transform: `translateX(${dragDx}px)`,
            transition: dragDx === 0 ? 'transform 160ms cubic-bezier(0.16, 1, 0.3, 1)' : 'none',
          }}
        >
          {isLeft && (
            <span className="animate-nudge-left">
              <ArrowLeftSvg />
            </span>
          )}
          <span className="whitespace-nowrap">{label}</span>
          <span className="text-xs font-mono-num text-[#f3d48a] opacity-90 whitespace-nowrap">
            ({keyHint})
          </span>
          {!isLeft && (
            <span className="animate-nudge-right">
              <ArrowRightSvg />
            </span>
          )}
        </div>

        {/* Draggable tactile thumb indicator on the starting side */}
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute top-1.5 bottom-1.5 w-11 rounded-lg bg-[#e5be62] text-[#2a0c12] flex items-center justify-center shadow-md ${
            isLeft ? 'right-1.5' : 'left-1.5'
          }`}
          style={{
            transform: `translateX(${dragDx}px)`,
            transition: dragDx === 0 ? 'transform 160ms cubic-bezier(0.16, 1, 0.3, 1)' : 'none',
          }}
        >
          {isLeft ? <ArrowLeftSvg className="w-5 h-5" /> : <ArrowRightSvg className="w-5 h-5" />}
        </div>
      </div>
    </div>
  );
};

export const GameHud: React.FC<GameHudProps> = ({
  hud,
  muted,
  timerBarRef,
  onToggleMute,
  onPause,
  onRestart,
  onUsePowerUp,
  onDirectSwipeLeft,
  onDirectSwipeRight,
  onDirectTap,
  onDirectHoldStart,
  onDirectHoldEnd,
}) => {
  const scenario = hud.scenario;
  const isResolved = hud.roundPhase === 'resolved';
  const isTipsy = hud.tipsyRemaining > 0;
  const showUrgentVignette =
    hud.lives === 1 || (hud.roundPhase === 'active' && hud.timeRemaining < 1.35);

  // Playful, gentler tipsy button wobble while dizzy from Grandma's wine
  const tipsyTranslateX = isTipsy ? Math.round(hud.tipsyShiftX * 76) : 0;
  const tipsyTranslateY = isTipsy ? Math.round(hud.tipsyShiftY * 46) : 0;
  const tipsyRotate = isTipsy ? hud.tipsyShiftX * 3.5 : 0;

  return (
    <div className="fixed inset-0 z-20 pointer-events-none flex flex-col justify-between p-3 sm:p-5">
      {/* Subtle peripheral danger vignette when on last life or final 1.3s */}
      {showUrgentVignette && (
        <div
          aria-hidden="true"
          className="fixed inset-0 pointer-events-none transition-opacity duration-200"
          style={{
            boxShadow: 'inset 0 0 90px rgba(153, 18, 38, 0.55)',
          }}
        />
      )}

      {/* Warm rosy tipsy vignette when Grandma pours you wine */}
      {isTipsy && (
        <div
          aria-hidden="true"
          data-testid="tipsy-vignette"
          className="fixed inset-0 pointer-events-none transition-opacity duration-300"
          style={{
            boxShadow: 'inset 0 0 110px rgba(136, 19, 55, 0.58)',
          }}
        />
      )}

      {/* TOP ROW: Compact Left Vitality/Score + Top-Center Situation (sm+) + Compact Right Utilities */}
      <div className="relative flex flex-wrap sm:flex-nowrap items-start justify-between gap-2 sm:gap-4 w-full">
        {/* Top-Left Cluster: Paciencia glasses, Level & Score */}
        <div
          className="order-1 flex flex-col gap-1.5 rounded-lg px-3 py-2 border border-[#d8b15e]/45 shadow-[0_6px_20px_rgba(0,0,0,0.52)] shrink-0"
          style={{ backgroundColor: 'rgba(28, 12, 16, 0.9)' }}
        >
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-1" aria-label={`Paciencia: ${hud.lives} de ${hud.maxLives}`}>
              {Array.from({ length: hud.maxLives }).map((_, idx) => {
                const state =
                  idx < hud.lives
                    ? 'full'
                    : idx === hud.lives && hud.outcome === 'fail'
                      ? 'cracked'
                      : 'empty';
                return <WineGlassPip key={idx} state={state} />;
              })}
            </div>
            {hud.wineCups > 0 && (
              <span
                data-testid="hud-wine-cups"
                className="text-[11px] font-mono-num font-bold text-[#f9a8d4] whitespace-nowrap"
              >
                Copas: {hud.wineCups}
              </span>
            )}
          </div>

          <div className="flex items-baseline gap-3 text-[#fdf5e6]">
            <div>
              <span className="block text-[10px] font-semibold tracking-wider text-[#dfb96c] uppercase">
                Puntos
              </span>
              <span
                data-testid="hud-score"
                className="font-mono-num text-xl sm:text-2xl font-bold leading-none hud-stroke-sm"
              >
                {hud.score}
              </span>
            </div>
            <div className="border-l border-[#d8b15e]/30 pl-3">
              <span className="block text-[10px] font-semibold tracking-wider text-[#dfb96c] uppercase">
                Ronda
              </span>
              <span
                data-testid="hud-round"
                className="font-mono-num text-lg sm:text-xl font-bold leading-none text-[#f3dfb8]"
              >
                {hud.roundNumber}
              </span>
            </div>
            {hud.streak >= 2 && (
              <div className="border-l border-[#d8b15e]/30 pl-3">
                <span className="block text-[10px] font-semibold tracking-wider text-[#f59e0b] uppercase">
                  Racha
                </span>
                <span className="font-mono-num text-lg sm:text-xl font-bold leading-none text-[#fcd34d]">
                  ×{hud.streak}
                </span>
              </div>
            )}
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <span
              data-testid="hud-level"
              className="text-[11px] font-medium text-[#d8bfa0] leading-tight whitespace-nowrap"
            >
              {hud.levelName}
            </span>
            {hud.shieldActive && (
              <span
                data-testid="hud-shield-active"
                className="inline-flex items-center gap-1 text-[10px] font-bold text-[#86efac] whitespace-nowrap"
              >
                <Shield className="w-3 h-3" /> Escudo
              </span>
            )}
            {hud.slowMoActive && (
              <span
                data-testid="hud-slowmo-active"
                className="inline-flex items-center gap-1 text-[10px] font-bold text-[#fde68a] whitespace-nowrap"
              >
                <Timer className="w-3 h-3" /> Calma
              </span>
            )}
            {(hud.doublePointsRounds > 0 || hud.crazyEvent === 'doble_puntos' || hud.feverRounds > 0) && (
              <span
                data-testid="hud-double-active"
                className="inline-flex items-center gap-1 text-[10px] font-bold text-[#f9a8d4] whitespace-nowrap"
              >
                <Sparkles className="w-3 h-3" /> ×{hud.scoreMultiplier} pts
              </span>
            )}
          </div>

          {/* Fiebre Navideña Combo Gauge (4 wins -> ×3 Fever!) */}
          <div
            data-testid="hud-fever-meter"
            className="flex items-center gap-1.5 pt-0.5 border-t border-[#d8b15e]/20"
          >
            <Flame
              className={`w-3.5 h-3.5 shrink-0 ${
                hud.feverRounds > 0 ? 'text-[#fb923c] animate-pulse' : 'text-[#d8b15e]/75'
              }`}
            />
            <div className="flex items-center gap-1">
              {[0, 1, 2, 3].map((pip) => {
                const lit = hud.feverRounds > 0 || pip < hud.feverCharge;
                return (
                  <span
                    key={pip}
                    className={`h-1.5 w-4 rounded-xs transition-colors ${
                      hud.feverRounds > 0
                        ? 'bg-[#fb923c]'
                        : lit
                          ? 'bg-[#f4cf75]'
                          : 'bg-[#3d1c24]'
                    }`}
                  />
                );
              })}
            </div>
            <span
              className={`text-[10px] font-bold whitespace-nowrap ${
                hud.feverRounds > 0 ? 'text-[#fdba74]' : 'text-[#d8bfa0]'
              }`}
            >
              {hud.feverRounds > 0 ? `¡FIEBRE ×3! (${hud.feverRounds})` : 'Fiebre'}
            </span>
          </div>

          {/* Live Bite-Sized Reto Tracker */}
          {hud.activeMission && (
            <div
              data-testid="hud-mission"
              className="flex items-center gap-1.5 text-[10px] text-[#f5e3c2] leading-tight"
            >
              <Target className="w-3 h-3 shrink-0 text-[#86efac]" />
              <span className="truncate max-w-[165px] sm:max-w-[200px]">{hud.activeMission.label}</span>
              <span className="font-mono-num font-bold text-[#86efac] shrink-0">
                {hud.activeMission.progress}/{hud.activeMission.target}
              </span>
            </div>
          )}
        </div>

        {/* Center Situation Card: aligned to top band on desktop so the guests' faces stay 100% clear */}
        <div className="order-3 sm:order-2 flex flex-col items-center w-full sm:flex-1 sm:max-w-xl mx-auto">
          {hud.missionBanner && (
            <div
              data-testid="mission-banner"
              className="mb-1.5 px-4 py-1 rounded-lg bg-[#065f46] border border-[#6ee7b7]/80 text-[#ecfdf5] font-bold text-xs sm:text-sm text-center shadow-[0_6px_20px_rgba(0,0,0,0.55)] animate-stamp-pop"
            >
              {hud.missionBanner}
            </div>
          )}

          {!hud.missionBanner && hud.powerUpBanner && (
            <div
              data-testid="powerup-banner"
              className="mb-1.5 px-4 py-1 rounded-lg bg-[#14532d] border border-[#86efac]/75 text-[#f0fdf4] font-semibold text-xs sm:text-sm text-center shadow-[0_6px_20px_rgba(0,0,0,0.55)] animate-stamp-pop"
            >
              {hud.powerUpBanner}
            </div>
          )}

          {!hud.missionBanner && !hud.powerUpBanner && hud.tipsyBanner && (
            <div
              data-testid="tipsy-banner"
              className="mb-1.5 px-4 py-1.5 rounded-lg bg-[#881337] border border-[#f9a8d4]/70 text-[#fff1f2] font-semibold text-xs sm:text-sm text-center shadow-[0_6px_20px_rgba(0,0,0,0.55)] animate-stamp-pop"
            >
              {hud.tipsyBanner} · ¡Botones mareados!
            </div>
          )}

          {!hud.missionBanner && !hud.powerUpBanner && !hud.tipsyBanner && hud.crazyEventBanner && (
            <div
              data-testid="crazy-event-banner"
              className="mb-1.5 px-4 py-1 rounded-lg bg-[#4c1d95] border border-[#c4b5fd]/75 text-[#f5f3ff] font-bold text-xs sm:text-sm text-center shadow-[0_6px_20px_rgba(0,0,0,0.55)] animate-stamp-pop"
            >
              {hud.crazyEventBanner}
            </div>
          )}

          {hud.speedBanner && (
            <div
              data-testid="speed-banner"
              className="mb-1.5 px-4 py-1 rounded bg-[#d97706] text-[#1a0a0c] font-display font-extrabold text-sm sm:text-base tracking-wide shadow-[0_6px_18px_rgba(0,0,0,0.5)] animate-stamp-pop"
            >
              {hud.speedBanner} · {hud.speedMultiplier.toFixed(2)}×
            </div>
          )}

          {scenario && (
            <div
              key={`${hud.roundNumber}-${scenario.id}`}
              data-testid="situation-card"
              className="w-full rounded-xl border-2 border-[#deb660]/70 px-4 py-2.5 sm:px-5 sm:py-3 shadow-[0_12px_32px_rgba(0,0,0,0.62)] animate-prompt-in"
              style={{ backgroundColor: 'rgba(29, 13, 17, 0.92)' }}
            >
              <div className="flex items-center justify-between gap-3 text-xs text-[#e7c474] mb-0.5">
                <div className="flex items-center gap-2">
                  <span className="font-bold tracking-wide">{scenario.speaker}</span>
                  {hud.isNewStory && (
                    <span
                      data-testid="new-story-tag"
                      className="px-1.5 py-0.5 rounded bg-[#92400e] border border-[#fde68a]/60 text-[10px] font-bold text-[#fef3c7] uppercase tracking-wider"
                    >
                      ¡Nueva!
                    </span>
                  )}
                </div>
                <span className="font-mono-num text-[#f5e3c2]">
                  {hud.roundPhase === 'active'
                    ? `${hud.timeRemaining.toFixed(1)}s`
                    : hud.outcome === 'win'
                      ? hud.lastWasPerfect
                        ? '¡PERFECTO!'
                        : '¡SALVADO!'
                      : hud.outcome === 'fail'
                        ? '¡CAOS!'
                        : 'PREPÁRATE'}
                </span>
              </div>

              <h2 className="font-display text-base sm:text-xl font-bold leading-snug text-[#fdf6ea] text-balance">
                «{scenario.situation}»
              </h2>

              <p className="mt-0.5 text-xs sm:text-sm text-[#e6d0b1]">
                {isResolved ? hud.outcomeQuip : scenario.instruction}
              </p>

              {/* High-frequency ref-driven countdown fuse bar */}
              <div className="mt-2 h-2 w-full rounded-sm bg-[#120709] overflow-hidden border border-[#deb660]/30">
                <div
                  ref={timerBarRef}
                  className="h-full w-full origin-left transition-colors duration-150"
                  style={{
                    transform: `scaleX(${Math.max(0, Math.min(1, hud.timeRemaining / Math.max(0.1, hud.roundDuration)))})`,
                    backgroundColor:
                      hud.outcome === 'win'
                        ? '#22c55e'
                        : hud.outcome === 'fail'
                          ? '#ef4444'
                          : hud.timeRemaining < 1.3
                            ? '#ef4444'
                            : hud.feverRounds > 0
                              ? '#fb923c'
                              : '#e6b84c',
                  }}
                />
              </div>
            </div>
          )}

          {/* Crisp Stamp Feedback right under situation card on round resolution */}
          {isResolved && hud.outcome !== 'none' && (
            <div
              data-testid="outcome-stamp"
              className={`mt-2 px-4 py-1 rounded-md border-2 font-display text-base sm:text-lg font-extrabold tracking-wide shadow-[0_8px_22px_rgba(0,0,0,0.65)] animate-stamp-pop ${
                hud.outcome === 'win'
                  ? 'bg-[#14532d] border-[#86efac] text-[#f0fdf4]'
                  : 'bg-[#7f1d1d] border-[#fca5a5] text-[#fef2f2]'
              }`}
            >
              {hud.outcome === 'win'
                ? hud.lastPointsAwarded > 0
                  ? `${hud.lastWasPerfect ? '⚡ ¡PERFECTO!' : '¡SOBREMESA SALVADA!'} +${hud.lastPointsAwarded} pts`
                  : '¡SOBREMESA SALVADA!'
                : '¡DRAMA FAMILIAR!'}
            </div>
          )}
        </div>

        {/* Top-Right Utility Controls (compact clickable square SVG buttons) */}
        <div className="order-2 sm:order-3 pointer-events-auto flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            tabIndex={-1}
            aria-label={muted ? 'Activar sonido' : 'Silenciar sonido'}
            title="Sonido (M)"
            onClick={(e) => {
              e.currentTarget.blur();
              onToggleMute();
            }}
            className="w-10 h-10 rounded-lg flex items-center justify-center text-[#f7e7c8] border border-[#d8b15e]/45 hover:border-[#f0ca72] hover:bg-[#3a1820] transition-colors cursor-pointer"
            style={{ backgroundColor: 'rgba(28, 12, 16, 0.9)' }}
          >
            <SoundIcon muted={muted} />
          </button>
          <button
            type="button"
            tabIndex={-1}
            aria-label="Pausar juego"
            title="Pausar (P)"
            onClick={(e) => {
              e.currentTarget.blur();
              onPause();
            }}
            className="w-10 h-10 rounded-lg flex items-center justify-center text-[#f7e7c8] border border-[#d8b15e]/45 hover:border-[#f0ca72] hover:bg-[#3a1820] transition-colors cursor-pointer"
            style={{ backgroundColor: 'rgba(28, 12, 16, 0.9)' }}
          >
            <PauseIcon />
          </button>
          <button
            type="button"
            tabIndex={-1}
            aria-label="Reiniciar partida"
            title="Reiniciar (R)"
            onClick={(e) => {
              e.currentTarget.blur();
              onRestart();
            }}
            className="w-10 h-10 rounded-lg flex items-center justify-center text-[#f7e7c8] border border-[#d8b15e]/45 hover:border-[#f0ca72] hover:bg-[#3a1820] transition-colors cursor-pointer"
            style={{ backgroundColor: 'rgba(28, 12, 16, 0.9)' }}
          >
            <RestartIcon />
          </button>
        </div>
      </div>

      {/* BOTTOM TACTILE ACTION DOCK + MEJORAS DE SOBREMESA */}
      <div className="flex flex-col items-center gap-2 pb-1 sm:pb-2">
        {/* Compact Mejoras Power-Up Bar (1-click or keys 1/2/3) */}
        <div
          data-testid="powerups-bar"
          className="pointer-events-auto flex items-center justify-center gap-1.5 sm:gap-2"
        >
          {POWERUP_ORDER.map((id) => {
            const meta = POWERUP_META[id];
            const count = hud.powerUps[id];
            const disabled =
              count <= 0 ||
              (id === 'zambomba_loca' && isResolved) ||
              (id === 'cafe_anis' && hud.slowMoActive && !isTipsy) ||
              (id === 'taper_croquetas' && hud.lives >= hud.maxLives && hud.shieldActive);
            const Icon =
              id === 'cafe_anis' ? Coffee : id === 'taper_croquetas' ? Cookie : PartyPopper;
            return (
              <button
                key={id}
                type="button"
                disabled={disabled}
                data-testid={`powerup-${id}`}
                aria-label={`Usar mejora ${meta.name} (${count} disponibles): ${meta.description}`}
                title={`${meta.name} (${meta.keyHint}): ${meta.description}`}
                onPointerDown={(e) => e.stopPropagation()}
                onClick={(e) => {
                  e.stopPropagation();
                  e.currentTarget.blur();
                  onUsePowerUp(id);
                }}
                className={`flex items-center gap-1 sm:gap-1.5 px-2 sm:px-3 py-1 sm:py-1.5 rounded-lg border text-[11px] sm:text-xs font-bold transition-all shadow-[0_6px_16px_rgba(0,0,0,0.5)] whitespace-nowrap ${
                  disabled
                    ? 'opacity-45 cursor-not-allowed border-[#deb660]/25 text-[#bca78a]'
                    : 'cursor-pointer border-[#e5be62]/80 text-[#fdf6e8] hover:brightness-115 active:scale-95'
                }`}
                style={{
                  backgroundColor: disabled ? 'rgba(26, 12, 16, 0.78)' : 'rgba(42, 17, 24, 0.94)',
                }}
              >
                <Icon className="w-3.5 h-3.5 shrink-0 text-[#f4cf75]" />
                <span>{meta.shortName}</span>
                <span className="font-mono-num text-[11px] px-1 rounded bg-[#14080b] text-[#fde68a]">
                  ×{count}
                </span>
                <span className="hidden sm:inline font-mono-num text-[10px] text-[#d6be9b]">
                  [{meta.keyHint}]
                </span>
              </button>
            );
          })}
        </div>

        {/* Main Scenario Control (moves playfully while tipsy from Grandma's wine!) */}
        {scenario && !isResolved && (
          <div
            data-testid="action-dock"
            className="flex flex-col items-center gap-2 transition-transform duration-500 ease-out"
            style={{
              transform: `translate3d(${tipsyTranslateX}px, ${tipsyTranslateY}px, 0) rotate(${tipsyRotate}deg)`,
            }}
          >
            {/* Mechanic Progress Meter for Tap-Rapid & Hold */}
            {(scenario.mechanic === 'tap-rapid' || scenario.mechanic === 'hold') && (
              <div
                className="w-full max-w-xs rounded-lg px-3 py-1.5 border border-[#deb660]/50"
                style={{ backgroundColor: 'rgba(24, 10, 14, 0.92)' }}
              >
                <div className="flex justify-between text-[11px] font-mono-num text-[#f3dfb8] mb-1">
                  <span>
                    {scenario.mechanic === 'tap-rapid'
                      ? `Toques: ${hud.tapsDone} / ${hud.tapsRequired}`
                      : hud.isHolding
                        ? 'Sujetando firme…'
                        : '¡Mantén pulsado!'}
                  </span>
                  <span>{Math.round(hud.progress * 100)}%</span>
                </div>
                <div className="h-2 w-full rounded-sm bg-[#120709] overflow-hidden">
                  <div
                    className="h-full bg-[#e6b84c] transition-transform duration-75 origin-left"
                    style={{ transform: `scaleX(${Math.max(0.02, hud.progress)})` }}
                  />
                </div>
              </div>
            )}

            {/* Interactive Action Control (real drag-swipe track for swipes; tactile buttons for tap/hold) */}
            <div className="pointer-events-auto flex items-center justify-center">
              {scenario.mechanic === 'swipe-left' && (
                <SwipeTrack
                  direction="left"
                  label={scenario.shortAction}
                  keyHint={scenario.keyHint}
                  onSwipeLeft={onDirectSwipeLeft}
                  onSwipeRight={onDirectSwipeRight}
                />
              )}

              {scenario.mechanic === 'swipe-right' && (
                <SwipeTrack
                  direction="right"
                  label={scenario.shortAction}
                  keyHint={scenario.keyHint}
                  onSwipeLeft={onDirectSwipeLeft}
                  onSwipeRight={onDirectSwipeRight}
                />
              )}

              {scenario.mechanic === 'tap-rapid' && (
                <button
                  type="button"
                  data-testid="action-tap"
                  onPointerDown={(e) => {
                    e.stopPropagation();
                    e.currentTarget.blur();
                    onDirectTap();
                  }}
                  className="flex items-center gap-2.5 px-7 py-3.5 rounded-lg bg-[#b45309] hover:bg-[#c8600d] active:scale-95 text-[#fff9ee] border-2 border-[#f2cf75] shadow-[0_8px_24px_rgba(0,0,0,0.6)] cursor-pointer font-bold text-sm sm:text-base whitespace-nowrap"
                >
                  <TapBurstSvg />
                  <span>{scenario.shortAction}</span>
                  <span className="text-xs font-mono-num text-[#fde68a]">
                    ({scenario.keyHint})
                  </span>
                </button>
              )}

              {scenario.mechanic === 'hold' && (
                <button
                  type="button"
                  data-testid="action-hold"
                  onPointerDown={(e) => {
                    e.stopPropagation();
                    e.currentTarget.setPointerCapture?.(e.pointerId);
                    e.currentTarget.blur();
                    onDirectHoldStart();
                  }}
                  onPointerUp={(e) => {
                    e.stopPropagation();
                    onDirectHoldEnd();
                  }}
                  onPointerCancel={(e) => {
                    e.stopPropagation();
                    onDirectHoldEnd();
                  }}
                  className={`flex items-center gap-2.5 px-7 py-3.5 rounded-lg border-2 shadow-[0_8px_24px_rgba(0,0,0,0.6)] cursor-pointer font-bold text-sm sm:text-base whitespace-nowrap transition-colors ${
                    hud.isHolding
                      ? 'bg-[#166534] border-[#86efac] text-[#f0fdf4] scale-[0.98]'
                      : 'bg-[#881337] hover:bg-[#9f1239] border-[#f2cf75] text-[#fff6ec]'
                  }`}
                >
                  <HoldRingSvg />
                  <span>{hud.isHolding ? '¡SUJETANDO!' : scenario.shortAction}</span>
                  <span className="text-xs font-mono-num text-[#fde68a]">
                    ({scenario.keyHint})
                  </span>
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
