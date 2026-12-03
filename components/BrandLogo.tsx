import React from 'react';

export type BrandLogoSize = 'sm' | 'md' | 'lg' | 'print';
export type BrandLogoSurface = 'light' | 'dark';

interface BrandLogoProps {
  size?: BrandLogoSize;
  surface?: BrandLogoSurface;
  className?: string;
}

const SIZE_CLASSES: Record<BrandLogoSize, string> = {
  sm: 'h-8 w-auto',
  md: 'h-9 sm:h-10 lg:h-11 w-auto',
  lg: 'h-12 sm:h-14 w-auto',
  print: 'h-11 w-auto',
};

export default function BrandLogo({
  size = 'md',
  surface = 'light',
  className = '',
}: BrandLogoProps) {
  const sizeClass = SIZE_CLASSES[size];
  const darkSurfaceClass = surface === 'dark' ? 'brightness-0 invert' : '';

  return (
    <img
      src="/images/logo-agridose.png"
      alt="Agridose AI"
      className={`block bg-transparent shrink-0 object-contain select-none ${sizeClass} ${darkSurfaceClass} ${className}`.trim()}
    />
  );
}
