import { FolderOpen, Power, KeyRound, AlignJustify, SlidersHorizontal } from 'lucide-react';
import { usePluginStore } from '@/stores/pluginStore';
import type { NoteName, ScaleType } from '@/types/audio';
import { NOTE_NAMES } from '@/utils/scales';

const SCALES: ScaleType[] = [
  'CHROMATIC', 'MAJOR', 'MINOR', 'DORIAN', 'MIXOLYDIAN',
  'PHRYGIAN', 'LYDIAN', 'HARMONIC_MINOR', 'PENTATONIC_MAJOR', 'PENTATONIC_MINOR',
];

export function BottomNavBar() {
  const settings = usePluginStore((s) => s.settings);
  const currentPreset = usePluginStore((s) => s.currentPreset);
  const autoKeyEnabled = usePluginStore((s) => s.autoKeyEnabled);
  const setPresetBrowserOpen = usePluginStore((s) => s.setPresetBrowserOpen);
  const toggleBypass = usePluginStore((s) => s.toggleBypass);
  const setAutoKeyEnabled = usePluginStore((s) => s.setAutoKeyEnabled);
  const setRootNote = usePluginStore((s) => s.setRootNote);
  const setScale = usePluginStore((s) => s.setScale);

  return (
    <footer className="bg-zinc-950 fixed bottom-0 left-0 w-full z-50 flex justify-center items-center gap-4 pb-2 h-20 border-t-2 border-zinc-800 shadow-[0_-10px_30px_rgba(0,0,0,0.5)]">
      {/* Preset Browser */}
      <div className="absolute left-6 flex items-center gap-3">
        <button
          onClick={() => setPresetBrowserOpen(true)}
          className="flex flex-col items-center justify-center text-zinc-600 px-6 py-2 hover:text-secondary hover:bg-zinc-900 transition-transform active:scale-90 cursor-pointer font-body font-medium text-[10px] uppercase tracking-widest"
        >
          <FolderOpen size={18} />
          <span>PRESETS</span>
        </button>
        <div className="h-10 w-px bg-zinc-800 mx-2" />
        <div className="flex flex-col">
          <span className="font-label text-[10px] text-zinc-500 uppercase">Current Mutation</span>
          <span className="font-headline font-bold text-primary">{currentPreset}</span>
        </div>
      </div>

      {/* Central Scale Controls */}
      <div className="flex items-center gap-4 bg-zinc-900/50 p-1 rounded-lg border border-zinc-800">
        <button
          onClick={() => setAutoKeyEnabled(!autoKeyEnabled)}
          className={`flex flex-col items-center justify-center rounded-lg mx-2 px-6 py-2 cursor-pointer transition-all ${
            autoKeyEnabled
              ? 'bg-zinc-800/80 text-primary shadow-[0_0_15px_rgba(142,255,113,0.2)]'
              : 'text-zinc-600 hover:text-zinc-400'
          }`}
        >
          <KeyRound size={18} />
          <span className="font-body font-medium text-[10px] uppercase tracking-widest">AUTO-KEY</span>
        </button>
        <div className="px-4 py-1">
          <div className="flex gap-4">
            <div className="flex flex-col">
              <span className="font-label text-[8px] text-zinc-500 uppercase">Root</span>
              <select
                value={settings.rootNote}
                onChange={(e) => setRootNote(e.target.value as NoteName)}
                className="font-headline text-xl font-bold bg-transparent border-none text-on-surface cursor-pointer outline-none appearance-none"
              >
                {NOTE_NAMES.map((n) => (
                  <option key={n} value={n} className="bg-zinc-900">{n}</option>
                ))}
              </select>
            </div>
            <div className="flex flex-col">
              <span className="font-label text-[8px] text-zinc-500 uppercase">Scale</span>
              <select
                value={settings.scale}
                onChange={(e) => setScale(e.target.value as ScaleType)}
                className="font-headline text-lg font-bold bg-transparent border-none text-on-surface cursor-pointer outline-none appearance-none max-w-[120px]"
              >
                {SCALES.map((s) => (
                  <option key={s} value={s} className="bg-zinc-900">{s.replace(/_/g, ' ')}</option>
                ))}
              </select>
            </div>
          </div>
        </div>
        <button className="flex flex-col items-center justify-center text-zinc-600 px-6 py-2 hover:text-secondary hover:bg-zinc-900 cursor-pointer">
          <AlignJustify size={18} />
          <span className="font-body font-medium text-[10px] uppercase tracking-widest">LIMITER</span>
        </button>
      </div>

      {/* Right Controls */}
      <div className="absolute right-6 flex items-center gap-6">
        <button className="flex flex-col items-center justify-center text-zinc-600 px-6 py-2 hover:text-secondary hover:bg-zinc-900 transition-transform active:scale-90 cursor-pointer font-body font-medium text-[10px] uppercase tracking-widest">
          <SlidersHorizontal size={18} />
          <span>OUTPUT</span>
        </button>
        <button
          onClick={toggleBypass}
          className={`flex flex-col items-center justify-center px-8 py-2 rounded-lg border transition-all ${
            settings.bypass
              ? 'bg-tertiary/20 border-tertiary text-tertiary'
              : 'bg-zinc-900 border-zinc-800 text-zinc-600 hover:border-tertiary hover:text-tertiary'
          }`}
        >
          <Power size={18} />
          <span className="font-body font-medium text-[10px] uppercase tracking-widest">BYPASS</span>
        </button>
      </div>
    </footer>
  );
}
