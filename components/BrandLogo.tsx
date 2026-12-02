import React from 'react';

export type BrandLogoSize = 'sm' | 'md' | 'lg' | 'print';
export type BrandLogoSurface = 'light' | 'dark';

interface BrandLogoProps {
  size?: BrandLogoSize;
  surface?: BrandLogoSurface;
  className?: string;
}

const SIZE_CLASSES: Record<BrandLogoSize, string> = {
  sm: 'h-11 w-auto',
  md: 'h-[52px] sm:h-14 lg:h-16 w-auto',
  lg: 'h-16 sm:h-20 w-auto',
  print: 'h-14 w-auto',
};

export default function BrandLogo({
  size = 'md',
  surface = 'light',
  className = '',
}: BrandLogoProps) {
  const sizeClass = SIZE_CLASSES[size];

  if (surface === 'dark') {
    return (
      <span
        className={`inline-flex items-center justify-center bg-white/95 rounded-xl px-4 py-2 shadow-sm ${className}`}
      >
        <img
          src="/images/logo-agridose.png"
          alt="Agridose AI"
          className={`block shrink-0 object-contain select-none ${sizeClass}`}
        />
      </span>
    );
  }

  return (
    <img
      src="/images/logo-agridose.png"
      alt="Agridose AI"
      className={`block shrink-0 object-contain select-none mix-blend-multiply ${sizeClass} ${className}`}
    />
  );
}
