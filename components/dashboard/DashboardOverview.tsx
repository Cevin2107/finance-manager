'use client';

import Link from 'next/link';
import {
  ArrowDownLeft,
  ArrowUpRight,
  CalendarDays,
  ChartNoAxesCombined,
  Plus,
  Target,
  Wallet,
} from 'lucide-react';
import { useFinanceData } from '@/lib/finance-store';
import { ShareMonthButton } from '@/components/dashboard/ShareMonthButton';
import {
  EmptyState,
  formatMoney,
  Panel,
} from '@/components/dashboard/FinanceUI';

function localDate(date: string) {
  return new Date(`${date}T12:00:00`).toLocaleDateString('vi-VN', {
    day: '2-digit',
    month: 'short',
  });
}

export function DashboardOverview() {
  const { transactions, budgets, goals } = useFinanceData();
  const today = new Date();
  const monthTransactions = transactions.filter((transaction) => {
    const date = new Date(`${transaction.date}T12:00:00`);
    return date.getMonth() === today.getMonth() && date.getFullYear() === today.getFullYear();
  });
  const income = monthTransactions
    .filter((transaction) => transaction.type === 'income')
    .reduce((sum, transaction) => sum + transaction.amount, 0);
  const expenses = monthTransactions
    .filter((transaction) => transaction.type === 'expense')
    .reduce((sum, transaction) => sum + transaction.amount, 0);
  const totalBalance = transactions.reduce(
    (balance, transaction) =>
      balance + (transaction.type === 'income' ? transaction.amount : -transaction.amount),
    0
  );
  const savedBalance = goals.reduce((balance, goal) => balance + goal.currentAmount, 0);
  const spendableBalance = totalBalance - savedBalance;
  const savingsRate = income > 0 ? Math.max(0, Math.round(((income - expenses) / income) * 100)) : 0;
  const recentTransactions = [...transactions]
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 5);
  const spendingByCategory = monthTransactions
    .filter((transaction) => transaction.type === 'expense')
    .reduce<Record<string, number>>((totals, transaction) => {
      totals[transaction.category] = (totals[transaction.category] || 0) + transaction.amount;
      return totals;
    }, {});
  const categories = Object.entries(spendingByCategory).sort((a, b) => b[1] - a[1]).slice(0, 4);
  const monthBudgets = budgets.filter(({ month, year }) => month === today.getMonth() + 1 && year === today.getFullYear());
  const monthLabel = `Tháng ${today.getMonth() + 1}, ${today.getFullYear()}`;

  const stats = [
    { label: 'Thu nhập', value: formatMoney(income), icon: ArrowDownLeft, tone: 'overview-income', count: monthTransactions.filter(({ type }) => type === 'income').length },
    { label: 'Chi tiêu', value: formatMoney(expenses), icon: ArrowUpRight, tone: 'overview-expense', count: monthTransactions.filter(({ type }) => type === 'expense').length },
  ];

  return (
    <div className="overview mx-auto flex w-full max-w-[1240px] flex-col gap-5 sm:gap-6">
      <header className="flex flex-wrap items-end justify-between gap-x-8 gap-y-4">
        <div>
          <p className="mb-2 inline-flex items-center gap-2 rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-800">
            <CalendarDays size={14} aria-hidden="true" />
            {monthLabel}
          </p>
          <h1 className="text-[2rem] leading-tight font-bold tracking-tight text-slate-950 sm:text-[2.75rem]">Tổng quan tài chính</h1>
        </div>
        <div className="flex w-full flex-wrap items-center gap-2 sm:w-auto">
          <Link href="/dashboard/transactions?new=1" className="inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-xl bg-emerald-700 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-800 active:scale-[.98] motion-reduce:transform-none sm:flex-none">
            <Plus size={18} aria-hidden="true" />
            Thêm giao dịch
          </Link>
          <ShareMonthButton className="inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-xl border border-emerald-200 bg-white px-3 py-2.5 text-sm font-semibold text-emerald-800 transition hover:bg-emerald-50 sm:flex-none" />
        </div>
      </header>

      <div className="grid gap-3 lg:grid-cols-[1.25fr_1fr] xl:gap-5">
        <section className="overview-balance min-w-0 overflow-hidden rounded-3xl p-5 text-white sm:p-7">
          <div className="relative">
            <div className="flex items-center gap-2.5 text-sm font-medium text-emerald-100">
              <span className="rounded-xl bg-white/15 p-2"><Wallet size={18} aria-hidden="true" /></span>
              Tiền còn để chi
            </div>
            <p className="mt-3 text-[clamp(1.75rem,7vw,3.25rem)] leading-tight font-bold tracking-tight tabular-nums [overflow-wrap:anywhere]">{formatMoney(spendableBalance)}</p>
            <div className="mt-5 grid grid-cols-2 gap-3 border-t border-white/20 pt-3 sm:gap-6">
              <div className="min-w-0">
                <p className="text-xs text-emerald-100">Tổng số dư</p>
                <p className="mt-1 font-semibold tabular-nums [overflow-wrap:anywhere]">{formatMoney(totalBalance)}</p>
              </div>
              <div className="min-w-0">
                <p className="text-xs text-emerald-100">Đã dành cho mục tiêu</p>
                <p className="mt-1 font-semibold tabular-nums [overflow-wrap:anywhere]">{formatMoney(savedBalance)}</p>
              </div>
            </div>
          </div>
        </section>

        <div className="grid min-w-0 grid-cols-2 gap-3">
          {stats.map(({ label, value, icon: Icon, tone, count }) => (
            <section key={label} className={`overview-stat ${tone} min-w-0 rounded-2xl border p-3.5 sm:p-5`}>
              <span className="inline-flex rounded-xl bg-white/75 p-2"><Icon size={19} aria-hidden="true" /></span>
              <h2 className="mt-2 text-sm font-semibold">{label}</h2>
              <p className="mt-1 text-base leading-tight font-bold tracking-tight text-slate-950 tabular-nums [overflow-wrap:anywhere] sm:text-xl">{value}</p>
              <p className="mt-1 text-xs">{count} giao dịch tháng này</p>
            </section>
          ))}
          <section className="col-span-2 flex min-w-0 items-center gap-3 rounded-2xl border border-teal-100 bg-white p-3.5 sm:px-5">
            <span className="shrink-0 rounded-xl bg-teal-100 p-2 text-teal-700"><ChartNoAxesCombined size={19} aria-hidden="true" /></span>
            <div className="min-w-0 flex-1">
              <h2 className="text-sm font-semibold text-slate-900">Tỷ lệ tiết kiệm tháng này</h2>
              <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-teal-100" aria-hidden="true">
                <div className="overview-progress h-full rounded-full bg-teal-600" style={{ width: `${Math.min(100, savingsRate)}%` }} />
              </div>
            </div>
            <p className="font-bold text-teal-700 tabular-nums">{savingsRate}%</p>
          </section>
        </div>
      </div>
      <div className="grid gap-5 md:grid-cols-[1.15fr_1fr] sm:gap-6">
        <Panel
          className="overview-panel"
          title="Chi tiêu theo mục đích"
          description="Tỷ trọng trong tổng chi tháng này"
          action={<Link href="/dashboard/reports" className="shrink-0 rounded-lg bg-emerald-50 px-2.5 py-2 text-xs font-semibold text-emerald-800 hover:bg-emerald-100">Báo cáo</Link>}
        >
          {categories.length ? (
            <div className="space-y-5">
              {categories.map(([category, amount], index) => (
                <div key={category}>
                  <div className="mb-2 flex items-center justify-between gap-2 text-sm">
                    <span className="font-medium text-slate-700">{category}</span>
                    <span className="text-right font-semibold text-slate-900">{formatMoney(amount)}</span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                    <div
                      className={`overview-progress h-full rounded-full ${['bg-emerald-700', 'bg-teal-600', 'bg-sky-600', 'bg-lime-600'][index]}`}
                      style={{ width: `${expenses > 0 ? (amount / expenses) * 100 : 0}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <EmptyState title="Chưa có khoản chi nào trong tháng này" description="Thêm giao dịch chi tiêu để xem tiền của bạn đang được dùng vào đâu." />
          )}
        </Panel>

        <Panel
          className="overview-panel"
          title="Giao dịch gần đây"
          description="Những khoản thu chi mới nhất"
          action={<Link href="/dashboard/transactions" className="shrink-0 rounded-lg bg-emerald-50 px-2.5 py-2 text-xs font-semibold text-emerald-800 hover:bg-emerald-100">Tất cả</Link>}
        >
          {recentTransactions.length ? (
            <div className="divide-y divide-slate-100">
              {recentTransactions.map((transaction) => (
                <div key={transaction.id} className="flex items-center gap-3 py-3 first:pt-0 last:pb-0">
                  <span className={`rounded-xl p-2.5 ${transaction.type === 'income' ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-600'}`}>
                    {transaction.type === 'income' ? <ArrowDownLeft size={17} /> : <ArrowUpRight size={17} />}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-slate-800">{transaction.description || transaction.category}</p>
                    <p className="mt-0.5 text-xs text-slate-500">{transaction.category} · {localDate(transaction.date)}</p>
                  </div>
                  <p className={`max-w-[40%] break-words text-right text-xs font-semibold [overflow-wrap:anywhere] sm:max-w-none sm:whitespace-nowrap sm:text-sm ${transaction.type === 'income' ? 'text-emerald-700' : 'text-slate-800'}`}>
                    {transaction.type === 'income' ? '+' : '−'}{formatMoney(transaction.amount)}
                  </p>
                </div>
              ))}
            </div>
          ) : (
            <EmptyState title="Sổ của bạn đang trống" description="Ghi lại khoản thu hoặc chi đầu tiên để bắt đầu theo dõi." />
          )}
        </Panel>
      </div>

      <div className="grid gap-5 md:grid-cols-[1.15fr_1fr] sm:gap-6">
        <Panel
          className="overview-panel"
          title="Ngân sách tháng"
          description="Theo dõi hạn mức chi tiêu theo danh mục"
          action={<Link href="/dashboard/budget" className="shrink-0 rounded-lg bg-emerald-50 px-2.5 py-2 text-xs font-semibold text-emerald-800 hover:bg-emerald-100">Quản lý</Link>}
        >
          {monthBudgets.length ? (
            <div className="space-y-4">
              {monthBudgets.slice(0, 3).map((budget) => {
                const spent = spendingByCategory[budget.category] ?? 0;
                const percent = budget.limit > 0 ? Math.min(100, (spent / budget.limit) * 100) : 0;

                return (
                  <div key={budget.id}>
                    <div className="mb-2 flex flex-wrap justify-between gap-x-2 text-sm">
                      <span className="font-medium text-slate-700">{budget.category}</span>
                      <span className="text-slate-500">{formatMoney(spent)} / {formatMoney(budget.limit)}</span>
                    </div>
                    <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                      <div className={`h-full rounded-full ${percent >= 100 ? 'bg-rose-500' : 'bg-emerald-600'}`} style={{ width: `${percent}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <EmptyState title="Chưa có ngân sách" description="Đặt hạn mức cho từng danh mục để chủ động kiểm soát chi tiêu." />
          )}
        </Panel>

        <Panel
          className="overview-panel"
          title="Mục tiêu tiết kiệm"
          description="Từng bước dành dụm cho điều quan trọng"
          action={<Link href="/dashboard/savings" className="shrink-0 rounded-lg bg-emerald-50 px-2.5 py-2 text-xs font-semibold text-emerald-800 hover:bg-emerald-100">Xem mục tiêu</Link>}
        >
          {goals.length ? (
            <div className="space-y-4">
              {goals.slice(0, 2).map((goal) => {
                const progress = goal.targetAmount > 0 ? Math.min(100, (goal.currentAmount / goal.targetAmount) * 100) : 0;
                return (
                  <div key={goal.id} className="rounded-xl bg-slate-50 p-4">
                    <div className="flex items-center gap-3">
                      <span className="rounded-xl bg-amber-50 p-2.5 text-amber-700"><Target size={18} /></span>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold text-slate-800">{goal.name}</p>
                        <p className="mt-0.5 text-xs text-slate-500">{formatMoney(goal.currentAmount)} / {formatMoney(goal.targetAmount)}</p>
                      </div>
                      <span className="shrink-0 rounded-lg bg-emerald-50 px-2.5 py-2 text-xs font-semibold text-emerald-800 hover:bg-emerald-100">{Math.round(progress)}%</span>
                    </div>
                    <div className="mt-3 h-2 overflow-hidden rounded-full bg-white">
                      <div className="overview-progress h-full rounded-full bg-amber-400" style={{ width: `${progress}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <EmptyState title="Bắt đầu một mục tiêu" description="Quỹ dự phòng, chuyến đi hay món đồ bạn mong muốn — hãy đặt mục tiêu đầu tiên." />
          )}
        </Panel>
      </div>
    </div>
  );
}
