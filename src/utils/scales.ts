import type { NoteName, ScaleType } from '@/types/audio';

const NOTE_NAMES: NoteName[] = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];

const SCALE_INTERVALS: Record<ScaleType, number[]> = {
  CHROMATIC:         [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11],
  MAJOR:             [0, 2, 4, 5, 7, 9, 11],
  MINOR:             [0, 2, 3, 5, 7, 8, 10],
  DORIAN:            [0, 2, 3, 5, 7, 9, 10],
  MIXOLYDIAN:        [0, 2, 4, 5, 7, 9, 10],
  PHRYGIAN:          [0, 1, 3, 5, 7, 8, 10],
  LYDIAN:            [0, 2, 4, 6, 7, 9, 11],
  HARMONIC_MINOR:    [0, 2, 3, 5, 7, 8, 11],
  PENTATONIC_MAJOR:  [0, 2, 4, 7, 9],
  PENTATONIC_MINOR:  [0, 3, 5, 7, 10],
};

export function getScaleNotes(root: NoteName, scale: ScaleType): NoteName[] {
  const rootIndex = NOTE_NAMES.indexOf(root);
  const intervals = SCALE_INTERVALS[scale];
  return intervals.map(i => NOTE_NAMES[(rootIndex + i) % 12]);
}

export function frequencyToMidi(freq: number): number {
  return 69 + 12 * Math.log2(freq / 440);
}

export function midiToFrequency(midi: number): number {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

export function midiToNoteName(midi: number): NoteName {
  return NOTE_NAMES[Math.round(midi) % 12];
}

export function midiToOctave(midi: number): number {
  return Math.floor(Math.round(midi) / 12) - 1;
}

export function quantizePitch(
  frequency: number,
  root: NoteName,
  scale: ScaleType,
  flexTune: number
): { targetFrequency: number; targetMidi: number } {
  const midi = frequencyToMidi(frequency);
  const noteInOctave = ((Math.round(midi) % 12) + 12) % 12;
  const rootIndex = NOTE_NAMES.indexOf(root);
  const intervals = SCALE_INTERVALS[scale];

  const relativeNote = ((noteInOctave - rootIndex) + 12) % 12;

  let closestInterval = intervals[0];
  let minDistance = Infinity;

  for (const interval of intervals) {
    const dist = Math.min(
      Math.abs(relativeNote - interval),
      12 - Math.abs(relativeNote - interval)
    );
    if (dist < minDistance) {
      minDistance = dist;
      closestInterval = interval;
    }
  }

  const targetNoteInOctave = (rootIndex + closestInterval) % 12;
  const currentRounded = Math.round(midi);
  const currentNoteInOctave = ((currentRounded % 12) + 12) % 12;

  let diff = targetNoteInOctave - currentNoteInOctave;
  if (diff > 6) diff -= 12;
  if (diff < -6) diff += 12;

  const targetMidi = currentRounded + diff;
  const targetFrequency = midiToFrequency(targetMidi);

  const blendedTarget = frequency + (targetFrequency - frequency) * (1 - flexTune / 100);

  return { targetFrequency: blendedTarget, targetMidi };
}

export { NOTE_NAMES, SCALE_INTERVALS };
