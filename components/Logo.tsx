import React from 'react';
import logoUrl from '../src/assets/images/components/logo.png';

export const Logo = ({ size = 24, className = "", animate = false }: { size?: number, className?: string, animate?: boolean }) => (
  <img 
    src={logoUrl} 
    width={size} 
    height={size} 
    className={`${className} ${animate ? 'animate-pulse scale-110 transition-all duration-700' : ''}`}
    alt="Personal CA App Logo"
    referrerPolicy="no-referrer"
  />
);

export default Logo;
