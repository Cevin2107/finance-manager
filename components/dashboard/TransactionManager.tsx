'use client';

import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import { ArrowDownLeft, ArrowUpRight, Pencil, Plus, ReceiptText, Search, Trash2, X } from 'lucide-react';
import { createId, type Transaction, useFinanceData } from '@/lib/finance-store';
import {
  EmptyState,
  formatMoney,
  inputClassName,
  PageHeader,
  primaryButtonClassName,
} from '@/components/dashboard/FinanceUI';
import { MoneyInput } from '@/components/dashboard/MoneyInput';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { useToast } from '@/components/ui/ToastProvider';

const incomeCategories = ['Lương', 'Thưởng', 'Đầu tư', 'Kinh doanh', 'Khác'];
const expenseCategories = ['Ăn uống', 'Di chuyển', 'Nhà cửa', 'Mua sắm', 'Y tế', 'Học tập', 'Giải trí', 'Hóa đơn', 'Khác'];
const today = () => {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
};

type TransactionForm = Omit<Transaction, 'id'>;

export function TransactionManager({ initialOpen = false }: { initialOpen?: boolean }) {
  const { transactions, updateFinanceData } = useFinanceData();
  const notify = useToast();
  const [query, setQuery] = useState('');
  const [monthFilter, setMonthFilter] = useState('');
  const [typeFilter, setTypeFilter] = useState<'all' | 'income' | 'expense'>('all');
  const [isOpen, setIsOpen] = useState(initialOpen);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const saving = useRef(false);
  const focusAmountAfterSave = useRef(false);
  const [isSaving, setIsSaving] = useState(false);
  const [saveError, setSaveError] = useState('');
  const [showDetails, setShowDetails] = useState(false);
  const [editing, setEditing] = useState<Transaction | null>(null);
  const [transactionToDelete, setTransactionToDelete] = useState<Transaction | null>(null);
  const [form, setForm] = useState<TransactionForm>({
    type: 'expense',
    category: expenseCategories[0],
    amount: 0,
    description: '',
    date: today(),
  });

  useEffect(() => {
    const dialog = dialogRef.current;
    if (isOpen && dialog && !dialog.open) dialog.showModal();
  }, [isOpen]);

  useEffect(() => {
    if (!isSaving && focusAmountAfterSave.current) {
      focusAmountAfterSave.current = false;
      dialogRef.current?.querySelector<HTMLInputElement>('input[inputmode="numeric"]')?.focus();
    }
  }, [isSaving]);

  const visibleTransactions = useMemo(
    () =>
      [...transactions]
        .filter((transaction) => !monthFilter || transaction.date.slice(0, 7) === monthFilter)
        .filter((transaction) => typeFilter === 'all' || transaction.type === typeFilter)
        .filter((transaction) => {
          const searchText = `${transaction.category} ${transaction.description}`.toLocaleLowerCase('vi');
          return searchText.includes(query.toLocaleLowerCase('vi'));
        })
        .sort((a, b) => b.date.localeCompare(a.date)),
    [transactions, typeFilter, query, monthFilter]
  );

  const openNew = () => {
    setSaveError('');
    setShowDetails(false);
    setEditing(null);
    setForm({ type: 'expense', category: expenseCategories[0], amount: 0, description: '', date: today() });
    setIsOpen(true);
  };

  const openEdit = (transaction: Transaction) => {
    setSaveError('');
    setShowDetails(true);
    setEditing(transaction);
    setForm({
      type: transaction.type,
      category: transaction.category,
      amount: transaction.amount,
      description: transaction.description,
      date: transaction.date,
    });
    setIsOpen(true);
  };

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (saving.current) return;
    setSaveError('');
    if (!form.category || !Number.isSafeInteger(form.amount) || form.amount <= 0 || !form.date) {
      if (!form.date) setShowDetails(true);
      setSaveError('Hãy nhập số tiền nguyên lớn hơn 0, danh mục và ngày giao dịch.');
      return;
    }

    const submitter = (event.nativeEvent as SubmitEvent).submitter;
    const addAnother = !editing && submitter?.getAttribute('value') === 'another';
    const transaction = { ...form, description: form.description.trim(), id: editing?.id ?? createId() };
    saving.current = true;
    setIsSaving(true);
    try {
      await updateFinanceData((data) => ({
        ...data,
        transactions: editing
          ? data.transactions.map((item) => item.id === editing.id ? transaction : item)
          : [transaction, ...data.transactions],
      }));
      if (addAnother) {
        setForm({ ...form, amount: 0, description: '' });
        focusAmountAfterSave.current = true;
      } else {
        dialogRef.current?.close();
      }
      notify(editing ? 'Đã cập nhật giao dịch.' : 'Đã thêm giao dịch.', { type: 'success' });
    } catch (error) {
      setSaveError(error instanceof Error ? error.message : 'Không thể lưu giao dịch.');
    } finally {
      saving.current = false;
      setIsSaving(false);
    }
  };

  const remove = async (transaction: Transaction) => {
    try {
      await updateFinanceData((data) => ({
        ...data,
        transactions: data.transactions.filter((item) => item.id !== transaction.id),
      }));
      notify('Đã xóa giao dịch.', { type: 'success' });
    } catch (saveError) {
      notify(saveError instanceof Error ? saveError.message : 'Không thể xóa giao dịch.', { type: 'error' });
    } finally {
      setTransactionToDelete(null);
    }
  };

  const categories = form.type === 'income' ? incomeCategories : expenseCategories;
  const categoryCounts = new Map<string, number>();
  for (const transaction of transactions) {
    if (transaction.type === form.type) {
      categoryCounts.set(transaction.category, (categoryCounts.get(transaction.category) ?? 0) + 1);
    }
  }
  const quickCategories = [...categories]
    .sort((a, b) => (categoryCounts.get(b) ?? 0) - (categoryCounts.get(a) ?? 0))
    .slice(0, 4);
  const allCategories = categories.includes(form.category) ? categories : [form.category, ...categories];
  const dateLabel = new Date(`${form.date}T12:00:00`).toLocaleDateString('vi-VN');


  return (
    <div className="finance-page">
      <PageHeader
        icon={ReceiptText}
        title="Giao dịch"
        description="Ghi lại mỗi khoản tiền vào và ra, kèm danh mục để biết chi tiêu dành cho việc gì."
        action={<button type="button" onClick={openNew} className={`${primaryButtonClassName} w-full sm:w-auto`}><Plus size={17} /> Thêm giao dịch</button>}
      />

      <div className="finance-surface mb-4 grid min-w-0 gap-3 rounded-3xl border bg-white p-3 sm:grid-cols-2 sm:p-4 xl:grid-cols-[minmax(0,1fr)_minmax(0,13rem)_auto]">
        <label className="relative flex-1">
          <Search size={17} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input aria-label="Tìm giao dịch" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Tìm theo nội dung hoặc danh mục" className={`${inputClassName} pl-10`} />
        </label>
        <div className="flex items-center gap-2">
          <input type="month" aria-label="Lọc giao dịch theo tháng" value={monthFilter} onChange={(event) => setMonthFilter(event.target.value)} className={inputClassName} />
          {monthFilter && (
            <button type="button" onClick={() => setMonthFilter('')} aria-label="Xóa lọc tháng" className="rounded-lg p-2 text-slate-500 hover:bg-slate-100">
              <X size={17} />
            </button>
          )}
        </div>
        <div className="grid grid-cols-3 rounded-xl bg-emerald-50 p-1 sm:col-span-2 xl:col-auto">
          {([
            ['all', 'Tất cả'],
            ['income', 'Khoản thu'],
            ['expense', 'Khoản chi'],
          ] as const).map(([value, label]) => (
            <button
              key={value}
              type="button"
              onClick={() => setTypeFilter(value)}
              aria-pressed={typeFilter === value}
              className={`min-h-10 rounded-lg px-3 py-2 text-sm font-semibold transition ${typeFilter === value ? 'bg-white text-emerald-800 shadow-sm' : 'text-slate-500 hover:text-slate-800'}`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <p className="mb-2 px-1 text-sm font-medium text-slate-600">{visibleTransactions.length} giao dịch</p>
      <div className="finance-surface overflow-hidden rounded-3xl border bg-white">
        <div className="hidden grid-cols-[1.4fr_1fr_1.2fr_1fr_auto] gap-4 border-b border-slate-100 bg-slate-50 px-5 py-3 text-xs font-semibold uppercase tracking-wide text-slate-500 xl:grid">
          <span>Giao dịch</span><span>Danh mục</span><span>Ngày</span><span className="text-right">Số tiền</span><span />
        </div>
        {visibleTransactions.length ? (
          <div className="divide-y divide-slate-100">
            {visibleTransactions.map((transaction) => (
              <div key={transaction.id} className="grid min-w-0 grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-1 px-4 py-3 transition-colors hover:bg-emerald-50/45 sm:px-5 xl:grid-cols-[1.4fr_1fr_1.2fr_1fr_auto] xl:gap-4">
                <div className="flex min-w-0 items-center gap-3">
                  <span className={`rounded-xl p-2.5 ${transaction.type === 'income' ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-600'}`}>
                    {transaction.type === 'income' ? <ArrowDownLeft size={18} /> : <ArrowUpRight size={18} />}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-slate-900">{transaction.description || transaction.category}</p>
                    <p className="text-xs text-slate-500 xl:hidden">{transaction.category} · {new Date(`${transaction.date}T12:00:00`).toLocaleDateString('vi-VN')}</p>
                  </div>
                </div>
                <span className="hidden text-sm text-slate-600 xl:block">{transaction.category}</span>
                <span className="hidden text-sm text-slate-600 xl:block">{new Date(`${transaction.date}T12:00:00`).toLocaleDateString('vi-VN')}</span>
                <span className={`col-start-2 row-start-1 min-w-0 text-right text-xs font-semibold [overflow-wrap:anywhere] sm:whitespace-nowrap sm:text-sm xl:col-auto xl:row-auto xl:text-right ${transaction.type === 'income' ? 'text-emerald-700' : 'text-slate-900'}`}>
                  {transaction.type === 'income' ? '+' : '−'}{formatMoney(transaction.amount)}
                </span>
                <div className="col-start-2 row-start-2 flex justify-end gap-1 xl:col-auto xl:row-auto xl:justify-end">
                  <button type="button" aria-label="Sửa giao dịch" onClick={() => openEdit(transaction)} className="flex min-h-11 min-w-11 items-center justify-center rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700"><Pencil size={16} /></button>
                  <button type="button" aria-label="Xóa giao dịch" onClick={() => setTransactionToDelete(transaction)} className="flex min-h-11 min-w-11 items-center justify-center rounded-lg p-2 text-slate-400 hover:bg-rose-50 hover:text-rose-600"><Trash2 size={16} /></button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="p-5">
            <EmptyState
              title={transactions.length ? 'Không tìm thấy giao dịch phù hợp' : 'Chưa có giao dịch nào'}
              description={transactions.length ? 'Thử từ khóa khác hoặc đổi bộ lọc.' : 'Thêm khoản thu hoặc chi đầu tiên để bắt đầu theo dõi dòng tiền.'}
            />
          </div>
        )}
      </div>

      {isOpen && (
        <dialog
          ref={dialogRef}
          aria-labelledby="transaction-dialog-title"
          onCancel={(event) => { if (saving.current) event.preventDefault(); }}
          onClose={() => setIsOpen(false)}
          onClick={(event) => { if (event.target === event.currentTarget && !saving.current) event.currentTarget.close(); }}
          className="finance-sheet fixed inset-x-0 top-auto bottom-0 m-0 max-h-[calc(100dvh-0.5rem)] w-full max-w-none overflow-hidden rounded-t-3xl bg-white shadow-xl backdrop:bg-slate-950/50 backdrop:backdrop-blur-[2px] sm:inset-0 sm:m-auto sm:max-h-[90dvh] sm:max-w-lg sm:rounded-3xl"
        >
          <form onSubmit={submit} noValidate className="flex max-h-[inherit] flex-col">
            <header className="flex shrink-0 items-center justify-between border-b border-emerald-100 px-5 py-3.5">
              <h2 id="transaction-dialog-title" className="text-xl font-bold tracking-tight text-slate-950">
                {editing ? 'Sửa giao dịch' : 'Thêm giao dịch'}
              </h2>
              <button type="button" aria-label="Đóng" disabled={isSaving} onClick={() => dialogRef.current?.close()} className="grid size-11 place-items-center rounded-xl text-slate-500 hover:bg-emerald-50">
                <X size={20} />
              </button>
            </header>
            <fieldset disabled={isSaving} className="min-h-0 min-w-0 flex-1 space-y-4 overflow-y-auto overscroll-contain p-5">
              <div className="grid grid-cols-2 gap-2 rounded-2xl bg-slate-100 p-1">
                {(['expense', 'income'] as const).map((type) => {
                  const isExpense = type === 'expense';
                  const Icon = isExpense ? ArrowUpRight : ArrowDownLeft;
                  const active = form.type === type;
                  const activeClass = isExpense ? 'bg-rose-100 text-rose-800' : 'bg-emerald-100 text-emerald-800';
                  return (
                    <button
                      key={type}
                      type="button"
                      aria-pressed={active}
                      onClick={() => {
                        if (!active) setForm({ ...form, type, category: (isExpense ? expenseCategories : incomeCategories)[0] });
                      }}
                      className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-xl px-2 text-sm font-semibold ${active ? activeClass : 'text-slate-600 hover:bg-white'}`}
                    >
                      <Icon size={17} aria-hidden="true" />
                      {isExpense ? 'Khoản chi' : 'Khoản thu'}
                    </button>
                  );
                })}
              </div>
              <div className="space-y-2 rounded-2xl border border-emerald-100 bg-emerald-50/50 p-3.5 [&_input]:text-xl [&_input]:font-bold [&_input]:tabular-nums">
                <MoneyInput key={form.type} label="Số tiền" required placeholder="0" value={form.amount} onChange={(amount) => setForm({ ...form, amount })} />
                {!form.amount && !editing && (
                  <div className="flex flex-wrap gap-2" aria-label="Mức tiền nhanh">
                    {(form.type === 'expense' ? [20_000, 50_000, 100_000] : [100_000, 500_000, 1_000_000]).map((amount) => (
                      <button key={amount} type="button" onClick={() => setForm({ ...form, amount })} className="min-h-11 rounded-xl border border-emerald-100 bg-white px-3 text-xs font-semibold text-emerald-800 hover:bg-emerald-100">
                        {formatMoney(amount)}
                      </button>
                    ))}
                  </div>
                )}
              </div>
              <div className="space-y-2">
                <label htmlFor="transaction-category" className="block text-sm font-semibold text-slate-700">Danh mục</label>
                <div className="flex flex-wrap gap-2" aria-label="Danh mục thường dùng">
                  {quickCategories.map((category) => (
                    <button
                      key={category}
                      type="button"
                      aria-pressed={form.category === category}
                      onClick={() => setForm({ ...form, category })}
                      className={`min-h-11 rounded-xl border px-3 text-sm font-semibold ${form.category === category ? 'border-emerald-200 bg-emerald-100 text-emerald-800' : 'border-slate-200 bg-white text-slate-600 hover:bg-emerald-50'}`}
                    >
                      {category}
                    </button>
                  ))}
                </div>
                <select id="transaction-category" value={form.category} onChange={(event) => setForm({ ...form, category: event.target.value })} className={inputClassName}>
                  {allCategories.map((category) => <option key={category} value={category}>{category}</option>)}
                </select>
              </div>
              <div className="rounded-xl border border-slate-200">
                <button type="button" aria-expanded={showDetails} aria-controls="transaction-details" onClick={() => setShowDetails(!showDetails)} className="flex min-h-11 w-full items-center justify-between gap-2 rounded-xl px-3 text-left text-sm font-semibold text-emerald-800 hover:bg-emerald-50">
                  Ngày và ghi chú
                  <span className="text-xs font-medium text-slate-500">{form.date === today() ? 'Hôm nay' : form.date ? dateLabel : 'Chọn ngày'}</span>
                </button>
                <div id="transaction-details" hidden={!showDetails} className="space-y-3 border-t border-slate-100 p-3">
                  <label className="block space-y-1.5 text-sm font-medium text-slate-700">
                    Ngày giao dịch
                    <input required type="date" value={form.date} onChange={(event) => setForm({ ...form, date: event.target.value })} className={inputClassName} />
                  </label>
                  <label className="block space-y-1.5 text-sm font-medium text-slate-700">
                    Ghi chú (không bắt buộc)
                    <input value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} className={inputClassName} placeholder="Ví dụ: Ăn trưa" />
                  </label>
                </div>
              </div>
            </fieldset>
            <footer className="shrink-0 border-t border-emerald-100 bg-white px-5 pt-3 pb-[calc(.75rem+env(safe-area-inset-bottom))]">
              {saveError && <p role="alert" className="mb-2 rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-800">{saveError}</p>}
              <div className="grid grid-cols-1 gap-2 min-[360px]:has-[button[value=another]]:grid-cols-[1fr_auto]">
                <button type="submit" disabled={isSaving} className={primaryButtonClassName}>
                  {isSaving ? 'Đang lưu…' : editing ? 'Lưu thay đổi' : 'Lưu giao dịch'}
                </button>
                {!editing && (
                  <button type="submit" value="another" disabled={isSaving} className="min-h-11 rounded-xl border border-emerald-200 px-3 text-sm font-semibold text-emerald-800 hover:bg-emerald-50 disabled:opacity-60">
                    Lưu và thêm tiếp
                  </button>
                )}
              </div>
            </footer>
          </form>
        </dialog>
      )}
      <ConfirmDialog
        isOpen={transactionToDelete !== null}
        title="Xóa giao dịch?"
        description="Giao dịch này sẽ bị xóa khỏi sổ thu chi."
        onCancel={() => setTransactionToDelete(null)}
        onConfirm={() => {
          if (transactionToDelete) remove(transactionToDelete);
        }}
      />
    </div>
  );
}
