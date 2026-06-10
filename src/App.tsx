import { Header } from './components/Header';
import { LeftPanel } from './components/LeftPanel';
import { RightPanel } from './components/RightPanel';
import { CenterPanel } from './components/CenterPanel';
import { Footer } from './components/Footer';
import { mockData } from './data';

export default function App() {
  return (
    <div className="flex flex-col h-screen w-full font-sans overflow-hidden relative">
      <Header data={mockData} />
      <div className="flex-1 grid grid-cols-12 gap-2 p-2 min-h-0 relative z-10">
        <LeftPanel data={mockData} />
        <CenterPanel data={mockData} />
        <RightPanel data={mockData} />
      </div>
      <Footer data={mockData} />
      
      {/* Cyberpunk Vignette/Glitch Overlay Indicator */}
      <div className="absolute inset-0 pointer-events-none bg-[radial-gradient(ellipse_at_center,rgba(0,0,0,0)_0%,rgba(0,0,0,0.8)_100%)] z-0" />
    </div>
  );
}
