import React, { useState, useRef } from 'react';
import { ExternalLink, Lock, Copy, Gamepad2, Play, Sparkles } from 'lucide-react';
import { ArcadeLink } from '../types';

interface ArcadeCardProps {
  link: ArcadeLink;
  onOpen: (link: ArcadeLink) => void;
}

function getBadgeStyle(badge: string): string {
  const lower = badge.toLowerCase();
  if (badge.includes('ยอดนิยม') || lower.includes('hot')) {
    return 'bg-gradient-to-r from-rose-500 to-pink-500 text-white border-rose-300/60';
  }
  if (badge.includes('มาใหม่') || lower.includes('new') || badge.includes('3d')) {
    return 'bg-gradient-to-r from-violet-500 to-fuchsia-500 text-white border-violet-300/60';
  }
  if (badge.includes('แนะนำ')) {
    return 'bg-gradient-to-r from-amber-400 to-orange-500 text-white border-amber-300/60';
  }
  if (badge.includes('ประถม')) {
    return 'bg-gradient-to-r from-emerald-400 to-teal-500 text-white border-emerald-300/60';
  }
  if (badge.includes('ม.ต้น')) {
    return 'bg-gradient-to-r from-cyan-500 to-sky-500 text-white border-cyan-300/60';
  }
  if (badge.includes('ม.ปลาย')) {
    return 'bg-gradient-to-r from-indigo-500 to-violet-600 text-white border-indigo-300/60';
  }
  return 'bg-white/95 dark:bg-slate-900/90 text-indigo-600 dark:text-indigo-300 border-indigo-200 dark:border-indigo-500/30';
}

export const ArcadeCard: React.FC<ArcadeCardProps> = ({ link, onOpen }) => {
  const isLocked = link.access === 'ล็อก PIN';
  const cardRef = useRef<HTMLDivElement | null>(null);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, gx: 50, gy: 50, active: false });

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width;
    const y = (e.clientY - rect.top) / rect.height;
    const rx = (0.5 - y) * 9;
    const ry = (x - 0.5) * 9;
    setTilt({ rx, ry, gx: x * 100, gy: y * 100, active: true });
  };

  const handleMouseLeave = () => {
    setTilt({ rx: 0, ry: 0, gx: 50, gy: 50, active: false });
  };

  return (
    <div
      ref={cardRef}
      onClick={() => onOpen(link)}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{
        transform: tilt.active
          ? `perspective(1000px) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg) translateY(-6px)`
          : 'perspective(1000px) rotateX(0deg) rotateY(0deg) translateY(0px)',
        transition: tilt.active ? 'transform 0.08s ease-out, box-shadow 0.25s ease' : 'transform 0.35s cubic-bezier(0.22, 1, 0.36, 1), box-shadow 0.35s ease',
      }}
      className="glass-card rounded-3xl flex flex-col group cursor-pointer relative overflow-hidden h-full text-left border-b-4 border-b-indigo-200/70 dark:border-b-slate-900"
    >
      {/* Dynamic 3D Specular Gloss Glare */}
      <div
        className="pointer-events-none absolute inset-0 z-20 opacity-0 group-hover:opacity-100 transition-opacity duration-300"
        style={{
          background: `radial-gradient(circle at ${tilt.gx}% ${tilt.gy}%, rgba(255,255,255,0.45) 0%, rgba(255,255,255,0.08) 38%, transparent 70%)`,
        }}
      />

      {/* Cover Image Area */}
      {link.coverImage ? (
        <div className="h-44 w-full overflow-hidden relative shrink-0 bg-gradient-to-br from-sky-50 via-white to-fuchsia-50/70 dark:from-slate-800/90 dark:via-slate-900 dark:to-indigo-950/80 flex items-center justify-center p-2.5 rounded-t-3xl border-b border-indigo-100/70 dark:border-slate-700/40">
          <img
            src={link.coverImage}
            alt={link.name}
            className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-500 drop-shadow-[0_10px_14px_rgba(79,70,229,0.16)]"
            loading="lazy"
          />

          {/* Top Left Indicator (Open in new icon) & Badge */}
          <div className="absolute top-3 left-3 flex items-center gap-1.5 z-10">
            <span className="flex h-7 w-7 items-center justify-center rounded-xl bg-white/90 dark:bg-slate-900/75 backdrop-blur-md text-slate-500 dark:text-slate-300 group-hover:text-cyan-600 dark:group-hover:text-cyan-300 border border-slate-200/80 dark:border-white/10 shadow-sm transition-colors">
              {link.target === '_blank' ? (
                <ExternalLink className="h-3.5 w-3.5" />
              ) : (
                <Sparkles className="h-3.5 w-3.5 text-indigo-500 dark:text-cyan-400" />
              )}
            </span>

            {link.badge && (
              <span
                className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold shadow-sm backdrop-blur-md border ${getBadgeStyle(link.badge)}`}
              >
                {link.badge}
              </span>
            )}
          </div>

          {/* Top Right Locked Indicator */}
          {isLocked && (
            <div className="absolute top-3 right-3 z-10">
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-gradient-to-r from-amber-400 to-orange-500 text-white shadow-md backdrop-blur-md border border-white/40">
                <Lock className="h-3.5 w-3.5" />
              </span>
            </div>
          )}
        </div>
      ) : (
        <div className="p-5 pb-2 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-cyan-400/20 via-indigo-400/20 to-fuchsia-400/20 border border-cyan-300/60 dark:border-indigo-500/30 flex items-center justify-center text-indigo-600 dark:text-cyan-400 group-hover:scale-105 transition-transform shadow-sm">
              <Gamepad2 className="h-7 w-7" />
            </div>
            {link.badge && (
              <span
                className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold shadow-sm border ${getBadgeStyle(link.badge)}`}
              >
                {link.badge}
              </span>
            )}
          </div>
          {isLocked && (
            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-gradient-to-r from-amber-400 to-orange-500 text-white shadow-md">
              <Lock className="h-3.5 w-3.5" />
            </span>
          )}
        </div>
      )}

      {/* Content Area */}
      <div className="p-5 pt-3.5 flex flex-col flex-grow relative z-10">
        <div className="text-cyan-600 dark:text-cyan-400 text-[11px] font-bold tracking-wider uppercase mb-1">
          {link.category}
        </div>
        <h3 className="text-base font-bold text-slate-800 dark:text-white mb-1.5 group-hover:text-indigo-600 dark:group-hover:text-cyan-300 transition-colors line-clamp-1">
          {link.name}
        </h3>
        <p className="text-slate-500 dark:text-slate-400 text-xs mb-4 line-clamp-2 leading-relaxed flex-grow">
          {link.desc || 'ระบบสื่อการสอนอิเล็กทรอนิกส์'}
        </p>

        {/* Action Button: 3D Tactile Pastel Neon Pill */}
        <div className="mt-auto pt-3 border-t border-slate-100 dark:border-slate-700/40 flex gap-2 w-full">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onOpen(link);
            }}
            className={`flex-1 border font-bold py-2.5 px-4 rounded-full transition-all duration-200 flex items-center justify-center gap-1.5 text-xs shadow-[0_3px_0_0_rgba(99,102,241,0.18)] active:translate-y-0.5 active:shadow-none ${
              isLocked
                ? 'bg-amber-50 dark:bg-amber-500/20 text-amber-700 dark:text-amber-300 hover:bg-gradient-to-r hover:from-amber-400 hover:to-orange-500 hover:text-white border-amber-200 dark:border-amber-500/30 hover:border-transparent'
                : 'bg-gradient-to-r from-sky-50 via-indigo-50 to-fuchsia-50 dark:from-slate-800 dark:to-slate-900 text-indigo-700 dark:text-slate-200 border-indigo-200/80 dark:border-slate-700/80 hover:from-cyan-500 hover:via-indigo-500 hover:to-fuchsia-500 hover:text-white hover:border-transparent hover:shadow-[0_6px_18px_rgba(34,211,238,0.28)]'
            }`}
          >
            {isLocked ? <Lock className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5 fill-current" />}
            <span>{isLocked ? 'ล็อกรหัสผ่าน' : 'เข้าใช้งาน'}</span>
          </button>

          {link.copyUrl && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                window.open(link.copyUrl, '_blank', 'noopener,noreferrer');
              }}
              className="border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800/80 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 hover:text-slate-900 dark:hover:text-white font-bold py-2.5 px-3 rounded-full transition-all text-xs flex items-center gap-1"
              title="ทำสำเนา"
            >
              <Copy className="h-3 w-3" />
              <span>สำเนา</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
