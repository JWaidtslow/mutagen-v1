import { usePluginStore } from '@/stores/pluginStore';
import { TopAppBar } from '@/components/layout/TopAppBar';
import { SideNavBar } from '@/components/layout/SideNavBar';
import { BottomNavBar } from '@/components/layout/BottomNavBar';
import { TuneView } from '@/components/tune/TuneView';
import { ScaleView } from '@/components/tune/ScaleView';
import { GraphView } from '@/components/tune/GraphView';
import { FxView } from '@/components/fx/FxView';
import { PresetBrowser } from '@/components/presets/PresetBrowser';

function App() {
  const activeView = usePluginStore((s) => s.activeView);

  return (
    <div className="h-screen flex flex-col overflow-hidden">
      <div className="noise-overlay" />
      <TopAppBar />
      <SideNavBar />

      <main className="flex-1 flex ml-20 mt-16 mb-20 relative overflow-hidden">
        <div className="flex-1 p-6 overflow-hidden flex flex-col">
          {activeView === 'tune' && <TuneView />}
          {activeView === 'scale' && <ScaleView />}
          {activeView === 'graph' && <GraphView />}
          {activeView === 'fx' && <FxView />}
        </div>
      </main>

      <BottomNavBar />
      <PresetBrowser />
    </div>
  );
}

export default App;
