import { useRef, useCallback, useState } from 'react';

interface KnobProps {
  value: number;
  min: number;
  max: number;
  onChange: (value: number) => void;
  size?: 'sm' | 'md' | 'lg';
  label?: string;
  displayValue?: string;
  color?: 'primary' | 'secondary' | 'tertiary';
}

export function Knob({
  value,
  min,
  max,
  onChange,
  size = 'md',
  label,
  displayValue,
  color = 'primary',
}: KnobProps) {
  const knobRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef<{ startY: number; startValue: number } | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  const normalized = (value - min) / (max - min);
  const angle = normalized * 270 - 135; // -135 to +135 degrees

  const colorMap = {
    primary: { indicator: 'bg-primary', glow: 'shadow-[0_0_8px_#8eff71]', text: 'text-primary' },
    secondary: { indicator: 'bg-secondary', glow: 'shadow-[0_0_8px_#dd8bfb]', text: 'text-secondary' },
    tertiary: { indicator: 'bg-tertiary', glow: 'shadow-[0_0_8px_#ff734c]', text: 'text-tertiary' },
  };

  const sizeMap = {
    sm: { outer: 'w-16 h-16', inner: 'w-10 h-10', indicator: 'w-1 h-3 top-1', text: 'text-xs' },
    md: { outer: 'w-24 h-24', inner: 'w-16 h-16', indicator: 'w-1.5 h-4 top-2', text: 'text-sm' },
    lg: { outer: 'w-32 h-32', inner: 'w-24 h-24', indicator: 'w-1.5 h-5 top-2', text: 'text-lg' },
  };

  const handleMouseDown = useCallback(
    (e: React.MouseEvent) => {
      e.preventDefault();
      dragRef.current = { startY: e.clientY, startValue: value };
      setIsDragging(true);

      const handleMouseMove = (ev: MouseEvent) => {
        if (!dragRef.current) return;
        const delta = (dragRef.current.startY - ev.clientY) * ((max - min) / 200);
        const newValue = Math.max(min, Math.min(max, dragRef.current.startValue + delta));
        onChange(Math.round(newValue * 100) / 100);
      };

      const handleMouseUp = () => {
        dragRef.current = null;
        setIsDragging(false);
        window.removeEventListener('mousemove', handleMouseMove);
        window.removeEventListener('mouseup', handleMouseUp);
      };

      window.addEventListener('mousemove', handleMouseMove);
      window.addEventListener('mouseup', handleMouseUp);
    },
    [value, min, max, onChange]
  );

  const handleWheel = useCallback(
    (e: React.WheelEvent) => {
      e.preventDefault();
      const step = (max - min) / 100;
      const delta = e.deltaY < 0 ? step : -step;
      const newValue = Math.max(min, Math.min(max, value + delta));
      onChange(Math.round(newValue * 100) / 100);
    },
    [value, min, max, onChange]
  );

  const s = sizeMap[size];
  const c = colorMap[color];

  return (
    <div className="flex flex-col items-center gap-2">
      {label && (
        <span className="font-label text-[10px] text-zinc-500 uppercase tracking-[0.15em] font-bold">
          {label}
        </span>
      )}
      <div
        ref={knobRef}
        className={`relative ${s.outer} rounded-full bg-zinc-900 border-4 border-zinc-800 flex items-center justify-center cursor-pointer select-none shadow-[0_10px_30px_rgba(0,0,0,0.6)] ${isDragging ? 'scale-95' : ''} transition-transform`}
        onMouseDown={handleMouseDown}
        onWheel={handleWheel}
      >
        <div className="absolute inset-2 rounded-full border border-zinc-700/50" />
        <div
          className={`${s.inner} rounded-full bg-surface-bright border border-zinc-600 shadow-xl flex items-center justify-center relative`}
          style={{ transform: `rotate(${angle}deg)` }}
        >
          <div
            className={`absolute ${s.indicator} ${c.indicator} rounded-full ${c.glow}`}
          />
        </div>
        {/* Arc indicator */}
        <svg className="absolute inset-0 w-full h-full -rotate-90 pointer-events-none">
          <circle
            cx="50%"
            cy="50%"
            r="44%"
            fill="transparent"
            stroke="currentColor"
            strokeWidth="3"
            className="text-zinc-800"
            strokeDasharray={`${Math.PI * 0.88 * parseFloat(s.outer) * 0.75}`}
            strokeDashoffset={`${Math.PI * 0.88 * parseFloat(s.outer) * 0.75 * 0.25}`}
            strokeLinecap="round"
          />
        </svg>
      </div>
      {displayValue !== undefined && (
        <div className={`bg-zinc-950 px-3 py-1 rounded border border-zinc-800 font-headline ${s.text} ${c.text} font-bold`}>
          {displayValue}
        </div>
      )}
    </div>
  );
}
