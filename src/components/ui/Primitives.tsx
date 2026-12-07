import React from 'react';
import { LucideIcon } from 'lucide-react';

interface CardProps {
  children: React.ReactNode;
  className?: string;
  padding?: 'none' | 'sm' | 'md' | 'lg';
}

export const Card: React.FC<CardProps> = ({
  children,
  className = '',
  padding = 'md',
}) => {
  const padClass =
    padding === 'none'
      ? ''
      : padding === 'sm'
        ? 'p-4'
        : padding === 'lg'
          ? 'p-6 sm:p-7'
          : 'p-5';

  return (
    <div
      className={`rounded-2xl border border-[#E7E0CF] bg-white shadow-[0_1px_2px_rgba(22,56,40,0.04)] ${padClass} ${className}`}
    >
      {children}
    </div>
  );
};

type BadgeTone = 'forest' | 'amber' | 'emerald' | 'clay' | 'neutral';

const BADGE_STYLES: Record<BadgeTone, string> = {
  forest: 'bg-[#E5EFE9] text-[#163828] border-[#C6DDD0]',
  amber: 'bg-[#FEF3C7] text-[#92400E] border-[#FDE68A]',
  emerald: 'bg-[#DCFCE7] text-[#166534] border-[#BBF7D0]',
  clay: 'bg-[#FFEDD5] text-[#9A3412] border-[#FED7AA]',
  neutral: 'bg-[#F3EFE4] text-[#3D4A40] border-[#E7E0CF]',
};

interface BadgeProps {
  children: React.ReactNode;
  tone?: BadgeTone;
  className?: string;
}

export const Badge: React.FC<BadgeProps> = ({
  children,
  tone = 'neutral',
  className = '',
}) => (
  <span
    className={`inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 py-0.5 text-xs font-semibold ${BADGE_STYLES[tone]} ${className}`}
  >
    {children}
  </span>
);

interface StatCardProps {
  label: string;
  value: string;
  subtext?: string;
  icon: LucideIcon;
  tone?: 'forest' | 'amber' | 'emerald' | 'clay';
}

export const StatCard: React.FC<StatCardProps> = ({
  label,
  value,
  subtext,
  icon: Icon,
  tone = 'forest',
}) => {
  const iconWrap =
    tone === 'amber'
      ? 'bg-[#FEF3C7] text-[#B45309]'
      : tone === 'emerald'
        ? 'bg-[#DCFCE7] text-[#15803D]'
        : tone === 'clay'
          ? 'bg-[#FFEDD5] text-[#C2410C]'
          : 'bg-[#E5EFE9] text-[#163828]';

  return (
    <Card className="flex items-start justify-between gap-3">
      <div className="min-w-0">
        <p className="text-xs font-semibold tracking-wide text-[#637166] uppercase">
          {label}
        </p>
        <p className="mt-1.5 text-2xl font-bold tracking-tight text-[#1C241E] tabular-nums">
          {value}
        </p>
        {subtext ? (
          <p className="mt-1 text-xs font-medium text-[#3D4A40]">{subtext}</p>
        ) : null}
      </div>
      <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${iconWrap}`}>
        <Icon className="h-5 w-5" aria-hidden="true" />
      </div>
    </Card>
  );
};

interface PageHeaderProps {
  eyebrow?: string;
  title: string;
  subtitle: string;
  actions?: React.ReactNode;
}

export const PageHeader: React.FC<PageHeaderProps> = ({
  eyebrow,
  title,
  subtitle,
  actions,
}) => (
  <div className="mb-6 flex flex-col gap-4 border-b border-[#E7E0CF] pb-5 sm:flex-row sm:items-end sm:justify-between">
    <div>
      {eyebrow ? (
        <p className="mb-1 text-xs font-bold tracking-wider text-[#B45309] uppercase">
          {eyebrow}
        </p>
      ) : null}
      <h1
        id="page-heading"
        tabIndex={-1}
        className="text-2xl font-extrabold tracking-tight text-[#163828] sm:text-3xl"
      >
        {title}
      </h1>
      <p className="mt-1.5 max-w-2xl text-sm text-[#3D4A40] sm:text-base">{subtitle}</p>
    </div>
    {actions ? <div className="flex flex-wrap items-center gap-2.5">{actions}</div> : null}
  </div>
);

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'amber' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
}

export const Button: React.FC<ButtonProps> = ({
  variant = 'primary',
  size = 'md',
  className = '',
  type = 'button',
  children,
  ...props
}) => {
  const variantClasses =
    variant === 'primary'
      ? 'bg-[#163828] text-white hover:bg-[#1E4D36] shadow-sm'
      : variant === 'amber'
        ? 'bg-[#D97706] text-white hover:bg-[#B45309] shadow-sm'
        : variant === 'secondary'
          ? 'bg-[#F3EFE4] text-[#163828] border border-[#DFD5BE] hover:bg-[#E7E0CF]'
          : 'bg-transparent text-[#163828] hover:bg-[#E5EFE9]';

  const sizeClasses =
    size === 'sm'
      ? 'min-h-[38px] px-3.5 py-1.5 text-xs'
      : size === 'lg'
        ? 'min-h-[48px] px-6 py-3 text-base'
        : 'min-h-[44px] px-4 py-2.5 text-sm';

  return (
    <button
      type={type}
      className={`inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${variantClasses} ${sizeClasses} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
};
