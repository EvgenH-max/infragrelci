import React, { useState, useEffect } from 'react';
import { ImagePlus } from 'lucide-react';
import { IllustrationKey } from '../data/siteContent';

interface ProductMediaProps {
  src: string;
  alt: string;
  label: string;
  illustrationKey: IllustrationKey;
  isAdmin: boolean;
  onReplaceImage: () => void;
  className?: string;
  aspectClass?: string;
}

function IllustrationGraphic({ type }: { type: IllustrationKey }) {
  const stroke = '#7A6F62';
  const accent = '#D95D39';

  switch (type) {
    case 'circel':
      return (
        <svg viewBox="0 0 280 180" className="w-52 sm:w-60 h-auto" fill="none" aria-hidden="true">
          <circle cx="140" cy="90" r="68" stroke={stroke} strokeWidth="0.9" strokeDasharray="4 4" opacity="0.6" />
          <circle cx="140" cy="90" r="46" stroke={accent} strokeWidth="1.2" opacity="0.7" />
          <circle cx="140" cy="90" r="24" stroke={stroke} strokeWidth="0.9" opacity="0.45" />
          <rect x="131" y="66" width="18" height="48" rx="9" stroke="#1E293B" strokeWidth="1.2" />
          <line x1="60" y1="90" x2="104" y2="90" stroke={accent} strokeWidth="0.9" opacity="0.55" />
          <line x1="176" y1="90" x2="220" y2="90" stroke={accent} strokeWidth="0.9" opacity="0.55" />
          <circle cx="140" cy="22" r="3.5" fill={accent} opacity="0.75" />
          <circle cx="140" cy="158" r="3.5" fill={accent} opacity="0.75" />
          <circle cx="72" cy="90" r="3.5" fill={accent} opacity="0.75" />
          <circle cx="208" cy="90" r="3.5" fill={accent} opacity="0.75" />
        </svg>
      );
    case 'circel-oxygen':
      return (
        <svg viewBox="0 0 280 180" className="w-52 sm:w-60 h-auto" fill="none" aria-hidden="true">
          <circle cx="122" cy="94" r="60" stroke={stroke} strokeWidth="0.9" strokeDasharray="4 4" opacity="0.6" />
          <circle cx="122" cy="94" r="38" stroke={accent} strokeWidth="1.2" opacity="0.7" />
          <rect x="113" y="72" width="18" height="44" rx="9" stroke="#1E293B" strokeWidth="1.2" />
          <circle cx="192" cy="58" r="26" fill="#FAF9F6" stroke={stroke} strokeWidth="1.2" />
          <text
            x="192"
            y="64"
            textAnchor="middle"
            fontFamily="Fraunces, Georgia, serif"
            fontSize="19"
            fill="#1E293B"
          >
            O₂
          </text>
          <path d="M168 74 L154 81" stroke={accent} strokeWidth="1.3" strokeDasharray="3 2" />
          <circle cx="140" cy="144" r="2.5" fill={accent} opacity="0.6" />
          <circle cx="160" cy="136" r="2" fill={stroke} opacity="0.5" />
        </svg>
      );
    case 'waon':
      return (
        <svg viewBox="0 0 280 180" className="w-52 sm:w-60 h-auto" fill="none" aria-hidden="true">
          <path d="M48 124 C86 64, 194 64, 232 124" stroke={accent} strokeWidth="1.3" opacity="0.7" />
          <path d="M68 132 C98 84, 182 84, 212 132" stroke={stroke} strokeWidth="1" opacity="0.7" />
          <path d="M88 140 C110 104, 170 104, 192 140" stroke={stroke} strokeWidth="0.9" opacity="0.45" />
          <line x1="48" y1="146" x2="232" y2="146" stroke="#1E293B" strokeWidth="1" opacity="0.35" />
          <circle cx="140" cy="48" r="20" stroke={stroke} strokeWidth="0.9" strokeDasharray="3 3" />
          <path
            d="M140 56 L131 47 C127 43, 132 37, 137 41 L140 44 L143 41 C148 37, 153 43, 149 47 L140 56 Z"
            stroke={accent}
            strokeWidth="1.3"
            fill="none"
          />
        </svg>
      );
    case 'custom-cabin':
      return (
        <svg viewBox="0 0 280 180" className="w-52 sm:w-60 h-auto" fill="none" aria-hidden="true">
          <rect x="64" y="34" width="152" height="114" stroke="#1E293B" strokeWidth="1.1" opacity="0.75" />
          <line x1="104" y1="34" x2="104" y2="148" stroke={stroke} strokeWidth="0.9" opacity="0.6" />
          <line x1="176" y1="34" x2="176" y2="148" stroke={stroke} strokeWidth="0.9" opacity="0.6" />
          <rect x="120" y="56" width="40" height="72" stroke={accent} strokeWidth="1.2" opacity="0.75" />
          <line x1="128" y1="68" x2="128" y2="116" stroke={accent} strokeWidth="1" opacity="0.5" />
          <line x1="140" y1="68" x2="140" y2="116" stroke={accent} strokeWidth="1" opacity="0.5" />
          <line x1="152" y1="68" x2="152" y2="116" stroke={accent} strokeWidth="1" opacity="0.5" />
          <line x1="48" y1="148" x2="232" y2="148" stroke="#1E293B" strokeWidth="1" opacity="0.3" />
          <line x1="64" y1="22" x2="216" y2="22" stroke={stroke} strokeWidth="0.75" />
          <line x1="64" y1="18" x2="64" y2="26" stroke={stroke} strokeWidth="0.75" />
          <line x1="216" y1="18" x2="216" y2="26" stroke={stroke} strokeWidth="0.75" />
        </svg>
      );
    case 'ir-emitters':
      return (
        <svg viewBox="0 0 280 180" className="w-52 sm:w-60 h-auto" fill="none" aria-hidden="true">
          <rect x="84" y="34" width="24" height="112" rx="4" stroke="#1E293B" strokeWidth="1.1" opacity="0.75" />
          <line x1="96" y1="48" x2="96" y2="132" stroke={accent} strokeWidth="2.5" strokeLinecap="round" opacity="0.8" />
          <rect x="128" y="34" width="24" height="112" rx="4" stroke="#1E293B" strokeWidth="1.1" opacity="0.75" />
          <line x1="140" y1="48" x2="140" y2="132" stroke={accent} strokeWidth="2.5" strokeLinecap="round" opacity="0.8" />
          <rect x="172" y="34" width="24" height="112" rx="4" stroke="#1E293B" strokeWidth="1.1" opacity="0.75" />
          <line x1="184" y1="48" x2="184" y2="132" stroke={accent} strokeWidth="2.5" strokeLinecap="round" opacity="0.8" />
          <path d="M70 90 C64 84, 64 96, 70 90" stroke={accent} strokeWidth="1" opacity="0.5" />
          <path d="M210 90 C216 84, 216 96, 210 90" stroke={accent} strokeWidth="1" opacity="0.5" />
        </svg>
      );
    case 'heater-mobi':
    case 'himalayan-salt':
    default:
      return (
        <svg viewBox="0 0 280 180" className="w-52 sm:w-60 h-auto" fill="none" aria-hidden="true">
          <rect x="80" y="42" width="120" height="96" rx="10" stroke={stroke} strokeWidth="1.1" />
          <circle cx="140" cy="90" r="24" stroke={accent} strokeWidth="1.2" opacity="0.75" />
        </svg>
      );
  }
}

export const ProductMedia: React.FC<ProductMediaProps> = ({
  src,
  alt,
  label,
  illustrationKey,
  isAdmin,
  onReplaceImage,
  className = '',
  aspectClass = 'aspect-[4/3]',
}) => {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [src]);

  const showImage = Boolean(src) && !failed;

  return (
    <div
      className={`relative overflow-hidden bg-gradient-to-br from-[#F4F0E9] via-[#EFE9DF] to-[#E8E0D4] ${aspectClass} ${className}`}
    >
      {showImage ? (
        <img
          src={src}
          alt={alt}
          referrerPolicy="no-referrer"
          onError={() => setFailed(true)}
          className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.02]"
        />
      ) : (
        <div className="w-full h-full flex flex-col items-center justify-center p-8 text-center select-none">
          <IllustrationGraphic type={illustrationKey} />
          <div className="mt-4 text-xs tracking-wide text-[#526071]">
            {label}
          </div>
          {isAdmin && (
            <div className="mt-1 text-[11px] text-[#D95D39]">
              Kliknite »Zamenjaj sliko« za dodajanje fotografije
            </div>
          )}
        </div>
      )}

      {isAdmin && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onReplaceImage();
          }}
          className="absolute top-3 right-3 z-20 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#1E293B]/90 hover:bg-[#1E293B] text-white text-xs font-medium shadow-md backdrop-blur-sm transition-colors"
        >
          <ImagePlus className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Zamenjaj sliko</span>
        </button>
      )}
    </div>
  );
};
