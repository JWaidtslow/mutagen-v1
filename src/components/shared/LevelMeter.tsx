interface LevelMeterProps {
  level: number;       // dB value, -60 to +6
  peak?: number;       // peak hold dB
  label: string;
  orientation?: 'vertical';
  showClip?: boolean;
}

export function LevelMeter({ level, peak, label, showClip = true }: LevelMeterProps) {
  // Normalize -60..+6 to 0..100%
  const normalizedLevel = Math.max(0, Math.min(100, ((level + 60) / 66) * 100));
  const normalizedPeak = peak !== undefined ? Math.max(0, Math.min(100, ((peak + 60) / 66) * 100)) : undefined;
  const isClipping = level > 0;

  return (
    <div className="flex flex-col items-center justify-between h-full py-2">
      <span className="font-label text-[10px] text-zinc-500 -rotate-90 origin-center translate-y-4 whitespace-nowrap">
        {label}
      </span>
      <div className="flex-1 w-4 bg-surface-container-lowest my-6 relative overflow-hidden rounded-sm">
        {/* Level fill */}
        <div
          className="absolute bottom-0 w-full ooze-gradient transition-[height] duration-75"
          style={{
            height: `${normalizedLevel}%`,
            boxShadow: isClipping
              ? '0 0 10px rgba(255, 115, 76, 0.5)'
              : '0 0 10px rgba(142, 255, 113, 0.5)',
            background: isClipping
              ? 'linear-gradient(135deg, #ff734c 0%, #fc4400 100%)'
              : undefined,
          }}
        />
        {/* Peak indicator */}
        {normalizedPeak !== undefined && showClip && (
          <div
            className="absolute w-full h-1 transition-[top] duration-150"
            style={{
              top: `${100 - normalizedPeak}%`,
              backgroundColor: normalizedPeak > 91 ? '#ff734c' : '#8eff71',
              boxShadow: normalizedPeak > 91 ? '0 0 10px #ff734c' : '0 0 10px #8eff71',
            }}
          />
        )}
        {/* Grid lines */}
        <div className="absolute top-0 w-full h-full flex flex-col justify-between py-1 opacity-20 pointer-events-none">
          {[0, 1, 2, 3, 4].map((i) => (
            <div key={i} className="h-px w-full bg-on-surface" />
          ))}
        </div>
      </div>
      <span
        className={`font-headline text-xs ${isClipping ? 'text-tertiary' : 'text-primary'}`}
      >
        {level > -60 ? level.toFixed(1) : '-∞'}
      </span>
    </div>
  );
}
