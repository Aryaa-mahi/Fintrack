import React, { useState } from 'react';
import { Budget, Category, Transaction, UserProfile } from '../types';
import { Icon } from './Icons';
import { getCurrencySymbol } from '../lib/currency';

interface BudgetsManagerProps {
  userProfile: UserProfile;
  budgets: Budget[];
  categories: Category[];
  transactions: Transaction[];
  onUpsertBudget: (categoryId: string, limitAmount: number, month: number, year: number) => Promise<void>;
}

export default function BudgetsManager({
  userProfile,
  budgets,
  categories,
  transactions,
  onUpsertBudget
}: BudgetsManagerProps) {
  const [selectedMonth, setSelectedMonth] = useState(() => new Date().getMonth() + 1); // 1-12
  const [selectedYear, setSelectedYear] = useState(() => new Date().getFullYear());

  // Upsert form state
  const [categoryId, setCategoryId] = useState('');
  const [limitAmount, setLimitAmount] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [loading, setLoading] = useState(false);

  // Currency helper
  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: userProfile.currency || 'USD'
    }).format(val);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    const parsedLimit = parseFloat(limitAmount);
    if (isNaN(parsedLimit) || parsedLimit < 0) {
      setErrorMsg('Please specify a positive numerical limit value.');
      return;
    }

    if (!categoryId) {
      setErrorMsg('Please select a target expense category.');
      return;
    }

    setLoading(true);
    try {
      await onUpsertBudget(categoryId, parsedLimit, selectedMonth, selectedYear);
      setLimitAmount('');
      // setCategoryId('');
    } catch (err: any) {
      setErrorMsg(err.message || 'Error updating budget.');
    } finally {
      setLoading(false);
    }
  };

  // --- COMPUTE EXPENDITURES FOR EACH BUDGET ---
  const expenseCategories = categories.filter(c => c.type === 'expense');

  // Filter transaction for current budget selectedMonth/selectedYear
  const monthTransactions = transactions.filter(t => {
    const d = new Date(t.date);
    return (d.getMonth() + 1) === selectedMonth && d.getFullYear() === selectedYear;
  });

  const activeBudgetsCompiled = budgets
    .filter(b => b.month === selectedMonth && b.year === selectedYear)
    .map(b => {
      const cat = categories.find(c => c.id === b.categoryId);
      const categoryName = cat?.name || 'Unknown Category';
      const categoryColor = cat?.color || '#3b82f6';
      const categoryIcon = cat?.icon || 'Tag';

      // Sum actual expense for this category in the selected month
      const spent = monthTransactions
        .filter(t => t.type === 'expense' && t.categoryId === b.categoryId)
        .reduce((sum, t) => sum + t.amount, 0);

      const percent = b.limitAmount > 0 ? (spent / b.limitAmount) * 100 : 0;

      return {
        id: b.id,
        categoryId: b.categoryId,
        categoryName,
        categoryColor,
        categoryIcon,
        limitAmount: b.limitAmount,
        spent,
        percent
      };
    });

  return (
    <div className="space-y-6 pb-12">
      
      {/* Title Header Row */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-neutral-900 font-sans font-sans">Expense Caps</h1>
          <p className="text-sm text-neutral-500 font-sans">
            Limit your discretionary outlays by planning caps against specific items for this month.
          </p>
        </div>

        {/* Date parameters selective block */}
        <div className="flex items-center space-x-3 bg-white border border-neutral-200 p-2 rounded-xl text-xs font-semibold shadow-xs select-none">
          <Icon name="Calendar" size={14} className="text-neutral-400" />
          <select
            id="budget-select-month"
            value={selectedMonth}
            onChange={(e) => setSelectedMonth(Number(e.target.value))}
            className="bg-transparent focus:outline-none focus:ring-0 text-neutral-700 cursor-pointer"
          >
            {[
              { n: 1, l: 'Jan' }, { n: 2, l: 'Feb' }, { n: 3, l: 'Mar' }, { n: 4, l: 'Apr' },
              { n: 5, l: 'May' }, { n: 6, l: 'Jun' }, { n: 7, l: 'Jul' }, { n: 8, l: 'Aug' },
              { n: 9, l: 'Sep' }, { n: 10, l: 'Oct' }, { n: 11, l: 'Nov' }, { n: 12, l: 'Dec' }
            ].map(m => (
              <option key={m.n} value={m.n}>{m.l}</option>
            ))}
          </select>
          <span className="text-neutral-300">|</span>
          <select
            id="budget-select-year"
            value={selectedYear}
            onChange={(e) => setSelectedYear(Number(e.target.value))}
            className="bg-transparent focus:outline-none focus:ring-0 text-neutral-700 cursor-pointer"
          >
            {[2024, 2025, 2026, 2027].map(yr => (
              <option key={yr} value={yr}>{yr}</option>
            ))}
          </select>
        </div>
      </div>

      {/* DUAL WORKSPACE LAYOUT (Bento layout grid) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* LEFT WORKSPACE: Set/Update Budget form (4 cols) */}
        <div className="lg:col-span-4 bg-white border border-neutral-200 p-6 rounded-2xl h-fit shadow-sm space-y-4">
          <div className="space-y-1">
            <h3 className="font-sans text-base font-bold text-neutral-900">Define Budget Limit</h3>
            <p className="text-xs text-neutral-500 leading-normal">
              Register or edit a budget limit cap for the selected period: <span className="font-bold text-neutral-700">{new Date(selectedYear, selectedMonth - 1).toLocaleString('default', { month: 'long', year: 'numeric' })}</span>.
            </p>
          </div>

          {errorMsg && (
            <div className="rounded-xl bg-rose-50 p-3.5 border border-rose-100/50 flex space-x-2.5 text-rose-800 text-xs font-semibold animate-fadeIn">
              <Icon name="AlertTriangle" size={15} className="mt-0.5 text-rose-500 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            
            {/* Category Select Tag option */}
            <div className="space-y-1">
              <label className="text-xs font-bold text-neutral-600 block">Expense Category</label>
              <select
                id="budgetform-select-category"
                required
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                className="w-full px-3 py-2.5 bg-white border border-neutral-300 rounded-xl text-neutral-800 text-sm focus:outline-none focus:ring-1 focus:ring-emerald-500 focus:border-emerald-500"
              >
                <option value="" disabled>Select category tag</option>
                {expenseCategories.map(c => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
            </div>

            {/* Limit Sum Value */}
            <div className="space-y-1">
              <label className="text-xs font-bold text-neutral-600 block">Limit amount ({userProfile.currency || 'USD'})</label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-neutral-400 font-mono font-bold text-sm">
                  {getCurrencySymbol(userProfile.currency)}
                </span>
                <input
                  id="budgetform-input-limit"
                  type="number"
                  step="0.01"
                  required
                  placeholder="0.00"
                  value={limitAmount}
                  onChange={(e) => setLimitAmount(e.target.value)}
                  className="w-full pl-8 pr-3 py-2.5 border border-neutral-300 rounded-xl focus:outline-none focus:ring-1 focus:ring-emerald-500 text-sm font-semibold font-mono"
                />
              </div>
            </div>

            <button
              id="budgetform-btn-submit"
              type="submit"
              disabled={loading}
              className="w-full py-3 px-4 border border-transparent rounded-xl shadow-xs text-sm font-bold text-white bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 transition cursor-pointer"
            >
              {loading ? 'Processing limit...' : 'Apply Budget Cap'}
            </button>

          </form>
        </div>

        {/* RIGHT WORKSPACE: ACTIVE BUDGET CARDS (8 cols) */}
        <div className="lg:col-span-8 bg-white border border-neutral-200 p-6 rounded-2xl shadow-sm space-y-6">
          
          <div>
            <span className="text-xs text-emerald-600 font-bold uppercase tracking-widest block font-sans">Limits Monitor</span>
            <h3 className="font-sans text-lg font-bold text-neutral-900">
              Allocated Budget Goals status for {new Date(selectedYear, selectedMonth - 1).toLocaleString('default', { month: 'long', year: 'numeric' })}
            </h3>
          </div>

          {activeBudgetsCompiled.length === 0 ? (
            <div className="py-24 border border-dashed border-neutral-200 rounded-2xl bg-neutral-50/50 flex flex-col items-center justify-center text-center max-w-md mx-auto space-y-3 p-6 text-neutral-400">
              <div className="h-12 w-12 bg-white text-neutral-300 border border-neutral-200 rounded-xl flex items-center justify-center shadow-xs">
                <Icon name="Sliders" size={24} />
              </div>
              <div className="space-y-1">
                <span className="font-bold text-neutral-800 block text-sm">No Active Monthly Budget Cap Established</span>
                <p className="text-xs leading-normal text-neutral-550 text-neutral-500">
                  You haven't planned any maximum expenditure limits against categories yet for this period. Use the sidebar form to register your first limit!
                </p>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {activeBudgetsCompiled.map((b) => {
                const isOver = b.spent > b.limitAmount;
                const isWarning = !isOver && b.percent >= 80;

                const getBarColor = () => {
                  if (isOver) return 'bg-rose-600';
                  if (isWarning) return 'bg-amber-500';
                  return 'bg-emerald-500';
                };

                return (
                  <div 
                    key={b.id} 
                    className={`border p-5 rounded-2xl transition shadow-xs flex flex-col justify-between h-44 ${
                      isOver 
                        ? 'border-rose-200 bg-rose-50/20' 
                        : isWarning 
                        ? 'border-amber-200 bg-amber-50/20' 
                        : 'border-neutral-200 bg-white hover:shadow-md'
                    }`}
                  >
                    {/* Card Title Header icon */}
                    <div className="flex items-start justify-between">
                      <div className="flex items-center space-x-3 truncate">
                        <div 
                          className="h-10 w-10 rounded-xl border flex items-center justify-center shrink-0"
                          style={{
                            backgroundColor: b.categoryColor + '15',
                            borderColor: b.categoryColor + '30',
                            color: b.categoryColor
                          }}
                        >
                          <Icon name={b.categoryIcon} size={18} />
                        </div>
                        <div className="truncate">
                          <span className="font-bold text-neutral-800 block truncate">{b.categoryName}</span>
                          <span className="text-[10px] text-neutral-400 font-medium">Monthly cap tag</span>
                        </div>
                      </div>
                      
                      {/* Delete icon index */}
                      <button
                        title="Edit limit"
                        onClick={() => {
                          setCategoryId(b.categoryId);
                          setLimitAmount(b.limitAmount.toString());
                        }}
                        className="p-1.5 rounded-lg border border-neutral-200 bg-white text-neutral-500 hover:text-neutral-800 hover:shadow-xs transition"
                      >
                        <Icon name="Edit2" size={12} />
                      </button>
                    </div>

                    {/* Numeric tracking balances */}
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between text-xs font-semibold">
                        <div className="flex items-baseline space-x-1">
                          <span className={`${isOver ? 'text-rose-600 font-extrabold' : 'text-neutral-900 font-extrabold'} font-mono`}>
                            {formatCurrency(b.spent)}
                          </span>
                          <span className="text-[10px] text-neutral-450 font-medium text-neutral-400">spent</span>
                        </div>
                        <div className="text-[10px] text-neutral-400 font-semibold font-mono">
                          Limit: {formatCurrency(b.limitAmount)}
                        </div>
                      </div>

                      {/* Progress Line */}
                      <div className="h-2 w-full bg-neutral-100 rounded-full overflow-hidden">
                        <div 
                          className={`h-full rounded-full transition-all duration-300 ${getBarColor()}`}
                          style={{ width: `${Math.min(100, b.percent)}%` }} 
                        />
                      </div>

                      <div className="flex items-center justify-between text-[10px]">
                        <span className={`font-semibold ${isOver ? 'text-rose-600' : isWarning ? 'text-amber-600' : 'text-emerald-700'}`}>
                          {isOver ? 'Limit Exceeded!' : isWarning ? 'Depleted budget warning' : 'Safe spend limit'}
                        </span>
                        <span className="font-mono font-bold text-neutral-600">{Math.round(b.percent)}%</span>
                      </div>
                    </div>

                  </div>
                );
              })}
            </div>
          )}

        </div>

      </div>

    </div>
  );
}
