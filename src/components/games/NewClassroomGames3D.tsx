import { useState, useEffect, useCallback } from 'react';
import {
  RotateCcw,
  Edit3,
  Check,
  X,
  Trophy,
  Sparkles,
  Play,
  SkipForward,
  Eye,
  Volume2,
  Plus,
} from 'lucide-react';
import { playArcadeSound, ConfettiBurst } from '../../lib/arcade-fx';

// ============================================================================
// 1. เกมเปิดแผ่นป้ายตอบคำถาม 3D (Quiz Tiles / Jeopardy Board)
// ============================================================================
interface QuizTileItem {
  id: string;
  points: number;
  question: string;
  answer: string;
  used: boolean;
}

interface QuizCategory {
  title: string;
  color: string;
  tiles: QuizTileItem[];
}

const QUIZ_TILES_STORAGE_KEY = 'eduhub_quiz_tiles_custom_v1';

const DEFAULT_QUIZ_CATEGORIES: QuizCategory[] = [
  {
    title: 'วิทย์น่ารู้',
    color: 'from-cyan-500 to-sky-500',
    tiles: [
      { id: 's1', points: 100, question: 'ดาวเคราะห์ดวงใดในระบบสุริยะที่อยู่ใกล้ดวงอาทิตย์ที่สุด?', answer: 'ดาวพุธ (Mercury)', used: false },
      { id: 's2', points: 200, question: 'แก๊สชนิดใดที่พืชใช้ในกระบวนการสังเคราะห์ด้วยแสง?', answer: 'แก๊สคาร์บอนไดออกไซด์ (CO₂)', used: false },
      { id: 's3', points: 300, question: 'อวัยวะใดในร่างกายทำหน้าที่สูบฉีดเลือดไปเลี้ยงส่วนต่างๆ?', answer: 'หัวใจ', used: false },
      { id: 's4', points: 400, question: 'น้ำบริสุทธิ์มีจุดเดือดกี่องศาเซลเซียสที่ความดันปกติ?', answer: '100 องศาเซลเซียส', used: false },
    ],
  },
  {
    title: 'คณิตคิดสนุก',
    color: 'from-violet-500 to-purple-600',
    tiles: [
      { id: 'm1', points: 100, question: 'รูปสามเหลี่ยมมีมุมภายในรวมกันกี่องศา?', answer: '180 องศา', used: false },
      { id: 'm2', points: 200, question: '15 × 12 เท่ากับเท่าไร?', answer: '180', used: false },
      { id: 'm3', points: 300, question: 'จำนวนเฉพาะที่น้อยที่สุดและเป็นเลขคู่เพียงตัวเดียวคือเลขใด?', answer: 'เลข 2', used: false },
      { id: 'm4', points: 400, question: 'สี่เหลี่ยมจัตุรัสมีด้านยาว 9 ซม. จะมีพื้นที่กี่ ตร.ซม.?', answer: '81 ตารางเซนติเมตร', used: false },
    ],
  },
  {
    title: 'ภาษาและสังคม',
    color: 'from-pink-500 to-rose-500',
    tiles: [
      { id: 't1', points: 100, question: 'อักษรไทยมีพยัญชนะทั้งหมดกี่ตัว?', answer: '44 ตัว', used: false },
      { id: 't2', points: 200, question: 'เมืองหลวงของประเทศญี่ปุ่นคือเมืองใด?', answer: 'โตเกียว (Tokyo)', used: false },
      { id: 't3', points: 300, question: 'คำว่า "Beautiful" เป็นคำประเภทใดในภาษาอังกฤษ?', answer: 'คำคุณศัพท์ (Adjective)', used: false },
      { id: 't4', points: 400, question: 'วันภาษาไทยแห่งชาติตรงกับวันที่เท่าไรของทุกปี?', answer: '29 กรกฎาคม', used: false },
    ],
  },
  {
    title: 'ความรู้รอบตัว',
    color: 'from-amber-400 to-orange-500',
    tiles: [
      { id: 'g1', points: 100, question: '1 สัปดาห์มีกี่ชั่วโมง? (คำใบ้: 7 × 24)', answer: '168 ชั่วโมง', used: false },
      { id: 'g2', points: 200, question: 'สัตว์ชนิดใดที่ได้ชื่อว่าวิ่งเร็วที่สุดบนบก?', answer: 'เสือชีตาห์', used: false },
      { id: 'g3', points: 300, question: 'ธงชาติไทยมีทั้งหมดกี่สี อะไรบ้าง?', answer: '3 สี (แดง ขาว น้ำเงิน)', used: false },
      { id: 'g4', points: 400, question: 'มหาสมุทรที่ใหญ่ที่สุดในโลกคือมหาสมุทรใด?', answer: 'มหาสมุทรแปซิฟิก', used: false },
    ],
  },
];

export function InteractiveQuizTiles() {
  const [board, setBoard] = useState<QuizCategory[]>(() => {
    try {
      const saved = localStorage.getItem(QUIZ_TILES_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {}
    return DEFAULT_QUIZ_CATEGORIES;
  });

  const [teams, setTeams] = useState([
    { name: 'ทีม A', score: 0, color: 'bg-cyan-500' },
    { name: 'ทีม B', score: 0, color: 'bg-violet-500' },
    { name: 'ทีม C', score: 0, color: 'bg-rose-500' },
  ]);
  const [activeTile, setActiveTile] = useState<{ catIdx: number; tileIdx: number } | null>(null);
  const [showAnswer, setShowAnswer] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [confetti, setConfetti] = useState(false);

  const saveBoard = (next: QuizCategory[]) => {
    setBoard(next);
    try {
      localStorage.setItem(QUIZ_TILES_STORAGE_KEY, JSON.stringify(next));
    } catch {}
  };

  const openTile = (catIdx: number, tileIdx: number) => {
    if (isEditMode) {
      setActiveTile({ catIdx, tileIdx });
      return;
    }
    if (board[catIdx].tiles[tileIdx].used) return;
    playArcadeSound('flip');
    setShowAnswer(false);
    setActiveTile({ catIdx, tileIdx });
  };

  const awardPoints = (teamIdx: number | null) => {
    if (!activeTile) return;
    const tile = board[activeTile.catIdx].tiles[activeTile.tileIdx];

    if (teamIdx !== null) {
      playArcadeSound('win');
      setConfetti(true);
      setTimeout(() => setConfetti(false), 1800);
      setTeams((prev) =>
        prev.map((t, i) => (i === teamIdx ? { ...t, score: t.score + tile.points } : t))
      );
    } else {
      playArcadeSound('click');
    }

    const updated = board.map((cat, cIdx) =>
      cIdx === activeTile.catIdx
        ? {
            ...cat,
            tiles: cat.tiles.map((t, tIdx) => (tIdx === activeTile.tileIdx ? { ...t, used: true } : t)),
          }
        : cat
    );
    saveBoard(updated);
    setActiveTile(null);
    setShowAnswer(false);
  };

  const resetBoard = () => {
    playArcadeSound('click');
    saveBoard(board.map((c) => ({ ...c, tiles: c.tiles.map((t) => ({ ...t, used: false })) })));
    setTeams((prev) => prev.map((t) => ({ ...t, score: 0 })));
  };

  const currentTile = activeTile ? board[activeTile.catIdx]?.tiles[activeTile.tileIdx] : null;
  const currentCat = activeTile ? board[activeTile.catIdx] : null;

  return (
    <div className="w-full max-w-5xl flex flex-col gap-5 animate-in fade-in">
      <ConfettiBurst active={confetti} />

      {/* Top Score Bar & Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-white/90 dark:bg-slate-900/85 p-4 rounded-3xl border border-indigo-200/80 dark:border-slate-800 shadow-md">
        <div className="flex flex-wrap items-center gap-2.5">
          {teams.map((team, idx) => (
            <div
              key={idx}
              className="flex items-center gap-2 bg-slate-50 dark:bg-slate-800 px-3.5 py-2 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-xs"
            >
              <span className={`w-3 h-3 rounded-full ${team.color}`} />
              <input
                type="text"
                value={team.name}
                onChange={(e) =>
                  setTeams((prev) => prev.map((t, i) => (i === idx ? { ...t, name: e.target.value } : t)))
                }
                className="w-16 bg-transparent text-xs font-bold text-slate-700 dark:text-slate-200 focus:outline-none"
              />
              <span className="font-mono text-base font-black text-indigo-600 dark:text-cyan-400">
                {team.score}
              </span>
            </div>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => {
              playArcadeSound('click');
              setIsEditMode((v) => !v);
            }}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition border ${
              isEditMode
                ? 'bg-amber-500 text-white border-amber-500 shadow-md'
                : 'bg-indigo-50 dark:bg-slate-800 text-indigo-700 dark:text-indigo-300 border-indigo-200 dark:border-slate-700'
            }`}
          >
            <Edit3 className="h-3.5 w-3.5" />
            <span>{isEditMode ? 'เสร็จสิ้นการแก้ไข' : 'แก้ไขโจทย์ครู'}</span>
          </button>

          <button
            onClick={resetBoard}
            className="px-3.5 py-2 rounded-xl text-xs font-bold bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-700 dark:text-slate-300 flex items-center gap-1.5 transition"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>เริ่มเกมใหม่</span>
          </button>
        </div>
      </div>

      {/* 3D Quiz Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {board.map((cat, catIdx) => (
          <div key={catIdx} className="space-y-3">
            <div className={`p-3 rounded-2xl bg-gradient-to-r ${cat.color} text-white font-black text-center text-sm shadow-md border-b-4 border-black/20`}>
              {isEditMode ? (
                <input
                  type="text"
                  value={cat.title}
                  onChange={(e) => {
                    const next = board.map((c, i) => (i === catIdx ? { ...c, title: e.target.value } : c));
                    saveBoard(next);
                  }}
                  className="w-full bg-white/20 rounded-lg px-2 py-0.5 text-center text-white placeholder-white/70 focus:outline-none"
                />
              ) : (
                cat.title
              )}
            </div>

            {cat.tiles.map((tile, tileIdx) => (
              <button
                key={tile.id}
                onClick={() => openTile(catIdx, tileIdx)}
                disabled={!isEditMode && tile.used}
                className={`w-full h-20 rounded-2xl font-mono text-2xl font-black transition-all duration-200 flex flex-col items-center justify-center relative ${
                  tile.used && !isEditMode
                    ? 'bg-slate-200/70 dark:bg-slate-800/40 text-slate-400 border border-slate-300/60 dark:border-slate-800 cursor-not-allowed'
                    : `bg-white/95 dark:bg-slate-900 text-indigo-600 dark:text-cyan-300 border-2 border-indigo-200/80 dark:border-indigo-500/40 border-b-[6px] hover:-translate-y-1 hover:border-cyan-400 shadow-md active:translate-y-0.5`
                }`}
              >
                <span>{tile.used && !isEditMode ? '✓ เปิดแล้ว' : tile.points}</span>
                {isEditMode && (
                  <span className="text-[10px] font-sans font-semibold text-amber-600 mt-0.5">
                    คลิกเพื่อแก้โจทย์
                  </span>
                )}
              </button>
            ))}
          </div>
        ))}
      </div>

      {/* Active Question / Edit Modal */}
      {activeTile && currentTile && currentCat && (
        <div className="fixed inset-0 z-[10001] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-md">
          <div className="bg-white dark:bg-slate-900 w-full max-w-xl rounded-3xl p-6 sm:p-8 border-2 border-cyan-300 dark:border-indigo-500/50 shadow-2xl space-y-5 animate-in zoom-in-95">
            <div className="flex items-center justify-between">
              <span className={`px-3.5 py-1 rounded-full text-xs font-black text-white bg-gradient-to-r ${currentCat.color}`}>
                {currentCat.title} • {currentTile.points} คะแนน
              </span>
              <button
                onClick={() => setActiveTile(null)}
                className="p-1.5 rounded-xl text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {isEditMode ? (
              <div className="space-y-4 text-left">
                <div>
                  <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1">คำถาม:</label>
                  <textarea
                    rows={3}
                    value={currentTile.question}
                    onChange={(e) => {
                      const next = board.map((c, ci) =>
                        ci === activeTile.catIdx
                          ? {
                              ...c,
                              tiles: c.tiles.map((t, ti) =>
                                ti === activeTile.tileIdx ? { ...t, question: e.target.value } : t
                              ),
                            }
                          : c
                      );
                      saveBoard(next);
                    }}
                    className="w-full p-3 rounded-xl border border-indigo-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1">เฉลย:</label>
                  <input
                    type="text"
                    value={currentTile.answer}
                    onChange={(e) => {
                      const next = board.map((c, ci) =>
                        ci === activeTile.catIdx
                          ? {
                              ...c,
                              tiles: c.tiles.map((t, ti) =>
                                ti === activeTile.tileIdx ? { ...t, answer: e.target.value } : t
                              ),
                            }
                          : c
                      );
                      saveBoard(next);
                    }}
                    className="w-full p-3 rounded-xl border border-indigo-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm font-bold text-emerald-600 dark:text-emerald-400"
                  />
                </div>
                <button
                  onClick={() => setActiveTile(null)}
                  className="w-full py-3 rounded-xl bg-indigo-600 text-white font-bold text-sm"
                >
                  บันทึกโจทย์นี้
                </button>
              </div>
            ) : (
              <>
                <div className="bg-sky-50 dark:bg-slate-800/80 p-6 rounded-2xl border border-indigo-100 dark:border-slate-700 text-center min-h-[120px] flex items-center justify-center">
                  <p className="text-xl sm:text-2xl font-bold text-slate-800 dark:text-white leading-relaxed">
                    {currentTile.question}
                  </p>
                </div>

                {showAnswer ? (
                  <div className="bg-emerald-50 dark:bg-emerald-500/20 p-5 rounded-2xl border-2 border-emerald-400 text-center animate-in fade-in">
                    <span className="text-xs font-bold text-emerald-600 dark:text-emerald-300 block mb-1">
                      เฉลยคำตอบ:
                    </span>
                    <span className="text-xl font-black text-emerald-900 dark:text-white">
                      {currentTile.answer}
                    </span>
                  </div>
                ) : (
                  <button
                    onClick={() => {
                      playArcadeSound('flip');
                      setShowAnswer(true);
                    }}
                    className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-amber-400 to-orange-500 text-white font-black text-base shadow-md flex items-center justify-center gap-2"
                  >
                    <Eye className="h-5 w-5" />
                    <span>เปิดดูเฉลย</span>
                  </button>
                )}

                <div className="pt-2 border-t border-slate-100 dark:border-slate-800">
                  <span className="block text-xs font-bold text-slate-500 mb-2 text-center">
                    มอบคะแนนให้ทีมที่ตอบถูก:
                  </span>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    {teams.map((team, idx) => (
                      <button
                        key={idx}
                        onClick={() => awardPoints(idx)}
                        className="py-2.5 px-3 rounded-xl bg-indigo-50 dark:bg-slate-800 hover:bg-indigo-600 hover:text-white text-indigo-700 dark:text-cyan-300 font-bold text-xs border border-indigo-200 dark:border-slate-700 transition"
                      >
                        +{currentTile.points} {team.name}
                      </button>
                    ))}
                    <button
                      onClick={() => awardPoints(null)}
                      className="py-2.5 px-3 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-600 dark:text-slate-300 font-bold text-xs transition"
                    >
                      ไม่มีใครถูก
                    </button>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

// ============================================================================
// 2. ลูกเต๋า 3D & เหรียญเสี่ยงทาย (Real 3D Cube Dice & 3D Coin Flip)
// ============================================================================
function CubeDie3D({ value, rolling }: { value: number; rolling: boolean }) {
  // Exact rotations so the requested face points toward viewer
  const rotations: Record<number, string> = {
    1: 'rotateX(0deg) rotateY(0deg)',
    2: 'rotateX(-90deg) rotateY(0deg)',
    3: 'rotateX(0deg) rotateY(-90deg)',
    4: 'rotateX(0deg) rotateY(90deg)',
    5: 'rotateX(90deg) rotateY(0deg)',
    6: 'rotateX(0deg) rotateY(180deg)',
  };

  const renderPips = (n: number) => {
    const positions: Record<number, number[]> = {
      1: [4],
      2: [0, 8],
      3: [0, 4, 8],
      4: [0, 2, 6, 8],
      5: [0, 2, 4, 6, 8],
      6: [0, 2, 3, 5, 6, 8],
    };
    return (
      <div className="grid grid-cols-3 grid-rows-3 gap-1.5 w-14 h-14 p-1">
        {Array.from({ length: 9 }).map((_, idx) => (
          <div key={idx} className="flex items-center justify-center">
            {positions[n].includes(idx) && (
              <span
                className={`w-3 h-3 rounded-full shadow-inner ${
                  n === 1 ? 'bg-rose-500 w-4 h-4' : 'bg-indigo-600'
                }`}
              />
            )}
          </div>
        ))}
      </div>
    );
  };

  const faceStyle =
    'absolute w-24 h-24 rounded-2xl bg-gradient-to-br from-white to-indigo-50 border-2 border-indigo-200 shadow-inner flex items-center justify-center backface-hidden';

  return (
    <div className="perspective-1000 w-24 h-24 m-3">
      <div
        className="w-full h-full relative preserve-3d transition-transform duration-700 ease-out"
        style={{
          transform: rolling
            ? `rotateX(${360 + Math.random() * 360}deg) rotateY(${360 + Math.random() * 360}deg)`
            : rotations[value] || rotations[1],
        }}
      >
        <div className={faceStyle} style={{ transform: 'translateZ(48px)' }}>{renderPips(1)}</div>
        <div className={faceStyle} style={{ transform: 'rotateX(90deg) translateZ(48px)' }}>{renderPips(2)}</div>
        <div className={faceStyle} style={{ transform: 'rotateY(90deg) translateZ(48px)' }}>{renderPips(3)}</div>
        <div className={faceStyle} style={{ transform: 'rotateY(-90deg) translateZ(48px)' }}>{renderPips(4)}</div>
        <div className={faceStyle} style={{ transform: 'rotateX(-90deg) translateZ(48px)' }}>{renderPips(5)}</div>
        <div className={faceStyle} style={{ transform: 'rotateY(180deg) translateZ(48px)' }}>{renderPips(6)}</div>
      </div>
    </div>
  );
}

export function InteractiveDice3D() {
  const [mode, setMode] = useState<'dice' | 'coin'>('dice');
  const [diceCount, setDiceCount] = useState(2);
  const [values, setValues] = useState<number[]>([6, 4]);
  const [isRolling, setIsRolling] = useState(false);
  const [coinResult, setCoinResult] = useState<'หัว' | 'ก้อย'>('หัว');
  const [coinSpinDeg, setCoinSpinDeg] = useState(0);

  const rollDice = () => {
    if (isRolling) return;
    setIsRolling(true);
    playArcadeSound('flip');
    setTimeout(() => {
      const next = Array.from({ length: diceCount }, () => Math.floor(Math.random() * 6) + 1);
      setValues(next);
      setIsRolling(false);
      playArcadeSound('win');
    }, 650);
  };

  const flipCoin = () => {
    if (isRolling) return;
    setIsRolling(true);
    playArcadeSound('flip');
    const isHeads = Math.random() < 0.5;
    setCoinSpinDeg((prev) => prev + 1440 + (isHeads ? 0 : 180));
    setTimeout(() => {
      setCoinResult(isHeads ? 'หัว' : 'ก้อย');
      setIsRolling(false);
      playArcadeSound('win');
    }, 750);
  };

  const sum = values.slice(0, diceCount).reduce((a, b) => a + b, 0);

  return (
    <div className="flex flex-col items-center justify-center max-w-xl w-full text-center space-y-6 animate-in fade-in">
      {/* Mode Switcher */}
      <div className="inline-flex p-1.5 rounded-2xl bg-white/90 dark:bg-slate-900 border border-indigo-200 dark:border-slate-800 shadow-sm">
        <button
          onClick={() => setMode('dice')}
          className={`px-5 py-2 rounded-xl text-xs font-bold transition ${
            mode === 'dice' ? 'bg-indigo-600 text-white shadow' : 'text-slate-600 dark:text-slate-300'
          }`}
        >
          🎲 ลูกเต๋า 3 มิติ
        </button>
        <button
          onClick={() => setMode('coin')}
          className={`px-5 py-2 rounded-xl text-xs font-bold transition ${
            mode === 'coin' ? 'bg-amber-500 text-white shadow' : 'text-slate-600 dark:text-slate-300'
          }`}
        >
          🪙 เหรียญเสี่ยงทาย 3D
        </button>
      </div>

      {mode === 'dice' ? (
        <>
          <div className="flex items-center gap-2 text-xs font-bold bg-white/85 dark:bg-slate-900 px-4 py-2 rounded-2xl border border-indigo-200/70 dark:border-slate-800">
            <span>จำนวนลูกเต๋า:</span>
            {[1, 2, 3, 4, 5, 6].map((cnt) => (
              <button
                key={cnt}
                onClick={() => {
                  setDiceCount(cnt);
                  setValues(Array.from({ length: cnt }, (_, i) => values[i] || ((i % 6) + 1)));
                }}
                className={`w-8 h-8 rounded-xl font-black transition ${
                  diceCount === cnt ? 'bg-cyan-500 text-white shadow' : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                }`}
              >
                {cnt}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center justify-center p-6 rounded-3xl bg-white/80 dark:bg-slate-900/70 border border-indigo-200/80 dark:border-slate-800 shadow-lg w-full min-h-[180px]">
            {Array.from({ length: diceCount }).map((_, idx) => (
              <CubeDie3D key={idx} value={values[idx] || 1} rolling={isRolling} />
            ))}
          </div>

          <div className="text-lg font-black text-indigo-700 dark:text-cyan-300 bg-indigo-50 dark:bg-slate-900 px-6 py-2 rounded-full border border-indigo-200 dark:border-slate-800">
            ผลรวมแต้มทั้งหมด: <span className="text-2xl font-mono text-rose-500">{isRolling ? '...' : sum}</span>
          </div>

          <button
            onClick={rollDice}
            disabled={isRolling}
            className="w-full max-w-sm py-4 rounded-2xl bg-gradient-to-r from-cyan-500 via-indigo-500 to-fuchsia-500 text-white font-black text-lg shadow-[0_6px_0_0_rgba(79,70,229,0.35)] active:translate-y-1 active:shadow-none transition disabled:opacity-50"
          >
            {isRolling ? '🎲 กำลังทอยลูกเต๋า 3D...' : '🎲 ทอยลูกเต๋าเลย!'}
          </button>
        </>
      ) : (
        <>
          <div className="perspective-1000 w-44 h-44 my-4">
            <div
              className="w-full h-full relative preserve-3d transition-transform duration-700 ease-out"
              style={{ transform: `rotateY(${coinSpinDeg}deg)` }}
            >
              <div className="absolute inset-0 rounded-full bg-gradient-to-br from-amber-300 via-yellow-400 to-orange-500 border-8 border-amber-100 shadow-2xl flex flex-col items-center justify-center backface-hidden">
                <span className="text-5xl">👑</span>
                <span className="text-xl font-black text-amber-950 mt-1">หัว</span>
              </div>
              <div
                className="absolute inset-0 rounded-full bg-gradient-to-br from-cyan-300 via-sky-400 to-indigo-500 border-8 border-sky-100 shadow-2xl flex flex-col items-center justify-center backface-hidden"
                style={{ transform: 'rotateY(180deg)' }}
              >
                <span className="text-5xl">⭐</span>
                <span className="text-xl font-black text-white mt-1">ก้อย</span>
              </div>
            </div>
          </div>

          <div className="text-lg font-black text-slate-700 dark:text-white">
            ผลลัพธ์: <span className="text-amber-600 dark:text-amber-400 text-2xl">{isRolling ? 'กำลังหมุน...' : coinResult}</span>
          </div>

          <button
            onClick={flipCoin}
            disabled={isRolling}
            className="w-full max-w-sm py-4 rounded-2xl bg-gradient-to-r from-amber-400 to-orange-500 text-white font-black text-lg shadow-[0_6px_0_0_rgba(180,83,9,0.4)] active:translate-y-1 active:shadow-none transition"
          >
            🪙 โยนเหรียญเสี่ยงทาย!
          </button>
        </>
      )}
    </div>
  );
}

// ============================================================================
// 3. ปุ่มกด Buzzer แข่งขัน + ไฟจราจรคุมชั้นเรียน
// ============================================================================
export function InteractiveBuzzerLight() {
  const [mode, setMode] = useState<'buzzer' | 'traffic'>('buzzer');
  const [teamCount, setTeamCount] = useState(4);
  const [winnerTeam, setWinnerTeam] = useState<number | null>(null);
  const [scores, setScores] = useState([0, 0, 0, 0]);
  const [trafficState, setTrafficState] = useState<'green' | 'yellow' | 'red'>('green');

  const teams = [
    { name: 'ทีม 1 (แดง)', keyHint: '1', bg: 'from-rose-400 to-red-600', shadow: 'rgba(225,29,72,0.45)' },
    { name: 'ทีม 2 (ฟ้า)', keyHint: '2', bg: 'from-cyan-400 to-blue-600', shadow: 'rgba(2,132,199,0.45)' },
    { name: 'ทีม 3 (เขียว)', keyHint: '3', bg: 'from-emerald-400 to-teal-600', shadow: 'rgba(5,150,105,0.45)' },
    { name: 'ทีม 4 (เหลือง)', keyHint: '4', bg: 'from-amber-400 to-orange-500', shadow: 'rgba(217,119,6,0.45)' },
  ];

  const handleBuzz = useCallback(
    (idx: number) => {
      if (winnerTeam !== null || idx >= teamCount) return;
      playArcadeSound('buzz');
      setWinnerTeam(idx);
    },
    [winnerTeam, teamCount]
  );

  useEffect(() => {
    if (mode !== 'buzzer') return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (['1', '2', '3', '4'].includes(e.key)) {
        handleBuzz(Number(e.key) - 1);
      } else if (e.code === 'Space' && winnerTeam !== null) {
        e.preventDefault();
        setWinnerTeam(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mode, handleBuzz, winnerTeam]);

  return (
    <div className="flex flex-col items-center justify-center max-w-3xl w-full text-center space-y-6 animate-in fade-in">
      <div className="inline-flex p-1.5 rounded-2xl bg-white/90 dark:bg-slate-900 border border-indigo-200 dark:border-slate-800 shadow-sm">
        <button
          onClick={() => setMode('buzzer')}
          className={`px-5 py-2 rounded-xl text-xs font-bold transition ${
            mode === 'buzzer' ? 'bg-rose-500 text-white shadow' : 'text-slate-600 dark:text-slate-300'
          }`}
        >
          🚨 ปุ่มกด Buzzer ชิงสิทธิ์ตอบ
        </button>
        <button
          onClick={() => setMode('traffic')}
          className={`px-5 py-2 rounded-xl text-xs font-bold transition ${
            mode === 'traffic' ? 'bg-emerald-500 text-white shadow' : 'text-slate-600 dark:text-slate-300'
          }`}
        >
          🚦 ไฟจราจรคุมห้องเรียน
        </button>
      </div>

      {mode === 'buzzer' ? (
        <>
          <div className="flex items-center gap-3 text-xs font-bold">
            <span>จำนวนทีม:</span>
            {[2, 3, 4].map((cnt) => (
              <button
                key={cnt}
                onClick={() => {
                  setTeamCount(cnt);
                  setWinnerTeam(null);
                }}
                className={`px-3 py-1.5 rounded-xl transition ${
                  teamCount === cnt ? 'bg-indigo-600 text-white' : 'bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700'
                }`}
              >
                {cnt} ทีม
              </button>
            ))}
            <span className="hidden sm:inline text-slate-500 ml-2">(กดคีย์บอร์ดเลข 1–{teamCount} ได้เลย!)</span>
          </div>

          {winnerTeam !== null && (
            <div className="w-full p-5 rounded-3xl bg-white dark:bg-slate-900 border-2 border-amber-400 shadow-xl flex flex-col sm:flex-row items-center justify-between gap-4 animate-in zoom-in-95">
              <div className="text-left">
                <span className="text-xs font-bold text-amber-600 block">⚡ กดได้ก่อนใคร!</span>
                <span className="text-2xl font-black text-slate-800 dark:text-white">
                  {teams[winnerTeam].name} ได้สิทธิ์ตอบ!
                </span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => {
                    playArcadeSound('win');
                    setScores((prev) => prev.map((s, i) => (i === winnerTeam ? s + 1 : s)));
                    setWinnerTeam(null);
                  }}
                  className="px-4 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white font-bold text-xs shadow"
                >
                  ✓ ตอบถูก (+1)
                </button>
                <button
                  onClick={() => {
                    playArcadeSound('wrong');
                    setWinnerTeam(null);
                  }}
                  className="px-4 py-2.5 rounded-xl bg-slate-200 dark:bg-slate-800 hover:bg-slate-300 text-slate-700 dark:text-slate-200 font-bold text-xs"
                >
                  รอบต่อไป (Space)
                </button>
              </div>
            </div>
          )}

          <div className={`grid gap-5 w-full ${teamCount === 2 ? 'grid-cols-2' : teamCount === 3 ? 'grid-cols-3' : 'grid-cols-2 sm:grid-cols-4'}`}>
            {teams.slice(0, teamCount).map((t, idx) => {
              const isWin = winnerTeam === idx;
              const isDim = winnerTeam !== null && !isWin;
              return (
                <div key={idx} className={`flex flex-col items-center gap-3 transition-opacity ${isDim ? 'opacity-40' : 'opacity-100'}`}>
                  <button
                    onClick={() => handleBuzz(idx)}
                    disabled={winnerTeam !== null}
                    style={{ boxShadow: `0 12px 0 0 ${t.shadow}, 0 20px 30px rgba(0,0,0,0.15)` }}
                    className={`w-36 h-36 sm:w-40 sm:h-40 rounded-full bg-gradient-to-b ${t.bg} border-4 border-white text-white font-black text-xl flex flex-col items-center justify-center active:translate-y-2 transition-all hover:scale-105 ${
                      isWin ? 'ring-8 ring-amber-300 scale-105' : ''
                    }`}
                  >
                    <Volume2 className="h-8 w-8 mb-1" />
                    <span>{t.name.split(' ')[0]} {idx + 1}</span>
                    <span className="text-[11px] opacity-85 font-semibold">[ปุ่ม {t.keyHint}]</span>
                  </button>
                  <span className="px-4 py-1 rounded-full bg-white dark:bg-slate-900 border border-indigo-200 dark:border-slate-700 text-xs font-bold shadow-xs">
                    คะแนน: <strong className="text-indigo-600 dark:text-cyan-400 text-base">{scores[idx]}</strong>
                  </span>
                </div>
              );
            })}
          </div>
        </>
      ) : (
        <div className="flex flex-col sm:flex-row items-center gap-8 bg-white/90 dark:bg-slate-900 p-8 rounded-3xl border border-indigo-200 dark:border-slate-800 shadow-xl">
          {/* 3D Traffic Light Body */}
          <div className="bg-slate-800 p-5 rounded-[36px] border-4 border-slate-700 shadow-2xl flex flex-col gap-4">
            <button
              onClick={() => {
                playArcadeSound('alarm');
                setTrafficState('red');
              }}
              className={`w-24 h-24 rounded-full border-4 border-slate-900 transition-all ${
                trafficState === 'red'
                  ? 'bg-rose-500 shadow-[0_0_40px_rgba(244,63,94,0.9)] scale-105'
                  : 'bg-rose-950 opacity-40 hover:opacity-70'
              }`}
            />
            <button
              onClick={() => {
                playArcadeSound('tick');
                setTrafficState('yellow');
              }}
              className={`w-24 h-24 rounded-full border-4 border-slate-900 transition-all ${
                trafficState === 'yellow'
                  ? 'bg-amber-400 shadow-[0_0_40px_rgba(251,191,36,0.9)] scale-105'
                  : 'bg-amber-950 opacity-40 hover:opacity-70'
              }`}
            />
            <button
              onClick={() => {
                playArcadeSound('buzz');
                setTrafficState('green');
              }}
              className={`w-24 h-24 rounded-full border-4 border-slate-900 transition-all ${
                trafficState === 'green'
                  ? 'bg-emerald-400 shadow-[0_0_40px_rgba(52,211,153,0.9)] scale-105'
                  : 'bg-emerald-950 opacity-40 hover:opacity-70'
              }`}
            />
          </div>

          <div className="text-left max-w-xs space-y-3">
            <span className="text-xs font-bold uppercase tracking-widest text-indigo-500">
              สถานะห้องเรียนตอนนี้:
            </span>
            <h3
              className={`text-3xl font-black ${
                trafficState === 'red'
                  ? 'text-rose-500'
                  : trafficState === 'yellow'
                  ? 'text-amber-500'
                  : 'text-emerald-500'
              }`}
            >
              {trafficState === 'red'
                ? '🛑 หยุดคุย & ฟังครู'
                : trafficState === 'yellow'
                ? '⚠️ เบาเสียงลง / ใกล้หมดเวลา'
                : '✅ ทำกิจกรรม / ปรึกษากันได้'}
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              คลิกที่ดวงไฟสีแดง เหลือง หรือเขียว เพื่อส่งสัญญาณเสียงและแสงแจ้งนักเรียนทั้งห้องทันที
            </p>
          </div>
        </div>
      )}
    </div>
  );
}

// ============================================================================
// 4. เกมจับคู่ความจำ 3D (3D Memory Card Match)
// ============================================================================
interface MemoryCardItem {
  uid: number;
  pairId: number;
  text: string;
  flipped: boolean;
  matched: boolean;
}

const MEMORY_PRESETS: Record<string, Array<[string, string]>> = {
  'คำศัพท์อังกฤษ-ไทย': [
    ['Apple', 'แอปเปิล 🍎'],
    ['Book', 'หนังสือ 📚'],
    ['Science', 'วิทยาศาสตร์ 🔬'],
    ['School', 'โรงเรียน 🏫'],
    ['Teacher', 'คุณครู 👩‍🏫'],
    ['Friend', 'เพื่อน 🤝'],
  ],
  'สูตรคณิตศาสตร์': [
    ['พท.สี่เหลี่ยมจัตุรัส', 'ด้าน × ด้าน'],
    ['พท.สามเหลี่ยม', '½ × ฐาน × สูง'],
    ['7 × 8', '56'],
    ['12 × 12', '144'],
    ['มุมฉาก', '90 องศา'],
    ['ครึ่งวงกลม', '180 องศา'],
  ],
  'วิทยาศาสตร์': [
    ['H₂O', 'น้ำ 💧'],
    ['O₂', 'แก๊สออกซิเจน'],
    ['ดวงอาทิตย์', 'ดาวฤกษ์ ☀️'],
    ['โลก', 'ดาวเคราะห์สีน้ำเงิน 🌍'],
    ['คลอโรฟิลล์', 'สารสีเขียวในพืช 🌿'],
    ['แรงโน้มถ่วง', 'ดึงดูดวัตถุลงพื้น'],
  ],
};

export function InteractiveMemory3D() {
  const [presetKey, setPresetKey] = useState<string>('คำศัพท์อังกฤษ-ไทย');
  const [customPairsText, setCustomPairsText] = useState('Sun = พระอาทิตย์\nMoon = พระจันทร์\nStar = ดวงดาว\nCloud = ก้อนเมฆ\nRain = ฝนตก\nRainbow = รุ้งกินน้ำ');
  const [isCustomOpen, setIsCustomOpen] = useState(false);
  const [cards, setCards] = useState<MemoryCardItem[]>([]);
  const [selected, setSelected] = useState<number[]>([]);
  const [moves, setMoves] = useState(0);
  const [isCompleted, setIsCompleted] = useState(false);

  const buildDeck = useCallback((pairs: Array<[string, string]>) => {
    const raw: MemoryCardItem[] = [];
    pairs.slice(0, 6).forEach(([a, b], idx) => {
      raw.push({ uid: idx * 2, pairId: idx, text: a, flipped: false, matched: false });
      raw.push({ uid: idx * 2 + 1, pairId: idx, text: b, flipped: false, matched: false });
    });
    const shuffled = [...raw].sort(() => Math.random() - 0.5);
    setCards(shuffled);
    setSelected([]);
    setMoves(0);
    setIsCompleted(false);
  }, []);

  useEffect(() => {
    if (presetKey === 'กำหนดเอง') {
      const pairs = customPairsText
        .split('\n')
        .map((line) => line.split('=').map((s) => s.trim()))
        .filter((arr) => arr.length >= 2 && arr[0] && arr[1])
        .map(([a, b]) => [a, b] as [string, string]);
      if (pairs.length >= 2) buildDeck(pairs);
    } else {
      buildDeck(MEMORY_PRESETS[presetKey]);
    }
  }, [presetKey, customPairsText, buildDeck]);

  const handleFlip = (uid: number) => {
    if (selected.length >= 2) return;
    const target = cards.find((c) => c.uid === uid);
    if (!target || target.flipped || target.matched) return;

    playArcadeSound('flip');
    const nextCards = cards.map((c) => (c.uid === uid ? { ...c, flipped: true } : c));
    setCards(nextCards);
    const nextSelected = [...selected, uid];
    setSelected(nextSelected);

    if (nextSelected.length === 2) {
      setMoves((m) => m + 1);
      const [id1, id2] = nextSelected;
      const c1 = nextCards.find((c) => c.uid === id1)!;
      const c2 = nextCards.find((c) => c.uid === id2)!;

      if (c1.pairId === c2.pairId) {
        setTimeout(() => {
          playArcadeSound('buzz');
          setCards((prev) => {
            const updated = prev.map((c) =>
              c.uid === id1 || c.uid === id2 ? { ...c, matched: true } : c
            );
            if (updated.every((c) => c.matched)) {
              setIsCompleted(true);
              playArcadeSound('win');
            }
            return updated;
          });
          setSelected([]);
        }, 400);
      } else {
        setTimeout(() => {
          playArcadeSound('wrong');
          setCards((prev) =>
            prev.map((c) => (c.uid === id1 || c.uid === id2 ? { ...c, flipped: false } : c))
          );
          setSelected([]);
        }, 900);
      }
    }
  };

  return (
    <div className="w-full max-w-4xl flex flex-col items-center gap-5 animate-in fade-in">
      <ConfettiBurst active={isCompleted} />

      <div className="flex flex-wrap items-center justify-between gap-3 w-full bg-white/90 dark:bg-slate-900/85 p-3.5 rounded-2xl border border-indigo-200/80 dark:border-slate-800 shadow-sm">
        <div className="flex flex-wrap items-center gap-2">
          {Object.keys(MEMORY_PRESETS).map((key) => (
            <button
              key={key}
              onClick={() => {
                setIsCustomOpen(false);
                setPresetKey(key);
              }}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition ${
                presetKey === key
                  ? 'bg-indigo-600 text-white'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
              }`}
            >
              {key}
            </button>
          ))}
          <button
            onClick={() => {
              setPresetKey('กำหนดเอง');
              setIsCustomOpen((v) => !v);
            }}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1 ${
              presetKey === 'กำหนดเอง' ? 'bg-amber-500 text-white' : 'bg-amber-50 text-amber-700 border border-amber-200'
            }`}
          >
            <Edit3 className="h-3 w-3" /> ใส่คู่คำของครูเอง
          </button>
        </div>

        <div className="flex items-center gap-3 text-xs font-bold">
          <span className="text-indigo-600 dark:text-cyan-400">เปิดไปแล้ว: {moves} ครั้ง</span>
          <button
            onClick={() => {
              playArcadeSound('click');
              if (presetKey === 'กำหนดเอง') {
                const pairs = customPairsText
                  .split('\n')
                  .map((l) => l.split('=').map((s) => s.trim()))
                  .filter((a) => a.length >= 2 && a[0] && a[1])
                  .map(([a, b]) => [a, b] as [string, string]);
                if (pairs.length >= 2) buildDeck(pairs);
              } else {
                buildDeck(MEMORY_PRESETS[presetKey]);
              }
            }}
            className="px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-700 dark:text-slate-200 flex items-center gap-1"
          >
            <RotateCcw className="h-3.5 w-3.5" /> สับไพ่ใหม่
          </button>
        </div>
      </div>

      {isCustomOpen && (
        <div className="w-full bg-white dark:bg-slate-900 p-4 rounded-2xl border border-amber-300 dark:border-slate-700 text-left space-y-2 shadow">
          <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">
            พิมพ์คู่คำจับคู่ (รูปแบบ: คำหน้า = คำหลัง บรรทัดละ 1 คู่ สูงสุด 6 คู่):
          </label>
          <textarea
            rows={4}
            value={customPairsText}
            onChange={(e) => setCustomPairsText(e.target.value)}
            className="w-full p-2.5 rounded-xl border border-indigo-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
          />
        </div>
      )}

      {isCompleted && (
        <div className="w-full p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-500/20 border-2 border-emerald-400 text-emerald-700 dark:text-emerald-300 font-black text-base flex items-center justify-center gap-2 animate-bounce">
          <Trophy className="h-5 w-5 text-amber-500" />
          <span>ยอดเยี่ยม! จับคู่ครบทั้งหมดใน {moves} ครั้ง!</span>
        </div>
      )}

      <div className="grid grid-cols-3 sm:grid-cols-4 gap-3.5 w-full">
        {cards.map((card) => {
          const isOpen = card.flipped || card.matched;
          return (
            <button
              key={card.uid}
              onClick={() => handleFlip(card.uid)}
              className="perspective-1000 h-28 sm:h-32 w-full cursor-pointer focus:outline-none"
            >
              <div
                className={`relative w-full h-full preserve-3d transition-transform duration-500 ${
                  isOpen ? 'rotate-y-180' : 'hover:-translate-y-1'
                }`}
              >
                {/* Card Back */}
                <div className="absolute inset-0 rounded-2xl bg-gradient-to-br from-cyan-500 via-indigo-500 to-fuchsia-500 border-2 border-white/80 border-b-4 border-b-indigo-800/40 shadow-lg flex flex-col items-center justify-center text-white backface-hidden">
                  <Sparkles className="h-7 w-7 mb-1 opacity-90" />
                  <span className="text-[11px] font-bold tracking-widest opacity-80">EDUHUB</span>
                </div>

                {/* Card Front */}
                <div
                  className={`absolute inset-0 rounded-2xl p-2 flex items-center justify-center text-center font-bold text-xs sm:text-sm backface-hidden rotate-y-180 border-2 shadow-lg ${
                    card.matched
                      ? 'bg-emerald-50 dark:bg-emerald-950/80 border-emerald-400 text-emerald-700 dark:text-emerald-300'
                      : 'bg-white dark:bg-slate-800 border-cyan-400 text-slate-800 dark:text-white'
                  }`}
                >
                  <span>{card.text}</span>
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}

// ============================================================================
// 5. เกมคิดเลขเร็วท้าประลอง 3D (Speed Math 3D Challenge)
// ============================================================================
interface MathQuestion {
  prompt: string;
  answer: number;
  choices: number[];
}

function generateMathQuestion(level: 'easy' | 'medium' | 'hard'): MathQuestion {
  const ops = level === 'easy' ? ['+', '-'] : ['+', '-', '×', '÷'];
  const op = ops[Math.floor(Math.random() * ops.length)];
  let a = 1;
  let b = 1;
  let ans = 2;

  if (op === '+') {
    const maxN = level === 'easy' ? 20 : level === 'medium' ? 60 : 150;
    a = Math.floor(Math.random() * maxN) + 1;
    b = Math.floor(Math.random() * maxN) + 1;
    ans = a + b;
  } else if (op === '-') {
    const maxN = level === 'easy' ? 25 : level === 'medium' ? 80 : 180;
    a = Math.floor(Math.random() * maxN) + 5;
    b = Math.floor(Math.random() * a) + 1;
    ans = a - b;
  } else if (op === '×') {
    const maxA = level === 'medium' ? 12 : 20;
    const maxB = level === 'medium' ? 12 : 15;
    a = Math.floor(Math.random() * maxA) + 2;
    b = Math.floor(Math.random() * maxB) + 2;
    ans = a * b;
  } else {
    const maxDiv = level === 'medium' ? 10 : 15;
    b = Math.floor(Math.random() * maxDiv) + 2;
    ans = Math.floor(Math.random() * maxDiv) + 2;
    a = b * ans;
  }

  const wrongSet = new Set<number>();
  while (wrongSet.size < 3) {
    const offset = (Math.floor(Math.random() * 9) + 1) * (Math.random() < 0.5 ? 1 : -1);
    const candidate = Math.max(0, ans + offset);
    if (candidate !== ans) wrongSet.add(candidate);
  }
  const choices = [ans, ...Array.from(wrongSet)].sort(() => Math.random() - 0.5);
  return { prompt: `${a} ${op} ${b} = ?`, answer: ans, choices };
}

export function InteractiveSpeedMath() {
  const [level, setLevel] = useState<'easy' | 'medium' | 'hard'>('easy');
  const [phase, setPhase] = useState<'ready' | 'playing' | 'done'>('ready');
  const [timeLeft, setTimeLeft] = useState(45);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [question, setQuestion] = useState<MathQuestion>(() => generateMathQuestion('easy'));
  const [feedback, setFeedback] = useState<'correct' | 'wrong' | null>(null);

  useEffect(() => {
    if (phase !== 'playing') return;
    if (timeLeft <= 0) {
      setPhase('done');
      playArcadeSound('win');
      return;
    }
    const timer = setInterval(() => setTimeLeft((t) => t - 1), 1000);
    return () => clearInterval(timer);
  }, [phase, timeLeft]);

  const startGame = () => {
    playArcadeSound('click');
    setScore(0);
    setStreak(0);
    setTimeLeft(45);
    setQuestion(generateMathQuestion(level));
    setPhase('playing');
  };

  const chooseAnswer = (choice: number) => {
    if (phase !== 'playing') return;
    if (choice === question.answer) {
      playArcadeSound('buzz');
      const bonus = streak >= 3 ? 2 : 1;
      setScore((s) => s + 10 * bonus);
      setStreak((st) => st + 1);
      setFeedback('correct');
    } else {
      playArcadeSound('wrong');
      setStreak(0);
      setFeedback('wrong');
    }
    setTimeout(() => setFeedback(null), 250);
    setQuestion(generateMathQuestion(level));
  };

  return (
    <div className="flex flex-col items-center justify-center max-w-lg w-full text-center space-y-6 animate-in fade-in">
      <ConfettiBurst active={phase === 'done'} />

      {phase === 'ready' && (
        <div className="w-full bg-white/95 dark:bg-slate-900 p-7 rounded-3xl border border-indigo-200 dark:border-slate-800 shadow-xl space-y-5">
          <div className="text-6xl animate-float-3d">🧮</div>
          <h3 className="text-2xl font-black text-slate-800 dark:text-white">
            เกมคิดเลขเร็ว 3D (45 วินาที)
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            เลือกระดับความยากให้เหมาะกับชั้นเรียน ตอบต่อเนื่องรับโบนัส Streak ×2!
          </p>

          <div className="grid grid-cols-3 gap-2">
            {[
              { id: 'easy', label: 'ง่าย (ป.1–ป.3)' },
              { id: 'medium', label: 'กลาง (ป.4–ป.6)' },
              { id: 'hard', label: 'ท้าทาย (มัธยม)' },
            ].map((lv) => (
              <button
                key={lv.id}
                onClick={() => setLevel(lv.id as 'easy' | 'medium' | 'hard')}
                className={`py-2.5 px-2 rounded-xl text-xs font-bold border transition ${
                  level === lv.id
                    ? 'bg-indigo-600 text-white border-indigo-600 shadow'
                    : 'bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                }`}
              >
                {lv.label}
              </button>
            ))}
          </div>

          <button
            onClick={startGame}
            className="w-full py-4 rounded-2xl bg-gradient-to-r from-cyan-500 via-indigo-500 to-fuchsia-500 text-white font-black text-lg shadow-[0_6px_0_0_rgba(79,70,229,0.35)] active:translate-y-1 transition flex items-center justify-center gap-2"
          >
            <Play className="h-5 w-5 fill-current" />
            <span>เริ่มประลองคิดเลขเร็ว!</span>
          </button>
        </div>
      )}

      {phase === 'playing' && (
        <div className="w-full space-y-5">
          <div className="flex items-center justify-between bg-white/90 dark:bg-slate-900 px-5 py-3 rounded-2xl border border-indigo-200 dark:border-slate-800 shadow-sm text-sm font-black">
            <span className="text-rose-500">⏱️ {timeLeft} วิ</span>
            {streak >= 2 && (
              <span className="px-3 py-0.5 rounded-full bg-amber-100 text-amber-700 text-xs animate-pulse">
                🔥 Combo ×{streak}
              </span>
            )}
            <span className="text-indigo-600 dark:text-cyan-400">⭐ {score} คะแนน</span>
          </div>

          <div
            className={`p-8 rounded-3xl border-2 border-b-[6px] shadow-xl transition-colors ${
              feedback === 'correct'
                ? 'bg-emerald-50 border-emerald-400 dark:bg-emerald-950'
                : feedback === 'wrong'
                ? 'bg-rose-50 border-rose-400 dark:bg-rose-950'
                : 'bg-white/95 dark:bg-slate-900 border-cyan-300 dark:border-indigo-500/40'
            }`}
          >
            <div className="font-mono text-4xl sm:text-5xl font-black text-slate-800 dark:text-white tracking-wider">
              {question.prompt}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            {question.choices.map((c, idx) => (
              <button
                key={idx}
                onClick={() => chooseAnswer(c)}
                className="py-5 rounded-2xl bg-white dark:bg-slate-900 hover:bg-gradient-to-r hover:from-cyan-500 hover:to-indigo-600 hover:text-white text-slate-800 dark:text-white font-mono text-2xl font-black border-2 border-indigo-200 dark:border-slate-700 border-b-[6px] active:translate-y-1 transition shadow-md"
              >
                {c}
              </button>
            ))}
          </div>
        </div>
      )}

      {phase === 'done' && (
        <div className="w-full bg-white/95 dark:bg-slate-900 p-8 rounded-3xl border-2 border-amber-300 dark:border-indigo-500/40 shadow-2xl space-y-5">
          <div className="text-6xl">🏆</div>
          <h3 className="text-2xl font-black text-slate-800 dark:text-white">หมดเวลา! สรุปคะแนน</h3>
          <div className="text-5xl font-mono font-black text-indigo-600 dark:text-cyan-400">
            {score} คะแนน
          </div>
          <button
            onClick={() => setPhase('ready')}
            className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-cyan-500 via-indigo-500 to-fuchsia-500 text-white font-black text-base shadow-lg"
          >
            เล่นอีกครั้ง
          </button>
        </div>
      )}
    </div>
  );
}

// ============================================================================
// 6. การ์ดคำศัพท์ / ใบ้คำหน้าชั้นเรียน 3D (3D Flashcard & Charades)
// ============================================================================
const FLASHCARD_DECKS: Record<string, Array<{ front: string; back: string }>> = {
  'คำศัพท์อังกฤษน่ารู้': [
    { front: 'Knowledge', back: 'ความรู้' },
    { front: 'Creativity', back: 'ความคิดสร้างสรรค์' },
    { front: 'Environment', back: 'สิ่งแวดล้อม' },
    { front: 'Technology', back: 'เทคโนโลยี' },
    { front: 'Collaboration', back: 'การทำงานร่วมกัน' },
    { front: 'Responsibility', back: 'ความรับผิดชอบ' },
  ],
  'เกมใบ้คำ (สัตว์ & อาชีพ)': [
    { front: 'ช้าง 🐘', back: 'ใบ้ท่าทาง: งวงยาว หูใหญ่' },
    { front: 'นักดับเพลิง 🚒', back: 'ใบ้ท่าทาง: ฉีดน้ำดับไฟ' },
    { front: 'จิงโจ้ 🦘', back: 'ใบ้ท่าทาง: กระโดดสองขา มีกระเป๋าหน้าท้อง' },
    { front: 'เชฟทำอาหาร 👨‍🍳', back: 'ใบ้ท่าทาง: ผัดกระทะ ชิมอาหาร' },
    { front: 'นักบินอวกาศ 👨‍🚀', back: 'ใบ้ท่าทาง: ลอยตัวไร้น้ำหนัก' },
    { front: 'นกฮูก 🦉', back: 'ใบ้ท่าทาง: ตาโต ออกหากินกลางคืน' },
  ],
  'สำนวนไทยชวนทาย': [
    { front: 'น้ำขึ้นให้รีบตัก', back: 'มีโอกาสดีให้รีบทำ' },
    { front: 'เข็นครกขึ้นภูเขา', back: 'ทำงานที่ยากลำบากมาก' },
    { front: 'ไก่งามเพราะขน คนงามเพราะแต่ง', back: 'การแต่งกายช่วยเสริมบุคลิก' },
    { front: 'จับปลาสองมือ', back: 'ทำสองอย่างพร้อมกันอาจไม่ได้สักอย่าง' },
    { front: 'ปิดทองหลังพระ', back: 'ทำความดีโดยไม่หวังคำชม' },
  ],
};

export function InteractiveFlashcard3D() {
  const [deckName, setDeckName] = useState<string>('คำศัพท์อังกฤษน่ารู้');
  const [customText, setCustomText] = useState('Photosynthesis = การสังเคราะห์ด้วยแสง\nGravity = แรงโน้มถ่วง\nDemocracy = ประชาธิปไตย\nEcosystem = ระบบนิเวศ');
  const [isCustomOpen, setIsCustomOpen] = useState(false);
  const [index, setIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [correctCount, setCorrectCount] = useState(0);

  const cards =
    deckName === 'กำหนดเอง'
      ? customText
          .split('\n')
          .map((l) => l.split('=').map((s) => s.trim()))
          .filter((a) => a.length >= 2 && a[0] && a[1])
          .map(([front, back]) => ({ front, back }))
      : FLASHCARD_DECKS[deckName];

  const safeCard = cards[index % Math.max(1, cards.length)] || { front: 'ไม่มีคำ', back: '' };

  const nextCard = (guessedRight: boolean) => {
    if (guessedRight) {
      playArcadeSound('buzz');
      setCorrectCount((c) => c + 1);
    } else {
      playArcadeSound('click');
    }
    setIsFlipped(false);
    setIndex((i) => (i + 1) % Math.max(1, cards.length));
  };

  return (
    <div className="flex flex-col items-center justify-center max-w-xl w-full text-center space-y-5 animate-in fade-in">
      <div className="flex flex-wrap items-center justify-center gap-2">
        {Object.keys(FLASHCARD_DECKS).map((name) => (
          <button
            key={name}
            onClick={() => {
              setIsCustomOpen(false);
              setDeckName(name);
              setIndex(0);
              setIsFlipped(false);
            }}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition ${
              deckName === name ? 'bg-indigo-600 text-white shadow' : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700'
            }`}
          >
            {name}
          </button>
        ))}
        <button
          onClick={() => {
            setDeckName('กำหนดเอง');
            setIsCustomOpen((v) => !v);
            setIndex(0);
          }}
          className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1 ${
            deckName === 'กำหนดเอง' ? 'bg-amber-500 text-white' : 'bg-amber-50 text-amber-700 border border-amber-200'
          }`}
        >
          <Plus className="h-3.5 w-3.5" /> ชุดคำของครูเอง
        </button>
      </div>

      {isCustomOpen && (
        <div className="w-full bg-white dark:bg-slate-900 p-4 rounded-2xl border border-amber-300 dark:border-slate-700 text-left space-y-2 shadow">
          <label className="block text-xs font-bold text-slate-600 dark:text-slate-300">
            พิมพ์คำถาม = คำตอบ (บรรทัดละ 1 ใบ):
          </label>
          <textarea
            rows={4}
            value={customText}
            onChange={(e) => setCustomText(e.target.value)}
            className="w-full p-2.5 rounded-xl border border-indigo-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
          />
        </div>
      )}

      {/* Huge 3D Flippable Flashcard */}
      <button
        type="button"
        onClick={() => {
          playArcadeSound('flip');
          setIsFlipped((f) => !f);
        }}
        className="perspective-1000 w-full h-64 sm:h-72 cursor-pointer focus:outline-none"
      >
        <div
          className={`relative w-full h-full preserve-3d transition-transform duration-500 ${
            isFlipped ? 'rotate-y-180' : ''
          }`}
        >
          {/* Front */}
          <div className="absolute inset-0 rounded-3xl bg-white/95 dark:bg-slate-900 border-2 border-cyan-300 dark:border-indigo-500/50 border-b-[8px] shadow-2xl p-6 flex flex-col items-center justify-center backface-hidden">
            <span className="text-xs font-bold uppercase tracking-widest text-cyan-600 dark:text-cyan-400 mb-3">
              ใบที่ {(index % Math.max(1, cards.length)) + 1} / {cards.length} • แตะการ์ดเพื่อพลิกดูเฉลย
            </span>
            <span className="text-3xl sm:text-4xl font-black text-slate-800 dark:text-white leading-snug">
              {safeCard.front}
            </span>
          </div>

          {/* Back */}
          <div className="absolute inset-0 rounded-3xl bg-gradient-to-br from-cyan-500 via-indigo-500 to-fuchsia-500 border-2 border-white/60 border-b-[8px] border-b-indigo-800/40 shadow-2xl p-6 flex flex-col items-center justify-center text-white backface-hidden rotate-y-180">
            <span className="text-xs font-bold uppercase tracking-widest text-cyan-100 mb-3">
              คำแปล / เฉลย
            </span>
            <span className="text-2xl sm:text-3xl font-black leading-snug drop-shadow">
              {safeCard.back}
            </span>
          </div>
        </div>
      </button>

      <div className="flex flex-wrap items-center justify-between w-full gap-3">
        <span className="px-4 py-2 rounded-xl bg-white dark:bg-slate-900 border border-indigo-200 dark:border-slate-700 text-xs font-bold">
          ทายถูกสะสม: <strong className="text-emerald-600 text-base">{correctCount}</strong>
        </span>

        <div className="flex items-center gap-2">
          <button
            onClick={() => nextCard(false)}
            className="px-5 py-3 rounded-xl bg-slate-200 dark:bg-slate-800 hover:bg-slate-300 text-slate-700 dark:text-slate-200 font-bold text-xs flex items-center gap-1.5"
          >
            <SkipForward className="h-4 w-4" />
            <span>ข้ามคำนี้</span>
          </button>
          <button
            onClick={() => nextCard(true)}
            className="px-6 py-3 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white font-black text-xs shadow-md flex items-center gap-1.5"
          >
            <Check className="h-4 w-4" />
            <span>ตอบถูก (+1)</span>
          </button>
        </div>
      </div>
    </div>
  );
}
