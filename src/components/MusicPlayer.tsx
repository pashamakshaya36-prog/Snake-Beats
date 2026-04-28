import React, { useState, useRef, useEffect } from 'react';
import { Play, Pause, SkipForward, SkipBack, SquareTerminal } from 'lucide-react';

const TRACKS = [
  {
    id: 1,
    title: 'Neon Drift (AI Generated)',
    artist: 'Synthia Core',
    url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3'
  },
  {
    id: 2,
    title: 'Cyber Grid (AI Generated)',
    artist: 'Neural Network',
    url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3'
  },
  {
    id: 3,
    title: 'Void Runner (AI Generated)',
    artist: 'Algorithm Beta',
    url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3'
  }
];

export default function MusicPlayer() {
  const [currentTrackIdx, setCurrentTrackIdx] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const currentTrack = TRACKS[currentTrackIdx];

  const handlePlayPause = () => {
    if (isPlaying) {
      audioRef.current?.pause();
      setIsPlaying(false);
    } else {
      audioRef.current?.play().catch(e => console.log('Autoplay blocked:', e));
      setIsPlaying(true);
    }
  };

  const handleSkip = () => {
    setCurrentTrackIdx((prev) => (prev + 1) % TRACKS.length);
    setIsPlaying(true);
  };

  const handlePrev = () => {
    setCurrentTrackIdx((prev) => (prev - 1 + TRACKS.length) % TRACKS.length);
    setIsPlaying(true);
  };

  useEffect(() => {
    if (audioRef.current && isPlaying) {
      audioRef.current.play().catch(e => {
        console.log('Play failed', e);
        setIsPlaying(false);
      });
    }
  }, [currentTrackIdx]);

  return (
    <div className="w-full h-full flex flex-col p-6 gap-6 font-sans text-slate-300">
      <h2 className="text-[10px] font-bold text-slate-500 uppercase tracking-[0.2em] font-mono">SND_LIBRARY</h2>
      <div className="flex-1 space-y-4">
         {TRACKS.map((track, i) => {
           const isActive = i === currentTrackIdx;
           return (
             <div 
               key={track.id} 
               onClick={() => { setCurrentTrackIdx(i); setIsPlaying(true); }}
               className={`cursor-pointer p-3 rounded-lg border transition-colors flex items-center gap-3 ${
                 isActive 
                   ? 'bg-cyan-500/10 border-cyan-500/30 ring-1 ring-cyan-500/20' 
                   : 'bg-white/5 border-white/5 hover:border-cyan-500/50'
               }`}
             >
                <div className={`w-10 h-10 rounded flex flex-col items-center justify-center gap-[2px] font-mono text-xs ${
                  isActive ? 'bg-cyan-500 text-black' : 'bg-white/5 text-slate-500'
                }`}>
                  {isActive ? (
                    <>
                      <div className="w-1 h-3 bg-black"></div>
                      <div className="w-1 h-3 bg-black"></div>
                    </>
                  ) : (
                    i < 9 ? `0${i+1}` : i+1
                  )}
                </div>
                <div>
                  <div className={`text-sm font-medium ${isActive ? 'text-cyan-400' : 'text-white'}`}>{track.title}</div>
                  <div className={`text-xs ${isActive ? 'text-cyan-500/70 italic' : 'text-slate-500'}`}>{track.artist}</div>
                </div>
             </div>
           )
         })}
      </div>

      <div className="mt-auto border-t border-white/10 pt-6 flex flex-col gap-6">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-black border border-white/10 rounded overflow-hidden flex items-center justify-center relative shrink-0">
             <div className="absolute inset-0 opacity-30 pointer-events-none" style={{backgroundImage: "radial-gradient(circle, #22d3ee 1px, transparent 1px)", backgroundSize: "4px 4px"}} />
             {isPlaying && (
                <div className="flex gap-[2px] items-end h-4 z-10">
                   <div className="w-1 bg-cyan-400 h-full animate-bounce" style={{animationDuration: '0.4s'}} />
                   <div className="w-1 bg-cyan-400 h-2 animate-bounce" style={{animationDuration: '0.6s'}} />
                   <div className="w-1 bg-cyan-400 h-full animate-bounce" style={{animationDuration: '0.5s'}} />
                </div>
             )}
          </div>
          <div className="flex-1 min-w-0">
             <div className="text-sm font-bold text-white truncate">{currentTrack.title}</div>
             <div className="text-xs text-slate-400 truncate">{currentTrack.artist}</div>
          </div>
        </div>

        <div className="flex items-center justify-center gap-6 pb-2">
           <button onClick={handlePrev} className="text-slate-500 hover:text-white transition-colors">
              <SkipBack size={20} fill="currentColor" />
           </button>
           <button 
             onClick={handlePlayPause} 
             className="w-12 h-12 bg-white text-black rounded-full flex items-center justify-center shadow-[0_0_20px_rgba(255,255,255,0.2)] hover:scale-105 transition-transform shrink-0"
           >
              {isPlaying ? <Pause size={20} fill="currentColor" /> : <Play size={20} fill="currentColor" className="ml-1" />}
           </button>
           <button onClick={handleSkip} className="text-slate-500 hover:text-white transition-colors">
             <SkipForward size={20} fill="currentColor" />
           </button>
        </div>
      </div>
      
      <audio 
        ref={audioRef} 
        src={currentTrack.url}
        onEnded={handleSkip}
      />
    </div>
  )
}
