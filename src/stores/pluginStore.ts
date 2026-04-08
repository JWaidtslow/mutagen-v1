import { create } from 'zustand';
import type { ActiveView, NoteName, ScaleType, PitchData, Preset, PluginSettings, FxSettings } from '@/types/audio';

const DEFAULT_FX: FxSettings = {
  globalMix: 75,
  saturation: { enabled: true, drive: 42, rustLevel: 50, preEq: true, warmth: false },
  delay: { enabled: true, time: 0.125, feedback: 40, sync: true, pingPong: false },
  reverb: { enabled: true, size: 'LARGE', decay: 60, dampen: true, gritty: false },
  compressor: { enabled: false, threshold: -20, ratio: 4, attack: 10, release: 100 },
};

const DEFAULT_SETTINGS: PluginSettings = {
  retuneSpeed: 0,
  humanize: 68,
  flexTune: 45,
  vibratoDepth: 50,
  vibratoRate: 12,
  rootNote: 'C',
  scale: 'MAJOR',
  inputGain: 0,
  outputGain: 0,
  bypass: false,
  fx: DEFAULT_FX,
};

interface PluginState {
  activeView: ActiveView;
  settings: PluginSettings;
  pitchData: PitchData;
  inputLevel: number;
  outputLevel: number;
  peakInput: number;
  peakOutput: number;
  isProcessing: boolean;
  presetBrowserOpen: boolean;
  currentPreset: string;
  autoKeyEnabled: boolean;
  cpuLoad: number;
  latency: number;

  setActiveView: (view: ActiveView) => void;
  setRetuneSpeed: (value: number) => void;
  setHumanize: (value: number) => void;
  setFlexTune: (value: number) => void;
  setVibratoDepth: (value: number) => void;
  setVibratoRate: (value: number) => void;
  setRootNote: (note: NoteName) => void;
  setScale: (scale: ScaleType) => void;
  setInputGain: (value: number) => void;
  setOutputGain: (value: number) => void;
  toggleBypass: () => void;
  setBypass: (value: boolean) => void;
  setPitchData: (data: Partial<PitchData>) => void;
  setInputLevel: (level: number) => void;
  setOutputLevel: (level: number) => void;
  setPeakInput: (level: number) => void;
  setPeakOutput: (level: number) => void;
  setIsProcessing: (value: boolean) => void;
  setPresetBrowserOpen: (open: boolean) => void;
  setCurrentPreset: (name: string) => void;
  setAutoKeyEnabled: (enabled: boolean) => void;
  setCpuLoad: (load: number) => void;
  setLatency: (ms: number) => void;
  updateFx: (fx: Partial<FxSettings>) => void;
  updateSaturation: (settings: Partial<FxSettings['saturation']>) => void;
  updateDelay: (settings: Partial<FxSettings['delay']>) => void;
  updateReverb: (settings: Partial<FxSettings['reverb']>) => void;
  updateCompressor: (settings: Partial<FxSettings['compressor']>) => void;
  loadPreset: (preset: Preset) => void;
  resetSettings: () => void;
}

export const usePluginStore = create<PluginState>((set) => ({
  activeView: 'tune',
  settings: DEFAULT_SETTINGS,
  pitchData: {
    frequency: 0,
    note: 'C',
    octave: 4,
    cents: 0,
    confidence: 0,
    midiNote: 60,
    targetFrequency: 0,
    correctedFrequency: 0,
  },
  inputLevel: -60,
  outputLevel: -60,
  peakInput: -60,
  peakOutput: -60,
  isProcessing: false,
  presetBrowserOpen: false,
  currentPreset: 'INIT',
  autoKeyEnabled: false,
  cpuLoad: 0,
  latency: 0,

  setActiveView: (view) => set({ activeView: view }),
  setRetuneSpeed: (value) => set((s) => ({ settings: { ...s.settings, retuneSpeed: value } })),
  setHumanize: (value) => set((s) => ({ settings: { ...s.settings, humanize: value } })),
  setFlexTune: (value) => set((s) => ({ settings: { ...s.settings, flexTune: value } })),
  setVibratoDepth: (value) => set((s) => ({ settings: { ...s.settings, vibratoDepth: value } })),
  setVibratoRate: (value) => set((s) => ({ settings: { ...s.settings, vibratoRate: value } })),
  setRootNote: (note) => set((s) => ({ settings: { ...s.settings, rootNote: note } })),
  setScale: (scale) => set((s) => ({ settings: { ...s.settings, scale } })),
  setInputGain: (value) => set((s) => ({ settings: { ...s.settings, inputGain: value } })),
  setOutputGain: (value) => set((s) => ({ settings: { ...s.settings, outputGain: value } })),
  toggleBypass: () => set((s) => ({ settings: { ...s.settings, bypass: !s.settings.bypass } })),
  setBypass: (value) => set((s) => ({ settings: { ...s.settings, bypass: value } })),
  setPitchData: (data) => set((s) => ({ pitchData: { ...s.pitchData, ...data } })),
  setInputLevel: (level) => set({ inputLevel: level }),
  setOutputLevel: (level) => set({ outputLevel: level }),
  setPeakInput: (level) => set({ peakInput: level }),
  setPeakOutput: (level) => set({ peakOutput: level }),
  setIsProcessing: (value) => set({ isProcessing: value }),
  setPresetBrowserOpen: (open) => set({ presetBrowserOpen: open }),
  setCurrentPreset: (name) => set({ currentPreset: name }),
  setAutoKeyEnabled: (enabled) => set({ autoKeyEnabled: enabled }),
  setCpuLoad: (load) => set({ cpuLoad: load }),
  setLatency: (ms) => set({ latency: ms }),
  updateFx: (fx) =>
    set((s) => ({ settings: { ...s.settings, fx: { ...s.settings.fx, ...fx } } })),
  updateSaturation: (sat) =>
    set((s) => ({
      settings: {
        ...s.settings,
        fx: { ...s.settings.fx, saturation: { ...s.settings.fx.saturation, ...sat } },
      },
    })),
  updateDelay: (del) =>
    set((s) => ({
      settings: {
        ...s.settings,
        fx: { ...s.settings.fx, delay: { ...s.settings.fx.delay, ...del } },
      },
    })),
  updateReverb: (rev) =>
    set((s) => ({
      settings: {
        ...s.settings,
        fx: { ...s.settings.fx, reverb: { ...s.settings.fx.reverb, ...rev } },
      },
    })),
  updateCompressor: (comp) =>
    set((s) => ({
      settings: {
        ...s.settings,
        fx: { ...s.settings.fx, compressor: { ...s.settings.fx.compressor, ...comp } },
      },
    })),
  loadPreset: (preset) =>
    set({ settings: preset.settings, currentPreset: preset.name }),
  resetSettings: () => set({ settings: DEFAULT_SETTINGS, currentPreset: 'INIT' }),
}));
