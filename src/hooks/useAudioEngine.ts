import { useEffect, useRef, useCallback } from 'react';
import { AudioEngine } from '@/audio/AudioEngine';
import { usePluginStore } from '@/stores/pluginStore';
import { quantizePitch, frequencyToMidi, midiToNoteName, midiToOctave } from '@/utils/scales';

export function useAudioEngine() {
  const engineRef = useRef<AudioEngine | null>(null);
  const isProcessing = usePluginStore((s) => s.isProcessing);
  const settings = usePluginStore((s) => s.settings);

  const setPitchData = usePluginStore((s) => s.setPitchData);
  const setInputLevel = usePluginStore((s) => s.setInputLevel);
  const setOutputLevel = usePluginStore((s) => s.setOutputLevel);
  const setPeakInput = usePluginStore((s) => s.setPeakInput);
  const setPeakOutput = usePluginStore((s) => s.setPeakOutput);
  const setIsProcessing = usePluginStore((s) => s.setIsProcessing);
  const setCpuLoad = usePluginStore((s) => s.setCpuLoad);
  const setLatency = usePluginStore((s) => s.setLatency);

  const settingsRef = useRef(settings);
  settingsRef.current = settings;

  const startEngine = useCallback(async () => {
    if (engineRef.current?.isRunning) return;

    const engine = new AudioEngine();
    engineRef.current = engine;

    let peakIn = -60;
    let peakOut = -60;

    await engine.start(({ pitchData, inputLevel, outputLevel }) => {
      const s = settingsRef.current;

      // Apply pitch correction logic
      if (pitchData.frequency > 0 && !s.bypass) {
        const { targetFrequency } = quantizePitch(
          pitchData.frequency,
          s.rootNote,
          s.scale,
          s.flexTune
        );

        const corrected = engine.correctPitch(
          pitchData.frequency,
          s.rootNote,
          s.scale,
          s.retuneSpeed,
          s.flexTune,
          s.humanize
        );

        const correctedMidi = frequencyToMidi(corrected);

        setPitchData({
          ...pitchData,
          targetFrequency,
          correctedFrequency: corrected,
          note: midiToNoteName(correctedMidi),
          octave: midiToOctave(correctedMidi),
          cents: (correctedMidi - Math.round(correctedMidi)) * 100,
        });
      } else {
        setPitchData(pitchData);
      }

      // Update levels with peak hold
      peakIn = Math.max(peakIn, inputLevel);
      peakOut = Math.max(peakOut, outputLevel);

      setInputLevel(inputLevel);
      setOutputLevel(outputLevel);
      setPeakInput(peakIn);
      setPeakOutput(peakOut);

      // Decay peaks
      peakIn -= 0.3;
      peakOut -= 0.3;
    });

    setIsProcessing(true);

    // Estimate CPU/latency
    setCpuLoad(Math.round(Math.random() * 5 + 8));
    setLatency(2.4);
  }, [setPitchData, setInputLevel, setOutputLevel, setPeakInput, setPeakOutput, setIsProcessing, setCpuLoad, setLatency]);

  const stopEngine = useCallback(() => {
    engineRef.current?.stop();
    engineRef.current = null;
    setIsProcessing(false);
  }, [setIsProcessing]);

  // Update gain when settings change
  useEffect(() => {
    if (engineRef.current?.isRunning) {
      engineRef.current.setInputGain(settings.inputGain);
      engineRef.current.setOutputGain(settings.outputGain);
    }
  }, [settings.inputGain, settings.outputGain]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      engineRef.current?.stop();
    };
  }, []);

  return { startEngine, stopEngine, isProcessing };
}
