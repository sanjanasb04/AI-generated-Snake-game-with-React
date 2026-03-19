import React from 'react';
import SnakeGame from './components/SnakeGame';
import MusicPlayer from './components/MusicPlayer';

export default function App() {
  return (
    <div className="scanlines static-noise min-h-screen bg-[#050505] text-[#e0e0e0] font-sans flex flex-col overflow-hidden selection:bg-[#FF00FF]/50">
      {/* Header */}
      <header className="p-4 border-b-4 border-[#00FFFF] bg-[#000] z-10 flex justify-between items-center screen-tear">
        <h1 className="text-xl md:text-2xl font-mono glitch-text" data-text="SYS.CORE // SNAKE_PROTOCOL">
          SYS.CORE // SNAKE_PROTOCOL
        </h1>
        <div className="text-lg md:text-2xl font-sans text-[#FF00FF] animate-pulse font-bold tracking-widest">
          UPLINK_ESTABLISHED // ERR_0x00F
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 flex flex-col lg:flex-row relative">
        {/* Game Area */}
        <div className="flex-1 flex items-center justify-center p-4 lg:p-8 relative z-0">
          <SnakeGame />
        </div>

        {/* Music Player Sidebar */}
        <div className="w-full lg:w-96 border-t-4 lg:border-t-0 lg:border-l-4 border-[#FF00FF] bg-[#000] p-6 flex flex-col z-10">
          <MusicPlayer />
        </div>
      </main>
    </div>
  );
}
