import { useState, useEffect, useRef } from 'react';
import {
  Play,
  Pause,
  RotateCcw,
  Volume2,
  VolumeX,
  Copy,
  Check,
  Sparkles,
  AlertTriangle,
} from 'lucide-react';
import { playArcadeSound, ConfettiBurst } from '../../lib/arcade-fx';

// 1. นาฬิกาจับเวลา 3D (Classroom 3D Timer)
export function InteractiveTimer() {
  const [seconds, setSeconds] = useState(300);
  const [initialSeconds, setInitialSeconds] = useState(300);
  const [isRunning, setIsRunning] = useState(false);
  const [customMins, setCustomMins] = useState(5);
  const [isFinished, setIsFinished] = useState(false);

  useEffect(() => {
    if (!isRunning) return;
    if (seconds <= 0) {
      setIsRunning(false);
      setIsFinished(true);
      playArcadeSound('alarm');
      return;
    }
    const interval = setInterval(() => {
      setSeconds((prev) => {
        if (prev <= 1) {
          return 0;
        }
        if (prev <= 6) {
          playArcadeSound('tick');
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [isRunning, seconds]);

  const formatTime = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const setPreset = (mins: number) => {
    playArcadeSound('click');
    setIsRunning(false);
    setIsFinished(false);
    setCustomMins(mins);
    setSeconds(mins * 60);
    setInitialSeconds(mins * 60);
  };

  const progress = initialSeconds > 0 ? (seconds / initialSeconds) * 100 : 0;

  return (
    <div className="flex flex-col items-center justify-center max-w-lg w-full text-center space-y-6 animate-in fade-in">
      <ConfettiBurst active={isFinished} />

      {/* 3D Floating Bezel Display */}
      <div className="relative flex items-center justify-center w-72 h-72 rounded-full border-[10px] border-indigo-100 dark:border-slate-800 bg-gradient-to-br from-white via-sky-50 to-indigo-100 dark:from-slate-800 dark:to-slate-950 shadow-[0_20px_50px_rgba(79,70,229,0.22),inset_0_4px_12px_rgba(255,255,255,0.9)] dark:shadow-[0_20px_50px_rgba(0,0,0,0.6)]">
        <svg className="absolute inset-0 w-full h-full -rotate-90 drop-shadow-[0_0_10px_rgba(34,211,238,0.45)]">
          <circle
            cx="144"
            cy="144"
            r="128"
            className={`transition-all duration-1000 ${
              seconds <= 10 && seconds > 0
                ? 'stroke-rose-500'
                : isFinished
                ? 'stroke-emerald-500'
                : 'stroke-cyan-500 dark:stroke-indigo-400'
            }`}
            strokeWidth="12"
            fill="transparent"
            strokeDasharray={2 * Math.PI * 128}
            strokeDashoffset={2 * Math.PI * 128 * (1 - progress / 100)}
            strokeLinecap="round"
          />
        </svg>
        <div className="flex flex-col items-center z-10">
          <span
            className={`font-mono text-6xl sm:text-7xl font-black tracking-tight ${
              isFinished
                ? 'text-rose-500 animate-pulse'
                : 'text-slate-800 dark:text-white'
            }`}
          >
            {formatTime(seconds)}
          </span>
          <span className="text-xs font-bold uppercase tracking-widest text-indigo-600 dark:text-cyan-400 mt-2">
            {isRunning ? '⏳ กำลังจับเวลา...' : isFinished ? '⏰ หมดเวลาแล้ว!' : 'พร้อมจับเวลา'}
          </span>
        </div>
      </div>

      {/* Control Buttons */}
      <div className="flex items-center gap-3 w-full justify-center">
        <button
          onClick={() => {
            playArcadeSound('click');
            setIsFinished(false);
            if (seconds === 0) setSeconds(initialSeconds);
            setIsRunning(!isRunning);
          }}
          className={`flex items-center gap-2 px-8 py-4 rounded-2xl text-base font-black text-white shadow-[0_6px_0_0_rgba(0,0,0,0.18)] active:translate-y-1 active:shadow-none transition-all ${
            isRunning
              ? 'bg-gradient-to-r from-amber-500 to-orange-500'
              : 'bg-gradient-to-r from-cyan-500 via-indigo-500 to-fuchsia-500'
          }`}
        >
          {isRunning ? <Pause className="h-5 w-5" /> : <Play className="h-5 w-5 fill-current" />}
          <span>{isRunning ? 'หยุดชั่วคราว' : seconds === 0 ? 'เริ่มใหม่' : 'เริ่มจับเวลา'}</span>
        </button>

        <button
          onClick={() => {
            playArcadeSound('click');
            setIsRunning(false);
            setIsFinished(false);
            setSeconds(initialSeconds);
          }}
          className="flex items-center gap-2 px-6 py-4 rounded-2xl bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 border-b-4 text-base font-bold transition active:translate-y-0.5"
        >
          <RotateCcw className="h-5 w-5" />
          <span>รีเซ็ต</span>
        </button>
      </div>

      {/* Quick Presets & Custom Minute Setter */}
      <div className="bg-white/85 dark:bg-slate-900/80 p-4 rounded-2xl border border-indigo-200/70 dark:border-slate-800 shadow-sm w-full space-y-3">
        <div className="flex flex-wrap items-center justify-center gap-2">
          {[1, 2, 3, 5, 10, 15, 20].map((mins) => (
            <button
              key={mins}
              onClick={() => setPreset(mins)}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold border transition shadow-xs ${
                initialSeconds === mins * 60
                  ? 'bg-indigo-600 text-white border-indigo-600'
                  : 'bg-slate-50 dark:bg-slate-800 hover:bg-indigo-500 hover:text-white border-indigo-200/80 dark:border-slate-700 text-slate-700 dark:text-slate-300'
              }`}
            >
              {mins} นาที
            </button>
          ))}
        </div>

        <div className="flex items-center justify-center gap-2 pt-2 border-t border-slate-100 dark:border-slate-800 text-xs">
          <span className="font-bold text-slate-500 dark:text-slate-400">กำหนดเวลาเอง:</span>
          <input
            type="number"
            min={1}
            max={120}
            value={customMins}
            onChange={(e) => setCustomMins(Math.max(1, Number(e.target.value)))}
            className="w-16 p-1.5 rounded-lg border border-indigo-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-center font-bold"
          />
          <span className="font-semibold text-slate-500">นาที</span>
          <button
            onClick={() => setPreset(customMins)}
            className="px-3 py-1.5 rounded-lg bg-cyan-500 hover:bg-cyan-600 text-white font-bold transition"
          >
            ตั้งเวลา
          </button>
        </div>
      </div>
    </div>
  );
}

// 2. เครื่องมือสุ่มเลขที่ 3D (3D Capsule Lottery Drum)
export function InteractiveLottery() {
  const [min, setMin] = useState(1);
  const [max, setMax] = useState(40);
  const [picked, setPicked] = useState<number | null>(null);
  const [isRolling, setIsRolling] = useState(false);
  const [history, setHistory] = useState<number[]>([]);
  const [noRepeat, setNoRepeat] = useState(true);

  const totalRange = Math.max(0, max - min + 1);
  const remainingCount = noRepeat ? Math.max(0, totalRange - history.filter((n) => n >= min && n <= max).length) : totalRange;

  const handleRoll = () => {
    if (min > max || isRolling) return;
    const pool: number[] = [];
    for (let i = min; i <= max; i++) {
      if (!noRepeat || !history.includes(i)) {
        pool.push(i);
      }
    }
    if (pool.length === 0) return;

    setIsRolling(true);
    let count = 0;
    const interval = setInterval(() => {
      const preview = pool[Math.floor(Math.random() * pool.length)];
      setPicked(preview);
      playArcadeSound('tick');
      count++;
      if (count > 18) {
        clearInterval(interval);
        const finalNum = pool[Math.floor(Math.random() * pool.length)];
        setPicked(finalNum);
        setIsRolling(false);
        playArcadeSound('win');
        setHistory((prev) => [finalNum, ...prev]);
      }
    }, 65);
  };

  return (
    <div className="flex flex-col items-center justify-center max-w-md w-full text-center space-y-5 animate-in fade-in">
      {/* Range & No-repeat option */}
      <div className="bg-white/90 dark:bg-slate-900/80 border border-indigo-200/80 dark:border-slate-800 p-4 rounded-2xl w-full space-y-3 shadow-sm">
        <div className="flex items-center gap-3 justify-center text-xs font-semibold">
          <span>เลขที่:</span>
          <input
            type="number"
            value={min}
            onChange={(e) => setMin(Number(e.target.value))}
            className="w-16 bg-slate-50 dark:bg-slate-800 border border-indigo-200 dark:border-slate-700 text-center font-bold p-2 rounded-xl"
          />
          <span>ถึง:</span>
          <input
            type="number"
            value={max}
            onChange={(e) => setMax(Number(e.target.value))}
            className="w-16 bg-slate-50 dark:bg-slate-800 border border-indigo-200 dark:border-slate-700 text-center font-bold p-2 rounded-xl"
          />
        </div>
        <label className="inline-flex items-center gap-2 text-xs font-bold text-indigo-700 dark:text-cyan-300 cursor-pointer">
          <input
            type="checkbox"
            checked={noRepeat}
            onChange={(e) => setNoRepeat(e.target.checked)}
            className="rounded text-indigo-600 h-4 w-4"
          />
          <span>ไม่สุ่มเลขซ้ำเดิม (เหลือ {remainingCount} เลข)</span>
        </label>
      </div>

      {/* 3D Glossy Capsule Ball */}
      <div
        className={`w-56 h-56 rounded-full border-8 border-cyan-300/70 dark:border-indigo-500/50 flex flex-col items-center justify-center relative shadow-[0_22px_50px_rgba(79,70,229,0.28),inset_-10px_-14px_25px_rgba(99,102,241,0.18),inset_10px_14px_25px_rgba(255,255,255,0.95)] bg-gradient-to-br from-white via-sky-100 to-fuchsia-100 dark:from-indigo-800 dark:via-slate-900 dark:to-indigo-950 transition-transform duration-150 ${
          isRolling ? 'scale-105 animate-pulse' : 'animate-float-3d'
        }`}
      >
        <div className="absolute top-5 left-9 w-16 h-7 rounded-full bg-white/75 dark:bg-white/20 rotate-[-25deg] blur-[1px] pointer-events-none" />
        <span className="text-7xl font-black text-indigo-600 dark:text-amber-400 font-mono drop-shadow-sm">
          {picked !== null ? picked : '?'}
        </span>
        <span className="text-xs text-cyan-700 dark:text-indigo-300 mt-1 font-bold">
          {isRolling ? 'กำลังหมุนสุ่ม...' : remainingCount === 0 && noRepeat ? 'สุ่มครบทุกเลขแล้ว!' : 'เลขที่ออก'}
        </span>
      </div>

      <button
        onClick={handleRoll}
        disabled={isRolling || (noRepeat && remainingCount === 0)}
        className="w-full py-4 rounded-2xl bg-gradient-to-r from-cyan-500 via-indigo-500 to-fuchsia-500 hover:opacity-95 text-white font-black text-lg shadow-[0_6px_0_0_rgba(79,70,229,0.35)] active:translate-y-1 active:shadow-none transition-all disabled:opacity-45"
      >
        {isRolling ? '🎲 กำลังหมุนสุ่ม...' : remainingCount === 0 && noRepeat ? 'สุ่มครบแล้ว (กดล้างประวัติ)' : '🎲 สุ่มเลขที่เดี๋ยวนี้!'}
      </button>

      {/* History */}
      {history.length > 0 && (
        <div className="w-full bg-white/90 dark:bg-slate-900/60 p-4 rounded-2xl border border-indigo-200/70 dark:border-slate-800/80 text-left shadow-sm">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-slate-600 dark:text-slate-400">
              เลขที่ออกแล้ว ({history.length}):
            </span>
            <button
              onClick={() => {
                playArcadeSound('click');
                setHistory([]);
                setPicked(null);
              }}
              className="text-[11px] font-bold text-rose-500 hover:underline"
            >
              ล้างประวัติ
            </button>
          </div>
          <div className="flex flex-wrap gap-1.5 max-h-24 overflow-y-auto">
            {history.map((num, i) => (
              <span
                key={i}
                className={`px-2.5 py-1 rounded-lg font-mono font-bold text-xs border ${
                  i === 0
                    ? 'bg-indigo-600 text-white border-indigo-600'
                    : 'bg-indigo-50 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300 border-indigo-200 dark:border-indigo-800'
                }`}
              >
                {num}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

// 3. วงล้อสุ่มชื่อ 3D (3D Wheel of Names)
export function InteractiveWheel() {
  const [namesText, setNamesText] = useState('สมชาย\nสมหญิง\nกัญจนา\nวิชัย\nพรทิพย์\nอารยา\nธีรภัทร\nชลธิชา');
  const [winner, setWinner] = useState<string | null>(null);
  const [isSpinning, setIsSpinning] = useState(false);
  const [rotation, setRotation] = useState(0);
  const [removeWinner, setRemoveWinner] = useState(false);

  const names = namesText.split('\n').map((n) => n.trim()).filter(Boolean);

  const spin = () => {
    if (names.length === 0 || isSpinning) return;
    if (removeWinner && winner) {
      // Remove previous winner cleanly if enabled and not yet removed
    }
    setIsSpinning(true);
    setWinner(null);
    playArcadeSound('click');

    const randomAngle = Math.floor(Math.random() * 360) + 1800;
    const finalRotation = rotation + randomAngle;
    setRotation(finalRotation);

    setTimeout(() => {
      setIsSpinning(false);
      const actualAngle = (360 - (finalRotation % 360)) % 360;
      const index = Math.floor((actualAngle / 360) * names.length);
      const chosen = names[index] || names[0];
      setWinner(chosen);
      playArcadeSound('win');
      if (removeWinner) {
        setNamesText((prev) =>
          prev
            .split('\n')
            .filter((line) => line.trim() !== chosen)
            .join('\n')
        );
      }
    }, 4000);
  };

  const colors = ['#fb7185', '#fb923c', '#facc15', '#34d399', '#22d3ee', '#60a5fa', '#818cf8', '#e879f9'];

  return (
    <div className="flex flex-col lg:flex-row items-center justify-center gap-10 max-w-4xl w-full">
      <ConfettiBurst active={!!winner} />

      {/* 3D Wheel Stage */}
      <div className="relative flex flex-col items-center">
        {/* 3D Pointer */}
        <div className="w-0 h-0 border-l-[16px] border-l-transparent border-r-[16px] border-r-transparent border-t-[32px] border-t-rose-500 z-20 -mb-4 drop-shadow-[0_4px_6px_rgba(0,0,0,0.3)]" />

        <div className="p-2 rounded-full bg-gradient-to-br from-amber-300 via-amber-400 to-orange-500 shadow-[0_22px_50px_rgba(79,70,229,0.28)]">
          <div
            className="w-72 h-72 sm:w-80 sm:h-80 rounded-full border-4 border-white relative overflow-hidden"
            style={{
              transform: `rotate(${rotation}deg)`,
              transition: 'transform 4s cubic-bezier(0.12, 0.88, 0.18, 1)',
            }}
          >
            {names.map((name, i) => {
              const angle = 360 / names.length;
              const bg = colors[i % colors.length];
              return (
                <div
                  key={i}
                  className="absolute w-full h-full flex justify-center items-start pt-4 font-bold text-xs text-white"
                  style={{
                    transform: `rotate(${i * angle}deg)`,
                    transformOrigin: '50% 50%',
                    background: `conic-gradient(from 0deg, ${bg} 0deg, ${bg} ${angle}deg, transparent ${angle}deg)`,
                  }}
                >
                  <span
                    className="drop-shadow-md mt-7 origin-center truncate max-w-[85px]"
                    style={{ transform: `rotate(${angle / 2 - 90}deg)` }}
                  >
                    {name}
                  </span>
                </div>
              );
            })}
            {/* 3D Gloss Hub */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-12 h-12 rounded-full bg-white border-4 border-indigo-500 shadow-lg flex items-center justify-center text-lg">
              ⭐
            </div>
          </div>
        </div>

        <button
          onClick={spin}
          disabled={isSpinning || names.length === 0}
          className="mt-6 px-10 py-3.5 rounded-2xl bg-gradient-to-r from-cyan-500 via-indigo-500 to-fuchsia-500 hover:opacity-95 text-white font-black text-lg shadow-[0_6px_0_0_rgba(79,70,229,0.35)] active:translate-y-1 active:shadow-none transition-all disabled:opacity-50"
        >
          {isSpinning ? '🎡 กำลังหมุน...' : '🎡 หมุนวงล้อ!'}
        </button>

        {winner && (
          <div className="mt-4 px-6 py-3 rounded-2xl bg-emerald-50 dark:bg-emerald-500/20 border-2 border-emerald-400 text-emerald-700 dark:text-emerald-300 font-bold text-lg animate-bounce shadow-lg">
            🎉 ผู้โชคดีคือ: <span className="text-emerald-950 dark:text-white text-2xl font-black">{winner}</span>
          </div>
        )}
      </div>

      {/* Name Input Box */}
      <div className="w-full lg:w-80 bg-white/90 dark:bg-slate-900/80 p-5 rounded-3xl border border-indigo-200/80 dark:border-slate-800 text-left shadow-md space-y-3">
        <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">
          รายชื่อนักเรียน (บรรทัดละ 1 คน):
        </label>
        <textarea
          rows={9}
          value={namesText}
          onChange={(e) => setNamesText(e.target.value)}
          className="w-full p-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-indigo-200 dark:border-slate-700 text-xs font-medium text-slate-800 dark:text-white focus:outline-none focus:border-cyan-400 resize-none"
        />
        <div className="flex items-center justify-between text-[11px] text-slate-500">
          <span>ทั้งหมด: {names.length} คน</span>
          <label className="inline-flex items-center gap-1.5 font-semibold text-indigo-600 dark:text-cyan-300 cursor-pointer">
            <input
              type="checkbox"
              checked={removeWinner}
              onChange={(e) => setRemoveWinner(e.target.checked)}
              className="rounded text-indigo-600 h-3.5 w-3.5"
            />
            <span>ตัดชื่อคนที่ออกแล้ว</span>
          </label>
        </div>
      </div>
    </div>
  );
}

// 4. มังกรพ่นไฟ เครื่องวัดเสียง (3D Classroom Sound Meter)
export function InteractiveDragonMeter() {
  const [isListening, setIsListening] = useState(false);
  const [volume, setVolume] = useState(12);
  const [threshold, setThreshold] = useState(50);
  const [micError, setMicError] = useState<string | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const animFrameRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
      if (audioContextRef.current) audioContextRef.current.close().catch(() => {});
    };
  }, []);

  const startListening = async () => {
    setMicError(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      const ctx = new Ctx();
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 256;
      const source = ctx.createMediaStreamSource(stream);
      source.connect(analyser);

      audioContextRef.current = ctx;
      setIsListening(true);

      const dataArray = new Uint8Array(analyser.frequencyBinCount);
      const update = () => {
        analyser.getByteFrequencyData(dataArray);
        let sum = 0;
        for (let i = 0; i < dataArray.length; i++) sum += dataArray[i];
        const avg = sum / dataArray.length;
        const normalized = Math.min(100, Math.round((avg / 128) * 100));
        setVolume(normalized);
        animFrameRef.current = requestAnimationFrame(update);
      };
      update();
    } catch {
      setMicError('ไม่สามารถเปิดไมโครโฟนได้ กรุณากด "อนุญาต (Allow)" การใช้ไมโครโฟนในเบราว์เซอร์ก่อนครับ');
    }
  };

  const stopListening = () => {
    if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
    if (audioContextRef.current) audioContextRef.current.close().catch(() => {});
    setIsListening(false);
    setVolume(10);
  };

  const isLoud = volume > threshold;

  return (
    <div className="flex flex-col items-center justify-center max-w-lg w-full text-center space-y-6 animate-in fade-in">
      <div className="relative flex flex-col items-center">
        <div
          className={`text-9xl transition-transform duration-200 drop-shadow-[0_14px_24px_rgba(0,0,0,0.2)] ${
            isLoud ? 'scale-125 animate-bounce' : 'animate-float-3d'
          }`}
        >
          {isLoud ? '🐲🔥' : '🐉'}
        </div>

        <span className={`text-2xl font-black mt-3 ${isLoud ? 'text-rose-500 dark:text-rose-400' : 'text-emerald-600 dark:text-emerald-400'}`}>
          {isLoud ? '⚠️ เสียงดังเกินไปแล้ว! มังกรพ่นไฟ!' : '😊 ห้องเรียนเงียบสงบ ดีมากครับ'}
        </span>
      </div>

      {micError && (
        <div className="w-full p-3.5 rounded-2xl bg-rose-50 dark:bg-rose-500/15 border border-rose-300 dark:border-rose-500/40 text-rose-700 dark:text-rose-300 text-xs font-bold flex items-center gap-2 text-left">
          <AlertTriangle className="h-4 w-4 shrink-0" />
          <span>{micError}</span>
        </div>
      )}

      {/* 3D Volume Bar */}
      <div className="w-full bg-white/90 dark:bg-slate-900 p-6 rounded-3xl border border-indigo-200/80 dark:border-slate-800 space-y-4 shadow-md">
        <div className="flex justify-between text-xs font-bold text-slate-600 dark:text-slate-400">
          <span>ระดับเสียง: {volume}%</span>
          <span>เกณฑ์เตือน: {threshold}%</span>
        </div>
        <div className="w-full h-8 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden p-1 border border-slate-200 dark:border-slate-700 shadow-inner">
          <div
            className={`h-full rounded-full transition-all duration-100 ${
              isLoud ? 'bg-gradient-to-r from-amber-500 to-rose-600' : 'bg-gradient-to-r from-emerald-400 to-cyan-500'
            }`}
            style={{ width: `${volume}%` }}
          />
        </div>
        <div className="flex items-center gap-3 text-xs pt-1">
          <span className="font-bold text-slate-500 shrink-0">ปรับความไว:</span>
          <input
            type="range"
            min={20}
            max={90}
            value={threshold}
            onChange={(e) => setThreshold(Number(e.target.value))}
            className="w-full accent-indigo-600 cursor-pointer"
          />
        </div>
      </div>

      <button
        onClick={isListening ? stopListening : startListening}
        className={`px-8 py-3.5 rounded-2xl font-bold text-base shadow-[0_6px_0_0_rgba(0,0,0,0.18)] active:translate-y-1 active:shadow-none transition-all flex items-center gap-2 text-white ${
          isListening ? 'bg-rose-500 hover:bg-rose-600' : 'bg-gradient-to-r from-cyan-500 via-indigo-500 to-fuchsia-500'
        }`}
      >
        {isListening ? <VolumeX className="h-5 w-5" /> : <Volume2 className="h-5 w-5" />}
        <span>{isListening ? 'ปิดตรวจจับเสียง' : '🎤 เปิดไมโครโฟนตรวจจับเสียง'}</span>
      </button>
    </div>
  );
}

// 5. ไม้ไอติมสุ่มชื่อ 3D (3D Popsicle Picker)
export function InteractivePopsicle() {
  const [namesText, setNamesText] = useState('เด็กชายกิตติศักดิ์\nเด็กหญิงณิชารีย์\nเด็กชายธนากร\nเด็กหญิงวรรณษา\nเด็กชายปิยวัฒน์\nเด็กหญิงศิริพร');
  const [drawn, setDrawn] = useState<string | null>(null);
  const [usedNames, setUsedNames] = useState<string[]>([]);
  const [noRepeat, setNoRepeat] = useState(true);
  const [isShaking, setIsShaking] = useState(false);

  const allNames = namesText.split('\n').map((n) => n.trim()).filter(Boolean);
  const availableNames = noRepeat ? allNames.filter((n) => !usedNames.includes(n)) : allNames;

  const drawOne = () => {
    if (availableNames.length === 0 || isShaking) return;
    setIsShaking(true);
    playArcadeSound('click');
    setTimeout(() => {
      const rand = availableNames[Math.floor(Math.random() * availableNames.length)];
      setDrawn(rand);
      if (noRepeat) setUsedNames((prev) => [...prev, rand]);
      setIsShaking(false);
      playArcadeSound('win');
    }, 350);
  };

  return (
    <div className="flex flex-col items-center justify-center max-w-md w-full text-center space-y-5 animate-in fade-in">
      <ConfettiBurst active={!!drawn && !isShaking} />

      <div className={`text-8xl select-none drop-shadow-xl transition-transform ${isShaking ? 'scale-110 rotate-12' : 'animate-float-3d'}`}>
        🍧
      </div>

      {drawn && (
        <div className="p-6 rounded-3xl bg-gradient-to-r from-cyan-500 via-indigo-500 to-fuchsia-500 text-white shadow-[0_14px_32px_rgba(79,70,229,0.3)] border-4 border-white/60 w-full animate-in zoom-in-50">
          <span className="text-xs uppercase tracking-widest text-cyan-100 block mb-1 font-bold">
            ✨ ไม้ไอติมที่หยิบได้:
          </span>
          <span className="text-2xl sm:text-3xl font-black drop-shadow">{drawn}</span>
        </div>
      )}

      <button
        onClick={drawOne}
        disabled={availableNames.length === 0 || isShaking}
        className="w-full py-4 rounded-2xl bg-gradient-to-r from-amber-400 to-orange-500 hover:opacity-95 text-white font-black text-lg shadow-[0_6px_0_0_rgba(180,83,9,0.4)] active:translate-y-1 active:shadow-none transition-all disabled:opacity-45"
      >
        {availableNames.length === 0 ? 'หยิบครบทุกคนแล้ว!' : `✨ สุ่มหยิบไม้ไอติม (${availableNames.length} อัน)`}
      </button>

      <div className="w-full bg-white/90 dark:bg-slate-900/80 p-4 rounded-2xl border border-indigo-200/80 dark:border-slate-800 text-left space-y-2 shadow-sm">
        <div className="flex items-center justify-between text-xs">
          <label className="inline-flex items-center gap-1.5 font-bold text-indigo-600 dark:text-cyan-300 cursor-pointer">
            <input
              type="checkbox"
              checked={noRepeat}
              onChange={(e) => setNoRepeat(e.target.checked)}
              className="rounded text-indigo-600 h-4 w-4"
            />
            <span>ไม่ซ้ำคนเดิม</span>
          </label>
          {usedNames.length > 0 && (
            <button
              onClick={() => {
                setUsedNames([]);
                setDrawn(null);
              }}
              className="font-bold text-rose-500 hover:underline"
            >
              ใส่ไม้กลับกระบอก ({usedNames.length})
            </button>
          )}
        </div>
        <textarea
          value={namesText}
          onChange={(e) => setNamesText(e.target.value)}
          rows={4}
          className="w-full bg-slate-50 dark:bg-slate-800 border border-indigo-200 dark:border-slate-700 rounded-xl p-3 text-xs text-slate-700 dark:text-slate-300 focus:outline-none focus:border-cyan-400"
          placeholder="รายชื่อนักเรียน (1 คนต่อ 1 บรรทัด)"
        />
      </div>
    </div>
  );
}

// 6. แข่งขันวิ่งคาปิบารา 3D (3D Race Timer)
export function InteractiveRaceTimer() {
  const [positions, setPositions] = useState([0, 0, 0, 0]);
  const [isRacing, setIsRacing] = useState(false);
  const [winner, setWinner] = useState<number | null>(null);
  const [speedMode, setSpeedMode] = useState<'fast' | 'normal' | 'long'>('normal');
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const racers = [
    { name: 'คาปิบารา 1', icon: '🐹', color: 'from-amber-400 to-orange-500' },
    { name: 'เป็ดน้อย 2', icon: '🦆', color: 'from-cyan-400 to-sky-500' },
    { name: 'เต่าซ่า 3', icon: '🐢', color: 'from-emerald-400 to-teal-500' },
    { name: 'กระต่าย 4', icon: '🐇', color: 'from-pink-400 to-rose-500' },
  ];

  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, []);

  const startRace = () => {
    if (timerRef.current) clearInterval(timerRef.current);
    setPositions([0, 0, 0, 0]);
    setWinner(null);
    setIsRacing(true);
    playArcadeSound('click');

    const stepMax = speedMode === 'fast' ? 9 : speedMode === 'long' ? 3 : 6;

    timerRef.current = setInterval(() => {
      setPositions((prev) => {
        const next = prev.map((p) => p + Math.floor(Math.random() * stepMax) + 1);
        const winIdx = next.findIndex((p) => p >= 88);
        if (winIdx !== -1) {
          if (timerRef.current) clearInterval(timerRef.current);
          setIsRacing(false);
          setWinner(winIdx);
          playArcadeSound('win');
        }
        return next;
      });
    }, 100);
  };

  return (
    <div className="flex flex-col items-center justify-center max-w-2xl w-full text-center space-y-5 animate-in fade-in">
      <ConfettiBurst active={winner !== null} />

      <div className="flex flex-wrap items-center justify-between w-full gap-2">
        <h3 className="text-xl font-black text-amber-600 dark:text-amber-400">🏁 เกมแข่งขันวิ่ง 3D</h3>
        <div className="flex items-center gap-1.5 text-xs bg-white/90 dark:bg-slate-900 p-1 rounded-xl border border-indigo-200 dark:border-slate-700">
          {(['fast', 'normal', 'long'] as const).map((mode) => (
            <button
              key={mode}
              disabled={isRacing}
              onClick={() => setSpeedMode(mode)}
              className={`px-3 py-1 rounded-lg font-bold transition ${
                speedMode === mode ? 'bg-indigo-600 text-white' : 'text-slate-500 hover:text-indigo-600'
              }`}
            >
              {mode === 'fast' ? 'เร็ว' : mode === 'normal' ? 'ปกติ' : 'ลุ้นยาว'}
            </button>
          ))}
        </div>
      </div>

      <div className="w-full bg-white/95 dark:bg-slate-900/90 p-5 rounded-3xl border border-indigo-200/80 dark:border-slate-800 space-y-3.5 text-left shadow-lg">
        {racers.map((racer, i) => (
          <div key={i} className="relative h-14 bg-sky-50 dark:bg-slate-800 rounded-2xl overflow-hidden border border-indigo-100 dark:border-slate-700 flex items-center px-4 shadow-inner">
            <div
              className={`absolute left-0 top-0 bottom-0 bg-gradient-to-r ${racer.color} opacity-20 transition-all duration-100`}
              style={{ width: `${Math.min(100, positions[i] + 8)}%` }}
            />
            <span className="text-xs font-bold text-slate-700 dark:text-slate-300 z-10 w-28 truncate">{racer.name}</span>
            <div
              className="absolute text-3xl transition-all duration-100 ease-linear drop-shadow z-10"
              style={{ left: `${Math.min(86, Math.max(12, positions[i]))}%` }}
            >
              {racer.icon}
            </div>
            <span className="ml-auto text-xl z-0 opacity-60">🏁</span>
          </div>
        ))}
      </div>

      {winner !== null && (
        <div className="p-4 rounded-2xl bg-amber-50 dark:bg-amber-500/20 border-2 border-amber-400 text-amber-800 dark:text-amber-300 font-bold text-lg animate-bounce shadow-md">
          🏆 ผู้ชนะคือ: <span className="text-amber-950 dark:text-white text-2xl font-black">{racers[winner].name} {racers[winner].icon}</span>!
        </div>
      )}

      <button
        onClick={startRace}
        disabled={isRacing}
        className="px-10 py-3.5 rounded-2xl bg-gradient-to-r from-cyan-500 via-indigo-500 to-fuchsia-500 hover:opacity-95 text-white font-black text-lg shadow-[0_6px_0_0_rgba(79,70,229,0.35)] active:translate-y-1 active:shadow-none transition-all disabled:opacity-50"
      >
        {isRacing ? 'กำลังวิ่งแข่ง...' : '🚩 ปล่อยตัวนักวิ่ง!'}
      </button>
    </div>
  );
}

// 7. จัดกลุ่มนักเรียน 3D (Student Group Sorter)
export function InteractiveGroupSorter() {
  const [namesText, setNamesText] = useState('กัญจนา\nสมชาย\nสมหญิง\nศิริพร\nวิชัย\nพรทิพย์\nปิยวัฒน์\nชลธิชา\nธีรภัทร\nอนันต์\nสุชาติ\nพัชรา');
  const [numGroups, setNumGroups] = useState(3);
  const [groups, setGroups] = useState<string[][]>([]);
  const [copied, setCopied] = useState(false);

  const makeGroups = () => {
    playArcadeSound('win');
    const list = namesText.split('\n').map((n) => n.trim()).filter(Boolean);
    const shuffled = [...list].sort(() => Math.random() - 0.5);
    const res: string[][] = Array.from({ length: numGroups }, () => []);
    shuffled.forEach((name, i) => {
      res[i % numGroups].push(name);
    });
    setGroups(res);
  };

  const copyGroups = () => {
    if (groups.length === 0) return;
    const text = groups
      .map((g, i) => `กลุ่มที่ ${i + 1} (${g.length} คน):\n` + g.map((n, j) => `${j + 1}. ${n}`).join('\n'))
      .join('\n\n');
    navigator.clipboard.writeText(text).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  const groupAccents = [
    'border-cyan-300/80 dark:border-cyan-500/40',
    'border-violet-300/80 dark:border-violet-500/40',
    'border-pink-300/80 dark:border-pink-500/40',
    'border-emerald-300/80 dark:border-emerald-500/40',
  ];

  return (
    <div className="flex flex-col lg:flex-row gap-6 max-w-4xl w-full text-center">
      <div className="w-full lg:w-72 bg-white/90 dark:bg-slate-900/80 p-5 rounded-3xl border border-indigo-200/80 dark:border-slate-800 text-left space-y-4 shadow-md shrink-0">
        <div>
          <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-2">รายชื่อนักเรียน:</label>
          <textarea
            rows={8}
            value={namesText}
            onChange={(e) => setNamesText(e.target.value)}
            className="w-full p-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-indigo-200 dark:border-slate-700 text-xs font-medium text-slate-800 dark:text-white focus:outline-none focus:border-cyan-400 resize-none"
          />
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">จำนวนกลุ่มที่ต้องการ:</label>
          <select
            value={numGroups}
            onChange={(e) => setNumGroups(Number(e.target.value))}
            className="w-full p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-indigo-200 dark:border-slate-700 text-xs font-bold text-slate-800 dark:text-white"
          >
            {[2, 3, 4, 5, 6, 8].map((g) => (
              <option key={g} value={g}>{g} กลุ่ม</option>
            ))}
          </select>
        </div>

        <button
          onClick={makeGroups}
          className="w-full py-3 rounded-xl bg-gradient-to-r from-cyan-500 via-indigo-500 to-fuchsia-500 hover:opacity-95 font-bold text-sm text-white shadow-[0_4px_0_0_rgba(79,70,229,0.3)] active:translate-y-0.5 transition"
        >
          ✨ สุ่มแบ่งกลุ่ม
        </button>

        {groups.length > 0 && (
          <button
            onClick={copyGroups}
            className="w-full py-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-700 dark:text-slate-200 font-bold text-xs flex items-center justify-center gap-1.5 transition"
          >
            {copied ? <Check className="h-3.5 w-3.5 text-emerald-500" /> : <Copy className="h-3.5 w-3.5" />}
            <span>{copied ? 'คัดลอกรายชื่อกลุ่มแล้ว!' : 'คัดลอกส่งแชทห้องเรียน'}</span>
          </button>
        )}
      </div>

      {/* Result Groups */}
      <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 gap-4 content-start">
        {groups.length === 0 ? (
          <div className="col-span-full bg-white/75 dark:bg-slate-900/60 p-10 rounded-3xl border border-dashed border-indigo-300 dark:border-slate-700 flex flex-col items-center justify-center text-slate-400">
            <Sparkles className="h-8 w-8 mb-2 text-indigo-400" />
            <span className="text-sm font-bold">กด "สุ่มแบ่งกลุ่ม" ด้านซ้ายเพื่อจัดกลุ่มนักเรียนทันที</span>
          </div>
        ) : (
          groups.map((group, idx) => (
            <div
              key={idx}
              className={`bg-white/95 dark:bg-slate-900/85 p-5 rounded-3xl border-2 border-b-4 text-left space-y-2 shadow-md ${groupAccents[idx % groupAccents.length]}`}
            >
              <h4 className="font-black text-indigo-600 dark:text-cyan-400 text-sm flex items-center justify-between">
                <span>กลุ่มที่ {idx + 1}</span>
                <span className="text-xs text-slate-500">({group.length} คน)</span>
              </h4>
              <ul className="divide-y divide-slate-100 dark:divide-slate-800 text-xs text-slate-700 dark:text-slate-200">
                {group.map((name, i) => (
                  <li key={i} className="py-1.5 flex items-center gap-2">
                    <span className="w-5 h-5 rounded-full bg-indigo-100 dark:bg-indigo-600/30 text-indigo-700 dark:text-indigo-300 flex items-center justify-center text-[10px] font-bold">
                      {i + 1}
                    </span>
                    <span className="font-medium">{name}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

// 8. ป้ายคะแนนดิจิทัล 3D (3D Digital Scoreboard)
export function InteractiveScoreboard() {
  const [homeName, setHomeName] = useState('ทีมสีฟ้า');
  const [awayName, setAwayName] = useState('ทีมสีแดง');
  const [homeScore, setHomeScore] = useState(0);
  const [awayScore, setAwayScore] = useState(0);
  const [period, setPeriod] = useState(1);

  return (
    <div className="flex flex-col items-center justify-center max-w-2xl w-full text-center space-y-6 animate-in fade-in">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 w-full">
        {/* Home */}
        <div className="bg-white/95 dark:bg-slate-900 p-6 rounded-3xl border-2 border-cyan-300/80 dark:border-indigo-500/40 border-b-[6px] shadow-xl flex flex-col items-center">
          <input
            type="text"
            value={homeName}
            onChange={(e) => setHomeName(e.target.value)}
            className="text-sm font-black text-cyan-600 dark:text-indigo-400 uppercase tracking-wider mb-1 text-center bg-transparent border-b border-transparent focus:border-cyan-400 focus:outline-none"
          />
          <span className="font-mono text-7xl sm:text-8xl font-black text-slate-800 dark:text-white my-3 drop-shadow-sm">
            {homeScore}
          </span>
          <div className="flex gap-2">
            <button
              onClick={() => {
                playArcadeSound('click');
                setHomeScore((s) => Math.max(0, s - 1));
              }}
              className="w-12 h-12 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-700 dark:text-slate-300 font-bold text-xl flex items-center justify-center border-b-4 border-slate-300 dark:border-slate-700 active:translate-y-0.5"
            >
              -
            </button>
            <button
              onClick={() => {
                playArcadeSound('buzz');
                setHomeScore((s) => s + 1);
              }}
              className="w-16 h-12 rounded-xl bg-cyan-500 hover:bg-cyan-600 text-white font-bold text-2xl flex items-center justify-center shadow-lg border-b-4 border-cyan-700 active:translate-y-0.5"
            >
              +1
            </button>
            <button
              onClick={() => {
                playArcadeSound('win');
                setHomeScore((s) => s + 2);
              }}
              className="w-12 h-12 rounded-xl bg-indigo-500 hover:bg-indigo-600 text-white font-bold text-sm flex items-center justify-center border-b-4 border-indigo-700 active:translate-y-0.5"
            >
              +2
            </button>
          </div>
        </div>

        {/* Away */}
        <div className="bg-white/95 dark:bg-slate-900 p-6 rounded-3xl border-2 border-rose-300/80 dark:border-rose-500/40 border-b-[6px] shadow-xl flex flex-col items-center">
          <input
            type="text"
            value={awayName}
            onChange={(e) => setAwayName(e.target.value)}
            className="text-sm font-black text-rose-500 dark:text-rose-400 uppercase tracking-wider mb-1 text-center bg-transparent border-b border-transparent focus:border-rose-400 focus:outline-none"
          />
          <span className="font-mono text-7xl sm:text-8xl font-black text-slate-800 dark:text-white my-3 drop-shadow-sm">
            {awayScore}
          </span>
          <div className="flex gap-2">
            <button
              onClick={() => {
                playArcadeSound('click');
                setAwayScore((s) => Math.max(0, s - 1));
              }}
              className="w-12 h-12 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-700 dark:text-slate-300 font-bold text-xl flex items-center justify-center border-b-4 border-slate-300 dark:border-slate-700 active:translate-y-0.5"
            >
              -
            </button>
            <button
              onClick={() => {
                playArcadeSound('buzz');
                setAwayScore((s) => s + 1);
              }}
              className="w-16 h-12 rounded-xl bg-rose-500 hover:bg-rose-600 text-white font-bold text-2xl flex items-center justify-center shadow-lg border-b-4 border-rose-700 active:translate-y-0.5"
            >
              +1
            </button>
            <button
              onClick={() => {
                playArcadeSound('win');
                setAwayScore((s) => s + 2);
              }}
              className="w-12 h-12 rounded-xl bg-pink-500 hover:bg-pink-600 text-white font-bold text-sm flex items-center justify-center border-b-4 border-pink-700 active:translate-y-0.5"
            >
              +2
            </button>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-4">
        <div className="flex items-center gap-2 bg-white/90 dark:bg-slate-900 border border-amber-300/80 dark:border-slate-700 px-4 py-2 rounded-xl shadow-sm">
          <span className="text-amber-600 dark:text-amber-400 font-bold text-xs">รอบที่ (ROUND): {period}</span>
          <button
            onClick={() => {
              playArcadeSound('click');
              setPeriod((p) => (p >= 4 ? 1 : p + 1));
            }}
            className="px-2.5 py-1 bg-amber-400 hover:bg-amber-500 text-slate-900 font-bold rounded-lg text-xs"
          >
            เปลี่ยนรอบ
          </button>
        </div>

        <button
          onClick={() => {
            playArcadeSound('click');
            setHomeScore(0);
            setAwayScore(0);
            setPeriod(1);
          }}
          className="px-6 py-2.5 rounded-xl bg-white dark:bg-slate-800 hover:bg-slate-100 border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-700 dark:text-slate-300 transition shadow-sm"
        >
          รีเซ็ตทั้งหมด
        </button>
      </div>
    </div>
  );
}
