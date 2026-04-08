import { usePluginStore } from '@/stores/pluginStore';
import { getScaleNotes } from '@/utils/scales';
import type { NoteName, ScaleType } from '@/types/audio';

const ALL_NOTES: NoteName[] = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];

const SCALES: ScaleType[] = [
  'CHROMATIC', 'MAJOR', 'MINOR', 'DORIAN', 'MIXOLYDIAN',
  'PHRYGIAN', 'LYDIAN', 'HARMONIC_MINOR', 'PENTATONIC_MAJOR', 'PENTATONIC_MINOR',
];

export function ScaleView() {
  const settings = usePluginStore((s) => s.settings);
  const pitchData = usePluginStore((s) => s.pitchData);
  const setRootNote = usePluginStore((s) => s.setRootNote);
  const setScale = usePluginStore((s) => s.setScale);

  const scaleNotes = getScaleNotes(settings.rootNote, settings.scale);
  const currentNote = pitchData.frequency > 0 ? pitchData.note : null;

  return (
    <div className="flex-1 flex flex-col gap-6 h-full">
      <div className="bg-surface-container-high p-4 rounded border-b border-outline-variant/10 shadow-lg">
        <h2 className="font-headline text-2xl font-bold tracking-tight text-primary">SCALE_EDITOR</h2>
        <p className="font-label text-[10px] text-primary/60 uppercase tracking-widest">
          Root: {settings.rootNote} // Mode: {settings.scale.replace(/_/g, ' ')}
        </p>
      </div>

      {/* Scale Selector */}
      <div className="grid grid-cols-2 gap-6">
        <div className="bg-surface-container-highest p-6 rounded-xl border border-outline-variant/20">
          <h3 className="font-headline text-xs font-black text-zinc-500 tracking-widest mb-4 uppercase">Root Note</h3>
          <div className="grid grid-cols-6 gap-2">
            {ALL_NOTES.map((note) => (
              <button
                key={note}
                onClick={() => setRootNote(note)}
                className={`py-3 rounded font-headline font-bold text-sm transition-all active:scale-95 ${
                  settings.rootNote === note
                    ? 'bg-primary text-on-primary shadow-[0_0_15px_rgba(142,255,113,0.3)]'
                    : 'bg-surface-container-low text-zinc-400 hover:text-primary hover:bg-surface-variant'
                }`}
              >
                {note}
              </button>
            ))}
          </div>
        </div>

        <div className="bg-surface-container-highest p-6 rounded-xl border border-outline-variant/20">
          <h3 className="font-headline text-xs font-black text-zinc-500 tracking-widest mb-4 uppercase">Scale Type</h3>
          <div className="grid grid-cols-2 gap-2">
            {SCALES.map((scale) => (
              <button
                key={scale}
                onClick={() => setScale(scale)}
                className={`py-2 px-3 rounded font-headline font-bold text-[10px] transition-all active:scale-95 text-left ${
                  settings.scale === scale
                    ? 'bg-secondary/20 text-secondary border border-secondary/40'
                    : 'bg-surface-container-low text-zinc-400 hover:text-secondary border border-transparent hover:border-secondary/20'
                }`}
              >
                {scale.replace(/_/g, ' ')}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Piano Keyboard Visualization */}
      <div className="flex-1 bg-surface-container-highest rounded-xl border border-outline-variant/20 p-6">
        <h3 className="font-headline text-xs font-black text-zinc-500 tracking-widest mb-6 uppercase">
          Active Notes in {settings.rootNote} {settings.scale.replace(/_/g, ' ')}
        </h3>
        <div className="flex gap-1 h-40">
          {ALL_NOTES.map((note) => {
            const isInScale = scaleNotes.includes(note);
            const isSharp = note.includes('#');
            const isCurrentNote = currentNote === note;
            const isRoot = note === settings.rootNote;

            return (
              <div
                key={note}
                className={`flex-1 rounded-b-lg flex flex-col items-center justify-end pb-3 transition-all relative ${
                  isSharp
                    ? isInScale
                      ? 'bg-zinc-800 border border-primary/40'
                      : 'bg-zinc-900 border border-zinc-800'
                    : isInScale
                    ? 'bg-surface-container-low border border-primary/30'
                    : 'bg-surface-container border border-zinc-800/50'
                } ${isCurrentNote ? 'ring-2 ring-primary shadow-[0_0_20px_rgba(142,255,113,0.4)]' : ''}`}
              >
                {isRoot && (
                  <div className="absolute top-2 w-3 h-3 rounded-full bg-primary ooze-glow" />
                )}
                {isInScale && !isRoot && (
                  <div className="absolute top-2 w-2 h-2 rounded-full bg-primary/60" />
                )}
                <span
                  className={`font-headline text-xs font-bold ${
                    isInScale ? 'text-primary' : 'text-zinc-600'
                  }`}
                >
                  {note}
                </span>
              </div>
            );
          })}
        </div>
        <div className="mt-4 flex items-center gap-6">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-primary ooze-glow" />
            <span className="text-[10px] font-headline text-zinc-500">Root</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-primary/60" />
            <span className="text-[10px] font-headline text-zinc-500">Scale Note</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded border-2 border-primary" />
            <span className="text-[10px] font-headline text-zinc-500">Current Input</span>
          </div>
        </div>
      </div>
    </div>
  );
}
