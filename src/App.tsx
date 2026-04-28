import React from 'react';
import SnakeGame from './components/SnakeGame';
import MusicPlayer from './components/MusicPlayer';

export default function App() {
  return (
    <div className="h-screen w-full bg-[#050505] text-slate-300 font-sans flex flex-col overflow-hidden relative">
      {/* Header Section */}
      <header className="h-16 border-b border-white/10 flex items-center justify-between px-8 bg-black/40 backdrop-blur-md shrink-0 z-20">
        <div className="flex items-center gap-4">
          <div className="w-8 h-8 bg-cyan-500 rounded-sm rotate-45 flex items-center justify-center shadow-[0_0_15px_rgba(6,182,212,0.5)]">
            <div className="w-2 h-2 bg-black rounded-full"></div>
          </div>
          <h1 className="text-xl font-bold tracking-widest text-white">SYNTH<span className="text-cyan-400">STRIDE</span></h1>
        </div>
      </header>

      {/* Main Layout */}
      <main className="flex-1 flex overflow-hidden z-10">
        
        {/* Left Rail: Playlist & Controls */}
        <aside className="w-80 border-r border-white/5 bg-[#080808] flex flex-col animate-fade-in-up">
          <MusicPlayer />
        </aside>

        {/* Center: Snake Game Viewport */}
        <section className="flex-1 bg-black p-4 lg:p-8 flex items-center justify-center relative animate-fade-in-up" style={{ animationDelay: '200ms' }}>
          <div className="absolute inset-0 opacity-10 pointer-events-none" style={{backgroundImage: "radial-gradient(circle, #22d3ee 1px, transparent 1px)", backgroundSize: "32px 32px"}}></div>
          <SnakeGame />
        </section>
        
      </main>

      <style>{`
        @keyframes fadeInUp {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-fade-in-up {
          animation: fadeInUp 0.6s ease-out forwards;
        }
      `}</style>
    </div>
  );
}
