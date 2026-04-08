export type NoteName = 'C' | 'C#' | 'D' | 'D#' | 'E' | 'F' | 'F#' | 'G' | 'G#' | 'A' | 'A#' | 'B';

export type ScaleType =
  | 'CHROMATIC'
  | 'MAJOR'
  | 'MINOR'
  | 'DORIAN'
  | 'MIXOLYDIAN'
  | 'PHRYGIAN'
  | 'LYDIAN'
  | 'HARMONIC_MINOR'
  | 'PENTATONIC_MAJOR'
  | 'PENTATONIC_MINOR';

export interface PitchData {
  frequency: number;
  note: NoteName;
  octave: number;
  cents: number;
  confidence: number;
  midiNote: number;
  targetFrequency: number;
  correctedFrequency: number;
}

export type ActiveView = 'tune' | 'scale' | 'graph' | 'fx';

export interface Preset {
  id: string;
  name: string;
  category: string;
  type: string;
  complexity: 1 | 2 | 3;
  description: string;
  settings: PluginSettings;
}

export interface PluginSettings {
  retuneSpeed: number;
  humanize: number;
  flexTune: number;
  vibratoDepth: number;
  vibratoRate: number;
  rootNote: NoteName;
  scale: ScaleType;
  inputGain: number;
  outputGain: number;
  bypass: boolean;
  fx: FxSettings;
}

export interface FxSettings {
  globalMix: number;
  saturation: SaturationSettings;
  delay: DelaySettings;
  reverb: ReverbSettings;
  compressor: CompressorSettings;
}

export interface SaturationSettings {
  enabled: boolean;
  drive: number;
  rustLevel: number;
  preEq: boolean;
  warmth: boolean;
}

export interface DelaySettings {
  enabled: boolean;
  time: number;
  feedback: number;
  sync: boolean;
  pingPong: boolean;
}

export interface ReverbSettings {
  enabled: boolean;
  size: 'SMALL' | 'MEDIUM' | 'LARGE' | 'HALL';
  decay: number;
  dampen: boolean;
  gritty: boolean;
}

export interface CompressorSettings {
  enabled: boolean;
  threshold: number;
  ratio: number;
  attack: number;
  release: number;
}
