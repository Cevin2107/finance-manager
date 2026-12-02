import { WalletCards, type LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';

export function formatMoney(amount: number) {
  return `${new Intl.NumberFormat('vi-VN').format(amount)} ₫`;
}

export function PageHeader({
  icon: Icon,
  title,
  description,
  action,
}: {
  icon: LucideIcon;
  title: string;
  description: string;
  action?: ReactNode;
}) {
  return (
    <header className="overview-balance finance-hero mb-5 flex min-w-0 flex-wrap items-end justify-between gap-4 overflow-hidden rounded-3xl p-5 text-white sm:mb-7 sm:p-8">
      <div className="relative min-w-0">
        <span className="mb-3 inline-flex rounded-xl bg-white/15 p-2.5"><Icon size={20} aria-hidden="true" /></span>
        <h1 className="text-[1.9rem] leading-tight font-bold tracking-tight sm:text-[2.65rem]">
          {title}
        </h1>
        <p className="mt-2 max-w-xl text-sm leading-6 text-emerald-100">
          {description}
        </p>
      </div>
      {action && <div className="relative w-full shrink-0 sm:w-auto">{action}</div>}
    </header>
  );
}

export function Panel({
  title,
  description,
  action,
  children,
  className = '',
}: {
  title: string;
  description?: string;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section className={`min-w-0 finance-surface rounded-3xl border bg-white p-4 sm:p-6 ${className}`}>
      <div className="mb-5 flex items-start justify-between gap-4">
        <div>
          <h2 className="font-semibold text-slate-900">{title}</h2>
          {description && <p className="mt-1 text-sm text-slate-500">{description}</p>}
        </div>
        {action}
      </div>
      {children}
    </section>
  );
}

export function EmptyState({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <div className="rounded-2xl border border-dashed border-emerald-200 bg-emerald-50/50 px-4 py-8 text-center">
      <span className="mb-3 inline-flex rounded-xl bg-emerald-100 p-2.5 text-emerald-700"><WalletCards size={20} aria-hidden="true" /></span>
      <p className="font-semibold text-slate-800">{title}</p>
      <p className="mt-1 text-sm text-slate-500">{description}</p>
    </div>
  );
}

export const inputClassName =
  'min-h-11 min-w-0 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10';

export const primaryButtonClassName =
  'inline-flex min-h-11 items-center justify-center gap-2 finance-primary rounded-xl bg-emerald-700 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-60';
