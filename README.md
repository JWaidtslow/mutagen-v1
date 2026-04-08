# MUTAGEN-V1

VST3-style vocal processing plugin with real-time auto-tune capabilities built as a web application.

## Features

- **Real-time Pitch Detection** - YIN algorithm-based pitch detection via Web Audio API
- **Auto-Tune Correction** - Scale-quantized pitch correction with configurable retune speed
- **Humanize Control** - Adds natural variation to prevent robotic artifacts
- **Flex-Tune** - Controls how strictly notes snap to the scale
- **Vibrato Processing** - Adjustable depth and rate
- **Scale Editor** - 10 scale types with all 12 root notes
- **Pitch Graph** - Real-time visualization of input vs corrected pitch
- **FX Chain** - Saturation, Delay, Reverb, and Compressor modules
- **Preset System** - 8 factory presets with full parameter recall
- **Level Metering** - Input/output meters with peak hold

## Tech Stack

- React 19 + TypeScript 6
- Vite 8
- Tailwind CSS 4
- Zustand (state management)
- Web Audio API (pitch detection & processing)
- Framer Motion (animations)
- Lucide React (icons)

## Getting Started

```bash
npm install
npm run dev
```

Open the app and click **START** to enable microphone input and begin pitch detection.

## Architecture

```
src/
  audio/          # Audio engine, pitch detection (YIN algorithm)
  components/
    layout/       # TopAppBar, SideNavBar, BottomNavBar
    tune/         # TuneView, ScaleView, GraphView, PitchVisualizer
    presets/      # PresetBrowser
    fx/           # FxView (signal chain, effect modules)
    shared/       # Knob, LevelMeter reusable components
  hooks/          # useAudioEngine
  stores/         # Zustand plugin state, factory presets
  types/          # TypeScript type definitions
  utils/          # Scale/pitch utility functions
```

## Views

| View | Description |
|------|-------------|
| **TUNE** | Main interface with pitch visualizer, retune speed, humanize, flex-tune, vibrato |
| **SCALE** | Scale editor with piano keyboard visualization |
| **GRAPH** | Detailed pitch correction graph over time |
| **FX** | Effects processor with signal chain routing |
