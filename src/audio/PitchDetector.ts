/**
 * Autocorrelation-based pitch detection (YIN algorithm variant).
 * Works with Web Audio API AnalyserNode data.
 */
export class PitchDetector {
  private sampleRate: number;
  private threshold: number;

  constructor(sampleRate: number = 44100, _bufferSize: number = 2048, threshold: number = 0.15) {
    this.sampleRate = sampleRate;
    this.threshold = threshold;
    void _bufferSize;
  }

  /**
   * Detect pitch from time-domain audio buffer using autocorrelation.
   * Returns frequency in Hz, or -1 if no pitch detected.
   */
  detect(buffer: Float32Array<ArrayBufferLike>): { frequency: number; confidence: number } {
    const size = buffer.length;
    const halfSize = Math.floor(size / 2);

    // Check if signal has enough energy
    let rms = 0;
    for (let i = 0; i < size; i++) {
      rms += buffer[i] * buffer[i];
    }
    rms = Math.sqrt(rms / size);
    if (rms < 0.01) {
      return { frequency: -1, confidence: 0 };
    }

    // YIN-style difference function
    const yinBuffer = new Float32Array(halfSize);
    let runningSum = 0;

    yinBuffer[0] = 1;

    for (let tau = 1; tau < halfSize; tau++) {
      let diff = 0;
      for (let j = 0; j < halfSize; j++) {
        const delta = buffer[j] - buffer[j + tau];
        diff += delta * delta;
      }
      yinBuffer[tau] = diff;

      // Cumulative mean normalized difference
      runningSum += yinBuffer[tau];
      yinBuffer[tau] *= tau / runningSum;
    }

    // Find the first dip below threshold
    let tauEstimate = -1;
    for (let tau = 2; tau < halfSize; tau++) {
      if (yinBuffer[tau] < this.threshold) {
        while (tau + 1 < halfSize && yinBuffer[tau + 1] < yinBuffer[tau]) {
          tau++;
        }
        tauEstimate = tau;
        break;
      }
    }

    if (tauEstimate === -1) {
      return { frequency: -1, confidence: 0 };
    }

    // Parabolic interpolation for sub-sample accuracy
    const s0 = yinBuffer[tauEstimate - 1] ?? yinBuffer[tauEstimate];
    const s1 = yinBuffer[tauEstimate];
    const s2 = yinBuffer[tauEstimate + 1] ?? yinBuffer[tauEstimate];

    let betterTau = tauEstimate;
    const denom = 2 * s1 - s2 - s0;
    if (denom !== 0) {
      betterTau = tauEstimate + (s2 - s0) / (2 * denom);
    }

    const frequency = this.sampleRate / betterTau;
    const confidence = 1 - yinBuffer[tauEstimate];

    // Sanity check: vocal range ~55Hz to ~2000Hz
    if (frequency < 55 || frequency > 2000) {
      return { frequency: -1, confidence: 0 };
    }

    return { frequency, confidence: Math.max(0, Math.min(1, confidence)) };
  }

  /**
   * Get RMS level from buffer (for metering).
   * Returns value in dB.
   */
  getRmsDb(buffer: Float32Array<ArrayBufferLike>): number {
    let rms = 0;
    for (let i = 0; i < buffer.length; i++) {
      rms += buffer[i] * buffer[i];
    }
    rms = Math.sqrt(rms / buffer.length);
    if (rms === 0) return -Infinity;
    return 20 * Math.log10(rms);
  }
}
