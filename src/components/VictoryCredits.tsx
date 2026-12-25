import React, { useState } from 'react';
import { FastForward, Pause, Play, RotateCcw, Home, Trophy } from 'lucide-react';
import type { RunSummary } from '../game/types';

interface VictoryCreditsProps {
  summary: RunSummary;
  onRestart: () => void;
  onReturnTitle: () => void;
}

const CAST_ROWS: { role: string; actor: string }[] = [
  { role: 'El Cuñado Todólogo', actor: 'Él mismo (con copa de Rioja en mano)' },
  { role: 'La Abuela', actor: 'Llenadora Oficial de Copas y Tápers' },
  { role: 'El Tío Paco', actor: 'Destilador de Pacharán Sin Etiqueta' },
  { role: 'La Madre del Sobrino', actor: 'Cinturón Negro en Defensa Familiar' },
  { role: 'La Novia del Sobrino', actor: 'Invitada Sorpresa de Madrugada' },
  { role: 'Agente de la Guardia Civil', actor: 'Control 0,00 en la Rotonda' },
  { role: 'Policía Municipal', actor: 'Inspector de Villancicos a las 3:00 AM' },
  { role: 'Toby (El Perro de la Prima)', actor: 'Ladrón Profesional de Jamón 5J' },
  { role: 'El Diferencial Eléctrico', actor: 'Campeón de Apagones Navideños' },
];

export const VictoryCredits: React.FC<VictoryCreditsProps> = ({
  summary,
  onRestart,
  onReturnTitle,
}) => {
  const [paused, setPaused] = useState(false);
  const [fast, setFast] = useState(false);

  const formattedScore = summary.score.toLocaleString('es-ES');

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Créditos de película: ¡1.000.000 de puntos!"
      data-testid="victory-movie-credits"
      className="fixed inset-0 z-40 flex flex-col justify-between overflow-hidden text-[#fdf6e8]"
      style={{
        background:
          'radial-gradient(circle at 50% 45%, rgba(22, 9, 12, 0.72) 0%, rgba(7, 3, 4, 0.92) 72%, rgba(0, 0, 0, 0.98) 100%)',
      }}
    >
      {/* Top 2.35:1 Cinema Letterbox Bar */}
      <header className="relative z-20 w-full bg-black border-b border-[#d8b15e]/35 px-4 sm:px-8 py-3 sm:py-4 flex items-center justify-between gap-4 shrink-0">
        <div className="flex items-center gap-2.5 min-w-0">
          <Trophy className="w-5 h-5 text-[#f4cf75] shrink-0" />
          <span className="font-display text-sm sm:text-base font-bold text-[#f4cf75] truncate">
            ¡1.000.000 de puntos alcanzados!
          </span>
        </div>
        <span
          data-testid="victory-final-score"
          className="font-mono-num text-sm sm:text-base font-bold text-[#fdf6e8] whitespace-nowrap shrink-0"
        >
          {formattedScore} pts
        </span>
      </header>

      {/* Center Cinema Viewport: Auto-Scrolling Movie Credits Crawl */}
      <div className="relative flex-1 overflow-hidden px-4 sm:px-8">
        {/* Soft top & bottom fade masks so text melts seamlessly into the letterbox bars */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-16 z-10"
          style={{ background: 'linear-gradient(to bottom, rgba(0,0,0,0.92), transparent)' }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-16 z-10"
          style={{ background: 'linear-gradient(to top, rgba(0,0,0,0.92), transparent)' }}
        />

        <div
          data-testid="credits-crawl-track"
          className={`mx-auto max-w-2xl text-center pb-28 ${
            fast ? 'animate-movie-credits-fast' : 'animate-movie-credits'
          }`}
          style={{
            animationPlayState: paused ? 'paused' : 'running',
          }}
        >
          {/* Opening Cinema Title Card */}
          <p className="text-xs sm:text-sm tracking-[0.28em] uppercase text-[#e6be68] font-semibold">
            Una producción original de Nochebuena
          </p>
          <h1 className="mt-3 font-display text-4xl sm:text-6xl font-extrabold text-[#fdf6e8] leading-tight text-balance">
            Sobrevive a la Sobremesa
          </h1>
          <p className="mt-2 font-display italic text-lg sm:text-2xl text-[#f4cf75]">
            La Película · Hazaña del Millón de Puntos
          </p>

          <div className="my-10 mx-auto w-28 h-px bg-[#d8b15e]/55" />

          {/* Frozen Victory Stats Ribbon */}
          <section aria-label="Hazaña de la partida" className="my-8">
            <p className="text-xs tracking-[0.24em] uppercase text-[#cfa97d]">
              Récord histórico certificado
            </p>
            <p className="mt-2 font-mono-num text-4xl sm:text-5xl font-extrabold text-[#facc15]">
              {formattedScore} pts
            </p>
            <div className="mt-5 grid grid-cols-2 sm:grid-cols-4 gap-4 border-y border-[#d8b15e]/25 py-4 text-center">
              <div>
                <span className="block text-[11px] text-[#cfa97d] uppercase tracking-wider">Rondas</span>
                <span className="font-mono-num text-xl font-bold text-[#fdf6e8]">
                  {summary.roundsCleared}
                </span>
              </div>
              <div>
                <span className="block text-[11px] text-[#cfa97d] uppercase tracking-wider">Copas</span>
                <span className="font-mono-num text-xl font-bold text-[#f9a8d4]">
                  {summary.wineCups}
                </span>
              </div>
              <div>
                <span className="block text-[11px] text-[#cfa97d] uppercase tracking-wider">Perfectos</span>
                <span className="font-mono-num text-xl font-bold text-[#86efac]">
                  {summary.perfectCount}
                </span>
              </div>
              <div>
                <span className="block text-[11px] text-[#cfa97d] uppercase tracking-wider">Álbum</span>
                <span className="font-mono-num text-xl font-bold text-[#fde68a]">
                  {summary.discoveredCount}/{summary.totalScenarios}
                </span>
              </div>
            </div>
          </section>

          <div className="my-12 mx-auto w-20 h-px bg-[#d8b15e]/40" />

          {/* Core Creative Leadership Credits */}
          <section className="space-y-9 my-10">
            <div>
              <p className="text-xs tracking-[0.26em] uppercase text-[#d8b15e]">
                Project Mánager & Dirección General
              </p>
              <p className="mt-1.5 font-display text-3xl sm:text-4xl font-bold text-[#fdf6e8]">
                Mario Arce
              </p>
            </div>

            <div>
              <p className="text-xs tracking-[0.26em] uppercase text-[#d8b15e]">
                Asesoría Estratégica de Nochebuena
              </p>
              <p className="mt-1.5 font-display text-3xl sm:text-4xl font-bold text-[#fdf6e8]">
                Alberto
              </p>
            </div>

            <div>
              <p className="text-xs tracking-[0.26em] uppercase text-[#d8b15e]">
                Ingeniería 3D, Física de Croquetas y Caos Familiar
              </p>
              <p className="mt-1.5 font-display text-2xl sm:text-3xl font-bold text-[#fdf6e8]">
                Un ejército de agentes de Antigravity
              </p>
            </div>
          </section>

          <div className="my-12 mx-auto w-20 h-px bg-[#d8b15e]/40" />

          {/* Cast Credits (Movie Two-Column Layout) */}
          <section className="my-10">
            <h2 className="text-xs tracking-[0.28em] uppercase text-[#e6be68] font-semibold mb-6">
              Reparto Principal
            </h2>
            <div className="space-y-3 text-sm sm:text-base">
              {CAST_ROWS.map((row) => (
                <div
                  key={row.role}
                  className="grid grid-cols-1 sm:grid-cols-2 gap-0.5 sm:gap-5 items-baseline"
                >
                  <span className="sm:text-right font-semibold text-[#e6d0b1]">{row.role}</span>
                  <span className="sm:text-left text-[#fdf6e8] font-display">{row.actor}</span>
                </div>
              ))}
            </div>
          </section>

          <div className="my-12 mx-auto w-20 h-px bg-[#d8b15e]/40" />

          {/* Technical & Festive Crew */}
          <section className="space-y-5 text-sm sm:text-base text-[#e6d0b1]">
            <h2 className="text-xs tracking-[0.28em] uppercase text-[#e6be68] font-semibold">
              Equipo Técnico de Sobremesa
            </h2>
            <p>
              <span className="text-[#cfa97d]">Iluminación y Apagones:</span> Horno + Microondas + 400 Luces LED
            </p>
            <p>
              <span className="text-[#cfa97d]">Efectos de Borrachera Permanente:</span> Bodegas de la Abuela (Reserva 1984)
            </p>
            <p>
              <span className="text-[#cfa97d]">Especialistas de Riesgo:</span> 9 Tápers en una bolsa de plástico fina
            </p>
            <p>
              <span className="text-[#cfa97d]">Banda Sonora Original:</span> Zambomba, Pandereta y Karaoke 2:00 AM
            </p>
          </section>

          <div className="my-12 mx-auto w-20 h-px bg-[#d8b15e]/40" />

          {/* Special Thanks & Post-Credits Teaser */}
          <section className="space-y-4 max-w-lg mx-auto">
            <p className="text-xs tracking-[0.26em] uppercase text-[#e6be68]">
              Agradecimientos Especiales
            </p>
            <p className="text-sm sm:text-base text-[#e6d0b1] leading-relaxed">
              A ningún polvorón se le hizo daño real durante el rodaje. Ninguna melena sufrió daños irreparables. Gracias a ti por aguantar hasta el millón de puntos viendo doble y a oscuras.
            </p>
          </section>

          <div className="mt-16 pt-8 border-t border-[#d8b15e]/30">
            <p className="text-xs tracking-[0.3em] uppercase text-[#cfa97d]">
              Escena post-créditos
            </p>
            <p className="mt-3 font-display italic text-xl sm:text-2xl text-[#f4cf75]">
              «La Abuela volverá en... Nochevieja: Las 12 Uvas.»
            </p>
            <p className="mt-8 font-display text-3xl sm:text-4xl font-extrabold tracking-[0.22em] text-[#fdf6e8]">
              FIN
            </p>
          </div>
        </div>
      </div>

      {/* Bottom 2.35:1 Cinema Letterbox Bar with Clean Functional Controls */}
      <footer className="relative z-20 w-full bg-black border-t border-[#d8b15e]/35 px-4 sm:px-8 py-3 sm:py-4 flex flex-wrap items-center justify-between gap-2 shrink-0">
        <div className="flex items-center gap-2">
          <button
            type="button"
            data-testid="credits-toggle-pause"
            onClick={() => setPaused((prev) => !prev)}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#231015] hover:bg-[#351720] text-[#f4dfc0] border border-[#d8b15e]/40 text-xs sm:text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap"
          >
            {paused ? <Play className="w-4 h-4" /> : <Pause className="w-4 h-4" />}
            <span>{paused ? 'Reanudar' : 'Pausar'}</span>
          </button>
          <button
            type="button"
            data-testid="credits-toggle-speed"
            onClick={() => setFast((prev) => !prev)}
            className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border text-xs sm:text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap ${
              fast
                ? 'bg-[#92400e] border-[#f4cf75] text-[#fef3c7]'
                : 'bg-[#231015] hover:bg-[#351720] border-[#d8b15e]/40 text-[#f4dfc0]'
            }`}
          >
            <FastForward className="w-4 h-4" />
            <span>{fast ? 'Velocidad 2×' : 'Avance rápido'}</span>
          </button>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            data-testid="victory-play-again"
            onClick={onRestart}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#9a192c] hover:bg-[#b51f35] text-[#fdf5e6] border border-[#e3b95d] text-xs sm:text-sm font-bold transition-colors cursor-pointer whitespace-nowrap"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Jugar Otra Vez</span>
          </button>
          <button
            type="button"
            data-testid="victory-return-title"
            onClick={onReturnTitle}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#231015] hover:bg-[#351720] text-[#f4dfc0] border border-[#d8b15e]/40 text-xs sm:text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap"
          >
            <Home className="w-4 h-4" />
            <span>Inicio</span>
          </button>
        </div>
      </footer>
    </div>
  );
};
