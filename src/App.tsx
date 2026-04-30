import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Terminal, Cpu, Activity, Zap } from 'lucide-react';
import SnakeGame from './components/SnakeGame';
import MusicPlayer from './components/MusicPlayer';

export default function App() {
  const [highScore, setHighScore] = useState(0);
  const [currentScore, setCurrentScore] = useState(0);

  useEffect(() => {
    if (currentScore > highScore) {
      setHighScore(currentScore);
    }
  }, [currentScore]);

  return (
    <div className="flex h-screen w-full p-6 gap-6 bg-[#050505] text-white selection:bg-cyan-500/30 overflow-hidden font-sans">
      {/* Sidebar */}
      <aside className="w-72 flex flex-col gap-6" id="app-sidebar">
        <div className="glass rounded-2xl p-5 neon-border">
          <h1 className="text-2xl font-black italic tracking-tighter neon-text-cyan mb-1 leading-none">NEON_PULSE</h1>
          <p className="text-[10px] uppercase tracking-widest opacity-50 font-bold">Sonic Arcade Engine v4.2</p>
        </div>

        <div className="glass flex-1 rounded-2xl p-5 overflow-hidden flex flex-col">
          <h2 className="text-xs font-bold uppercase tracking-widest opacity-50 mb-4 flex items-center gap-2">
            <Activity size={12} className="text-cyan-400" />
            System_Queue
          </h2>
          <div className="space-y-3 overflow-y-auto scrollbar-hide">
            {[
              { id: '1', title: 'Digital Horizon', artist: 'Neon Pulse AI', time: '3:42' },
              { id: '2', title: 'Cyber Drift', artist: 'Vapor Core', time: '4:15' },
              { id: '3', title: 'Midnight Grid', artist: 'Chrome Ghost', time: '2:58' }
            ].map((track, i) => (
              <div key={track.id} className={`flex items-center gap-3 p-3 rounded-xl transition-all ${i === 0 ? 'bg-white/5 border border-cyan-500/30' : 'hover:bg-white/5 border border-transparent'}`}>
                <div className={`w-8 h-8 rounded flex items-center justify-center text-[10px] font-bold ${i === 0 ? 'bg-cyan-500 text-black shadow-[0_0_10px_rgba(6,182,212,0.5)]' : 'bg-zinc-800 text-zinc-500'}`}>
                  0{i + 1}
                </div>
                <div className="overflow-hidden">
                  <div className="text-xs font-bold text-white truncate">{track.title}</div>
                  <div className="text-[9px] opacity-40 uppercase tracking-tight">{track.artist} • {track.time}</div>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-auto pt-6 border-t border-white/5 space-y-4">
             <div className="flex justify-between items-center text-[10px] font-mono text-zinc-500 uppercase">
                <span>CPU_LOAD</span>
                <span className="text-cyan-400">24%</span>
             </div>
             <div className="w-full h-1 bg-white/5 rounded-full overflow-hidden">
                <motion.div 
                  animate={{ width: ["20%", "60%", "24%"] }}
                  transition={{ duration: 3, repeat: Infinity }}
                  className="h-full bg-cyan-500 shadow-[0_0_8px_#06b6d4]"
                />
             </div>
          </div>
        </div>
      </aside>

      {/* Main Area */}
      <main className="flex-1 flex flex-col gap-6 overflow-hidden">
        {/* Game Board Container */}
        <div className="flex-1 relative glass rounded-2xl border border-white/5 grid-pattern flex items-center justify-center overflow-hidden" id="game-board-container">
          {/* Top Floating Stats */}
          <div className="absolute top-6 left-6 flex items-center gap-4 z-20">
            <div className="bg-black/60 backdrop-blur-md px-5 py-2.5 rounded-full border border-white/10 flex items-center shadow-2xl">
              <span className="text-[10px] uppercase font-bold opacity-40 tracking-widest mr-4">Live_Score</span>
              <span className="text-2xl font-mono neon-text-cyan leading-none">{currentScore.toString().padStart(6, '0')}</span>
            </div>
            <div className="bg-black/60 backdrop-blur-md px-5 py-2.5 rounded-full border border-white/10 flex items-center shadow-2xl">
              <span className="text-[10px] uppercase font-bold opacity-40 tracking-widest mr-4">High_Score</span>
              <span className="text-2xl font-mono text-white leading-none">{highScore.toString().padStart(6, '0')}</span>
            </div>
          </div>

          <div className="absolute top-6 right-6 z-20">
             <div className="flex items-center gap-2 px-3 py-1 bg-black/40 rounded-full border border-white/5">
                <div className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse" />
                <span className="text-[9px] font-mono uppercase tracking-widest opacity-60">Engine_Active</span>
             </div>
          </div>

          {/* Game Component */}
          <div className="w-full h-full flex items-center justify-center relative z-10">
            <SnakeGame onScoreChange={setCurrentScore} />
          </div>
        </div>

        {/* Music Player Footer */}
        <footer className="h-28 glass rounded-2xl flex items-center px-8 border border-white/5 shrink-0 overflow-hidden relative">
          <MusicPlayer />
        </footer>
      </main>
    </div>
  );
}
