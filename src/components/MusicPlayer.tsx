import React, { useState, useRef, useEffect } from 'react';
import { Play, Pause, SkipBack, SkipForward, Volume2, Music } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Track } from '../types';

const DUMMY_TRACKS: Track[] = [
  {
    id: '1',
    title: 'Digital Horizon',
    artist: 'Neon Pulse AI',
    cover: 'https://picsum.photos/seed/synth1/400/400?grayscale',
    url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3',
    duration: 372
  },
  {
    id: '2',
    title: 'Cyber Drift',
    artist: 'Vapor Core',
    cover: 'https://picsum.photos/seed/synth2/400/400?grayscale',
    url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3',
    duration: 425
  },
  {
    id: '3',
    title: 'Midnight Grid',
    artist: 'Chrome Ghost',
    cover: 'https://picsum.photos/seed/synth3/400/400?grayscale',
    url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3',
    duration: 312
  }
];

export default function MusicPlayer() {
  const [currentTrackIndex, setCurrentTrackIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [progress, setProgress] = useState(0);
  const audioRef = useRef<HTMLAudioElement>(null);

  const track = DUMMY_TRACKS[currentTrackIndex];

  const togglePlay = () => {
    if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.pause();
      } else {
        audioRef.current.play();
      }
      setIsPlaying(!isPlaying);
    }
  };

  const skip = (direction: 'next' | 'prev') => {
    let nextIndex = direction === 'next' ? currentTrackIndex + 1 : currentTrackIndex - 1;
    if (nextIndex >= DUMMY_TRACKS.length) nextIndex = 0;
    if (nextIndex < 0) nextIndex = DUMMY_TRACKS.length - 1;
    setCurrentTrackIndex(nextIndex);
    setIsPlaying(true);
    setProgress(0);
    setCurrentTime(0);
  };

  useEffect(() => {
    if (isPlaying && audioRef.current) {
      audioRef.current.play();
    }
  }, [currentTrackIndex, isPlaying]);

  const onTimeUpdate = () => {
    if (audioRef.current) {
      const time = audioRef.current.currentTime;
      setCurrentTime(time);
      setProgress((time / audioRef.current.duration) * 100);
    }
  };

  const handleProgressChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newProgress = Number(e.target.value);
    if (audioRef.current) {
      const newTime = (newProgress / 100) * audioRef.current.duration;
      audioRef.current.currentTime = newTime;
      setProgress(newProgress);
    }
  };

  const formatTime = (time: number) => {
    const mins = Math.floor(time / 60);
    const secs = Math.floor(time % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="flex w-full items-center gap-8" id="music-player-bar">
      <audio
        ref={audioRef}
        src={track.url}
        onTimeUpdate={onTimeUpdate}
        onEnded={() => skip('next')}
      />

      {/* Track Info */}
      <div className="flex items-center gap-4 w-64 shrink-0">
        <div className="relative w-14 h-14 rounded-lg overflow-hidden shrink-0 shadow-lg shadow-cyan-500/10 border border-white/5">
          <AnimatePresence mode="wait">
             <motion.img
              key={track.id}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              src={track.cover}
              alt={track.title}
              className="w-full h-full object-cover"
              referrerPolicy="no-referrer"
            />
          </AnimatePresence>
          {isPlaying && (
            <div className="absolute inset-0 flex items-center justify-center bg-black/20">
               <div className="flex gap-0.5 items-end h-4">
                  {[...Array(3)].map((_, i) => (
                    <motion.div
                      key={i}
                      animate={{ height: [4, 12, 6, 10, 4] }}
                      transition={{ duration: 0.8, repeat: Infinity, delay: i * 0.1 }}
                      className="w-0.5 bg-cyan-400"
                    />
                  ))}
               </div>
            </div>
          )}
        </div>
        <div className="overflow-hidden">
          <div className="text-sm font-bold text-white truncate uppercase tracking-tighter">{track.title}</div>
          <div className="text-[10px] opacity-40 uppercase tracking-widest truncate">{track.artist}</div>
        </div>
      </div>

      {/* Controls */}
      <div className="flex-1 flex flex-col items-center gap-3">
        <div className="flex items-center gap-8">
          <button onClick={() => skip('prev')} className="text-zinc-500 hover:text-white transition-colors">
            <SkipBack size={18} fill="currentColor" />
          </button>
          
          <button
            onClick={togglePlay}
            className="w-12 h-12 rounded-full bg-white text-black flex items-center justify-center hover:scale-105 transition-all shadow-[0_0_20px_rgba(255,255,255,0.2)]"
          >
            {isPlaying ? <Pause size={24} fill="currentColor" /> : <Play size={24} fill="currentColor" className="ml-0.5" />}
          </button>

          <button onClick={() => skip('next')} className="text-zinc-500 hover:text-white transition-colors">
            <SkipForward size={18} fill="currentColor" />
          </button>
        </div>

        <div className="w-full max-w-xl flex items-center gap-3">
          <span className="text-[9px] font-mono opacity-40 text-left w-8">{formatTime(currentTime)}</span>
          <div className="flex-1 relative h-3 flex items-center">
             <input
                type="range"
                min="0"
                max="100"
                value={progress}
                onChange={handleProgressChange}
                className="w-full h-1 bg-white/10 rounded-full appearance-none cursor-pointer accent-cyan-400 focus:outline-none z-10"
              />
              <div 
                className="absolute left-0 h-1 bg-cyan-400 rounded-full shadow-[0_0_8px_#22d3ee] pointer-events-none" 
                style={{ width: `${progress}%` }}
              />
          </div>
          <span className="text-[9px] font-mono opacity-40 text-right w-8">{formatTime(audioRef.current?.duration || 0)}</span>
        </div>
      </div>

      {/* Volume */}
      <div className="w-64 flex justify-end items-center gap-3">
        <Volume2 size={16} className="text-zinc-500" />
        <div className="w-24 h-1 bg-white/10 rounded-full overflow-hidden">
          <div className="h-full bg-white/40 w-3/4 rounded-full" />
        </div>
      </div>
    </div>
  );
}
