import React, { useState } from 'react';
import { Transaction, Category, UserProfile } from '../types';
import { Icon } from './Icons';

interface ReportsProps {
  userProfile: UserProfile;
  transactions: Transaction[];
  categories: Category[];
}

export default function Reports({ userProfile, transactions, categories }: ReportsProps) {
  const [selectedYear, setSelectedYear] = useState(() => new Date().getFullYear());
  const [selectedMonth, setSelectedMonth] = useState(() => new Date().getMonth() + 1); // 1-12

  // Currency helper
  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: userProfile.currency || 'USD'
    }).format(val);
  };

  // --- DERIVE MONTHLY DATA ---
  const currentMonthTransactions = transactions.filter(t => {
    const d = new Date(t.date);
    return (d.getMonth() + 1) === selectedMonth && d.getFullYear() === selectedYear;
  });

  const totalIncome = currentMonthTransactions
    .filter(t => t.type === 'income')
    .reduce((sum, t) => sum + t.amount, 0);

  const totalExpense = currentMonthTransactions
    .filter(t => t.type === 'expense')
    .reduce((sum, t) => sum + t.amount, 0);

  const netSavings = totalIncome - totalExpense;

  // --- PREVIOUS MONTH DATA FOR COMPARISON ---
  const prevMonth = selectedMonth === 1 ? 12 : selectedMonth - 1;
  const prevYear = selectedMonth === 1 ? selectedYear - 1 : selectedYear;

  const prevMonthTransactions = transactions.filter(t => {
    const d = new Date(t.date);
    return (d.getMonth() + 1) === prevMonth && d.getFullYear() === prevYear;
  });

  const prevTotalIncome = prevMonthTransactions
    .filter(t => t.type === 'income')
    .reduce((sum, t) => sum + t.amount, 0);

  const prevTotalExpense = prevMonthTransactions
    .filter(t => t.type === 'expense')
    .reduce((sum, t) => sum + t.amount, 0);

  // Growth percentage vectors
  const incomeDifference = totalIncome - prevTotalIncome;
  const expenseDifference = totalExpense - prevTotalExpense;

  // --- CATEGORIES DEBIT COMPARISON LIST ---
  const categoryDebits: { [id: string]: { name: string; amount: number; color: string; count: number } } = {};
  currentMonthTransactions
    .filter(t => t.type === 'expense')
    .forEach(t => {
      const catId = t.categoryId || 'uncategorized';
      const cat = categories.find(c => c.id === catId);
      const name = cat?.name || 'Uncategorized';
      const color = cat?.color || '#9ca3af';

      if (!categoryDebits[catId]) {
        categoryDebits[catId] = { name, amount: 0, color, count: 0 };
      }
      categoryDebits[catId].amount += t.amount;
      categoryDebits[catId].count += 1;
    });

  const sortedDebits = Object.values(categoryDebits).sort((a, b) => b.amount - a.amount);
  const aggregateExpenseSum = sortedDebits.reduce((sum, c) => sum + c.amount, 0);

  // --- EXPORT CSV SPREADSHEET BUILDER ---
  const handleExportCSV = () => {
    if (transactions.length === 0) {
      alert('Your log history folders are currently empty. No data to build CSV.');
      return;
    }

    // Define CSV header structure
    const headers = ['Transaction ID', 'Booking Date', 'Type', 'Amount', 'Category Name', 'Is Recurring', 'Description'];
    const rows = transactions.map(t => {
      const cat = categories.find(c => c.id === t.categoryId);
      return [
        t.id,
        t.date,
        t.type.toUpperCase(),
        t.amount.toFixed(2),
        cat ? cat.name : 'Uncategorized',
        t.isRecurring ? 'YES' : 'NO',
        `"${(t.description || '').replace(/"/g, '""')}"` // escape double quotes
      ];
    });

    const csvContent = [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
    
    // Create and trigger blob browser download flow (Iframe-safe)
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `money_tracker_export_${selectedYear}_${selectedMonth}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // --- PREPARE HISTORICAL DATA FOR BAR CHART TRENDS (LAST 6 MONTHS) ---
  const getLast5MonthsData = () => {
    const list = [];
    const now = new Date();
    for (let i = 4; i >= 0; i--) {
      const tempDate = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const mNum = tempDate.getMonth() + 1;
      const yNum = tempDate.getFullYear();

      const monthFilteredTx = transactions.filter(t => {
        const d = new Date(t.date);
        return (d.getMonth() + 1) === mNum && d.getFullYear() === yNum;
      });

      const inc = monthFilteredTx.filter(t => t.type === 'income').reduce((sum, t) => sum + t.amount, 0);
      const exp = monthFilteredTx.filter(t => t.type === 'expense').reduce((sum, t) => sum + t.amount, 0);
      
      list.push({
        label: tempDate.toLocaleString('default', { month: 'short' }),
        income: inc,
        expense: exp
      });
    }
    return list;
  };

  const chartMonths = getLast5MonthsData();
  const maxChartValue = Math.max(...chartMonths.map(c => Math.max(c.income, c.expense)), 1000);

  return (
    <div className="space-y-6 pb-12">
      
      {/* Visual top bar header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-neutral-900 font-sans">Financial Diagnostics</h1>
          <p className="text-sm text-neutral-500 font-sans">
            Review detailed cash flows, comparison ratios, and download CSV spreadsheets of your ledger.
          </p>
        </div>

        {/* CSV trigger */}
        <button
          id="btn-trigger-csv"
          onClick={handleExportCSV}
          className="inline-flex items-center space-x-2 bg-emerald-600 hover:bg-emerald-500 text-white px-5 py-2.5 rounded-xl text-sm font-bold shadow-sm transition active:scale-95 cursor-pointer"
        >
          <Icon name="Download" size={15} />
          <span>Export CSV Ledger</span>
        </button>
      </div>

      {/* FILTER CONTROLLERS PANEL */}
      <div className="bg-white border border-neutral-200 p-5 rounded-2xl shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4 font-sans select-none">
        
        <div className="flex items-center space-x-4">
          {/* Year select selector */}
          <div className="space-y-1">
            <span className="text-[10px] font-bold text-neutral-400 block uppercase tracking-wider">Select Year</span>
            <select
              id="report-select-year"
              value={selectedYear}
              onChange={(e) => setSelectedYear(Number(e.target.value))}
              className="bg-neutral-50 px-3 py-1.5 border border-neutral-300 rounded-lg text-sm text-neutral-800 focus:outline-none"
            >
              {[2024, 2025, 2026, 2027].map(yr => (
                <option key={yr} value={yr}>{yr}</option>
              ))}
            </select>
          </div>

          {/* Month selective dropdown picker */}
          <div className="space-y-1">
            <span className="text-[10px] font-bold text-neutral-400 block uppercase tracking-wider">Select Month</span>
            <select
              id="report-select-month"
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(Number(e.target.value))}
              className="bg-neutral-50 px-3 py-1.5 border border-neutral-300 rounded-lg text-sm text-neutral-800 focus:outline-none focus:ring-1 focus:ring-emerald-500"
            >
              {[
                { n: 1, l: 'January' }, { n: 2, l: 'February' }, { n: 3, l: 'March' }, { n: 4, l: 'April' },
                { n: 5, l: 'May' }, { n: 6, l: 'June' }, { n: 7, l: 'July' }, { n: 8, l: 'August' },
                { n: 9, l: 'September' }, { n: 10, l: 'October' }, { n: 11, l: 'November' }, { n: 12, l: 'December' }
              ].map(item => (
                <option key={item.n} value={item.n}>{item.l}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="text-xs text-neutral-500 font-medium">
          Comparing to: <span className="font-bold text-neutral-700">
            {new Date(prevYear, prevMonth - 1).toLocaleString('default', { month: 'long', year: 'numeric' })}
          </span>
        </div>

      </div>

      {/* COMPARATIVE DOUBLE COLUMNS ROW */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        
        {/* Income Compare card */}
        <div className="bg-white border border-neutral-200 p-5 rounded-2xl shadow-sm space-y-2">
          <span className="text-xs text-neutral-400 font-bold uppercase tracking-widest block">Total Revenue (Income)</span>
          <span className="font-mono text-2xl font-extrabold text-emerald-600 block">
            {formatCurrency(totalIncome)}
          </span>
          <div className="flex items-center space-x-2 text-xs">
            <span className={`font-bold flex items-center ${incomeDifference >= 0 ? 'text-emerald-700 bg-emerald-50' : 'text-rose-700 bg-rose-50'} px-1.5 py-0.5 rounded`}>
              {incomeDifference >= 0 ? '▲ +' : '▼ '}{formatCurrency(incomeDifference)}
            </span>
            <span className="text-neutral-400">vs prev month</span>
          </div>
        </div>

        {/* Expense Compare card */}
        <div className="bg-white border border-neutral-200 p-5 rounded-2xl shadow-sm space-y-2">
          <span className="text-xs text-neutral-400 font-bold uppercase tracking-widest block">Total Expenditures</span>
          <span className="font-mono text-2xl font-extrabold text-neutral-900 block">
            {formatCurrency(totalExpense)}
          </span>
          <div className="flex items-center space-x-2 text-xs">
            <span className={`font-bold flex items-center ${expenseDifference <= 0 ? 'text-emerald-700 bg-emerald-50' : 'text-rose-700 bg-rose-50'} px-1.5 py-0.5 rounded`}>
              {expenseDifference > 0 ? '▲ +' : '▼ '}{formatCurrency(expenseDifference)}
            </span>
            <span className="text-neutral-400">vs prev month</span>
          </div>
        </div>

        {/* Savings Compare card */}
        <div className="bg-white border border-neutral-200 p-5 rounded-2xl shadow-sm space-y-2">
          <span className="text-xs text-neutral-400 font-bold uppercase tracking-widest block font-medium">Net Month Savings</span>
          <span className={`font-mono text-2xl font-extrabold block ${netSavings >= 0 ? 'text-emerald-600' : 'text-rose-600'}`}>
            {formatCurrency(netSavings)}
          </span>
          <div className="text-xs text-neutral-500 font-semibold">
            {totalIncome > 0 
              ? `${Math.round((netSavings / totalIncome) * 100)}% of total revenues conserved` 
              : 'Zero revenue inflows registered'}
          </div>
        </div>

      </div>

      {/* GRAPHIC COMPARISON CHART PANEL - BENTO BLOCK DESIGN (Pure SVG Clustered Bars) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* CHART GRAPHIC COLUMN (8 cols) */}
        <div className="lg:col-span-8 bg-white border border-neutral-200 p-6 rounded-2xl space-y-6 shadow-sm">
          <div>
            <span className="text-xs text-emerald-600 font-bold uppercase tracking-widest block font-sans">Vigor indicators</span>
            <h3 className="font-sans text-lg font-bold text-neutral-900">Historical Inflow vs Outflow Trend</h3>
          </div>

          {/* SVG Clustered Chart Columns */}
          <div className="relative pt-4 font-sans select-none">
            
            {/* Chart Frame viewport */}
            <div className="h-56 w-full flex items-end justify-between px-1 md:px-8 border-b border-neutral-200 pb-2">
              {chartMonths.map((col, idx) => {
                // Calculate scale percent
                const incHeight = (col.income / maxChartValue) * 100;
                const expHeight = (col.expense / maxChartValue) * 100;
                
                return (
                  <div key={idx} className="flex flex-col items-center space-y-2 w-16 text-center">
                    
                    {/* Double columns clustering container side-by-side */}
                    <div className="flex h-40 items-end space-x-1.5 justify-center w-full">
                      
                      {/* Income Bar */}
                      <div className="group relative flex flex-col justify-end w-4.5 bg-neutral-100 hover:bg-neutral-200 rounded-t-sm transition-all duration-300" style={{ height: `100%` }}>
                        <div 
                          className="w-full bg-emerald-500 group-hover:bg-emerald-400 rounded-t-sm transition-all shadow-md shadow-emerald-500/10"
                          style={{ height: `${Math.max(3, incHeight)}%` }} 
                        />
                        {/* Tooltip detail hover overlay */}
                        <div className="pointer-events-none opacity-0 group-hover:opacity-100 absolute bottom-full mb-1 left-12 transform -translate-x-1/2 bg-neutral-950 text-white font-mono text-[9px] font-bold px-2 py-1 rounded shadow-md z-15 whitespace-nowrap transition-opacity">
                          In: {formatCurrency(col.income)}
                        </div>
                      </div>

                      {/* Expense Bar */}
                      <div className="group relative flex flex-col justify-end w-4.5 bg-neutral-100 hover:bg-neutral-200 rounded-t-sm transition-all duration-300" style={{ height: `100%` }}>
                        <div 
                          className="w-full bg-rose-500 group-hover:bg-rose-400 rounded-t-sm transition-all shadow-md shadow-rose-500/10"
                          style={{ height: `${Math.max(3, expHeight)}%` }} 
                        />
                        {/* Tooltip detail hover overlay */}
                        <div className="pointer-events-none opacity-0 group-hover:opacity-100 absolute bottom-full mb-1 left-1/2 transform -translate-x-1/2 bg-neutral-950 text-white font-mono text-[9px] font-bold px-2 py-1 rounded shadow-md z-15 whitespace-nowrap transition-opacity">
                          Out: {formatCurrency(col.expense)}
                        </div>
                      </div>

                    </div>

                    {/* Month Label */}
                    <span className="text-xs font-bold text-neutral-400 uppercase tracking-widest">{col.label}</span>
                  </div>
                );
              })}
            </div>

            {/* Legends Row */}
            <div className="flex items-center space-x-6 justify-center pt-4 text-xs font-semibold">
              <div className="flex items-center space-x-2">
                <span className="h-3 w-3 bg-emerald-500 rounded-sm inline-block" />
                <span className="text-neutral-600">Monthly Revenues (Inflow)</span>
              </div>
              <div className="flex items-center space-x-2">
                <span className="h-3 w-3 bg-rose-500 rounded-sm inline-block" />
                <span className="text-neutral-600">Monthly Expenses (Outflow)</span>
              </div>
            </div>

          </div>

        </div>

        {/* RIGHT CATEGORIES DEBITS LEDGER PIE PROGRESS CARD (4 cols) */}
        <div className="lg:col-span-4 bg-white border border-neutral-200 p-6 rounded-2xl flex flex-col justify-between shadow-sm">
          <div className="space-y-4">
            <div>
              <span className="text-xs text-emerald-600 font-bold uppercase tracking-widest block font-sans">Expense Slices</span>
              <h3 className="font-sans text-lg font-bold text-neutral-900">Category Percent Shares</h3>
            </div>

            {sortedDebits.length === 0 ? (
              <div className="py-14 flex flex-col items-center justify-center text-center text-neutral-400 space-y-2 border border-dashed border-neutral-200 rounded-xl bg-neutral-50/50">
                <Icon name="PieChart" size={24} className="text-neutral-300" />
                <p className="text-xs font-medium text-neutral-500">No expenses logged for this month</p>
              </div>
            ) : (
              <div className="space-y-3.5 max-h-[290px] overflow-y-auto pr-1">
                {sortedDebits.map(debit => {
                  const sharePercent = aggregateExpenseSum > 0 ? (debit.amount / aggregateExpenseSum) * 100 : 0;
                  return (
                    <div key={debit.name} className="space-y-1">
                      <div className="flex items-center justify-between text-xs font-bold">
                        <div className="flex items-center space-x-2">
                          <span className="h-2.5 w-2.5 rounded-full shrink-0" style={{ backgroundColor: debit.color }} />
                          <span className="text-neutral-700 truncate max-w-[120px]">{debit.name}</span>
                        </div>
                        <div className="flex items-center space-x-1 font-mono text-neutral-500">
                          <span className="text-neutral-800">{formatCurrency(debit.amount)}</span>
                          <span className="text-[10px] font-normal font-sans">({Math.round(sharePercent)}%)</span>
                        </div>
                      </div>
                      <div className="h-1.5 w-full bg-neutral-100 rounded-full overflow-hidden">
                        <div 
                          className="h-full rounded-full transition-all duration-300"
                          style={{ width: `${sharePercent}%`, backgroundColor: debit.color }} 
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

      </div>

    </div>
  );
}
