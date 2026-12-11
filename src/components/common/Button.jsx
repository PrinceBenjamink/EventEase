import React from 'react';
import { Loader2 } from 'lucide-react';

export const Button = ({
  children,
  variant = 'primary',
  size = 'md',
  isLoading = false,
  disabled = false,
  icon: Icon,
  className = '',
  ...props
}) => {
  const baseStyles =
    'inline-flex items-center justify-center font-medium rounded-lg transition-all duration-150 focus:outline-none focus:ring-2 focus:ring-offset-1 disabled:opacity-50 disabled:cursor-not-allowed select-none active:scale-[0.98]';

  const variants = {
    primary:
      'bg-brand-teal text-white hover:bg-brand-tealDark focus:ring-brand-teal shadow-sm hover:shadow',
    secondary:
      'bg-brand-sand/20 text-brand-dark hover:bg-brand-sand/30 border border-brand-sand/40 focus:ring-brand-sand',
    outline:
      'bg-white text-brand-dark border border-slate-200 hover:bg-slate-50 hover:border-slate-300 focus:ring-brand-teal',
    ghost:
      'text-brand-dark hover:bg-slate-100 hover:text-brand-teal focus:ring-slate-300',
    danger:
      'bg-rose-600 text-white hover:bg-rose-700 focus:ring-rose-500 shadow-sm',
    mint:
      'bg-brand-mint text-brand-dark hover:bg-brand-mint/80 border border-brand-mintSoft focus:ring-brand-teal',
  };

  const sizes = {
    sm: 'text-xs px-2.5 py-1.5 gap-1.5',
    md: 'text-sm px-3.5 py-2 gap-2',
    lg: 'text-base px-5 py-2.5 gap-2.5',
  };

  return (
    <button
      className={`${baseStyles} ${variants[variant] || variants.primary} ${sizes[size]} ${className}`}
      disabled={disabled || isLoading}
      {...props}
    >
      {isLoading ? (
        <Loader2 className="w-4 h-4 animate-spin text-current" />
      ) : Icon ? (
        <Icon className="w-4 h-4" />
      ) : null}
      {children}
    </button>
  );
};
