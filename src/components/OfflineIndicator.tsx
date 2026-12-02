import React from 'react';
import { WifiOff } from 'lucide-react';
import { useOnlineStatus } from '../hooks/useOnlineStatus';

export const OfflineIndicator: React.FC = () => {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-3 left-3 sm:bottom-4 sm:left-4 z-40 max-w-[calc(100vw-210px)] sm:max-w-xs flex items-center gap-2 rounded-xl bg-[#0b1f18]/95 backdrop-blur-md border border-[#dfb15b]/55 px-3 py-2 text-[11px] font-medium text-[#fce09b] shadow-lg"
    >
      <WifiOff className="w-3.5 h-3.5 text-[#dfb15b] shrink-0" />
      <span className="truncate">Offline mode · Cached timings ready</span>
    </div>
  );
};
