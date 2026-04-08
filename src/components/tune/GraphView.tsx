import { useRef, useEffect, useCallback } from 'react';
import { usePluginStore } from '@/stores/pluginStore';

export function GraphView() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const pitchData = usePluginStore((s) => s.pitchData);
  const isProcessing = usePluginStore((s) => s.isProcessing);
  const historyRef = useRef<{ input: number; corrected: number; time: number; note: string }[]>([]);

  const draw = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const rect = canvas.getBoundingClientRect();
    canvas.width = rect.width * 2;
    canvas.height = rect.height * 2;
    ctx.scale(2, 2);
    const { width, height } = rect;

    ctx.fillStyle = '#0e0e0e';
    ctx.fillRect(0, 0, width, height);

    // Grid
    ctx.strokeStyle = 'rgba(142, 255, 113, 0.04)';
    ctx.lineWidth = 1;
    for (let y = 0; y < height; y += 30) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(width, y);
      ctx.stroke();
    }
    for (let x = 0; x < width; x += 50) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, height);
      ctx.stroke();
    }

    const now = Date.now();

    if (pitchData.frequency > 0 && pitchData.confidence > 0.3) {
      historyRef.current.push({
        input: pitchData.frequency,
        corrected: pitchData.correctedFrequency || pitchData.frequency,
        time: now,
        note: `${pitchData.note}${pitchData.octave}`,
      });
    }

    // Keep 10 seconds of history
    historyRef.current = historyRef.current.filter((h) => now - h.time < 10000);
    const history = historyRef.current;

    if (history.length < 2) {
      ctx.fillStyle = 'rgba(142, 255, 113, 0.2)';
      ctx.font = '14px "Space Grotesk"';
      ctx.textAlign = 'center';
      ctx.fillText(
        isProcessing ? 'Listening for pitch...' : 'Start audio to see pitch graph',
        width / 2,
        height / 2
      );
      return;
    }

    // MIDI range for display
    const midiValues = history.map((h) => 69 + 12 * Math.log2(h.input / 440));
    const minMidi = Math.floor(Math.min(...midiValues)) - 2;
    const maxMidi = Math.ceil(Math.max(...midiValues)) + 2;
    const midiRange = maxMidi - minMidi || 12;

    const mapMidiToY = (midi: number) =>
      height - ((midi - minMidi) / midiRange) * (height - 40) - 20;
    const mapTimeToX = (t: number) => ((t - (now - 10000)) / 10000) * width;

    // Note lane lines
    ctx.strokeStyle = 'rgba(142, 255, 113, 0.06)';
    ctx.lineWidth = 1;
    for (let midi = minMidi; midi <= maxMidi; midi++) {
      const y = mapMidiToY(midi);
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(width, y);
      ctx.stroke();

      // Note labels
      const noteNames = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
      const noteName = noteNames[((midi % 12) + 12) % 12];
      const octave = Math.floor(midi / 12) - 1;
      ctx.fillStyle = 'rgba(172, 171, 170, 0.3)';
      ctx.font = '9px "Space Grotesk"';
      ctx.textAlign = 'right';
      ctx.fillText(`${noteName}${octave}`, 30, y + 3);
    }

    // Draw corrected pitch (filled area)
    ctx.fillStyle = 'rgba(142, 255, 113, 0.08)';
    ctx.beginPath();
    ctx.moveTo(mapTimeToX(history[0].time), height);
    for (const point of history) {
      const midi = 69 + 12 * Math.log2(point.corrected / 440);
      ctx.lineTo(mapTimeToX(point.time), mapMidiToY(midi));
    }
    ctx.lineTo(mapTimeToX(history[history.length - 1].time), height);
    ctx.closePath();
    ctx.fill();

    // Draw input pitch line
    ctx.strokeStyle = 'rgba(221, 139, 251, 0.6)';
    ctx.lineWidth = 1.5;
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    let started = false;
    for (const point of history) {
      const midi = 69 + 12 * Math.log2(point.input / 440);
      const x = mapTimeToX(point.time);
      const y = mapMidiToY(midi);
      if (!started) { ctx.moveTo(x, y); started = true; }
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
    ctx.setLineDash([]);

    // Draw corrected pitch line
    ctx.strokeStyle = '#8eff71';
    ctx.lineWidth = 2;
    ctx.shadowColor = 'rgba(142, 255, 113, 0.5)';
    ctx.shadowBlur = 6;
    ctx.beginPath();
    started = false;
    for (const point of history) {
      const midi = 69 + 12 * Math.log2(point.corrected / 440);
      const x = mapTimeToX(point.time);
      const y = mapMidiToY(midi);
      if (!started) { ctx.moveTo(x, y); started = true; }
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
    ctx.shadowBlur = 0;
  }, [pitchData, isProcessing]);

  useEffect(() => {
    let frame: number;
    const loop = () => {
      draw();
      frame = requestAnimationFrame(loop);
    };
    loop();
    return () => cancelAnimationFrame(frame);
  }, [draw]);

  return (
    <div className="flex-1 flex flex-col gap-4 h-full">
      <div className="bg-surface-container-high p-4 rounded border-b border-outline-variant/10 shadow-lg">
        <h2 className="font-headline text-2xl font-bold tracking-tight text-primary">PITCH_GRAPH</h2>
        <p className="font-label text-[10px] text-primary/60 uppercase tracking-widest">
          Correction Visualizer // {isProcessing ? 'Recording' : 'Idle'}
        </p>
      </div>

      <div className="flex-1 bg-surface-container-highest rounded-lg border border-outline-variant/20 relative overflow-hidden">
        <canvas ref={canvasRef} className="w-full h-full" />
        <div className="absolute top-4 left-4 flex gap-4">
          <div className="flex items-center gap-2">
            <div className="w-4 h-[2px] bg-secondary" />
            <span className="text-[10px] font-headline text-zinc-500">Input Pitch</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-[2px] bg-primary" />
            <span className="text-[10px] font-headline text-zinc-500">Corrected Pitch</span>
          </div>
        </div>
        <div className="absolute bottom-4 right-4 bg-surface-container-lowest/80 backdrop-blur px-3 py-1 rounded border border-primary/20">
          <span className="font-label text-[10px] text-zinc-500 uppercase mr-2">Current:</span>
          <span className="font-headline text-primary text-sm">
            {pitchData.frequency > 0 ? `${pitchData.note}${pitchData.octave}` : '---'}
          </span>
        </div>
      </div>

      {/* Pitch correction stats */}
      <div className="grid grid-cols-4 gap-4 shrink-0">
        {[
          { label: 'Input Freq', value: pitchData.frequency > 0 ? `${pitchData.frequency.toFixed(1)} Hz` : '---', color: 'text-secondary' },
          { label: 'Detected Note', value: pitchData.frequency > 0 ? `${pitchData.note}${pitchData.octave}` : '---', color: 'text-primary' },
          { label: 'Cents Off', value: pitchData.frequency > 0 ? `${pitchData.cents >= 0 ? '+' : ''}${pitchData.cents.toFixed(0)}c` : '---', color: 'text-tertiary' },
          { label: 'Confidence', value: pitchData.frequency > 0 ? `${(pitchData.confidence * 100).toFixed(0)}%` : '---', color: 'text-primary' },
        ].map(({ label, value, color }) => (
          <div key={label} className="bg-surface-container-high p-3 rounded border border-outline-variant/10 text-center">
            <span className="block text-[9px] font-headline text-zinc-500 uppercase tracking-widest">{label}</span>
            <span className={`block font-headline text-lg font-bold ${color} mt-1`}>{value}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
