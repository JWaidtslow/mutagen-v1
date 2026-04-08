import { usePluginStore } from '@/stores/pluginStore';
import { useAudioEngine } from '@/hooks/useAudioEngine';
import { PitchVisualizer } from './PitchVisualizer';
import { Knob } from '@/components/shared/Knob';
import { LevelMeter } from '@/components/shared/LevelMeter';
import { Mic, MicOff } from 'lucide-react';

export function TuneView() {
  const settings = usePluginStore((s) => s.settings);
  const inputLevel = usePluginStore((s) => s.inputLevel);
  const outputLevel = usePluginStore((s) => s.outputLevel);
  const peakInput = usePluginStore((s) => s.peakInput);
  const peakOutput = usePluginStore((s) => s.peakOutput);
  const setRetuneSpeed = usePluginStore((s) => s.setRetuneSpeed);
  const setHumanize = usePluginStore((s) => s.setHumanize);
  const setFlexTune = usePluginStore((s) => s.setFlexTune);
  const setVibratoDepth = usePluginStore((s) => s.setVibratoDepth);

  const { startEngine, stopEngine, isProcessing } = useAudioEngine();

  return (
    <div className="flex-1 flex flex-col gap-4 h-full">
      {/* Header Status Panel */}
      <div className="flex justify-between items-end bg-surface-container-high p-4 rounded border-b border-outline-variant/10 shadow-lg">
        <div>
          <h2 className="font-headline text-2xl font-bold tracking-tight text-primary">
            OPERATOR_01
          </h2>
          <p className="font-label text-[10px] text-primary/60 uppercase tracking-widest">
            Vocal-Link {isProcessing ? 'Active' : 'Standby'} // Signal {isProcessing ? 'Secured' : 'Disconnected'}
          </p>
        </div>
        <div className="flex gap-4 items-center">
          <button
            onClick={isProcessing ? stopEngine : startEngine}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg border font-headline text-sm font-bold transition-all active:scale-95 ${
              isProcessing
                ? 'bg-primary/10 border-primary text-primary shadow-[0_0_15px_rgba(142,255,113,0.2)]'
                : 'bg-zinc-900 border-zinc-700 text-zinc-400 hover:border-primary hover:text-primary'
            }`}
          >
            {isProcessing ? <Mic size={16} /> : <MicOff size={16} />}
            {isProcessing ? 'LIVE' : 'START'}
          </button>
          <div className="text-right">
            <span className="block font-label text-[10px] text-zinc-500 uppercase">Input Node</span>
            <span className="font-headline font-bold text-secondary">MIC_INPUT_01</span>
          </div>
        </div>
      </div>

      {/* Main Grid */}
      <div className="flex-1 grid grid-cols-12 gap-4 min-h-0">
        {/* Input Meter */}
        <div className="col-span-1 bg-surface-container-low p-2 flex flex-col items-center border-r border-outline-variant/10">
          <LevelMeter level={inputLevel} peak={peakInput} label="IN_LVL" />
        </div>

        {/* Central Visualizer + Controls */}
        <div className="col-span-7 flex flex-col gap-4 min-h-0">
          <PitchVisualizer />

          {/* Small Controls Row */}
          <div className="h-28 grid grid-cols-2 gap-4 shrink-0">
            <div className="bg-surface-container-low rounded-lg p-4 flex items-center gap-4">
              <Knob
                value={settings.flexTune}
                min={0}
                max={100}
                onChange={setFlexTune}
                size="sm"
                color="primary"
              />
              <div>
                <span className="font-label text-[10px] text-zinc-500 uppercase tracking-tighter">Flex-Tune</span>
                <div className="font-headline text-lg font-bold text-primary">{settings.flexTune}%</div>
              </div>
            </div>
            <div className="bg-surface-container-low rounded-lg p-4 flex items-center gap-4">
              <Knob
                value={settings.vibratoDepth}
                min={0}
                max={100}
                onChange={setVibratoDepth}
                size="sm"
                color="primary"
              />
              <div>
                <span className="font-label text-[10px] text-zinc-500 uppercase tracking-tighter">Vibrato</span>
                <div className="font-headline text-lg font-bold text-primary">{settings.vibratoRate}ms</div>
              </div>
            </div>
          </div>
        </div>

        {/* Large Hardware Controls (Right Side) */}
        <div className="col-span-3 flex flex-col gap-4">
          <div className="bg-surface-container-highest p-6 rounded-xl border border-outline-variant/20 shadow-2xl flex flex-col items-center gap-3">
            <Knob
              value={settings.retuneSpeed}
              min={0}
              max={400}
              onChange={setRetuneSpeed}
              size="lg"
              label="Retune Speed"
              displayValue={`${settings.retuneSpeed} ms`}
              color="primary"
            />
          </div>
          <div className="bg-surface-container-highest p-6 rounded-xl border border-outline-variant/20 shadow-2xl flex flex-col items-center gap-3">
            <Knob
              value={settings.humanize}
              min={0}
              max={100}
              onChange={setHumanize}
              size="lg"
              label="Humanize"
              displayValue={`${settings.humanize}%`}
              color="primary"
            />
          </div>
        </div>

        {/* Output Meter */}
        <div className="col-span-1 bg-surface-container-low p-2 flex flex-col items-center border-l border-outline-variant/10">
          <LevelMeter level={outputLevel} peak={peakOutput} label="OUT_LVL" />
        </div>
      </div>
    </div>
  );
}
