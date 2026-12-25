import React from 'react';

interface LogoProps {
  className?: string;
  size?: 'sm' | 'md' | 'lg';
  theme?: 'dark' | 'light';
}

export function Logo({ className = '', size = 'md', theme = 'dark' }: LogoProps) {
  const boxSizes = {
    sm: 'w-7 h-7 rounded-lg text-xs',
    md: 'w-8 h-8 rounded-lg text-sm',
    lg: 'w-9 h-9 rounded-xl text-base',
  };

  const textSizes = {
    sm: 'text-[15px]',
    md: 'text-[17px]',
    lg: 'text-[20px]',
  };

  const boxColors =
    theme === 'light'
      ? 'bg-white text-[#171717]'
      : 'bg-[#171717] text-white';

  const textColor = theme === 'light' ? 'text-white' : 'text-[#171717]';

  return (
    <span className={`inline-flex items-center gap-2.5 select-none ${className}`}>
      <span
        className={`${boxSizes[size]} ${boxColors} inline-flex items-center justify-center font-black leading-none shrink-0`}
      >
        S
      </span>
      <span className={`font-sans font-bold tracking-tight ${textSizes[size]} ${textColor} leading-none`}>
        SkillProof
      </span>
    </span>
  );
}
