import React from 'react';
import logoUrl from '../src/assets/images/components/logo.png';
import logoAnimatedUrl from '../src/assets/images/components/logo-animated.svg';

export const Logo = ({ size = 24, className = "", animate = false }: { size?: number, className?: string, animate?: boolean }) => (
  <img 
    src={animate ? logoAnimatedUrl : logoUrl} 
    width={size} 
    height={size} 
    className={`${className} ${animate ? 'scale-110 drop-shadow-[0_0_14px_rgba(244,63,94,0.45)] transition-all duration-500' : ''}`}
    alt="Personal CA App Logo"
    referrerPolicy="no-referrer"
  />
);

export default Logo;
