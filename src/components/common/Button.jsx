import React from 'react';
import { sound } from '../../utils/sound';

export function Button({
  children,
  variant = 'default',
  size = 'md',
  className = '',
  onClick,
  type = 'button',
  ...props
}) {
  const variantClasses = {
    default: 'retro-btn text-[#dce6e0]',
    primary:
      'retro-btn !bg-[#1f4d3e] hover:!bg-[#27614e] text-[#e9f5ef] !border-t-[#52b788] !border-l-[#52b788]',
    amber:
      'retro-btn !bg-[#4a3723] hover:!bg-[#5c452c] text-[#f5e8d7] !border-t-[#d4a373] !border-l-[#d4a373]',
    danger:
      'retro-btn !bg-[#542121] hover:!bg-[#6b2a2a] text-[#fbeaea] !border-t-[#b85454] !border-l-[#b85454]',
    ghost:
      'bg-transparent hover:bg-[#232d2b] text-[#9eb0a7] hover:text-[#dce6e0] border border-transparent',
  };

  const sizeClasses = {
    xs: 'px-2 py-0.5 text-xs',
    sm: 'px-2.5 py-1 text-xs',
    md: 'px-3.5 py-1.5 text-sm',
    lg: 'px-4 py-2 text-sm font-medium',
  };

  const handleClick = (e) => {
    sound.playClick();
    if (onClick) onClick(e);
  };

  return (
    <button
      type={type}
      onClick={handleClick}
      className={`inline-flex items-center justify-center gap-1.5 cursor-pointer select-none ${variantClasses[variant] || variantClasses.default} ${sizeClasses[size] || sizeClasses.md} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
