import React, { useState, useRef, useEffect } from 'react';
import { Play, Pause, SkipBack, SkipForward, Volume2, VolumeX, Music, Disc3 } from 'lucide-react';

const TRACKS = [
  {
    id: 1,
    title: "SECTOR_01.dat",
    artist: "UNKNOWN_ENTITY // 01",
    url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3",
    duration: "6:12"
  },
  {
    id: 2,
    title: "MEMORY_LEAK.exe",
    artist: "UNKNOWN_ENTITY // 02",
    url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3",
    duration: "7:05"
  },
  {
    id: 3,
    title: "VOID_SIGNAL.wav",
    artist: "UNKNOWN_ENTITY // 03",
    url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3",
    duration: "5:44"
  }
];

export default function MusicPlayer() {
  const [currentTrackIndex, setCurrentTrackIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [isMuted, setIsMuted] = useState(false);
  const audioRef = useRef<HTMLAudioElement>(null);

  const currentTrack = TRACKS[currentTrackIndex];

  useEffect(() => {
    if (isPlaying) {
      audioRef.current?.play().catch(() => setIsPlaying(false));
    } else {
      audioRef.current?.pause();
    }
  }, [isPlaying, currentTrackIndex]);

  const togglePlay = () => setIsPlaying(!isPlaying);

  const handleNext = () => {
    setCurrentTrackIndex((prev) => (prev + 1) % TRACKS.length);
    setProgress(0);
  };

  const handlePrev = () => {
    setCurrentTrackIndex((prev) => (prev - 1 + TRACKS.length) % TRACKS.length);
    setProgress(0);
  };

  const handleTimeUpdate = () => {
    if (audioRef.current) {
      const current = audioRef.current.currentTime;
      const duration = audioRef.current.duration;
      if (duration) {
        setProgress((current / duration) * 100);
      }
    }
  };

  const handleTrackEnd = () => {
    handleNext();
  };

  const toggleMute = () => {
    if (audioRef.current) {
      audioRef.current.muted = !isMuted;
      setIsMuted(!isMuted);
    }
  };

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = parseFloat(e.target.value);
    setProgress(value);
    if (audioRef.current && audioRef.current.duration) {
      audioRef.current.currentTime = (value / 100) * audioRef.current.duration;
    }
  };

  return (
    <div className="flex flex-col h-full font-sans">
      <div className="flex items-center gap-3 mb-8 border-b-2 border-[#00FFFF] pb-4">
        <div className="p-2 bg-[#FF00FF] text-[#000]">
          <Music className="w-6 h-6" />
        </div>
        <h2 className="text-xl md:text-2xl font-mono tracking-widest text-[#00FFFF] uppercase">AUDIO_SYS</h2>
      </div>

      {/* Now Playing Art */}
      <div className="relative aspect-square w-full max-w-[240px] mx-auto mb-8 group border-4 border-[#FF00FF] bg-[#000] p-2">
        <div className={`absolute inset-0 bg-[#00FFFF]/10 transition-opacity duration-75 ${isPlaying ? 'opacity-100 screen-tear' : 'opacity-0'}`} />
        <div className="relative h-full w-full bg-[#050505] border-2 border-[#00FFFF] overflow-hidden flex items-center justify-center">
          <Disc3 className={`w-24 h-24 text-[#FF00FF] ${isPlaying ? 'animate-spin' : ''}`} style={{ animationDuration: '4s' }} />
          
          {/* Audio Visualizer Bars */}
          {isPlaying && (
            <div className="absolute bottom-4 left-0 right-0 flex justify-center items-end gap-2 px-4 h-12">
              {[...Array(8)].map((_, i) => (
                <div 
                  key={i} 
                  className={`w-4 ${i % 2 === 0 ? 'bg-[#00FFFF]' : 'bg-[#FF00FF]'} sound-bar`}
                  style={{
                    animationDelay: `${Math.random() * 0.2}s`,
                    animationDuration: `${Math.random() * 0.2 + 0.1}s`
                  }}
                />
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Track Info */}
      <div className="text-center mb-8 border-l-4 border-r-4 border-[#00FFFF] py-2 bg-[#00FFFF]/10">
        <h3 className="text-2xl md:text-3xl font-mono text-[#FF00FF] mb-2 truncate px-4">
          {currentTrack.title}
        </h3>
        <p className="text-xl md:text-2xl font-sans text-[#00FFFF] tracking-widest">
          {currentTrack.artist}
        </p>
      </div>

      {/* Progress Bar */}
      <div className="mb-8 px-2">
        <input
          type="range"
          min="0"
          max="100"
          value={progress}
          onChange={handleSeek}
          className="w-full h-4 bg-[#000] border-2 border-[#FF00FF] appearance-none cursor-pointer [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:h-6 [&::-webkit-slider-thumb]:bg-[#00FFFF]"
          style={{
            background: `linear-gradient(to right, #FF00FF ${progress}%, #000 ${progress}%)`
          }}
        />
      </div>

      {/* Controls */}
      <div className="flex items-center justify-center gap-6 mb-8">
        <button 
          onClick={handlePrev}
          className="p-3 text-[#00FFFF] hover:bg-[#00FFFF] hover:text-[#000] transition-colors border-2 border-transparent hover:border-[#00FFFF]"
        >
          <SkipBack className="w-8 h-8" />
        </button>
        
        <button 
          onClick={togglePlay}
          className="p-4 bg-[#FF00FF] text-[#000] hover:bg-[#00FFFF] transition-colors border-2 border-[#FF00FF] hover:border-[#00FFFF]"
        >
          {isPlaying ? <Pause className="w-8 h-8 fill-current" /> : <Play className="w-8 h-8 fill-current ml-1" />}
        </button>
        
        <button 
          onClick={handleNext}
          className="p-3 text-[#00FFFF] hover:bg-[#00FFFF] hover:text-[#000] transition-colors border-2 border-transparent hover:border-[#00FFFF]"
        >
          <SkipForward className="w-8 h-8" />
        </button>
      </div>

      {/* Volume & Playlist */}
      <div className="mt-auto pt-4 border-t-2 border-[#FF00FF] flex items-center justify-between">
        <button 
          onClick={toggleMute}
          className="p-2 text-[#00FFFF] hover:bg-[#00FFFF] hover:text-[#000] transition-colors"
        >
          {isMuted ? <VolumeX className="w-6 h-6" /> : <Volume2 className="w-6 h-6" />}
        </button>
        
        <div className="text-xl font-mono text-[#FF00FF]">
          TRK_{currentTrackIndex + 1}/{TRACKS.length}
        </div>
      </div>

      {/* Hidden Audio Element */}
      <audio
        ref={audioRef}
        src={currentTrack.url}
        onTimeUpdate={handleTimeUpdate}
        onEnded={handleTrackEnd}
      />
    </div>
  );
}
