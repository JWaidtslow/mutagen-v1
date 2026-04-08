import { Settings, History, HelpCircle } from 'lucide-react';
import { usePluginStore } from '@/stores/pluginStore';

export function TopAppBar() {
  const isProcessing = usePluginStore((s) => s.isProcessing);

  return (
    <header className="bg-zinc-950/80 backdrop-blur-xl border-b border-zinc-800/50 shadow-[0_4px_20px_rgba(0,0,0,0.8)] flex justify-between items-center px-6 h-16 w-full fixed top-0 z-50">
      <div className="flex items-center gap-4">
        <span className="text-2xl font-black text-primary drop-shadow-[0_0_8px_rgba(142,255,113,0.4)] font-headline tracking-tighter uppercase">
          MUTAGEN-V1
        </span>
        <div className="h-4 w-[2px] bg-zinc-800" />
        <span className="font-headline text-[10px] tracking-[0.2em] text-zinc-500 uppercase">
          System Status: {isProcessing ? 'Bio-Link Stable' : 'Standby'}
        </span>
        {isProcessing && (
          <div className="w-2 h-2 rounded-full bg-primary pulse-glow" />
        )}
      </div>
      <div className="flex items-center gap-4">
        <button className="text-zinc-500 hover:text-primary transition-colors p-1">
          <Settings size={18} />
        </button>
        <button className="text-zinc-500 hover:text-primary transition-colors p-1">
          <History size={18} />
        </button>
        <button className="text-zinc-500 hover:text-primary transition-colors p-1">
          <HelpCircle size={18} />
        </button>
      </div>
    </header>
  );
}
