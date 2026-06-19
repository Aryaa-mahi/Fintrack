import React, { useState } from 'react';
import { Transaction, Category, Budget, UserProfile } from '../types';
import { Icon } from './Icons';
import { getCurrencySymbol } from '../lib/currency';

interface DashboardProps {
  userProfile: UserProfile;
  transactions: Transaction[];
  categories: Category[];
  budgets: Budget[];
  onAddTransactionQuick: (tx: any) => Promise<void>;
  onNavigateToView: (view: string) => void;
}

export default function Dashboard({
  userProfile,
  transactions,
  categories,
  budgets,
  onAddTransactionQuick,
  onNavigateToView
}: DashboardProps) {
  // Local quick-add form state
  const [showQuickAdd, setShowQuickAdd] = useState(false);
  const [amount, setAmount] = useState('');
  const [type, setType] = useState<'income' | 'expense'>('expense');
  const [categoryId, setCategoryId] = useState('');
  const [date, setDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [description, setDescription] = useState('');
  const [isRecurring, setIsRecurring] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  // Currency helper
  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: userProfile.currency || 'USD'
    }).format(val);
  };

  // --- COMPUTE STATISTICS ---
  const currentMonth = new Date().getMonth() + 1; // 1-12
  const currentYear = new Date().getFullYear();

  // Filter current month items
  const currentMonthTransactions = transactions.filter(t => {
    const d = new Date(t.date);
    return d.getMonth() + 1 === currentMonth && d.getFullYear() === currentYear;
  });

  // Totals calculations
  const totalIncome = currentMonthTransactions
    .filter(t => t.type === 'income')
    .reduce((sum, t) => sum + t.amount, 0);

  const totalExpense = currentMonthTransactions
    .filter(t => t.type === 'expense')
    .reduce((sum, t) => sum + t.amount, 0);

  const netSavings = totalIncome - totalExpense;

  // Let's compute historical balance over all transactions
  const totalAllTimeIncome = transactions.filter(t => t.type === 'income').reduce((sum, t) => sum + t.amount, 0);
  const totalAllTimeExpense = transactions.filter(t => t.type === 'expense').reduce((sum, t) => sum + t.amount, 0);
  const netAllTimeBalance = totalAllTimeIncome - totalAllTimeExpense;

  // Expense categories aggregate for donut/pie mapping
  const expenseByCategory: { [catId: string]: { name: string; amount: number; color: string; icon: string } } = {};
  currentMonthTransactions
    .filter(t => t.type === 'expense')
    .forEach(t => {
      const catId = t.categoryId || 'uncategorized';
      const cat = categories.find(c => c.id === catId);
      const catName = cat?.name || 'Uncategorized';
      const catColor = cat?.color || '#9ca3af';
      const catIcon = cat?.icon || 'Tag';

      if (!expenseByCategory[catId]) {
        expenseByCategory[catId] = { name: catName, amount: 0, color: catColor, icon: catIcon };
      }
      expenseByCategory[catId].amount += t.amount;
    });

  const expenseCategoriesOrdered = Object.values(expenseByCategory).sort((a, b) => b.amount - a.amount);
  const totalExpenseCategorySum = expenseCategoriesOrdered.reduce((sum, c) => sum + c.amount, 0);

  // Active budgets limit matching
  const activeBudgetAlerts = budgets.map(b => {
    const cat = categories.find(c => c.id === b.categoryId);
    const catName = cat?.name || 'Unknown Category';
    const catColor = cat?.color || '#ef4444';
    // Sum expense in this month for this category
    const actualExpense = currentMonthTransactions
      .filter(t => t.type === 'expense' && t.categoryId === b.categoryId)
      .reduce((sum, t) => sum + t.amount, 0);

    const percent = b.limitAmount > 0 ? (actualExpense / b.limitAmount) * 100 : 0;

    return {
      budgetId: b.id,
      categoryName: catName,
      color: catColor,
      limit: b.limitAmount,
      spent: actualExpense,
      percent: percent
    };
  });

  const urgentAlerts = activeBudgetAlerts.filter(a => a.percent >= 90);

  const handleQuickAddSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    const parsedAmount = parseFloat(amount);
    if (isNaN(parsedAmount) || parsedAmount <= 0) {
      setErrorMsg('Please enter a valid expense or income amount greater than zero.');
      return;
    }

    if (!categoryId) {
      setErrorMsg('Please pick a category.');
      return;
    }

    setSubmitting(true);
    try {
      await onAddTransactionQuick({
        amount: parsedAmount,
        type,
        categoryId,
        date,
        description: description.trim() || `${type.charAt(0).toUpperCase() + type.slice(1)} entry`,
        isRecurring
      });
      // reset
      setAmount('');
      setDescription('');
      setIsRecurring(false);
      setShowQuickAdd(false);
    } catch (err: any) {
      setErrorMsg(err.message || 'Error processing transaction.');
    } finally {
      setSubmitting(false);
    }
  };

  // Switch type and pre-pick first category of that type
  const handleTypeChange = (newType: 'income' | 'expense') => {
    setType(newType);
    const firstCat = categories.find(c => c.type === newType);
    if (firstCat) setCategoryId(firstCat.id);
  };

  return (
    <div className="space-y-8 pb-12">
      
      {/* Title greeting row */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-neutral-900 font-sans">
            Welcome back, <span className="text-emerald-600">{userProfile.fullName}</span>
          </h1>
          <p className="text-sm text-neutral-500">
            Here is a summary of your financial status for the month of <span className="font-semibold text-neutral-700">{new Date().toLocaleString('default', { month: 'long', year: 'numeric' })}</span>.
          </p>
        </div>
        
        {/* CTAs */}
        <div className="flex items-center space-x-3">
          <button
            id="btn-trigger-quickadd"
            onClick={() => {
              // Pre-select first category
              const firstCat = categories.find(c => c.type === type);
              if (firstCat) setCategoryId(firstCat.id);
              setShowQuickAdd(true);
            }}
            className="inline-flex items-center space-x-2 bg-emerald-600 hover:bg-emerald-500 text-white px-5 py-3 rounded-xl font-semibold text-sm transition-all shadow-md shadow-emerald-600/10 active:scale-95 cursor-pointer"
          >
            <Icon name="Plus" size={16} />
            <span>Add Transaction</span>
          </button>
        </div>
      </div>

      {/* OVERVIEW STATS GRID */}
      <div id="stats-dashboard-grid" className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {/* Net Cash value */}
        <div className="bg-white border border-neutral-200 p-6 rounded-2xl flex items-center justify-between shadow-sm hover:shadow-md transition">
          <div className="space-y-1">
            <span className="text-xs text-neutral-400 font-bold uppercase tracking-widest block">Net Balance (All-Time)</span>
            <span className={`font-mono text-xl md:text-2xl font-extrabold block ${netAllTimeBalance >= 0 ? 'text-neutral-900' : 'text-rose-600'}`}>
              {formatCurrency(netAllTimeBalance)}
            </span>
            <span className="text-[10px] text-neutral-500 font-medium">Accumulated wallet assets</span>
          </div>
          <div className="h-12 w-12 rounded-xl bg-neutral-900 text-white flex items-center justify-center">
            <Icon name="Briefcase" size={20} />
          </div>
        </div>

        {/* Current Income month */}
        <div className="bg-white border border-neutral-200 p-6 rounded-2xl flex items-center justify-between shadow-sm hover:shadow-md transition">
          <div className="space-y-1">
            <span className="text-xs text-neutral-400 font-bold uppercase tracking-widest block">Monthly Income</span>
            <span className="font-mono text-xl md:text-2xl font-extrabold text-emerald-600 block">
              +{formatCurrency(totalIncome)}
            </span>
            <span className="text-[10px] text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full font-medium inline-block">
              {currentMonthTransactions.filter(t => t.type === 'income').length} active sources
            </span>
          </div>
          <div className="h-12 w-12 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
            <Icon name="TrendingUp" size={20} />
          </div>
        </div>

        {/* Current Expense Month */}
        <div className="bg-white border border-neutral-200 p-6 rounded-2xl flex items-center justify-between shadow-sm hover:shadow-md transition">
          <div className="space-y-1">
            <span className="text-xs text-neutral-400 font-bold uppercase tracking-widest block">Monthly Expenses</span>
            <span className="font-mono text-xl md:text-2xl font-extrabold text-rose-600 block">
              -{formatCurrency(totalExpense)}
            </span>
            <span className="text-[10px] text-rose-700 bg-rose-50 px-2 py-0.5 rounded-full font-medium inline-block">
              {currentMonthTransactions.filter(t => t.type === 'expense').length} items billed
            </span>
          </div>
          <div className="h-12 w-12 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center">
            <Icon name="TrendingDown" size={20} />
          </div>
        </div>

        {/* Current Savings Month */}
        <div className="bg-white border border-neutral-200 p-6 rounded-2xl flex items-center justify-between shadow-sm hover:shadow-md transition">
          <div className="space-y-1">
            <span className="text-xs text-neutral-400 font-bold uppercase tracking-widest block">Savings This Month</span>
            <span className={`font-mono text-xl md:text-2xl font-extrabold block ${netSavings >= 0 ? 'text-emerald-700' : 'text-rose-700'}`}>
              {netSavings >= 0 ? '+' : ''}{formatCurrency(netSavings)}
            </span>
            <span className="text-[10px] text-neutral-500 font-medium">
              {totalIncome > 0 
                ? `${Math.max(0, Math.round((netSavings / totalIncome) * 100))}% savings rate` 
                : 'Zero income logged'}
            </span>
          </div>
          <div className="h-12 w-12 rounded-xl bg-teal-50 text-teal-600 flex items-center justify-center">
            <Icon name="CheckCircle" size={20} />
          </div>
        </div>
      </div>

      {/* URGENT BUDGET LIMIT WARNINGS */}
      {urgentAlerts.length > 0 && (
        <div id="urgent-budget-banner" className="bg-amber-50 border border-amber-200 p-4 rounded-2xl flex flex-col md:flex-row md:items-center justify-between gap-4 animate-fadeIn">
          <div className="flex items-start space-x-3 text-amber-900">
            <Icon name="AlertTriangle" size={20} className="text-amber-600 shrink-0 mt-0.5" />
            <div className="space-y-0.5">
              <span className="font-bold text-sm block">Warning: Budget Overruns Approaching</span>
              <p className="text-xs text-amber-700">
                You have reached {urgentAlerts.length} critical limits with 90%+ of Category budget caps depleted. Consider curtailing discretionary expenditure.
              </p>
            </div>
          </div>
          <button
            id="btn-fix-budgets"
            onClick={() => onNavigateToView('budgets')}
            className="shrink-0 text-amber-900 bg-amber-100 hover:bg-amber-200 transition px-3.5 py-1.5 rounded-lg text-xs font-semibold cursor-pointer border border-amber-200"
          >
            Manage goals
          </button>
        </div>
      )}

      {/* DOUBLE SECTION VISUALS BOARD */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* LEFT: Category Expense Breakdown (Donut + Progression list) */}
        <div className="lg:col-span-7 bg-white border border-neutral-200 p-6 rounded-2xl space-y-6 flex flex-col justify-between shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <span className="font-sans text-xs font-bold text-emerald-600 uppercase tracking-widest block">Allocations</span>
              <h3 className="font-sans text-lg font-bold text-neutral-900">Expense Categories Breakdown</h3>
            </div>
            <button 
              onClick={() => onNavigateToView('reports')}
              className="text-xs text-neutral-500 hover:text-emerald-600 hover:underline transition cursor-pointer"
            >
              Analyze reports
            </button>
          </div>

          {expenseCategoriesOrdered.length === 0 ? (
            <div className="h-60 flex flex-col items-center justify-center text-neutral-400 space-y-2 border border-dashed border-neutral-200 rounded-xl bg-neutral-50/50 p-6">
              <Icon name="PieChart" size={32} className="text-neutral-300" />
              <p className="text-xs text-neutral-500 font-medium">No expenses cataloged this month yet.</p>
              <span className="text-[10px] text-neutral-400">Add an expense to populate this allocation graph</span>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
              
              {/* SVG Custom High-End Donut visualization (5 cols) */}
              <div className="md:col-span-5 flex justify-center">
                <div className="relative w-40 h-40">
                  <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                    <circle 
                      cx="50" 
                      cy="50" 
                      r="40" 
                      fill="transparent" 
                      stroke="#f3f4f6" 
                      strokeWidth="12" 
                    />
                    {/* Render slices using cumulative percentages */}
                    {(() => {
                      let cumulativePercent = 0;
                      return expenseCategoriesOrdered.map((cat, idx) => {
                        const pct = totalExpenseCategorySum > 0 ? (cat.amount / totalExpenseCategorySum) * 100 : 0;
                        const strokeDasharray = `${pct} ${100 - pct}`;
                        const strokeDashoffset = -cumulativePercent;
                        cumulativePercent += pct;
                        return (
                          <circle
                            key={cat.name + idx}
                            cx="50"
                            cy="50"
                            r="40"
                            fill="transparent"
                            stroke={cat.color}
                            strokeWidth="12"
                            strokeDasharray={strokeDasharray}
                            strokeDashoffset={strokeDashoffset}
                            className="transition-all duration-500 hover:stroke-[14px]"
                            pathLength="100"
                          />
                        );
                      });
                    })()}
                  </svg>
                  {/* Center metrics indicator overlay */}
                  <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                    <span className="text-[10px] text-neutral-400 uppercase tracking-widest font-semibold">Total Debit</span>
                    <span className="font-mono text-sm font-bold text-neutral-800 truncate max-w-[90%]">
                      {formatCurrency(totalExpenseCategorySum)}
                    </span>
                  </div>
                </div>
              </div>

              {/* Progress rows details (7 cols) */}
              <div className="md:col-span-7 space-y-3.5">
                {expenseCategoriesOrdered.slice(0, 4).map((cat, idx) => {
                  const percent = totalExpenseCategorySum > 0 ? (cat.amount / totalExpenseCategorySum) * 100 : 0;
                  return (
                    <div key={cat.name + idx} className="space-y-1">
                      <div className="flex items-center justify-between text-xs font-semibold text-neutral-700">
                        <div className="flex items-center space-x-1.5 truncate">
                          <span className="h-2.5 w-2.5 rounded-full shrink-0" style={{ backgroundColor: cat.color }} />
                          <Icon name={cat.icon} size={12} className="text-neutral-400" />
                          <span className="truncate">{cat.name}</span>
                        </div>
                        <div className="flex items-center space-x-1">
                          <span className="font-mono text-neutral-800">{formatCurrency(cat.amount)}</span>
                          <span className="text-[10px] font-normal text-neutral-400">({Math.round(percent)}%)</span>
                        </div>
                      </div>
                      <div className="h-2 w-full bg-neutral-100 rounded-full overflow-hidden">
                        <div className="h-full rounded-full transition-all duration-500" style={{ width: `${percent}%`, backgroundColor: cat.color }} />
                      </div>
                    </div>
                  );
                })}
                {expenseCategoriesOrdered.length > 4 && (
                  <p className="text-[10px] text-neutral-400 text-right pt-1 font-semibold">
                    + {expenseCategoriesOrdered.length - 4} more categories logged
                  </p>
                )}
              </div>

            </div>
          )}
        </div>

        {/* RIGHT: Active Budgets Trackers progress */}
        <div className="lg:col-span-5 bg-white border border-neutral-200 p-6 rounded-2xl flex flex-col justify-between shadow-sm">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <span className="font-sans text-xs font-bold text-emerald-600 uppercase tracking-widest block">Month Limits</span>
                <h3 className="font-sans text-lg font-bold text-neutral-900">Current Budget Goals</h3>
              </div>
              <button 
                onClick={() => onNavigateToView('budgets')}
                className="text-xs text-neutral-500 hover:text-emerald-600 hover:underline transition cursor-pointer font-semibold"
              >
                Configure caps
              </button>
            </div>

            {activeBudgetAlerts.length === 0 ? (
              <div className="h-60 flex flex-col items-center justify-center text-neutral-400 space-y-2 border border-dashed border-neutral-200 rounded-xl bg-neutral-50/50 p-6">
                <Icon name="Sliders" size={32} className="text-neutral-300" />
                <p className="text-xs text-neutral-500 font-medium">No active category limits registered.</p>
                <button
                  id="btn-set-budget-empty"
                  onClick={() => onNavigateToView('budgets')}
                  className="text-xs text-emerald-600 font-bold hover:underline cursor-pointer"
                >
                  Set budget limit now
                </button>
              </div>
            ) : (
              <div className="space-y-4 min-h-[220px]">
                {activeBudgetAlerts.slice(0, 4).map((alert) => {
                  const getProgressColor = (pct: number) => {
                    if (pct >= 100) return 'bg-rose-600';
                    if (pct >= 80) return 'bg-amber-500';
                    return 'bg-emerald-500';
                  };

                  return (
                    <div key={alert.budgetId} className="space-y-1.5 p-2 rounded-xl hover:bg-neutral-50 transition border border-transparent hover:border-neutral-100">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-bold text-neutral-800">{alert.categoryName}</span>
                        <div className="space-x-1.5">
                          <span className="font-mono text-neutral-500 font-medium">
                            {formatCurrency(alert.spent)}
                          </span>
                          <span className="text-neutral-300 font-light">/</span>
                          <span className="font-mono text-neutral-400 font-medium">
                            {formatCurrency(alert.limit)}
                          </span>
                        </div>
                      </div>
                      
                      <div className="relative">
                        <div className="h-2.5 w-full bg-neutral-100 rounded-full overflow-hidden">
                          <div 
                            className={`h-full rounded-full transition-all duration-300 ${getProgressColor(alert.percent)}`} 
                            style={{ width: `${Math.min(100, alert.percent)}%` }} 
                          />
                        </div>
                      </div>

                      <div className="flex justify-between text-[10px]">
                        <span className={`font-semibold ${alert.percent >= 100 ? 'text-rose-600' : alert.percent >= 80 ? 'text-amber-600' : 'text-neutral-500'}`}>
                          {alert.percent >= 100 ? 'Limit exceeded!' : alert.percent >= 80 ? 'Approaching max limit' : 'Safe spend threshold'}
                        </span>
                        <span className="font-mono font-bold text-neutral-600">{Math.round(alert.percent)}%</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

      </div>

      {/* RECENT TRANSACTIONS QUICK VIEW */}
      <div className="bg-white border border-neutral-200 rounded-2xl p-6 shadow-sm space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <span className="font-sans text-xs font-bold text-emerald-600 uppercase tracking-widest block font-medium">History</span>
            <h3 className="font-sans text-lg font-bold text-neutral-900">Recent Ledger Activities</h3>
          </div>
          <button 
            onClick={() => onNavigateToView('transactions')}
            className="text-xs text-neutral-500 hover:text-emerald-600 hover:underline transition font-semibold cursor-pointer"
          >
            All movements
          </button>
        </div>

        {transactions.length === 0 ? (
          <div className="h-32 flex flex-col items-center justify-center text-neutral-400 space-y-2">
            <Icon name="Layers" size={24} className="text-neutral-300" />
            <p className="text-xs font-medium">No ledger records cataloged yet.</p>
          </div>
        ) : (
          <div className="divide-y divide-neutral-100 overflow-hidden">
            {transactions.slice(0, 5).map((tx) => {
              const cat = categories.find(c => c.id === tx.categoryId);
              return (
                <div key={tx.id} className="flex items-center justify-between py-3.5 hover:bg-neutral-50/50 px-2 rounded-xl transition">
                  <div className="flex items-center space-x-3.5 truncate">
                    <div 
                      className="h-10 w-10 rounded-xl flex items-center justify-center shrink-0 border border-neutral-200"
                      style={{ 
                        backgroundColor: (cat?.color || '#9ca3af') + '15',
                        color: cat?.color || '#9ca3af'
                      }}
                    >
                      <Icon name={cat?.icon || 'Tag'} size={18} />
                    </div>
                    <div className="truncate">
                      <p className="text-sm font-bold text-neutral-800 truncate">{tx.description}</p>
                      <div className="flex items-center space-x-2 text-[11px] text-neutral-400 font-medium">
                        <span className="text-neutral-500 font-semibold">{cat?.name || 'Uncategorized'}</span>
                        <span>•</span>
                        <span>{new Date(tx.date).toLocaleDateString('default', { month: 'short', day: 'numeric', year: 'numeric' })}</span>
                        {tx.isRecurring && (
                          <span className="bg-neutral-100 text-neutral-600 px-1.5 py-0.2 rounded text-[9px] font-bold">
                            Recurring
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                  
                  <span className={`font-mono text-sm font-extrabold pb-0.5 shrink-0 ${tx.type === 'income' ? 'text-emerald-600' : 'text-neutral-900'}`}>
                    {tx.type === 'income' ? '+' : '-'}{formatCurrency(tx.amount)}
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* QUICK ADD MODAL DIALOG OVERLAY */}
      {showQuickAdd && (
        <div className="fixed inset-0 bg-neutral-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fadeIn">
          <div className="bg-white border border-neutral-200 max-w-md w-full rounded-2xl shadow-2xl p-6 space-y-5 animate-slideUp">
            
            {/* Header */}
            <div className="flex items-center justify-between">
              <h3 className="font-sans text-lg font-bold text-neutral-900">Add Transaction</h3>
              <button 
                onClick={() => {
                  setErrorMsg('');
                  setShowQuickAdd(false);
                }}
                className="p-1 rounded-lg hover:bg-neutral-100 transition text-neutral-400 hover:text-neutral-600"
              >
                <Icon name="Mail" size={16} className="rotate-45" /> {/* simple cross look */}
                <span>Cancel</span>
              </button>
            </div>

            {errorMsg && (
              <div className="rounded-xl bg-rose-50 p-3.5 border border-rose-100 flex items-start space-x-2.5 text-rose-800 text-xs font-medium">
                <Icon name="AlertTriangle" size={15} className="text-rose-500 shrink-0 mt-0.5" />
                <span>{errorMsg}</span>
              </div>
            )}

            {/* Form */}
            <form onSubmit={handleQuickAddSubmit} className="space-y-4">
              
              {/* Type toggle selector tabs */}
              <div className="grid grid-cols-2 gap-2 bg-neutral-100 p-1 rounded-xl">
                <button
                  type="button"
                  onClick={() => handleTypeChange('expense')}
                  className={`py-2 rounded-lg text-xs font-bold transition text-center cursor-pointer ${
                    type === 'expense' 
                      ? 'bg-neutral-900 text-white shadow-xs' 
                      : 'text-neutral-500 hover:text-neutral-800'
                  }`}
                >
                  EXPENSE
                </button>
                <button
                  type="button"
                  onClick={() => handleTypeChange('income')}
                  className={`py-2 rounded-lg text-xs font-bold transition text-center cursor-pointer ${
                    type === 'income' 
                      ? 'bg-neutral-900 text-white shadow-xs' 
                      : 'text-neutral-500 hover:text-neutral-800'
                  }`}
                >
                  INCOME
                </button>
              </div>

              {/* Amount Inputs */}
              <div className="space-y-1">
                <label className="text-xs font-bold text-neutral-600">Amount ({userProfile.currency || 'USD'})</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-neutral-400 text-sm font-mono font-bold">
                    {getCurrencySymbol(userProfile.currency)}
                  </div>
                  <input
                    id="qa-input-amount"
                    type="number"
                    step="0.01"
                    required
                    placeholder="0.00"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    className="block w-full pl-8 pr-3 py-2.5 border border-neutral-300 rounded-xl focus:ring-1 focus:ring-emerald-500 focus:outline-none text-sm font-semibold font-mono"
                  />
                </div>
              </div>

              {/* Category Select options */}
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-neutral-600">Category</label>
                  <select
                    id="qa-select-category"
                    required
                    value={categoryId}
                    onChange={(e) => setCategoryId(e.target.value)}
                    className="block w-full px-2.5 py-2.5 bg-white border border-neutral-300 rounded-xl text-neutral-800 focus:ring-1 focus:ring-emerald-500 focus:outline-none text-xs font-bold"
                  >
                    <option value="" disabled>Select category</option>
                    {categories
                      .filter(c => c.type === type)
                      .map(c => (
                        <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-neutral-600">Date</label>
                  <input
                    id="qa-input-date"
                    type="date"
                    required
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="block w-full px-2.5 py-2.5 border border-neutral-300 rounded-xl text-xs font-bold text-neutral-800 focus:ring-1 focus:ring-emerald-500 focus:outline-none"
                  />
                </div>
              </div>

              {/* Description */}
              <div className="space-y-1">
                <label className="text-xs font-bold text-neutral-600">Description</label>
                <input
                  id="qa-input-description"
                  type="text"
                  placeholder="E.g. Weekly organic market buy"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="block w-full px-3 py-2.5 border border-neutral-300 rounded-xl text-sm placeholder-neutral-400 focus:ring-1 focus:ring-emerald-500 focus:outline-none"
                />
              </div>

              {/* Recurring Switch checkbox */}
              <div className="flex items-center space-x-2.5 py-1">
                <input
                  id="qa-check-recurring"
                  type="checkbox"
                  checked={isRecurring}
                  onChange={(e) => setIsRecurring(e.target.checked)}
                  className="h-4 w-4 rounded border-neutral-300 text-emerald-600 focus:ring-emerald-500"
                />
                <label className="text-xs font-semibold text-neutral-600 select-none">Mark as recurring monthly transaction</label>
              </div>

              <button
                id="qa-btn-submit"
                type="submit"
                disabled={submitting}
                className="w-full flex justify-center py-3 border border-transparent rounded-xl shadow-sm text-sm font-bold text-white bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 transition cursor-pointer"
              >
                {submitting ? 'Registering...' : 'Save Movement'}
              </button>

            </form>
          </div>
        </div>
      )}

    </div>
  );
}
