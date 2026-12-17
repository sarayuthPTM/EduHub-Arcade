import React, { useState } from 'react';
import { Lock, X, AlertCircle } from 'lucide-react';

interface PinLockModalProps {
  isOpen: boolean;
  onClose: () => void;
  correctPin: string;
  itemTitle: string;
  onSuccess: () => void;
}

export const PinLockModal: React.FC<PinLockModalProps> = ({
  isOpen,
  onClose,
  correctPin,
  itemTitle,
  onSuccess,
}) => {
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (pin.trim() === (correctPin || '9999').trim()) {
      setError('');
      setPin('');
      onSuccess();
    } else {
      setError('รหัส PIN ไม่ถูกต้อง!');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/45 dark:bg-slate-950/80 backdrop-blur-md">
      <div className="relative w-full max-w-sm rounded-3xl border border-amber-200/80 dark:border-slate-700/80 bg-white/95 dark:bg-slate-900 p-6 text-slate-800 dark:text-white shadow-2xl">
        <button
          onClick={onClose}
          className="absolute right-4 top-4 rounded-xl p-1 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-700 dark:hover:text-white transition"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="flex flex-col items-center text-center">
          <div className="w-14 h-14 rounded-2xl bg-amber-100 dark:bg-amber-500/20 text-amber-600 dark:text-amber-400 border border-amber-300/60 dark:border-amber-500/30 flex items-center justify-center mb-4">
            <Lock className="h-7 w-7" />
          </div>

          <h3 className="text-xl font-bold mb-1">ระบบถูกล็อก</h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mb-2 max-w-[240px] truncate">{itemTitle}</p>
          <span className="text-[11px] text-amber-700 dark:text-amber-400/80 bg-amber-50 dark:bg-amber-500/10 px-3 py-1 rounded-full mb-5 border border-amber-200 dark:border-amber-500/20 font-medium">
            กรุณาใส่รหัส PIN เพื่อเข้าใช้งาน (User PIN)
          </span>

          <form onSubmit={handleSubmit} className="w-full space-y-4">
            <input
              type="password"
              inputMode="numeric"
              maxLength={6}
              value={pin}
              onChange={(e) => {
                setPin(e.target.value);
                if (error) setError('');
              }}
              autoFocus
              placeholder="••••"
              className="w-full rounded-2xl border border-indigo-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/90 px-4 py-3 text-center text-2xl font-bold tracking-[0.4em] text-slate-800 dark:text-white focus:border-cyan-400 dark:focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-cyan-400/25 dark:focus:ring-indigo-500 transition"
            />

            {error && (
              <div className="flex items-center justify-center gap-1.5 text-xs text-rose-500 dark:text-rose-400 font-semibold">
                <AlertCircle className="h-3.5 w-3.5" />
                <span>{error}</span>
              </div>
            )}

            <div className="flex gap-2 pt-2">
              <button
                type="button"
                onClick={onClose}
                className="flex-1 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 py-2.5 text-xs font-bold text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 transition"
              >
                ยกเลิก
              </button>
              <button
                type="submit"
                className="flex-1 rounded-xl bg-gradient-to-r from-cyan-500 via-indigo-500 to-fuchsia-500 hover:opacity-95 py-2.5 text-xs font-bold text-white shadow-lg shadow-indigo-500/25 transition"
              >
                ปลดล็อก
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};
