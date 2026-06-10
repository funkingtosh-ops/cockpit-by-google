import { Header } from './components/Header';
import { LeftPanel } from './components/LeftPanel';
import { RightPanel } from './components/RightPanel';
import { CenterPanel } from './components/CenterPanel';
import { Footer } from './components/Footer';
import { mockData } from './data';

export default function App() {
  return (
    <div className="flex flex-col h-screen w-full bg-slate-950 text-slate-300 font-sans overflow-hidden">
      <Header data={mockData} />
      <div className="flex-1 grid grid-cols-12 gap-2 p-2 min-h-0">
        <LeftPanel data={mockData} />
        <CenterPanel data={mockData} />
        <RightPanel data={mockData} />
      </div>
      <Footer data={mockData} />
    </div>
  );
}
