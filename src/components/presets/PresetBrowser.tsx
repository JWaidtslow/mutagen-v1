import { useState, useMemo } from 'react';
import { X, Search, Brain, FolderOpen, Star, Mic, Wand2, Cloud } from 'lucide-react';
import { usePluginStore } from '@/stores/pluginStore';
import { FACTORY_PRESETS } from '@/stores/presets';
import type { Preset } from '@/types/audio';

const CATEGORIES = [
  { id: 'all', label: 'ALL_PRESETS', icon: FolderOpen },
  { id: 'Vocal Leads', label: 'Vocal Leads', icon: Mic },
  { id: 'Hard Tuning', label: 'Hard Tuning', icon: Wand2 },
  { id: 'Atmospheric', label: 'Atmospheric', icon: Cloud },
  { id: 'favorites', label: 'Favorites', icon: Star },
];

export function PresetBrowser() {
  const presetBrowserOpen = usePluginStore((s) => s.presetBrowserOpen);
  const setPresetBrowserOpen = usePluginStore((s) => s.setPresetBrowserOpen);
  const loadPreset = usePluginStore((s) => s.loadPreset);
  const currentPreset = usePluginStore((s) => s.currentPreset);

  const [selectedCategory, setSelectedCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedPreset, setSelectedPreset] = useState<Preset | null>(null);

  const filteredPresets = useMemo(() => {
    let presets = FACTORY_PRESETS;
    if (selectedCategory !== 'all' && selectedCategory !== 'favorites') {
      presets = presets.filter((p) => p.category === selectedCategory);
    }
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      presets = presets.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.type.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q)
      );
    }
    return presets;
  }, [selectedCategory, searchQuery]);

  if (!presetBrowserOpen) return null;

  const handleLoad = (preset: Preset) => {
    loadPreset(preset);
    setPresetBrowserOpen(false);
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-12 bg-surface-container-lowest/60 backdrop-blur-md">
      <div className="w-full max-w-5xl h-[700px] bg-surface-container-low border border-outline-variant/20 shadow-2xl rounded-xl overflow-hidden flex flex-col relative">
        {/* Header */}
        <div className="h-14 bg-surface-container-highest flex items-center justify-between px-6 border-b border-outline-variant/30 shrink-0">
          <div className="flex items-center gap-3">
            <FolderOpen size={18} className="text-primary" />
            <h2 className="font-headline text-lg font-bold tracking-tight uppercase">
              Mutagen_Archive.db
            </h2>
          </div>
          <div className="flex items-center gap-4">
            <div className="bg-surface-container-lowest px-4 py-1 rounded flex items-center gap-2 border border-outline-variant/20">
              <Search size={14} className="text-on-surface-variant" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="FIND PRESET..."
                className="bg-transparent border-none focus:outline-none text-[10px] font-headline text-primary placeholder:text-zinc-700 w-32"
              />
            </div>
            <button
              onClick={() => setPresetBrowserOpen(false)}
              className="text-zinc-500 hover:text-white transition-colors"
            >
              <X size={18} />
            </button>
          </div>
        </div>

        <div className="flex-1 flex overflow-hidden">
          {/* Categories */}
          <nav className="w-56 bg-surface-container border-r border-outline-variant/20 flex flex-col p-4 gap-1 shrink-0">
            <div className="text-[10px] font-headline font-black text-zinc-600 mb-2 px-3 tracking-[0.2em] uppercase">
              Sections
            </div>
            {CATEGORIES.slice(0, 4).map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                onClick={() => setSelectedCategory(id)}
                className={`flex items-center gap-3 px-3 py-2 font-headline text-xs font-bold rounded transition-all ${
                  selectedCategory === id
                    ? 'text-primary bg-primary/5'
                    : 'text-zinc-400 hover:bg-surface-variant/50'
                }`}
              >
                <Icon size={14} />
                {label}
              </button>
            ))}
            <div className="mt-6 text-[10px] font-headline font-black text-zinc-600 mb-2 px-3 tracking-[0.2em] uppercase">
              User Bank
            </div>
            <button
              onClick={() => setSelectedCategory('favorites')}
              className={`flex items-center gap-3 px-3 py-2 font-headline text-xs font-bold rounded transition-all ${
                selectedCategory === 'favorites'
                  ? 'text-primary bg-primary/5'
                  : 'text-zinc-400 hover:bg-surface-variant/50'
              }`}
            >
              <Star size={14} />
              Favorites
            </button>
          </nav>

          {/* Preset List */}
          <div className="flex-1 bg-surface-container-lowest p-6 flex flex-col overflow-hidden">
            <div className="grid grid-cols-12 gap-4 mb-4 px-4 shrink-0">
              <div className="col-span-6 text-[9px] font-headline font-black text-zinc-500 uppercase tracking-widest">
                Preset Name
              </div>
              <div className="col-span-3 text-[9px] font-headline font-black text-zinc-500 uppercase tracking-widest text-center">
                Type
              </div>
              <div className="col-span-3 text-[9px] font-headline font-black text-zinc-500 uppercase tracking-widest text-right">
                Complexity
              </div>
            </div>
            <div className="flex-1 overflow-y-auto flex flex-col gap-2">
              {filteredPresets.map((preset) => {
                const isActive = currentPreset === preset.name;
                const isSelected = selectedPreset?.id === preset.id;
                return (
                  <button
                    key={preset.id}
                    onClick={() => setSelectedPreset(preset)}
                    onDoubleClick={() => handleLoad(preset)}
                    className={`grid grid-cols-12 gap-4 items-center px-4 py-3 rounded-sm transition-colors text-left w-full ${
                      isActive
                        ? 'bg-primary/20 border-l-2 border-primary shadow-[0_0_15px_rgba(142,255,113,0.1)]'
                        : isSelected
                        ? 'bg-surface-variant/50 border-l-2 border-secondary'
                        : 'bg-surface-variant/30 hover:bg-primary/10 border-l-2 border-transparent hover:border-primary'
                    }`}
                  >
                    <div className="col-span-6 flex items-center gap-3">
                      <div
                        className={`w-2 h-2 rounded-full ${
                          isActive ? 'bg-primary ooze-glow' : 'bg-zinc-600'
                        }`}
                      />
                      <span
                        className={`font-headline font-bold text-sm ${
                          isActive ? 'text-primary' : 'text-on-surface'
                        }`}
                      >
                        {preset.name}
                      </span>
                    </div>
                    <div className="col-span-3 text-center">
                      <span
                        className={`text-[10px] font-headline px-2 py-0.5 rounded uppercase ${
                          isActive
                            ? 'bg-primary/20 text-primary'
                            : 'bg-zinc-800 text-zinc-400'
                        }`}
                      >
                        {preset.type}
                      </span>
                    </div>
                    <div className="col-span-3 flex justify-end gap-0.5">
                      {[1, 2, 3].map((dot) => (
                        <div
                          key={dot}
                          className={`w-1.5 h-1.5 rounded-full ${
                            dot <= preset.complexity ? 'bg-primary' : 'bg-zinc-700'
                          }`}
                        />
                      ))}
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Info Footer */}
            <div className="mt-4 grid grid-cols-2 gap-4 shrink-0">
              <div className="bg-surface-container-high rounded p-4 border border-outline-variant/30 flex items-start gap-4">
                <div className="w-14 h-14 bg-surface-container-lowest rounded border border-primary/20 flex items-center justify-center shrink-0">
                  <Brain size={24} className="text-primary" />
                </div>
                <div>
                  <h3 className="text-[10px] font-headline font-black text-secondary tracking-widest uppercase mb-1">
                    Preset Description
                  </h3>
                  <p className="text-[11px] text-zinc-400 leading-relaxed font-body">
                    {selectedPreset?.description || 'Select a preset to view its description.'}
                  </p>
                </div>
              </div>
              <div className="bg-surface-container-high rounded p-4 border border-outline-variant/30 flex flex-col justify-between">
                <div className="flex justify-between items-center">
                  <span className="text-[10px] font-headline font-black text-tertiary tracking-widest uppercase">
                    System Load
                  </span>
                  <span className="text-xs font-headline font-bold text-tertiary">0.02ms</span>
                </div>
                <div className="h-1 w-full bg-surface-container-lowest rounded-full mt-2 overflow-hidden">
                  <div className="h-full bg-tertiary w-1/4" />
                </div>
                <div className="mt-4 flex gap-2">
                  <button
                    onClick={() => selectedPreset && handleLoad(selectedPreset)}
                    disabled={!selectedPreset}
                    className="flex-1 bg-primary text-on-primary py-2 font-headline font-bold text-xs uppercase rounded-sm hover:brightness-110 active:scale-95 transition-all disabled:opacity-40 disabled:cursor-not-allowed"
                  >
                    Load Preset
                  </button>
                  <button className="px-3 bg-zinc-800 text-zinc-400 py-2 font-headline font-bold text-xs uppercase rounded-sm border border-outline-variant hover:bg-zinc-700 transition-all">
                    Save
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
