import React from 'react';

interface BrandMarkProps {
  className?: string;
  variant?: 'forest' | 'reference';
}

export const BrandMark: React.FC<BrandMarkProps> = ({
  className = 'h-9 w-9',
  variant = 'forest',
}) => {
  if (variant === 'reference') {
    return (
      <span
        className={`inline-flex items-center justify-center rounded-full border border-[#A8C9C8] bg-[#D9E8E7] text-[#08090B] ${className}`}
        aria-hidden="true"
      >
        <svg viewBox="0 0 28 28" fill="none" className="h-[62%] w-[62%]">
          <path
            d="M7 21L21 7"
            stroke="#08090B"
            strokeWidth="1.9"
            strokeLinecap="round"
          />
          <path
            d="M11.5 16.5C9.5 14.5 9.5 11.5 11.5 9.5C13.5 11.5 13.5 14.5 11.5 16.5Z"
            fill="#CDF22B"
            stroke="#08090B"
            strokeWidth="1.4"
          />
          <path
            d="M16 12C14 10 14 7 16 5C18 7 18 10 16 12Z"
            fill="#CDF22B"
            stroke="#08090B"
            strokeWidth="1.4"
          />
          <path
            d="M11.5 16.5C13.5 18.5 16.5 18.5 18.5 16.5C16.5 14.5 13.5 14.5 11.5 16.5Z"
            fill="#A8C9C8"
            stroke="#08090B"
            strokeWidth="1.4"
          />
          <path
            d="M16 12C18 14 21 14 23 12C21 10 18 10 16 12Z"
            fill="#A8C9C8"
            stroke="#08090B"
            strokeWidth="1.4"
          />
        </svg>
      </span>
    );
  }

  return (
    <svg
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <rect width="40" height="40" rx="11" fill="#163828" />
      <path
        d="M11 28C11 20.5 16.5 14 27 12C26.5 21.5 21 27.5 13.5 28H11Z"
        fill="#4ADE80"
        fillOpacity="0.9"
      />
      <path
        d="M11 28C15.5 24 20 19.5 25 14.5"
        stroke="#163828"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <circle cx="28.5" cy="11.5" r="3.5" fill="#F59E0B" />
    </svg>
  );
};
