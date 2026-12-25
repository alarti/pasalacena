import React, { useState } from 'react';
import { Download } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

export const PWAInstallButton: React.FC = () => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  if (isInstallable) {
    return (
      <button
        type="button"
        data-testid="pwa-install-btn"
        onClick={(e) => {
          e.currentTarget.blur();
          void install();
        }}
        className="flex items-center gap-1.5 px-4 py-3.5 rounded-lg bg-[#2a1116] hover:bg-[#3d1920] text-[#f4cf75] border border-[#deb660]/65 text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap"
      >
        <Download className="w-4 h-4 shrink-0" />
        <span>Instalar App</span>
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          data-testid="pwa-install-ios-btn"
          onClick={() => setShowIOSGuide(true)}
          className="flex items-center gap-1.5 px-4 py-3.5 rounded-lg bg-[#2a1116] hover:bg-[#3d1920] text-[#f4cf75] border border-[#deb660]/65 text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap"
        >
          <Download className="w-4 h-4 shrink-0" />
          <span>Instalar App</span>
        </button>

        {showIOSGuide && (
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="ios-pwa-modal-title"
            className="pointer-events-auto fixed inset-0 z-50 flex items-center justify-center p-4"
            style={{ backgroundColor: 'rgba(14, 6, 8, 0.82)' }}
          >
            <div
              className="w-full max-w-sm rounded-xl border-2 border-[#deb660]/75 p-6 shadow-[0_24px_60px_rgba(0,0,0,0.75)] text-[#fdf5e6]"
              style={{ backgroundColor: '#220f14' }}
            >
              <p className="text-xs font-semibold tracking-wider uppercase text-[#e4be6a]">
                Instalar en iPhone / iPad
              </p>
              <h3
                id="ios-pwa-modal-title"
                className="mt-1 font-display text-xl font-extrabold text-[#fdf6ea]"
              >
                Juega a pantalla completa
              </h3>
              <ol className="mt-3 space-y-2 text-sm text-[#e6d0b1] list-decimal list-inside">
                <li>
                  Pulsa el botón <strong>Compartir</strong> en la barra de Safari.
                </li>
                <li>
                  Desliza hacia abajo y elige <strong>Añadir a pantalla de inicio</strong>.
                </li>
                <li>
                  Abre <strong>Sobremesa</strong> desde tu pantalla de inicio sin barras del navegador.
                </li>
              </ol>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="mt-5 w-full py-2.5 rounded-lg bg-[#9a192c] hover:bg-[#b51f35] text-[#fdf5e6] border border-[#e3b95d] font-bold text-sm transition-colors cursor-pointer"
              >
                Entendido
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
};
