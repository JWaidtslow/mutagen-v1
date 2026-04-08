import { useRef, useEffect, useCallback } from 'react';
import { usePluginStore } from '@/stores/pluginStore';

export function PitchVisualizer() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const pitchData = usePluginStore((s) => s.pitchData);
  const isProcessing = usePluginStore((s) => s.isProcessing);
  const pitchHistory = useRef<{ freq: number; target: number; time: number }[]>([]);

  const draw = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const { width, height } = canvas.getBoundingClientRect();
    canvas.width = width * 2;
    canvas.height = height * 2;
    ctx.scale(2, 2);

    // Background
    ctx.fillStyle = '#191a1a';
    ctx.fillRect(0, 0, width, height);

    // Grid
    ctx.strokeStyle = 'rgba(142, 255, 113, 0.03)';
    ctx.lineWidth = 1;
    const gridSize = 40;
    for (let x = 0; x < width; x += gridSize) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, height);
      ctx.stroke();
    }
    for (let y = 0; y < height; y += gridSize) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(width, y);
      ctx.stroke();
    }

    const now = Date.now();

    // Add current pitch to history
    if (pitchData.frequency > 0 && pitchData.confidence > 0.3) {
      pitchHistory.current.push({
        freq: pitchData.frequency,
        target: pitchData.targetFrequency,
        time: now,
      });
    }

    // Remove old entries (keep last 5 seconds)
    pitchHistory.current = pitchHistory.current.filter((p) => now - p.time < 5000);

    const history = pitchHistory.current;
    if (history.length < 2) {
      // Draw center line
      ctx.strokeStyle = 'rgba(142, 255, 113, 0.1)';
      ctx.lineWidth = 1;
      ctx.setLineDash([8, 4]);
      ctx.beginPath();
      ctx.moveTo(0, height / 2);
      ctx.lineTo(width, height / 2);
      ctx.stroke();
      ctx.setLineDash([]);

      if (!isProcessing) {
        ctx.fillStyle = 'rgba(142, 255, 113, 0.3)';
        ctx.font = '12px "Space Grotesk"';
        ctx.textAlign = 'center';
        ctx.fillText('Waiting for audio input...', width / 2, height / 2 + 4);
      }
      return;
    }

    // Determine pitch range for display
    const freqs = history.map((h) => h.freq);
    const minFreq = Math.min(...freqs) * 0.9;
    const maxFreq = Math.max(...freqs) * 1.1;
    const freqRange = maxFreq - minFreq || 100;

    const mapFreqToY = (f: number) =>
      height - ((f - minFreq) / freqRange) * height * 0.8 - height * 0.1;

    const mapTimeToX = (t: number) =>
      ((t - (now - 5000)) / 5000) * width;

    // Draw target pitch line (dashed, purple)
    ctx.strokeStyle = '#dd8bfb';
    ctx.lineWidth = 2;
    ctx.setLineDash([8, 4]);
    ctx.beginPath();
    let started = false;
    for (const point of history) {
      if (point.target <= 0) continue;
      const x = mapTimeToX(point.time);
      const y = mapFreqToY(point.target);
      if (!started) {
        ctx.moveTo(x, y);
        started = true;
      } else {
        ctx.lineTo(x, y);
      }
    }
    ctx.stroke();
    ctx.setLineDash([]);

    // Draw actual pitch line (solid, green)
    ctx.strokeStyle = '#8eff71';
    ctx.lineWidth = 2;
    ctx.shadowColor = 'rgba(142, 255, 113, 0.5)';
    ctx.shadowBlur = 8;
    ctx.beginPath();
    started = false;
    for (const point of history) {
      const x = mapTimeToX(point.time);
      const y = mapFreqToY(point.freq);
      if (!started) {
        ctx.moveTo(x, y);
        started = true;
      } else {
        ctx.lineTo(x, y);
      }
    }
    ctx.stroke();
    ctx.shadowBlur = 0;

    // Draw current position dot
    if (history.length > 0) {
      const last = history[history.length - 1];
      const x = mapTimeToX(last.time);
      const y = mapFreqToY(last.freq);

      ctx.fillStyle = '#8eff71';
      ctx.shadowColor = 'rgba(142, 255, 113, 0.8)';
      ctx.shadowBlur = 15;
      ctx.beginPath();
      ctx.arc(x, y, 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;
    }
  }, [pitchData, isProcessing]);

  useEffect(() => {
    let animFrame: number;
    const loop = () => {
      draw();
      animFrame = requestAnimationFrame(loop);
    };
    loop();
    return () => cancelAnimationFrame(animFrame);
  }, [draw]);

  return (
    <div className="flex-1 bg-surface-container-highest rounded-lg border border-outline-variant/20 relative overflow-hidden">
      <canvas ref={canvasRef} className="w-full h-full" />
      <div className="absolute top-4 left-4 font-headline text-[10px] text-primary uppercase tracking-widest bg-surface-container-lowest px-2 py-1 border border-primary/20">
        Pitch Tracking // {isProcessing ? 'Active' : 'Idle'}
      </div>
      <div className="absolute bottom-4 right-4 flex gap-4">
        <div className="bg-surface-container-lowest/80 backdrop-blur px-3 py-1 rounded border border-secondary/20">
          <span className="font-label text-[10px] text-zinc-500 uppercase mr-2">Freq:</span>
          <span className="font-headline text-secondary text-sm">
            {pitchData.frequency > 0 ? `${pitchData.frequency.toFixed(1)} Hz` : '--- Hz'}
          </span>
        </div>
        <div className="bg-surface-container-lowest/80 backdrop-blur px-3 py-1 rounded border border-primary/20">
          <span className="font-label text-[10px] text-zinc-500 uppercase mr-2">Note:</span>
          <span className="font-headline text-primary text-sm">
            {pitchData.frequency > 0
              ? `${pitchData.note}${pitchData.octave} ${pitchData.cents >= 0 ? '+' : ''}${pitchData.cents.toFixed(0)}c`
              : '---'}
          </span>
        </div>
      </div>
    </div>
  );
}
