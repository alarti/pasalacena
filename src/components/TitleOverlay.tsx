import React, { useState } from 'react';
import { TitleCrestSvg } from './HudIcons';
import { PWAInstallButton } from './PWAInstallButton';

interface TitleOverlayProps {
  bestScore: number;
  bestRounds: number;
  discoveredCount: number;
  totalScenarios: number;
  onStart: () => void;
}

export const TitleOverlay: React.FC<TitleOverlayProps> = ({
  bestScore,
  bestRounds,
  discoveredCount,
  totalScenarios,
  onStart,
}) => {
  const [showCredits, setShowCredits] = useState(false);

  return (
    <div className="fixed inset-0 z-20 pointer-events-none flex flex-col justify-between">
      {/* Measured top contrast scrim keeping title lockup crisp above the family table */}
      <div
        className="w-full pt-4 pb-6 px-4 flex flex-col items-center text-center"
        style={{
          background:
            'linear-gradient(to bottom, rgba(20, 8, 10, 0.88) 0%, rgba(20, 8, 10, 0.55) 68%, rgba(20, 8, 10, 0) 100%)',
        }}
      >
        <TitleCrestSvg className="w-[min(86vw,430px)] h-auto drop-shadow-[0_10px_24px_rgba(0,0,0,0.7)]" />

        <p className="mt-0.5 max-w-lg text-sm sm:text-base font-medium text-[#f7e9d3] hud-stroke-sm text-balance">
          Caos navideño contra el cuñado, el perro, los plomos, la abuela y el Rioja.
        </p>
      </div>

      {/* Measured bottom contrast scrim so CTA, credits, and flat control hint stay ultra-legible */}
      <div
        className="w-full pt-8 pb-4 sm:pb-5 px-4 flex flex-col items-center gap-2.5"
        style={{
          background:
            'linear-gradient(to top, rgba(20, 8, 10, 0.92) 0%, rgba(20, 8, 10, 0.56) 62%, rgba(20, 8, 10, 0) 100%)',
        }}
      >
        <div className="pointer-events-auto flex flex-col items-center gap-2">
          <div className="flex flex-wrap items-center justify-center gap-2.5 sm:gap-3">
            <button
              type="button"
              data-start="true"
              onClick={(e) => {
                e.currentTarget.blur();
                onStart();
              }}
              className="group relative px-9 py-3.5 rounded-lg bg-[#9a192c] hover:bg-[#b51f35] active:scale-[0.98] text-[#fdf6e8] border-2 border-[#e3b95d] shadow-[0_10px_28px_rgba(0,0,0,0.68)] transition-all duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#f4cf75]"
            >
              <span className="font-display text-xl sm:text-2xl font-bold tracking-tight whitespace-nowrap">
                Sentarse a la Mesa
              </span>
            </button>

            <PWAInstallButton />

            <button
              type="button"
              onClick={() => setShowCredits(true)}
              className="px-4 py-3.5 rounded-lg bg-[#2a1116] hover:bg-[#3d1920] text-[#f2d699] border border-[#deb660]/55 text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap"
            >
              Créditos
            </button>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-2.5 text-xs sm:text-sm text-[#f2d699] hud-stroke-sm font-mono-num">
            {bestScore > 0 && (
              <>
                <span>Récord: {bestScore} pts</span>
                <span aria-hidden="true">·</span>
                <span>{bestRounds} rondas</span>
                <span aria-hidden="true">·</span>
              </>
            )}
            <span data-testid="title-album-progress">
              Álbum: {discoveredCount}/{totalScenarios} historias
            </span>
          </div>
        </div>

        {/* Single flat borderless inline control hint + crisp credit line */}
        <p className="text-[11px] sm:text-xs font-medium text-[#f5e6cf] hud-stroke-sm text-center">
          Arrastra ←/→ · Pulsa rápido · Mantén · Teclas A / D / Espacio · 1-2-3 Mejoras · P Pausa
        </p>
        <p className="text-[11px] text-[#dfcaa9] hud-stroke-sm text-center">
          Project Mánager: Mario Arce · Asesor: Alberto · Un ejército de agentes de Antigravity
        </p>
      </div>

      {/* Focused Credits Dialog */}
      {showCredits && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="credits-modal-title"
          className="pointer-events-auto fixed inset-0 z-40 flex items-center justify-center p-4"
          style={{ backgroundColor: 'rgba(14, 6, 8, 0.8)' }}
        >
          <div
            className="w-full max-w-md rounded-xl border-2 border-[#deb660]/75 p-6 shadow-[0_24px_60px_rgba(0,0,0,0.75)] text-[#fdf5e6]"
            style={{ backgroundColor: '#220f14' }}
          >
            <p className="text-xs font-semibold tracking-wider uppercase text-[#e4be6a]">
              Sobrevive a la Sobremesa
            </p>
            <h2
              id="credits-modal-title"
              className="mt-1 font-display text-2xl font-extrabold text-[#fdf6ea]"
            >
              Créditos de la Mesa
            </h2>

            <div className="mt-4 space-y-3 border-y border-[#deb660]/25 py-4 text-sm">
              <div className="flex items-baseline justify-between gap-4">
                <span className="text-[#d7bc95]">Project Mánager</span>
                <span className="font-bold text-[#f4c96b]">Mario Arce</span>
              </div>
              <div className="flex items-baseline justify-between gap-4">
                <span className="text-[#d7bc95]">Asesor</span>
                <span className="font-bold text-[#f4c96b]">Alberto</span>
              </div>
              <div className="flex items-baseline justify-between gap-4">
                <span className="text-[#d7bc95]">Desarrollo</span>
                <span className="font-bold text-[#f4c96b] text-right">
                  Un ejército de agentes de Antigravity
                </span>
              </div>
              <p className="pt-1 text-xs text-[#e1cbb0] leading-relaxed">
                Forjado entre polvorones, copas de Rioja de la abuela, controles de alcoholemia y debates sobre inteligencia artificial en Nochebuena.
              </p>
            </div>

            <div className="mt-5">
              <button
                type="button"
                onClick={() => setShowCredits(false)}
                className="w-full py-2.5 rounded-lg bg-[#9a192c] hover:bg-[#b51f35] text-[#fdf5e6] border border-[#e3b95d] font-bold text-sm transition-colors cursor-pointer"
              >
                Cerrar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
