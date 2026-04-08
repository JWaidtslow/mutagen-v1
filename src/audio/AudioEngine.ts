import { PitchDetector } from './PitchDetector';
import { quantizePitch, frequencyToMidi, midiToNoteName, midiToOctave } from '@/utils/scales';
import type { NoteName, ScaleType, PitchData } from '@/types/audio';

export type AudioEngineCallback = (data: {
  pitchData: PitchData;
  inputLevel: number;
  outputLevel: number;
}) => void;

export class AudioEngine {
  private audioContext: AudioContext | null = null;
  private analyserNode: AnalyserNode | null = null;
  private sourceNode: MediaStreamAudioSourceNode | null = null;
  private gainNode: GainNode | null = null;
  private outputGainNode: GainNode | null = null;
  private pitchDetector: PitchDetector | null = null;
  private timeDomainBuffer: Float32Array<ArrayBuffer> | null = null;
  private animationFrameId: number | null = null;
  private callback: AudioEngineCallback | null = null;
  private stream: MediaStream | null = null;

  // Pitch correction state
  private currentCorrectedFreq: number = 0;
  private smoothingFactor: number = 0;

  async start(callback: AudioEngineCallback): Promise<void> {
    this.callback = callback;

    try {
      this.stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: false,
          noiseSuppression: false,
          autoGainControl: false,
        },
      });

      this.audioContext = new AudioContext();
      const sampleRate = this.audioContext.sampleRate;

      this.analyserNode = this.audioContext.createAnalyser();
      this.analyserNode.fftSize = 4096;
      this.analyserNode.smoothingTimeConstant = 0;

      this.gainNode = this.audioContext.createGain();
      this.outputGainNode = this.audioContext.createGain();

      this.sourceNode = this.audioContext.createMediaStreamSource(this.stream);
      this.sourceNode.connect(this.gainNode);
      this.gainNode.connect(this.analyserNode);
      this.analyserNode.connect(this.outputGainNode);
      this.outputGainNode.connect(this.audioContext.destination);

      this.pitchDetector = new PitchDetector(sampleRate, this.analyserNode.fftSize);
      this.timeDomainBuffer = new Float32Array(this.analyserNode.fftSize);

      this.processFrame();
    } catch (err) {
      console.error('Failed to start audio engine:', err);
      throw err;
    }
  }

  stop(): void {
    if (this.animationFrameId) {
      cancelAnimationFrame(this.animationFrameId);
      this.animationFrameId = null;
    }
    if (this.stream) {
      this.stream.getTracks().forEach(t => t.stop());
      this.stream = null;
    }
    if (this.audioContext) {
      this.audioContext.close();
      this.audioContext = null;
    }
    this.sourceNode = null;
    this.analyserNode = null;
    this.gainNode = null;
    this.outputGainNode = null;
  }

  setInputGain(db: number): void {
    if (this.gainNode) {
      this.gainNode.gain.value = Math.pow(10, db / 20);
    }
  }

  setOutputGain(db: number): void {
    if (this.outputGainNode) {
      this.outputGainNode.gain.value = Math.pow(10, db / 20);
    }
  }

  private processFrame(): void {
    if (!this.analyserNode || !this.pitchDetector || !this.timeDomainBuffer || !this.callback) {
      return;
    }

    this.analyserNode.getFloatTimeDomainData(this.timeDomainBuffer);

    const { frequency, confidence } = this.pitchDetector.detect(this.timeDomainBuffer);
    const inputLevel = this.pitchDetector.getRmsDb(this.timeDomainBuffer);

    let pitchData: PitchData;

    if (frequency > 0 && confidence > 0.5) {
      const midi = frequencyToMidi(frequency);
      const note = midiToNoteName(midi);
      const octave = midiToOctave(midi);
      const cents = (midi - Math.round(midi)) * 100;

      pitchData = {
        frequency,
        note,
        octave,
        cents,
        confidence,
        midiNote: Math.round(midi),
        targetFrequency: frequency,
        correctedFrequency: frequency,
      };
    } else {
      pitchData = {
        frequency: 0,
        note: 'C',
        octave: 4,
        cents: 0,
        confidence: 0,
        midiNote: 60,
        targetFrequency: 0,
        correctedFrequency: 0,
      };
    }

    const outputLevel = inputLevel + (this.outputGainNode?.gain.value
      ? 20 * Math.log10(this.outputGainNode.gain.value)
      : 0);

    this.callback({
      pitchData,
      inputLevel: Math.max(-60, inputLevel),
      outputLevel: Math.max(-60, outputLevel),
    });

    this.animationFrameId = requestAnimationFrame(() => this.processFrame());
  }

  correctPitch(
    inputFreq: number,
    rootNote: NoteName,
    scale: ScaleType,
    retuneSpeed: number,
    flexTune: number,
    humanize: number
  ): number {
    if (inputFreq <= 0) return 0;

    const { targetFrequency } = quantizePitch(inputFreq, rootNote, scale, flexTune);

    // Retune speed: 0ms = instant, 400ms = slow
    // Convert to smoothing factor (0 = instant, 1 = no correction)
    this.smoothingFactor = retuneSpeed / 400;

    // Apply humanize (adds slight randomness to prevent robotic sound)
    const humanizeOffset = (humanize / 100) * (Math.random() - 0.5) * 5;

    // Smooth pitch correction
    const corrected =
      this.currentCorrectedFreq +
      (targetFrequency - this.currentCorrectedFreq) * (1 - this.smoothingFactor) +
      humanizeOffset;

    this.currentCorrectedFreq = corrected;

    return corrected;
  }

  get isRunning(): boolean {
    return this.audioContext !== null && this.audioContext.state === 'running';
  }
}
