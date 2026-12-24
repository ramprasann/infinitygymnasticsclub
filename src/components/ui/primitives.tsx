import React from 'react';
import { ArrowLeft } from 'lucide-react';
import { createPortal } from 'react-dom';
import { cn } from '@/lib/utils';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg';
}

export const Button: React.FC<ButtonProps> = ({
  variant = 'primary',
  size = 'md',
  className,
  children,
  ...props
}) => {
  const variants = {
    primary: 'bg-[#059669] hover:bg-[#047857] text-white shadow-sm shadow-emerald-200',
    secondary: 'bg-[#2874fc] hover:bg-blue-700 text-white shadow-sm',
    outline: 'border border-slate-200 bg-white hover:bg-slate-50 text-slate-800',
    ghost: 'bg-transparent hover:bg-slate-100 text-slate-700',
    danger: 'bg-rose-600 hover:bg-rose-700 text-white',
  };
  const sizes = {
    sm: 'h-8 px-3 text-xs rounded-xl',
    md: 'h-10 px-4 text-sm rounded-xl',
    lg: 'h-12 px-5 text-sm rounded-2xl',
  };
  return (
    <button
      className={cn(
        'inline-flex items-center justify-center gap-1.5 font-semibold transition-all active:scale-[0.97] disabled:opacity-50 disabled:pointer-events-none cursor-pointer',
        variants[variant],
        sizes[size],
        className,
      )}
      {...props}
    >
      {children}
    </button>
  );
};

export const Badge: React.FC<{
  children: React.ReactNode;
  variant?: 'purple' | 'blue' | 'green' | 'amber' | 'rose' | 'slate';
  className?: string;
}> = ({ children, variant = 'slate', className }) => {
  const styles = {
    purple: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    blue: 'bg-blue-50 text-blue-700 border-blue-200',
    green: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    amber: 'bg-amber-50 text-amber-700 border-amber-200',
    rose: 'bg-rose-50 text-rose-700 border-rose-200',
    slate: 'bg-slate-100 text-slate-700 border-slate-200',
  };
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-semibold leading-tight',
        styles[variant],
        className,
      )}
    >
      {children}
    </span>
  );
};

export const Card: React.FC<{
  children: React.ReactNode;
  className?: string;
  onClick?: () => void;
}> = ({ children, className, onClick }) => (
  <div
    onClick={onClick}
    className={cn(
      'rounded-2xl bg-white border border-slate-100 shadow-[0_2px_10px_rgba(15,23,42,0.04)]',
      onClick && 'cursor-pointer active:scale-[0.99] transition-transform',
      className,
    )}
  >
    {children}
  </div>
);

export const Input: React.FC<
  React.InputHTMLAttributes<HTMLInputElement> & { label?: string; error?: string }
> = ({ label, error, className, ...props }) => (
  <div className="space-y-1">
    {label && <label className="block text-xs font-semibold text-slate-700">{label}</label>}
    <input
      className={cn(
        'w-full h-10 rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-600 transition-all',
        error && 'border-rose-500 focus:ring-rose-500/30',
        className,
      )}
      {...props}
    />
    {error && <p className="text-[11px] font-medium text-rose-600">{error}</p>}
  </div>
);

export const BottomSheet: React.FC<{
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  variant?: 'sheet' | 'page';
  children: React.ReactNode;
}> = ({ open, onClose, title, subtitle, variant = 'sheet', children }) => {
  if (!open) return null;
  const portalTarget = document.getElementById('mobile-portal-root') || document.body;

  return createPortal(
    <div
      className={cn(
        'absolute inset-0 z-20 flex flex-col bg-white overflow-hidden',
        variant === 'page' ? 'animate-push' : 'animate-slide-up',
      )}
    >
      <div className="flex items-center gap-2.5 px-4 py-3 border-b border-slate-100 bg-white shrink-0">
        <button
          type="button"
          onClick={onClose}
          className="h-8 w-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-700 hover:bg-slate-200 shrink-0 cursor-pointer"
          aria-label="Back"
        >
          <ArrowLeft className="h-4 w-4" />
        </button>
        <div className="min-w-0 flex-1">
          <h3 className="text-sm font-extrabold text-slate-900 truncate">{title}</h3>
          {subtitle && <p className="text-[11px] text-slate-500 truncate">{subtitle}</p>}
        </div>
      </div>
      <div className="flex-1 overflow-y-auto px-4 pt-3.5 pb-8 bg-[#f5f6fa]">{children}</div>
    </div>,
    portalTarget,
  );
};
