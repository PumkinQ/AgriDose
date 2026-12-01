import React from 'react';

interface BrandLogoProps {
  className?: string;
}

export default function BrandLogo({ className = 'h-9 w-auto' }: BrandLogoProps) {
  return (
    <img
      src="/images/logo-agridose.png"
      alt="Agridose AI"
      className={`object-contain mix-blend-multiply select-none ${className}`}
    />
  );
}
