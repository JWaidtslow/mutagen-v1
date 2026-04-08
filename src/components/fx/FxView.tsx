import { usePluginStore } from '@/stores/pluginStore';
import { Knob } from '@/components/shared/Knob';
import { Zap, Waves, Home, Shrink } from 'lucide-react';

export function FxView() {
  const settings = usePluginStore((s) => s.settings);
  const fx = settings.fx;
  const updateFx = usePluginStore((s) => s.updateFx);
  const updateSaturation = usePluginStore((s) => s.updateSaturation);
  const updateDelay = usePluginStore((s) => s.updateDelay);
  const updateReverb = usePluginStore((s) => s.updateReverb);
  const updateCompressor = usePluginStore((s) => s.updateCompressor);
  const cpuLoad = usePluginStore((s) => s.cpuLoad);
  const latency = usePluginStore((s) => s.latency);

  return (
    <div className="flex-1 flex flex-col gap-6 h-full overflow-y-auto pr-2">
      {/* Signal Chain Header */}
      <section className="relative">
        <div className="flex items-center justify-between gap-4 bg-surface-container-low p-4 rounded-lg border border-outline-variant/10 shadow-inner">
          <div className="flex items-center gap-2 px-3 py-1 bg-zinc-950 rounded border border-primary/20">
            <span className="text-[10px] font-headline text-primary-dim uppercase tracking-tighter">IN</span>
            <div className="w-12 h-1 bg-zinc-800 relative overflow-hidden rounded-full">
              <div className="absolute inset-0 bg-primary w-2/3 shadow-[0_0_8px_#8eff71]" />
            </div>
          </div>
          <div className="flex-1 flex items-center justify-around px-4">
            {[
              { name: 'SATURATION', enabled: fx.saturation.enabled, color: 'primary' },
              { name: 'DELAY', enabled: fx.delay.enabled, color: 'secondary' },
              { name: 'REVERB', enabled: fx.reverb.enabled, color: 'primary' },
              { name: 'COMPRESSOR', enabled: fx.compressor.enabled, color: 'tertiary' },
            ].map((node, i, arr) => (
              <div key={node.name} className="flex items-center gap-2">
                <div
                  className={`px-4 py-2 bg-surface-container-highest border rounded text-[10px] font-headline transition-all ${
                    node.enabled
                      ? node.color === 'secondary'
                        ? 'border-secondary/40 text-secondary'
                        : node.color === 'tertiary'
                        ? 'border-tertiary/40 text-tertiary'
                        : 'border-primary/40 text-primary shadow-[0_0_15px_rgba(142,255,113,0.15)]'
                      : 'border-zinc-700 text-zinc-500 bg-zinc-800'
                  }`}
                >
                  {node.name}
                </div>
                {i < arr.length - 1 && <div className="w-6 h-[2px] bg-zinc-700" />}
              </div>
            ))}
          </div>
          <div className="flex items-center gap-2 px-3 py-1 bg-zinc-950 rounded border border-primary/20">
            <span className="text-[10px] font-headline text-primary uppercase tracking-tighter">OUT</span>
            <div className="w-12 h-1 bg-zinc-800 relative overflow-hidden rounded-full">
              <div className="absolute inset-0 bg-primary w-1/2 shadow-[0_0_8px_#8eff71]" />
            </div>
          </div>
        </div>
        <div className="absolute -bottom-5 left-1/2 -translate-x-1/2 text-[9px] font-headline text-zinc-600 tracking-[0.3em] uppercase">
          Signal_Flow_Active
        </div>
      </section>

      {/* Main FX Grid */}
      <div className="grid grid-cols-12 gap-6 items-start mt-4">
        {/* Global Mix */}
        <div className="col-span-4 bg-surface-container-highest p-8 rounded-xl relative overflow-hidden border border-outline-variant/10 manhole-shadow">
          <h3 className="font-headline text-xs font-black text-primary tracking-widest mb-8 border-l-2 border-primary pl-3">
            GLOBAL_MIX_CONTROL
          </h3>
          <div className="flex flex-col items-center">
            <Knob
              value={fx.globalMix}
              min={0}
              max={100}
              onChange={(v) => updateFx({ globalMix: v })}
              size="lg"
              displayValue={`${Math.round(fx.globalMix)}%`}
              color="primary"
            />
            <div className="mt-6 flex gap-6 w-full">
              <div className="flex-1">
                <div className="flex justify-between mb-1">
                  <span className="text-[9px] font-headline text-zinc-500 uppercase">Input_Gain</span>
                  <span className="text-[9px] font-headline text-primary uppercase">
                    {settings.inputGain >= 0 ? '+' : ''}{settings.inputGain.toFixed(1)}dB
                  </span>
                </div>
                <div className="h-1 bg-zinc-800 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-primary"
                    style={{ width: `${((settings.inputGain + 12) / 24) * 100}%` }}
                  />
                </div>
              </div>
              <div className="flex-1">
                <div className="flex justify-between mb-1">
                  <span className="text-[9px] font-headline text-zinc-500 uppercase">Output_Level</span>
                  <span className="text-[9px] font-headline text-primary uppercase">
                    {settings.outputGain >= 0 ? '+' : ''}{settings.outputGain.toFixed(1)}dB
                  </span>
                </div>
                <div className="h-1 bg-zinc-800 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-primary"
                    style={{ width: `${((settings.outputGain + 12) / 24) * 100}%` }}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* FX Cards Grid */}
        <div className="col-span-8 grid grid-cols-2 gap-6">
          {/* Saturation */}
          <FxCard
            title="Sewer Saturation"
            subtitle="Harmonic_Grit_V3"
            icon={<Zap size={14} />}
            enabled={fx.saturation.enabled}
            onToggle={() => updateSaturation({ enabled: !fx.saturation.enabled })}
            color="primary"
          >
            <div className="flex items-center gap-6">
              <Knob
                value={fx.saturation.drive}
                min={0}
                max={100}
                onChange={(v) => updateSaturation({ drive: v })}
                size="sm"
                color="primary"
              />
              <div className="flex-1 space-y-3">
                <div className="space-y-1">
                  <label className="text-[8px] font-headline text-zinc-600 uppercase block">Rust_Level</label>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    value={fx.saturation.rustLevel}
                    onChange={(e) => updateSaturation({ rustLevel: Number(e.target.value) })}
                    className="w-full h-1 bg-zinc-800 appearance-none rounded-full accent-primary cursor-pointer"
                  />
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => updateSaturation({ preEq: !fx.saturation.preEq })}
                    className={`flex-1 py-1.5 text-[8px] font-headline uppercase font-bold rounded border ${
                      fx.saturation.preEq
                        ? 'bg-primary/10 border-primary/40 text-primary'
                        : 'bg-zinc-800 border-zinc-700 text-zinc-500'
                    }`}
                  >
                    Pre_EQ
                  </button>
                  <button
                    onClick={() => updateSaturation({ warmth: !fx.saturation.warmth })}
                    className={`flex-1 py-1.5 text-[8px] font-headline uppercase font-bold rounded border ${
                      fx.saturation.warmth
                        ? 'bg-primary/10 border-primary/40 text-primary'
                        : 'bg-zinc-800 border-zinc-700 text-zinc-500'
                    }`}
                  >
                    Warmth
                  </button>
                </div>
              </div>
            </div>
          </FxCard>

          {/* Delay */}
          <FxCard
            title="Ooze Delay"
            subtitle="Slime_Echo_Module"
            icon={<Waves size={14} />}
            enabled={fx.delay.enabled}
            onToggle={() => updateDelay({ enabled: !fx.delay.enabled })}
            color="secondary"
          >
            <div className="flex items-center gap-6">
              <Knob
                value={fx.delay.feedback}
                min={0}
                max={100}
                onChange={(v) => updateDelay({ feedback: v })}
                size="sm"
                color="secondary"
              />
              <div className="flex-1 space-y-3">
                <div className="space-y-1">
                  <label className="text-[8px] font-headline text-zinc-600 uppercase block">Feedback</label>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    value={fx.delay.feedback}
                    onChange={(e) => updateDelay({ feedback: Number(e.target.value) })}
                    className="w-full h-1 bg-zinc-800 appearance-none rounded-full accent-secondary cursor-pointer"
                  />
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => updateDelay({ pingPong: !fx.delay.pingPong })}
                    className={`flex-1 py-1.5 text-[8px] font-headline uppercase font-bold rounded border ${
                      fx.delay.pingPong
                        ? 'bg-secondary/10 border-secondary/40 text-secondary'
                        : 'bg-zinc-800 border-zinc-700 text-zinc-500'
                    }`}
                  >
                    Ping_Pong
                  </button>
                  <button
                    onClick={() => updateDelay({ sync: !fx.delay.sync })}
                    className={`flex-1 py-1.5 text-[8px] font-headline uppercase font-bold rounded border ${
                      fx.delay.sync
                        ? 'bg-secondary/10 border-secondary/40 text-secondary'
                        : 'bg-zinc-800 border-zinc-700 text-zinc-500'
                    }`}
                  >
                    Sync
                  </button>
                </div>
              </div>
            </div>
          </FxCard>

          {/* Reverb */}
          <FxCard
            title="Pizza Room Reverb"
            subtitle="Tiled_Reflections"
            icon={<Home size={14} />}
            enabled={fx.reverb.enabled}
            onToggle={() => updateReverb({ enabled: !fx.reverb.enabled })}
            color="primary"
          >
            <div className="flex items-center gap-6">
              <Knob
                value={fx.reverb.decay}
                min={0}
                max={100}
                onChange={(v) => updateReverb({ decay: v })}
                size="sm"
                color="primary"
              />
              <div className="flex-1 space-y-3">
                <div className="space-y-1">
                  <label className="text-[8px] font-headline text-zinc-600 uppercase block">Decay_Time</label>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    value={fx.reverb.decay}
                    onChange={(e) => updateReverb({ decay: Number(e.target.value) })}
                    className="w-full h-1 bg-zinc-800 appearance-none rounded-full accent-primary cursor-pointer"
                  />
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => updateReverb({ dampen: !fx.reverb.dampen })}
                    className={`flex-1 py-1.5 text-[8px] font-headline uppercase font-bold rounded border ${
                      fx.reverb.dampen
                        ? 'bg-primary/10 border-primary/40 text-primary'
                        : 'bg-zinc-800 border-zinc-700 text-zinc-500'
                    }`}
                  >
                    Dampen
                  </button>
                  <button
                    onClick={() => updateReverb({ gritty: !fx.reverb.gritty })}
                    className={`flex-1 py-1.5 text-[8px] font-headline uppercase font-bold rounded border ${
                      fx.reverb.gritty
                        ? 'bg-primary/10 border-primary/40 text-primary'
                        : 'bg-zinc-800 border-zinc-700 text-zinc-500'
                    }`}
                  >
                    Gritty
                  </button>
                </div>
              </div>
            </div>
          </FxCard>

          {/* Compressor */}
          <FxCard
            title="Shell Compression"
            subtitle={fx.compressor.enabled ? 'Active' : 'Bypass_Inactive'}
            icon={<Shrink size={14} />}
            enabled={fx.compressor.enabled}
            onToggle={() => updateCompressor({ enabled: !fx.compressor.enabled })}
            color="tertiary"
            dimmed={!fx.compressor.enabled}
          >
            <div className={`flex items-center gap-6 ${!fx.compressor.enabled ? 'grayscale opacity-60' : ''}`}>
              <Knob
                value={fx.compressor.ratio}
                min={1}
                max={20}
                onChange={(v) => updateCompressor({ ratio: v })}
                size="sm"
                color="tertiary"
              />
              <div className="flex-1 space-y-3">
                <div className="space-y-1">
                  <label className="text-[8px] font-headline text-zinc-600 uppercase block">Threshold</label>
                  <input
                    type="range"
                    min={-60}
                    max={0}
                    value={fx.compressor.threshold}
                    onChange={(e) => updateCompressor({ threshold: Number(e.target.value) })}
                    className="w-full h-1 bg-zinc-800 appearance-none rounded-full accent-tertiary cursor-pointer"
                    disabled={!fx.compressor.enabled}
                  />
                </div>
                <button
                  onClick={() => updateCompressor({ enabled: !fx.compressor.enabled })}
                  className={`w-full py-1.5 border text-[8px] font-headline uppercase font-bold rounded ${
                    fx.compressor.enabled
                      ? 'border-tertiary/40 text-tertiary bg-tertiary/10'
                      : 'border-zinc-800 text-zinc-700'
                  }`}
                >
                  {fx.compressor.enabled ? 'DISABLE_MODULE' : 'ENABLE_MODULE'}
                </button>
              </div>
            </div>
          </FxCard>
        </div>
      </div>

      {/* Footer Status */}
      <div className="flex justify-between items-center bg-zinc-950 px-4 py-2 rounded border border-outline-variant/5 shrink-0">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-primary pulse-glow" />
            <span className="text-[10px] font-headline text-zinc-400 uppercase tracking-widest">
              System_Active: No_Anomalies_Found
            </span>
          </div>
        </div>
        <div className="flex gap-4">
          <div className="flex items-center gap-1">
            <span className="text-[9px] font-headline text-zinc-600">CPU</span>
            <span className="text-[9px] font-headline text-primary">{cpuLoad}%</span>
          </div>
          <div className="flex items-center gap-1">
            <span className="text-[9px] font-headline text-zinc-600">LATENCY</span>
            <span className="text-[9px] font-headline text-primary">{latency}ms</span>
          </div>
        </div>
      </div>
    </div>
  );
}

function FxCard({
  title,
  subtitle,
  icon,
  onToggle,
  color,
  dimmed,
  children,
}: {
  title: string;
  subtitle: string;
  icon: React.ReactNode;
  enabled: boolean;
  onToggle: () => void;
  color: 'primary' | 'secondary' | 'tertiary';
  dimmed?: boolean;
  children: React.ReactNode;
}) {
  const colorStyles = {
    primary: {
      title: 'text-primary',
      iconBg: 'bg-primary/10 border-primary/30',
      iconText: 'text-primary',
      border: 'hover:border-primary/20',
    },
    secondary: {
      title: 'text-secondary',
      iconBg: 'bg-secondary/10 border-secondary/30',
      iconText: 'text-secondary',
      border: 'hover:border-secondary/20',
    },
    tertiary: {
      title: dimmed ? 'text-zinc-400' : 'text-tertiary',
      iconBg: dimmed ? 'bg-zinc-800 border-zinc-700' : 'bg-tertiary/10 border-tertiary/30',
      iconText: dimmed ? 'text-zinc-600' : 'text-tertiary',
      border: 'hover:border-tertiary/20',
    },
  };

  const c = colorStyles[color];

  return (
    <div
      className={`bg-surface-container p-6 rounded-lg border border-outline-variant/10 ${c.border} transition-all ${
        dimmed ? 'opacity-80' : ''
      }`}
    >
      <div className="flex justify-between items-start mb-6">
        <div>
          <h4 className={`font-headline text-[10px] font-bold ${c.title} tracking-widest uppercase`}>
            {title}
          </h4>
          <p className="text-[9px] text-zinc-500 uppercase font-medium">{subtitle}</p>
        </div>
        <button
          onClick={onToggle}
          className={`w-8 h-8 rounded border flex items-center justify-center ${c.iconBg}`}
        >
          <span className={c.iconText}>{icon}</span>
        </button>
      </div>
      {children}
    </div>
  );
}
