'use client';

import { useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowRight, Eye, EyeOff, LockKeyhole, PiggyBank } from 'lucide-react';

export function AccessLoginForm() {
  const router = useRouter();
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setIsSubmitting(true);
    try {
      const response = await fetch('/api/access/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password, rememberMe }),
      });
      const result: unknown = await response.json();
      if (!response.ok) {
        const message =
          typeof result === 'object' &&
          result !== null &&
          'error' in result &&
          typeof result.error === 'string'
            ? result.error
            : 'Không thể đăng nhập. Vui lòng thử lại.';
        setError(message);
        return;
      }
      router.replace('/dashboard');
      router.refresh();
    } catch (requestError) {
      console.error('Không thể gửi yêu cầu đăng nhập:', requestError);
      setError('Không thể kết nối máy chủ. Vui lòng thử lại.');
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main className="finance-gate flex min-h-dvh items-center justify-center px-4 py-8">
      <div className="finance-surface grid w-full max-w-4xl overflow-hidden rounded-[2rem] border bg-white md:grid-cols-[.95fr_1fr]">
        <aside className="overview-balance overflow-hidden p-6 text-white sm:p-8 md:flex md:min-h-[500px] md:flex-col md:justify-between md:p-10">
          <div className="relative flex items-center gap-3 font-bold tracking-tight">
            <span className="rounded-2xl bg-white/15 p-2.5"><PiggyBank size={24} aria-hidden="true" /></span>
            Sổ Thu Chi
          </div>
          <p className="relative hidden max-w-[16rem] text-4xl leading-tight font-bold tracking-tight md:block">Quản lý thu chi cá nhân</p>
        </aside>
        <section className="p-5 sm:p-9 md:self-center">
          <h1 className="mt-2 text-3xl font-semibold tracking-tight text-slate-950">
            Đăng nhập
          </h1>
          <p className="mt-2 text-sm leading-6 text-slate-500">
            Khu vực quản lý thu chi được bảo vệ bằng mật khẩu.
          </p>
          <form onSubmit={handleSubmit} className="mt-7 space-y-5">
            <label className="block">
              <span className="mb-2 block text-sm font-medium text-slate-700">Mật khẩu</span>
              <span className="relative block">
                <LockKeyhole
                  size={17}
                  className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                />
                <input
                  required
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  className="min-h-12 w-full rounded-xl border border-slate-200 bg-white pl-10 pr-12 text-sm text-slate-900 outline-none focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10"
                />
                <button type="button" aria-label={showPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'} onClick={() => setShowPassword(!showPassword)} className="absolute inset-y-0 right-0 flex w-11 items-center justify-center rounded-xl text-slate-500 hover:text-emerald-800">
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </span>
            </label>
            <label className="flex cursor-pointer items-start gap-3 text-sm text-slate-600">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(event) => setRememberMe(event.target.checked)}
                className="mt-0.5 h-4 w-4 rounded border-slate-300 accent-emerald-700"
              />
              <span>
                <span className="block font-medium text-slate-800">Lưu đăng nhập trên thiết bị này</span>
                <span className="mt-0.5 block text-xs text-slate-500">
                  Không cần nhập lại trong 30 ngày. Bỏ chọn để chỉ đăng nhập trong phiên này.
                </span>
              </span>
            </label>
            {error && (
              <p role="alert" className="rounded-xl bg-rose-50 px-3.5 py-3 text-sm text-rose-700">
                {error}
              </p>
            )}
            <button
              type="submit"
              disabled={isSubmitting || !password}
              className="finance-primary inline-flex min-h-12 w-full items-center justify-center rounded-xl bg-emerald-700 px-4 text-sm font-semibold text-white transition hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-60 gap-2"
            >
              {isSubmitting ? 'Đang kiểm tra…' : 'Đăng nhập'}
              {!isSubmitting && <ArrowRight size={17} aria-hidden="true" />}
            </button>
          </form>
        </section>
      </div>
    </main>
  );
}
