import React from 'react';

interface CropIllustrationProps {
  crop: string;
  className?: string;
}

export const CropIllustration: React.FC<CropIllustrationProps> = ({
  crop,
  className = 'h-12 w-12',
}) => {
  const key = crop.toLowerCase();

  if (key.includes('wheat')) {
    return (
      <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
        <rect width="48" height="48" rx="14" fill="#FEF3C7" />
        <path d="M16 36L32 12" stroke="#92400E" strokeWidth="2.4" strokeLinecap="round" />
        <ellipse cx="22" cy="23" rx="3" ry="5" transform="rotate(-35 22 23)" fill="#F59E0B" stroke="#78350F" strokeWidth="1.4" />
        <ellipse cx="26" cy="17" rx="3" ry="5" transform="rotate(-35 26 17)" fill="#F59E0B" stroke="#78350F" strokeWidth="1.4" />
        <ellipse cx="27" cy="26" rx="3" ry="5" transform="rotate(35 27 26)" fill="#FBBF24" stroke="#78350F" strokeWidth="1.4" />
        <ellipse cx="31" cy="20" rx="3" ry="5" transform="rotate(35 31 20)" fill="#FBBF24" stroke="#78350F" strokeWidth="1.4" />
      </svg>
    );
  }

  if (key.includes('onion')) {
    return (
      <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
        <rect width="48" height="48" rx="14" fill="#FCE7F3" />
        <path d="M24 10C22 14 21 17 24 19C27 17 26 14 24 10Z" fill="#15803D" />
        <path
          d="M24 18C17 19 13 24 13 30C13 35.5 18 39 24 39C30 39 35 35.5 35 30C35 24 31 19 24 18Z"
          fill="#BE185D"
          stroke="#831843"
          strokeWidth="1.6"
        />
        <path d="M24 19C20 23 19 31 22 38" stroke="#F9A8D4" strokeWidth="1.5" strokeLinecap="round" />
      </svg>
    );
  }

  if (key.includes('tomato')) {
    return (
      <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
        <rect width="48" height="48" rx="14" fill="#FEE2E2" />
        <circle cx="24" cy="27" r="11.5" fill="#DC2626" stroke="#7F1D1D" strokeWidth="1.6" />
        <path d="M24 12L22 17L17 15L21 19L24 17L27 19L31 15L26 17L24 12Z" fill="#15803D" />
        <path d="M18 24C18 21.5 20 20 22 20" stroke="#FCA5A5" strokeWidth="1.8" strokeLinecap="round" />
      </svg>
    );
  }

  if (key.includes('soybean')) {
    return (
      <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
        <rect width="48" height="48" rx="14" fill="#DCFCE7" />
        <path
          d="M14 33C15 22 23 14 35 13C35 24 27 33 14 33Z"
          fill="#4ADE80"
          stroke="#166534"
          strokeWidth="1.7"
        />
        <circle cx="20" cy="27" r="3" fill="#FDE047" stroke="#166534" strokeWidth="1.3" />
        <circle cx="25" cy="22" r="3" fill="#FDE047" stroke="#166534" strokeWidth="1.3" />
        <circle cx="30" cy="17" r="2.6" fill="#FDE047" stroke="#166534" strokeWidth="1.3" />
      </svg>
    );
  }

  if (key.includes('gram')) {
    return (
      <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
        <rect width="48" height="48" rx="14" fill="#FFEDD5" />
        <circle cx="19" cy="28" r="6" fill="#D97706" stroke="#78350F" strokeWidth="1.5" />
        <circle cx="29" cy="26" r="6.5" fill="#F59E0B" stroke="#78350F" strokeWidth="1.5" />
        <circle cx="23" cy="19" r="5.5" fill="#B45309" stroke="#78350F" strokeWidth="1.5" />
      </svg>
    );
  }

  if (key.includes('potato')) {
    return (
      <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
        <rect width="48" height="48" rx="14" fill="#FEF9C3" />
        <ellipse cx="24" cy="25" rx="12" ry="9" transform="rotate(-14 24 25)" fill="#CA8A04" stroke="#713F12" strokeWidth="1.6" />
        <circle cx="20" cy="23" r="1.4" fill="#713F12" />
        <circle cx="27" cy="27" r="1.4" fill="#713F12" />
        <circle cx="28" cy="21" r="1.1" fill="#713F12" />
      </svg>
    );
  }

  // Garlic / default bulb
  return (
    <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
      <rect width="48" height="48" rx="14" fill="#E5EFE9" />
      <path d="M24 10V17" stroke="#163828" strokeWidth="2.2" strokeLinecap="round" />
      <path
        d="M24 16C18 18 14 23 14 29C14 34.5 18.5 38 24 38C29.5 38 34 34.5 34 29C34 23 30 18 24 16Z"
        fill="#FAF8F3"
        stroke="#163828"
        strokeWidth="1.7"
      />
      <path d="M24 16C21 22 21 31 23 38" stroke="#A8C9C8" strokeWidth="1.4" />
      <path d="M24 16C27 22 27 31 25 38" stroke="#A8C9C8" strokeWidth="1.4" />
    </svg>
  );
};
