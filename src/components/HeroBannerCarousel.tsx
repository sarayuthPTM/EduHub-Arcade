import React, { useState, useEffect, useRef } from 'react';
import { ChevronLeft, ChevronRight, ExternalLink, Sparkles } from 'lucide-react';
import { BannerItem } from '../types';

interface HeroBannerCarouselProps {
  banners?: BannerItem[];
}

export const HeroBannerCarousel: React.FC<HeroBannerCarouselProps> = ({ banners }) => {
  const activeBanners = (banners || []).filter((b) => b.active !== false && b.imageUrl);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isHovered, setIsHovered] = useState(false);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    if (activeBanners.length <= 1 || isHovered) return;

    timerRef.current = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % activeBanners.length);
    }, 5500);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [activeBanners.length, isHovered]);

  if (activeBanners.length === 0) return null;

  const handlePrev = (e: React.MouseEvent) => {
    e.stopPropagation();
    setCurrentIndex((prev) => (prev - 1 + activeBanners.length) % activeBanners.length);
  };

  const handleNext = (e: React.MouseEvent) => {
    e.stopPropagation();
    setCurrentIndex((prev) => (prev + 1) % activeBanners.length);
  };

  const currentBanner = activeBanners[currentIndex] || activeBanners[0];

  const handleBannerClick = () => {
    if (currentBanner.linkUrl && currentBanner.linkUrl.trim()) {
      const url = currentBanner.linkUrl.trim();
      const targetUrl = /^(https?:\/\/|\/|#)/i.test(url) ? url : `https://${url}`;
      window.open(targetUrl, '_blank', 'noopener,noreferrer');
    }
  };

  return (
    <div
      className="relative mb-8 overflow-hidden rounded-3xl border-2 border-white/90 dark:border-slate-700/60 shadow-[0_14px_40px_rgba(99,102,241,0.14)] dark:shadow-2xl group bg-gradient-to-br from-sky-100 via-indigo-50 to-pink-100 dark:bg-slate-900 select-none transition-all duration-300"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onClick={handleBannerClick}
      style={{ cursor: currentBanner.linkUrl ? 'pointer' : 'default' }}
    >
      {/* Banner Slide Container */}
      <div className="relative h-44 sm:h-60 md:h-72 lg:h-80 w-full overflow-hidden">
        {activeBanners.map((banner, index) => {
          const isActive = index === currentIndex;
          return (
            <div
              key={banner.id}
              className={`absolute inset-0 transition-opacity duration-700 ease-in-out ${
                isActive ? 'opacity-100 z-10' : 'opacity-0 z-0 pointer-events-none'
              }`}
            >
              {/* Background Image */}
              <img
                src={banner.imageUrl}
                alt={banner.title}
                className="h-full w-full object-cover object-center transform scale-100 group-hover:scale-105 transition-transform duration-1000 ease-out"
              />

              {/* Balanced Gradient Overlays for Bright Photo + Clear Readability */}
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/75 via-slate-900/20 to-transparent" />
              <div className="absolute inset-0 bg-gradient-to-r from-slate-950/60 via-transparent to-transparent" />

              {/* Text & Content Overlay */}
              <div className="absolute bottom-0 left-0 right-0 p-5 sm:p-8 flex flex-col justify-end">
                <div className="max-w-2xl space-y-1.5 sm:space-y-2 animate-in fade-in slide-in-from-bottom-3 duration-500">
                  <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-gradient-to-r from-cyan-500/90 via-indigo-500/90 to-fuchsia-500/90 backdrop-blur-md text-[11px] font-bold text-white border border-white/30 shadow-md w-fit">
                    <Sparkles className="h-3 w-3 text-amber-200" />
                    <span>ประชาสัมพันธ์พิเศษ</span>
                  </div>

                  <h3 className="text-lg sm:text-2xl md:text-3xl font-black text-white tracking-tight drop-shadow-md">
                    {banner.title}
                  </h3>

                  {banner.subtitle && (
                    <p className="text-xs sm:text-sm md:text-base text-slate-100 line-clamp-2 drop-shadow">
                      {banner.subtitle}
                    </p>
                  )}

                  {banner.linkUrl && (
                    <div className="pt-1">
                      <span className="inline-flex items-center gap-1.5 text-[11px] sm:text-xs font-bold text-cyan-200 hover:text-white transition">
                        <span>คลิกเพื่อดูรายละเอียดเพิ่มเติม</span>
                        <ExternalLink className="h-3.5 w-3.5" />
                      </span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Navigation Arrows (if > 1 banners) */}
      {activeBanners.length > 1 && (
        <>
          <button
            type="button"
            onClick={handlePrev}
            className="absolute left-3 top-1/2 -translate-y-1/2 z-20 w-9 h-9 sm:w-11 sm:h-11 rounded-full bg-white/85 dark:bg-black/45 hover:bg-white dark:hover:bg-black/75 text-slate-800 dark:text-white backdrop-blur-md border border-white/60 dark:border-white/20 shadow-lg flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-300 hover:scale-110 active:scale-95"
            title="ก่อนหน้า"
          >
            <ChevronLeft className="h-5 w-5 sm:h-6 sm:w-6" />
          </button>

          <button
            type="button"
            onClick={handleNext}
            className="absolute right-3 top-1/2 -translate-y-1/2 z-20 w-9 h-9 sm:w-11 sm:h-11 rounded-full bg-white/85 dark:bg-black/45 hover:bg-white dark:hover:bg-black/75 text-slate-800 dark:text-white backdrop-blur-md border border-white/60 dark:border-white/20 shadow-lg flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-300 hover:scale-110 active:scale-95"
            title="ถัดไป"
          >
            <ChevronRight className="h-5 w-5 sm:h-6 sm:w-6" />
          </button>

          {/* Dots Indicator */}
          <div className="absolute bottom-3 right-4 sm:bottom-4 sm:right-6 z-20 flex items-center gap-1.5">
            {activeBanners.map((_, idx) => (
              <button
                key={idx}
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setCurrentIndex(idx);
                }}
                className={`transition-all duration-300 rounded-full ${
                  idx === currentIndex
                    ? 'w-6 sm:w-8 h-2 bg-gradient-to-r from-cyan-400 to-fuchsia-500 shadow-sm'
                    : 'w-2 h-2 bg-white/60 hover:bg-white'
                }`}
                title={`สไลด์ ${idx + 1}`}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
};
