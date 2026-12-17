import React, { useState } from 'react';
import { X, Volume2, VolumeX } from 'lucide-react';
import { ArcadeLink } from '../types';
import { isGlobalSoundMuted, setGlobalSoundMuted, playArcadeSound } from '../lib/arcade-fx';
import {
  InteractiveTimer,
  InteractiveLottery,
  InteractiveWheel,
  InteractiveDragonMeter,
  InteractivePopsicle,
  InteractiveRaceTimer,
  InteractiveGroupSorter,
  InteractiveScoreboard,
} from './games/ClassroomTools3D';
import {
  InteractiveQuizTiles,
  InteractiveDice3D,
  InteractiveBuzzerLight,
  InteractiveMemory3D,
  InteractiveSpeedMath,
  InteractiveFlashcard3D,
} from './games/NewClassroomGames3D';

interface InteractiveToolModalProps {
  tool: ArcadeLink | null;
  onClose: () => void;
}

export const InteractiveToolModal: React.FC<InteractiveToolModalProps> = ({ tool, onClose }) => {
  const [isMuted, setIsMuted] = useState<boolean>(() => isGlobalSoundMuted());

  if (!tool) return null;

  const toggleMute = () => {
    const next = !isMuted;
    setGlobalSoundMuted(next);
    setIsMuted(next);
    if (!next) playArcadeSound('click');
  };

  return (
    <div className="fixed inset-0 z-[9999] flex flex-col bg-gradient-to-br from-sky-50/95 via-white/95 to-fuchsia-50/95 dark:from-slate-950/95 dark:via-slate-950/95 dark:to-indigo-950/95 backdrop-blur-xl text-slate-800 dark:text-white">
      {/* Top Header */}
      <div className="flex items-center justify-between px-4 sm:px-6 py-4 border-b border-indigo-200/70 dark:border-slate-800/80 bg-white/85 dark:bg-slate-900/70 backdrop-blur-md">
        <div className="flex items-center gap-3 min-w-0">
          <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-cyan-400/20 to-fuchsia-400/20 text-indigo-600 dark:text-indigo-400 border border-cyan-300/60 dark:border-indigo-500/30 font-bold shrink-0">
            🎮
          </span>
          <div className="min-w-0">
            <h2 className="text-base sm:text-lg font-black text-slate-800 dark:text-white truncate">{tool.name}</h2>
            <p className="text-xs text-cyan-600 dark:text-indigo-300/80 font-medium truncate">
              {tool.category} • กิจกรรมห้องเรียน 3D พร้อมใช้งานทันที
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={toggleMute}
            title={isMuted ? 'เปิดเสียงเอฟเฟกต์' : 'ปิดเสียงเอฟเฟกต์'}
            className="flex items-center gap-1.5 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 px-3.5 py-2.5 rounded-full font-bold text-xs border border-slate-200 dark:border-slate-700 transition"
          >
            {isMuted ? <VolumeX className="h-4 w-4 text-rose-500" /> : <Volume2 className="h-4 w-4 text-indigo-600 dark:text-cyan-400" />}
            <span className="hidden sm:inline">{isMuted ? 'ปิดเสียง' : 'เปิดเสียง'}</span>
          </button>

          <button
            onClick={onClose}
            className="flex items-center gap-2 bg-rose-500 hover:bg-rose-600 text-white px-4 sm:px-5 py-2.5 rounded-full font-bold text-xs shadow-lg transition-all hover:scale-105 active:scale-95"
          >
            <X className="h-4 w-4" />
            <span>ปิดเกม</span>
          </button>
        </div>
      </div>

      {/* Main Tool & Game Stage */}
      <div className="flex-1 overflow-y-auto p-4 sm:p-8 flex items-center justify-center">
        {tool.id === 'tool-timer' && <InteractiveTimer />}
        {tool.id === 'tool-lottery' && <InteractiveLottery />}
        {tool.id === 'tool-wheel' && <InteractiveWheel />}
        {tool.id === 'tool-dragon-meter' && <InteractiveDragonMeter />}
        {tool.id === 'tool-popsicle' && <InteractivePopsicle />}
        {tool.id === 'tool-race-timer' && <InteractiveRaceTimer />}
        {tool.id === 'tool-group-sort' && <InteractiveGroupSorter />}
        {tool.id === 'tool-scoreboard' && <InteractiveScoreboard />}

        {/* 6 New 3D Teacher Classroom Games */}
        {tool.id === 'game-quiz-tiles' && <InteractiveQuizTiles />}
        {tool.id === 'game-dice-3d' && <InteractiveDice3D />}
        {tool.id === 'game-buzzer-light' && <InteractiveBuzzerLight />}
        {tool.id === 'game-memory-3d' && <InteractiveMemory3D />}
        {tool.id === 'game-speed-math' && <InteractiveSpeedMath />}
        {tool.id === 'game-flashcard-3d' && <InteractiveFlashcard3D />}
      </div>
    </div>
  );
};
