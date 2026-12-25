import React, { useState } from 'react';
import {
  buildSocialShareLinks,
  buildViralShareText,
  generateInstagramScoreCardDataUrl,
  getShareUrl,
} from '../game/shareCard';
import type { GamePhase, RunSummary } from '../game/types';

interface StatusModalProps {
  phase: Extract<GamePhase, 'paused' | 'gameover'>;
  score: number;
  roundNumber: number;
  summary: RunSummary | null;
  onResume: () => void;
  onRestart: () => void;
  onReturnTitle: () => void;
}

export const StatusModal: React.FC<StatusModalProps> = ({
  phase,
  score,
  roundNumber,
  summary,
  onResume,
  onRestart,
  onReturnTitle,
}) => {
  const [shareFeedback, setShareFeedback] = useState<string | null>(null);
  const isPause = phase === 'paused';

  const copyText = async (text: string, message: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setShareFeedback(message);
    } catch {
      setShareFeedback(message);
    }
    window.setTimeout(() => setShareFeedback(null), 3200);
  };

  const handleInstagramShare = async () => {
    if (!summary) return;
    const dataUrl = generateInstagramScoreCardDataUrl(summary);
    if (dataUrl) {
      const link = document.createElement('a');
      link.href = dataUrl;
      link.download = `sobrevive-sobremesa-${summary.score}pts.png`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
    const shareText = `${buildViralShareText(summary)} ${getShareUrl()}`;
    await copyText(
      shareText,
      '¡Tarjeta Story descargada y texto viral copiado para Instagram!',
    );
  };

  const handleCopyViral = async () => {
    if (!summary) return;
    const shareText = `${buildViralShareText(summary)} ${getShareUrl()}`;
    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      try {
        await navigator.share({
          title: 'Sobrevive a la Sobremesa',
          text: buildViralShareText(summary),
          url: getShareUrl(),
        });
        setShareFeedback('¡Puntuación compartida!');
        window.setTimeout(() => setShareFeedback(null), 2600);
        return;
      } catch {
        // User cancelled or Web Share unavailable — fallback to clipboard
      }
    }
    await copyText(shareText, '¡Puntuación y enlace copiados para pegar en tu grupo!');
  };

  const socialLinks = summary ? buildSocialShareLinks(summary) : null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="status-modal-title"
      className="fixed inset-0 z-30 flex items-center justify-center p-4 overflow-y-auto"
      style={{ backgroundColor: 'rgba(14, 6, 8, 0.8)' }}
    >
      <div
        className="w-full max-w-md rounded-xl border-2 border-[#deb660]/75 p-5 sm:p-6 shadow-[0_24px_60px_rgba(0,0,0,0.75)] text-[#fdf5e6]"
        style={{ backgroundColor: '#220f14' }}
      >
        {isPause ? (
          <>
            <p className="text-xs font-semibold tracking-wider uppercase text-[#e4be6a]">
              Un respiro en la cocina
            </p>
            <h2
              id="status-modal-title"
              className="mt-1 font-display text-3xl font-extrabold text-[#fdf6ea]"
            >
              Sobremesa en Pausa
            </h2>

            <div className="mt-5 grid grid-cols-2 gap-3 border-y border-[#deb660]/25 py-4">
              <div>
                <span className="block text-xs text-[#d7bc95]">Ronda actual</span>
                <span className="font-mono-num text-2xl font-bold text-[#fdf5e6]">
                  {roundNumber}
                </span>
              </div>
              <div>
                <span className="block text-xs text-[#d7bc95]">Puntuación</span>
                <span className="font-mono-num text-2xl font-bold text-[#f4c96b]">
                  {score.toLocaleString('es-ES')}
                </span>
              </div>
            </div>

            <div className="mt-6 flex flex-col gap-2.5">
              <button
                type="button"
                onClick={onResume}
                className="w-full py-3 rounded-lg bg-[#9a192c] hover:bg-[#b51f35] text-[#fdf5e6] border-2 border-[#e3b95d] font-bold text-base transition-colors cursor-pointer"
              >
                Volver a la Mesa
              </button>
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={onRestart}
                  className="py-2.5 rounded-lg bg-[#34171e] hover:bg-[#461f29] text-[#f4dfc0] border border-[#deb660]/40 font-semibold text-sm transition-colors cursor-pointer"
                >
                  Reiniciar
                </button>
                <button
                  type="button"
                  onClick={onReturnTitle}
                  className="py-2.5 rounded-lg bg-[#34171e] hover:bg-[#461f29] text-[#f4dfc0] border border-[#deb660]/40 font-semibold text-sm transition-colors cursor-pointer"
                >
                  Inicio
                </button>
              </div>
            </div>
          </>
        ) : (
          <>
            <p className="text-xs font-semibold tracking-wider uppercase text-[#f0a56b]">
              {summary?.isNewRecord ? '¡Nuevo Récord Familiar!' : summary?.levelName ?? 'Se acabó la paciencia'}
            </p>
            <h2
              id="status-modal-title"
              className="mt-1 font-display text-2xl sm:text-3xl font-extrabold text-[#fdf6ea] leading-tight"
            >
              {summary?.rankTitle ?? 'Fin de la Sobremesa'}
            </h2>
            <p className="mt-1.5 text-sm text-[#e1cbb0] leading-relaxed">
              {summary?.rankSubtitle ?? 'La sobremesa ha vencido esta noche.'}
            </p>

            {/* Frozen Run Metrics */}
            <div className="mt-4 grid grid-cols-4 gap-2 border-y border-[#deb660]/25 py-3.5 text-center">
              <div>
                <span className="block text-[10px] text-[#d7bc95] uppercase">Puntos</span>
                <span
                  data-testid="summary-score"
                  className="font-mono-num text-lg sm:text-xl font-bold text-[#f4c96b]"
                >
                  {(summary?.score ?? score).toLocaleString('es-ES')}
                </span>
              </div>
              <div className="border-l border-[#deb660]/20">
                <span className="block text-[10px] text-[#d7bc95] uppercase">Rondas</span>
                <span
                  data-testid="summary-rounds"
                  className="font-mono-num text-lg sm:text-xl font-bold text-[#fdf5e6]"
                >
                  {summary?.roundsCleared ?? 0}
                </span>
              </div>
              <div className="border-l border-[#deb660]/20">
                <span className="block text-[10px] text-[#d7bc95] uppercase">Copas</span>
                <span
                  data-testid="summary-wine"
                  className="font-mono-num text-lg sm:text-xl font-bold text-[#f9a8d4]"
                >
                  {summary?.wineCups ?? 0}
                </span>
              </div>
              <div className="border-l border-[#deb660]/20">
                <span className="block text-[10px] text-[#d7bc95] uppercase">Récord</span>
                <span className="font-mono-num text-lg sm:text-xl font-bold text-[#e7cf9d]">
                  {(summary?.bestScore ?? 0).toLocaleString('es-ES')}
                </span>
              </div>
            </div>

            {summary && (
              <div className="mt-2.5 flex flex-col gap-1 text-center">
                <div className="flex items-center justify-center gap-3 text-[11px] font-mono-num text-[#e7cf9d]">
                  <span>Álbum: {summary.discoveredCount}/{summary.totalScenarios}</span>
                  <span>·</span>
                  <span>Perfectos: {summary.perfectCount}</span>
                  <span>·</span>
                  <span>Retos: {summary.missionsCompleted}</span>
                </div>
                {summary.nextRankHint && (
                  <p
                    data-testid="next-rank-hint"
                    className="text-xs font-bold text-[#fde68a]"
                  >
                    {summary.nextRankHint}
                  </p>
                )}
              </div>
            )}

            {/* Viral Social Share Panel */}
            {summary && socialLinks && (
              <div className="mt-4" data-testid="share-panel">
                <p className="text-xs font-semibold text-[#e7c474] mb-2">
                  Presume en la cena y reta a tu familia
                </p>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    data-testid="share-instagram"
                    onClick={handleInstagramShare}
                    className="py-2 px-3 rounded-lg bg-[#9d174d] hover:bg-[#be185d] text-white border border-[#f9a8d4]/40 text-xs font-bold transition-colors cursor-pointer whitespace-nowrap"
                  >
                    Instagram Story
                  </button>
                  <a
                    href={socialLinks.facebook}
                    target="_blank"
                    rel="noopener noreferrer"
                    data-testid="share-facebook"
                    className="py-2 px-3 rounded-lg bg-[#1d4ed8] hover:bg-[#2563eb] text-white border border-[#93c5fd]/40 text-xs font-bold text-center transition-colors whitespace-nowrap"
                  >
                    Facebook
                  </a>
                  <a
                    href={socialLinks.whatsapp}
                    target="_blank"
                    rel="noopener noreferrer"
                    data-testid="share-whatsapp"
                    className="py-2 px-3 rounded-lg bg-[#15803d] hover:bg-[#16a34a] text-white border border-[#86efac]/40 text-xs font-bold text-center transition-colors whitespace-nowrap"
                  >
                    WhatsApp
                  </a>
                  <a
                    href={socialLinks.twitter}
                    target="_blank"
                    rel="noopener noreferrer"
                    data-testid="share-x"
                    className="py-2 px-3 rounded-lg bg-[#18181b] hover:bg-[#27272a] text-white border border-white/25 text-xs font-bold text-center transition-colors whitespace-nowrap"
                  >
                    Publicar en X
                  </a>
                </div>
                <button
                  type="button"
                  data-testid="share-copy"
                  onClick={handleCopyViral}
                  className="mt-2 w-full py-2 px-3 rounded-lg bg-[#34171e] hover:bg-[#461f29] text-[#f4dfc0] border border-[#deb660]/40 text-xs font-semibold transition-colors cursor-pointer"
                >
                  Copiar puntuación y enlace del reto
                </button>
                {shareFeedback && (
                  <p
                    role="status"
                    className="mt-1.5 text-center text-xs font-semibold text-[#86efac]"
                  >
                    {shareFeedback}
                  </p>
                )}
              </div>
            )}

            <div className="mt-4 flex flex-col gap-2">
              <button
                type="button"
                data-start="true"
                onClick={onRestart}
                className="w-full py-3 rounded-lg bg-[#9a192c] hover:bg-[#b51f35] text-[#fdf5e6] border-2 border-[#e3b95d] font-display font-bold text-lg transition-colors cursor-pointer"
              >
                Jugar Otra Ronda
              </button>
              <button
                type="button"
                onClick={onReturnTitle}
                className="w-full py-2 rounded-lg bg-[#34171e] hover:bg-[#461f29] text-[#f4dfc0] border border-[#deb660]/40 font-semibold text-sm transition-colors cursor-pointer"
              >
                Volver al Inicio
              </button>
            </div>

            <p className="mt-3 text-center text-[11px] text-[#cfa97d]">
              Project Mánager: Mario Arce · Asesor: Alberto · Un ejército de agentes de Antigravity
            </p>
          </>
        )}
      </div>
    </div>
  );
};
