import React, { useState, useEffect } from 'react';

export type BrandMarkSize = 'header-2x' | 'footer-1x' | 'section-sm' | 'subpage';

interface BrandMarkProps {
  src: string;
  brandName: string;
  size: BrandMarkSize;
  className?: string;
}

const SIZE_CLASSES: Record<BrandMarkSize, { img: string; svg: string; text: string }> = {
  'header-2x': {
    img: 'h-10 min-[390px]:h-11 sm:h-[60px] md:h-[58px] lg:h-[72px] xl:h-[76px] w-auto max-w-[138px] min-[390px]:max-w-[162px] sm:max-w-[230px] md:max-w-[200px] lg:max-w-[260px] xl:max-w-[290px] object-contain',
    svg: 'w-9 h-9 sm:w-12 sm:h-12 shrink-0',
    text: 'font-display text-lg min-[390px]:text-xl sm:text-2xl lg:text-3xl font-semibold tracking-tight text-[#1E293B]',
  },
  'footer-1x': {
    img: 'h-11 sm:h-12 w-auto max-w-[200px] object-contain',
    svg: 'w-9 h-9 shrink-0',
    text: 'font-display text-xl font-semibold tracking-tight text-[#1E293B]',
  },
  'section-sm': {
    img: 'h-6 sm:h-7 w-auto max-w-[125px] object-contain opacity-90',
    svg: 'w-5 h-5 shrink-0',
    text: 'font-display text-sm font-semibold tracking-tight text-[#1E293B]',
  },
  subpage: {
    img: 'h-8 sm:h-9 w-auto max-w-[165px] object-contain',
    svg: 'w-6 h-6 shrink-0',
    text: 'font-display text-lg font-semibold tracking-tight text-[#1E293B]',
  },
};

export const BrandMark: React.FC<BrandMarkProps> = ({ src, brandName, size, className = '' }) => {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [src]);

  const styles = SIZE_CLASSES[size];
  const showImage = Boolean(src) && !failed;

  if (showImage) {
    return (
      <img
        src={src}
        alt={brandName}
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
        className={`${styles.img} ${className}`}
      />
    );
  }

  return (
    <span className={`inline-flex items-center gap-2 ${className}`}>
      <svg
        viewBox="0 0 32 32"
        className={styles.svg}
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <circle cx="16" cy="16" r="13.2" stroke="#D95D39" strokeWidth="1.6" />
        <circle cx="16" cy="16" r="7.5" stroke="#1E293B" strokeWidth="1.3" strokeDasharray="3 2.5" />
        <circle cx="16" cy="16" r="2.6" fill="#D95D39" />
      </svg>
      <span className={styles.text}>{brandName}</span>
    </span>
  );
};
