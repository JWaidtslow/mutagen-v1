import { AudioLines, Music, TrendingUp, Sparkles } from 'lucide-react';
import { usePluginStore } from '@/stores/pluginStore';
import type { ActiveView } from '@/types/audio';

const NAV_ITEMS: { view: ActiveView; icon: typeof AudioLines; label: string }[] = [
  { view: 'tune', icon: AudioLines, label: 'TUNE' },
  { view: 'scale', icon: Music, label: 'SCALE' },
  { view: 'graph', icon: TrendingUp, label: 'GRAPH' },
  { view: 'fx', icon: Sparkles, label: 'FX' },
];

export function SideNavBar() {
  const activeView = usePluginStore((s) => s.activeView);
  const setActiveView = usePluginStore((s) => s.setActiveView);

  return (
    <nav className="bg-zinc-900 shadow-2xl fixed left-0 top-0 h-full z-40 flex flex-col pt-20 w-20">
      {NAV_ITEMS.map(({ view, icon: Icon, label }) => {
        const isActive = activeView === view;
        return (
          <button
            key={view}
            onClick={() => setActiveView(view)}
            className={`flex flex-col items-center gap-1 py-4 font-headline font-bold text-xs cursor-pointer transition-colors duration-300 ${
              isActive
                ? 'bg-zinc-800 text-primary border-l-4 border-primary shadow-[inset_0_0_15px_rgba(142,255,113,0.1)]'
                : 'text-zinc-500 hover:text-zinc-300 hover:bg-zinc-800/50 border-l-4 border-transparent'
            }`}
          >
            <Icon size={20} />
            <span>{label}</span>
          </button>
        );
      })}
    </nav>
  );
}
