import React, { useState, useEffect, useRef, useCallback } from 'react';
import { ImagePlus } from 'lucide-react';
import { ProductItem } from '../data/siteContent';

interface HeroSlide {
  key: string;
  image: string;
  alt: string;
  label: string;
  title: string;
  subtitle: string;
  productId?: string;
  isHero?: boolean;
}

interface HeroSlideshowProps {
  heroImage: string;
  heroAlt: string;
  heroTitle: string;
  heroSubtitle: string;
  products: ProductItem[];
  isAdmin: boolean;
  onOpenProductPage: (productId: string) => void;
  onReplaceHeroImage: () => void;
  onReplaceProductImage: (product: ProductItem) => void;
}

const AUTO_INTERVAL_MS = 4800;

export const HeroSlideshow: React.FC<HeroSlideshowProps> = ({
  heroImage,
  heroAlt,
  heroTitle,
  heroSubtitle,
  products,
  isAdmin,
  onOpenProductPage,
  onReplaceHeroImage,
  onReplaceProductImage,
}) => {
  const slides: HeroSlide[] = [
    ...(heroImage
      ? [
          {
            key: 'hero',
            image: heroImage,
            alt: heroAlt,
            label: 'Infra Viva',
            title: heroTitle,
            subtitle: heroSubtitle,
            isHero: true,
          },
        ]
      : []),
    ...products
      .filter((p) => Boolean(p.image))
      .map((p) => ({
        key: p.id,
        image: p.image,
        alt: p.imageAlt,
        label: p.category.split('·')[0].trim(),
        title: p.shortTitle,
        subtitle: p.subtitle,
        productId: p.id,
      })),
  ];

  const [activeIndex, setActiveIndex] = useState(0);
  const [isHovered, setIsHovered] = useState(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);
  const touchStartX = useRef<number | null>(null);
  const touchDeltaX = useRef<number>(0);

  const count = slides.length;
  const safeIndex = count > 0 ? activeIndex % count : 0;
  const currentSlide = slides[safeIndex];

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setPrefersReducedMotion(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setPrefersReducedMotion(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  const goNext = useCallback(() => {
    if (count <= 1) return;
    setActiveIndex((prev) => (prev + 1) % count);
  }, [count]);

  const goPrev = useCallback(() => {
    if (count <= 1) return;
    setActiveIndex((prev) => (prev - 1 + count) % count);
  }, [count]);

  useEffect(() => {
    if (count <= 1 || isHovered || prefersReducedMotion) return;
    const id = window.setInterval(goNext, AUTO_INTERVAL_MS);
    return () => window.clearInterval(id);
  }, [count, isHovered, prefersReducedMotion, goNext]);

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0]?.clientX ?? null;
    touchDeltaX.current = 0;
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (touchStartX.current === null) return;
    touchDeltaX.current = (e.touches[0]?.clientX ?? 0) - touchStartX.current;
  };

  const handleTouchEnd = () => {
    if (touchStartX.current === null) return;
    if (touchDeltaX.current > 40) {
      goPrev();
    } else if (touchDeltaX.current < -40) {
      goNext();
    }
    touchStartX.current = null;
    touchDeltaX.current = 0;
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      goPrev();
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      goNext();
    }
  };

  const handleSlideAction = () => {
    if (!currentSlide) return;
    if (currentSlide.productId) {
      onOpenProductPage(currentSlide.productId);
    } else {
      document.getElementById('ponudba')?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleAdminReplace = () => {
    if (!currentSlide) return;
    if (currentSlide.isHero) {
      onReplaceHeroImage();
      return;
    }
    const targetProduct = products.find((p) => p.id === currentSlide.productId);
    if (targetProduct) onReplaceProductImage(targetProduct);
  };

  if (count === 0) {
    return (
      <div className="relative w-full min-h-[260px] sm:min-h-[320px] aspect-[16/10] lg:aspect-auto lg:h-full rounded-2xl overflow-hidden bg-[#EFE9DF] border border-[#E6E0D6] flex items-center justify-center text-sm text-[#526071]">
        Prostor za slike ponudbe Infra Viva
      </div>
    );
  }

  return (
    <div
      className="relative w-full min-h-[260px] sm:min-h-[320px] aspect-[16/10] lg:aspect-auto lg:h-full rounded-2xl overflow-hidden bg-[#EFE9DF] border border-[#E6E0D6] shadow-[0_20px_50px_-24px_rgba(30,41,59,0.22)] select-none focus-visible:outline-2 focus-visible:outline-[#D95D39]"
      role="region"
      aria-roledescription="vrtiljak slik"
      aria-label="Predstavitev ponudbe Infra Viva"
      tabIndex={0}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onFocus={() => setIsHovered(true)}
      onBlur={() => setIsHovered(false)}
      onKeyDown={handleKeyDown}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
    >
      {/* Cross-fading slides */}
      {slides.map((slide, idx) => {
        const isActive = idx === safeIndex;
        return (
          <img
            key={slide.key}
            src={slide.image}
            alt={slide.alt}
            referrerPolicy="no-referrer"
            loading={idx === 0 ? 'eager' : 'lazy'}
            aria-hidden={!isActive}
            className={`absolute inset-0 w-full h-full object-cover transition-all duration-700 ease-out ${
              isActive ? 'opacity-100 scale-100 z-[1]' : 'opacity-0 scale-[1.03] z-0 pointer-events-none'
            }`}
          />
        );
      })}

      {/* Subtle bottom gradient for crisp caption legibility */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-2/3 bg-gradient-to-t from-[#1E293B]/85 via-[#1E293B]/35 to-transparent z-[2]"
      />

      {/* Admin Replace button only */}
      {isAdmin && (
        <div className="absolute top-3 right-3 z-[4]">
          <button
            type="button"
            onClick={handleAdminReplace}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-[#1E293B]/90 hover:bg-[#1E293B] text-white text-xs font-medium shadow-md backdrop-blur-sm transition-colors"
          >
            <ImagePlus className="w-3.5 h-3.5" aria-hidden="true" />
            <span className="hidden sm:inline">Zamenjaj sliko</span>
          </button>
        </div>
      )}

      {/* Bottom clickable caption + clean segment indicators */}
      <div className="absolute inset-x-0 bottom-0 z-[4] p-3.5 sm:p-5">
        <button
          type="button"
          onClick={handleSlideAction}
          className="block w-full text-left group/caption focus-visible:outline-2 focus-visible:outline-white rounded"
        >
          <div className="text-[11px] font-medium tracking-wide text-[#F7C5B4] truncate">
            {currentSlide.label}
          </div>
          <div className="mt-0.5 font-display text-lg sm:text-xl lg:text-[22px] leading-tight text-white line-clamp-1 group-hover/caption:underline underline-offset-4 decoration-[#D95D39] transition-colors">
            {currentSlide.title}
          </div>
          <p className="hidden sm:block mt-1 text-xs sm:text-[13px] text-white/85 line-clamp-1 max-w-xl">
            {currentSlide.subtitle}
          </p>
        </button>

        {/* Clean clickable segment indicators */}
        {count > 1 && (
          <div
            className="mt-3 flex items-center gap-1.5"
            role="tablist"
            aria-label="Izbira slike"
          >
            {slides.map((slide, idx) => {
              const isActive = idx === safeIndex;
              return (
                <button
                  key={slide.key}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  aria-label={`Prikaži sliko: ${slide.title}`}
                  onClick={() => setActiveIndex(idx)}
                  className="py-1.5 flex-1 group/seg"
                >
                  <span
                    className={`block h-[3px] w-full rounded-full transition-colors duration-300 ${
                      isActive ? 'bg-[#D95D39]' : 'bg-white/40 group-hover/seg:bg-white/75'
                    }`}
                  />
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
