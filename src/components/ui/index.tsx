import React from 'react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// Button Component
interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'outline' | 'ghost';
  theme?: 'green' | 'red';
}

export function Button({ className, variant = 'primary', theme = 'green', children, ...props }: ButtonProps) {
  const isGreen = theme === 'green';
  
  const baseStyles = "inline-flex items-center justify-center rounded-xl font-medium transition-all duration-300 px-6 py-2.5 outline-none";
  
  const variants = {
    primary: isGreen 
      ? "bg-neon-green/10 text-neon-green border border-neon-green/50 hover:bg-neon-green/20 hover:shadow-neon-green"
      : "bg-neon-green/10 text-neon-green border border-neon-green/50 hover:bg-neon-green/20 hover:shadow-neon-green",
    outline: isGreen
      ? "bg-transparent text-neon-green border border-neon-green/30 hover:border-neon-green hover:shadow-neon-green"
      : "bg-transparent text-neon-green border border-neon-green/30 hover:border-neon-green hover:shadow-neon-green",
    ghost: isGreen
      ? "bg-transparent text-text-secondary hover:text-neon-green hover:bg-white/5"
      : "bg-transparent text-text-secondary hover:text-neon-green hover:bg-white/5",
  };

  return (
    <button className={cn(baseStyles, variants[variant], className)} {...props}>
      {children}
    </button>
  );
}

// Card Component
interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  hoverGlow?: 'green' | 'red' | 'none';
}

export function Card({ className, hoverGlow = 'none', children, ...props }: CardProps) {
  const glowStyles = {
    green: "hover:border-neon-green/50 hover:shadow-neon-green hover:-translate-y-1",
    red: "hover:border-neon-green/50 hover:shadow-neon-green hover:-translate-y-1",
    none: ""
  };

  return (
    <div className={cn("glass-card rounded-3xl p-6", glowStyles[hoverGlow], className)} {...props}>
      {children}
    </div>
  );
}
