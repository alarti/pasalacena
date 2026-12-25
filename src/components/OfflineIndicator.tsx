import React from 'react';
import { WifiOff } from 'lucide-react';
import { useOnlineStatus } from '../hooks/useOnlineStatus';

export const OfflineIndicator: React.FC = () => {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div
      role="status"
      data-testid="offline-indicator"
      className="fixed bottom-3 left-3 z-50 flex items-center gap-2 rounded-lg border border-[#e5be62]/70 bg-[#2a1116] px-3 py-1.5 text-xs font-semibold text-[#f8df95] shadow-[0_6px_18px_rgba(0,0,0,0.65)]"
    >
      <WifiOff className="w-3.5 h-3.5 shrink-0 text-[#f59e0b]" />
      <span>Modo sin conexión · Juego listo</span>
    </div>
  );
};
