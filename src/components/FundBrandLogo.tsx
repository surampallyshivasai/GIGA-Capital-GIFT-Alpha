import React from 'react';
import { BrandLogoId } from '../data/giftCityFunds';

interface FundBrandLogoProps {
  logoId: BrandLogoId;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const SIZE_MAP = {
  sm: 'w-9 h-9 rounded-lg',
  md: 'w-11 h-11 rounded-xl',
  lg: 'w-14 h-14 rounded-2xl',
};

export const FundBrandLogo: React.FC<FundBrandLogoProps> = ({
  logoId,
  size = 'md',
  className = '',
}) => {
  const frameClass = `${SIZE_MAP[size]} shrink-0 inline-flex items-center justify-center border border-white/10 shadow-sm overflow-hidden transition-transform duration-200 ease-out group-hover:scale-105 ${className}`;

  switch (logoId) {
    case 'ppfas':
      // PPFAS Mutual Fund: Signature deep forest green & warm gold turtle-shield crest
      return (
        <div
          className={`${frameClass} bg-gradient-to-br from-[#064E3B] to-[#022C22]`}
          aria-label="PPFAS Mutual Fund logo"
        >
          <svg viewBox="0 0 40 40" className="w-7 h-7" fill="none">
            <path
              d="M20 5L32 10.5V20.5C32 27.8 26.8 33.4 20 35.5C13.2 33.4 8 27.8 8 20.5V10.5L20 5Z"
              fill="#047857"
              stroke="#F59E0B"
              strokeWidth="1.6"
            />
            <ellipse cx="20" cy="20" rx="6.5" ry="7.8" fill="#10B981" fillOpacity="0.28" stroke="#FBBF24" strokeWidth="1.4" />
            <path d="M20 12.2V27.8M14 17.5H26M14.5 23H25.5" stroke="#FDE68A" strokeWidth="1.2" strokeLinecap="round" />
            <circle cx="20" cy="10.2" r="1.8" fill="#FBBF24" />
          </svg>
        </div>
      );

    case 'dsp':
      // DSP Mutual Fund: Signature deep navy & crisp teal/emerald geometric monogram
      return (
        <div
          className={`${frameClass} bg-gradient-to-br from-[#0B1F3A] to-[#071324]`}
          aria-label="DSP Mutual Fund logo"
        >
          <svg viewBox="0 0 40 40" className="w-7 h-7" fill="none">
            <rect x="6" y="8" width="28" height="24" rx="4" stroke="#38BDF8" strokeWidth="1.4" strokeOpacity="0.55" />
            <path
              d="M11 25V15H15.2C18 15 19.6 16.9 19.6 20C19.6 23.1 18 25 15.2 25H11Z"
              stroke="#FFFFFF"
              strokeWidth="1.8"
              strokeLinejoin="round"
            />
            <path
              d="M28.5 16.7C27.7 15.6 26.2 15 24.6 15C22.7 15 21.6 16.1 21.6 17.5C21.6 19.2 23.4 19.7 25.3 20.2C27.3 20.7 28.8 21.3 28.8 23.1C28.8 24.7 27.3 25.7 25.1 25.7C23.2 25.7 21.7 24.9 20.9 23.7"
              stroke="#10B981"
              strokeWidth="1.9"
              strokeLinecap="round"
            />
          </svg>
        </div>
      );

    case 'hdfc':
      // HDFC AMC: Iconic crimson red square & white inner window cross
      return (
        <div
          className={`${frameClass} bg-gradient-to-br from-[#991B1B] to-[#450A0A]`}
          aria-label="HDFC AMC logo"
        >
          <svg viewBox="0 0 40 40" className="w-7 h-7" fill="none">
            <rect x="7" y="7" width="26" height="26" rx="2.5" fill="#DC2626" />
            <rect x="12.5" y="12.5" width="15" height="15" fill="#FFFFFF" />
            <path d="M20 7V33M7 20H33" stroke="#991B1B" strokeWidth="2.8" />
            <rect x="16.2" y="16.2" width="7.6" height="7.6" fill="#1D4ED8" />
          </svg>
        </div>
      );

    case 'absl':
      // Aditya Birla Sun Life: Signature crimson & saffron-gold sunburst crest
      return (
        <div
          className={`${frameClass} bg-gradient-to-br from-[#7C2D12] via-[#991B1B] to-[#451A03]`}
          aria-label="Aditya Birla Sun Life AMC logo"
        >
          <svg viewBox="0 0 40 40" className="w-7 h-7" fill="none">
            <path d="M20 24L9 13L13.5 10.5L20 20L26.5 10.5L31 13L20 24Z" fill="#FBBF24" />
            <path d="M20 24L6.5 20L8.5 15.5L20 22L31.5 15.5L33.5 20L20 24Z" fill="#F59E0B" />
            <path d="M8 26.5H32V30.5H8V26.5Z" fill="#FEF3C7" fillOpacity="0.9" />
            <circle cx="20" cy="12" r="2.8" fill="#FEF08A" />
          </svg>
        </div>
      );

    case 'edelweiss':
      // Edelweiss Asset Management: Deep cobalt blue & alpine starflower mark
      return (
        <div
          className={`${frameClass} bg-gradient-to-br from-[#1E3A8A] to-[#0F172A]`}
          aria-label="Edelweiss Asset Management logo"
        >
          <svg viewBox="0 0 40 40" className="w-7 h-7" fill="none">
            <circle cx="20" cy="20" r="12.5" stroke="#60A5FA" strokeWidth="1.2" strokeOpacity="0.55" />
            <path
              d="M20 9L22.6 16.4L30 16.5L24.1 21L26.2 28.5L20 24L13.8 28.5L15.9 21L10 16.5L17.4 16.4L20 9Z"
              fill="#FFFFFF"
              fillOpacity="0.92"
            />
            <circle cx="20" cy="20" r="3.2" fill="#3B82F6" />
          </svg>
        </div>
      );

    case 'mirae':
      // Mirae Asset: Cobalt blue & orange forward-horizon wave/chevron
      return (
        <div
          className={`${frameClass} bg-gradient-to-br from-[#1E293B] to-[#0C192C]`}
          aria-label="Mirae Asset logo"
        >
          <svg viewBox="0 0 40 40" className="w-7 h-7" fill="none">
            <path d="M8 27L14.5 13L20 23L25.5 13L32 27" stroke="#38BDF8" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M12 27.5C15.5 23.5 24.5 23.5 28 27.5" stroke="#FB923C" strokeWidth="2.4" strokeLinecap="round" />
            <circle cx="20" cy="11.5" r="2" fill="#FB923C" />
          </svg>
        </div>
      );

    case '360one':
      // 360 ONE: Minimalist obsidian & gold precision ring mark
      return (
        <div
          className={`${frameClass} bg-gradient-to-br from-[#18181B] to-[#09090B]`}
          aria-label="360 ONE Asset logo"
        >
          <svg viewBox="0 0 40 40" className="w-7 h-7" fill="none">
            <circle cx="20" cy="20" r="11.5" stroke="#EAB308" strokeWidth="2" strokeDasharray="54 14" />
            <circle cx="20" cy="20" r="6.2" stroke="#F8FAFC" strokeWidth="1.6" />
            <line x1="20" y1="7" x2="20" y2="12" stroke="#EAB308" strokeWidth="2" strokeLinecap="round" />
          </svg>
        </div>
      );

    case 'tata':
      // Tata Asset Management: Iconic Tata royal blue curved T crest
      return (
        <div
          className={`${frameClass} bg-gradient-to-br from-[#0369A1] to-[#0C4A6E]`}
          aria-label="Tata Asset Management logo"
        >
          <svg viewBox="0 0 40 40" className="w-7 h-7" fill="none">
            <ellipse cx="20" cy="20" rx="13" ry="10.5" stroke="#E0F2FE" strokeWidth="1.5" />
            <path
              d="M11 16.5C14.5 14.5 25.5 14.5 29 16.5"
              stroke="#FFFFFF"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
            <path d="M20 15.5V27.5" stroke="#FFFFFF" strokeWidth="2.6" strokeLinecap="round" />
          </svg>
        </div>
      );

    case 'sundaram':
      // Sundaram Mutual: Deep emerald-teal lotus/arch crest
      return (
        <div
          className={`${frameClass} bg-gradient-to-br from-[#115E59] to-[#042F2E]`}
          aria-label="Sundaram Mutual logo"
        >
          <svg viewBox="0 0 40 40" className="w-7 h-7" fill="none">
            <path d="M20 8C24.5 13 26.5 17.5 26.5 22.5C26.5 26.5 23.6 29.5 20 29.5C16.4 29.5 13.5 26.5 13.5 22.5C13.5 17.5 15.5 13 20 8Z" fill="#2DD4BF" fillOpacity="0.28" stroke="#5EEAD4" strokeWidth="1.6" />
            <path d="M10.5 22.5C12.5 18 16.5 16.5 20 19.5C23.5 16.5 27.5 18 29.5 22.5" stroke="#F59E0B" strokeWidth="1.8" strokeLinecap="round" />
            <path d="M13 31.5H27" stroke="#99F6E4" strokeWidth="1.5" strokeLinecap="round" />
          </svg>
        </div>
      );
  }
};
