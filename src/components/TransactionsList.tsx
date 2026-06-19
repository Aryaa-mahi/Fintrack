import React, { useState } from 'react';
import { Transaction, Category, UserProfile } from '../types';
import { Icon, AVAILABLE_ICONS } from './Icons';
import { getCurrencySymbol } from '../lib/currency';

interface TransactionsListProps {
  userProfile: UserProfile;
  transactions: Transaction[];
  categories: Category[];
  onAddTransaction: (tx: any) => Promise<void>;
  onUpdateTransaction: (id: string, tx: any) => Promise<void>;
  onDeleteTransaction: (id: string) => Promise<void>;
  onCreateCategory: (name: string, type: 'income' | 'expense', icon: string, color: string) => Promise<void>;
}

export default function TransactionsList({
  userProfile,
  transactions,
  categories,
  onAddTransaction,
  onUpdateTransaction,
  onDeleteTransaction,
  onCreateCategory
}: TransactionsListProps) {
  // Filters & State
  const [searchTerm, setSearchTerm] = useState('');
  const [typeFilter, setTypeFilter] = useState<'all' | 'income' | 'expense'>('all');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [sortBy, setSortBy] = useState<'date-desc' | 'date-asc' | 'amount-desc' | 'amount-asc'>('date-desc');

  // New/Edit Transaction Modal States
  const [showFormModal, setShowFormModal] = useState(false);
  const [editingTx, setEditingTx] = useState<Transaction | null>(null);

  // Form states
  const [amount, setAmount] = useState('');
  const [type, setType] = useState<'income' | 'expense'>('expense');
  const [categoryId, setCategoryId] = useState('');
  const [date, setDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [description, setDescription] = useState('');
  const [isRecurring, setIsRecurring] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // New Category States (Quick modal)
  const [showCategoryModal, setShowCategoryModal] = useState(false);
  const [newCatName, setNewCatName] = useState('');
  const [newCatType, setNewCatType] = useState<'income' | 'expense'>('expense');
  const [newCatIcon, setNewCatIcon] = useState('Tag');
  const [newCatColor, setNewCatColor] = useState('#10B981');
  const [catError, setCatError] = useState('');

  // Currency helper
  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: userProfile.currency || 'USD'
    }).format(val);
  };

  // Pre-populate form for editing/creating
  const openForm = (tx: Transaction | null) => {
    setErrorMsg('');
    if (tx) {
      setEditingTx(tx);
      setAmount(tx.amount.toString());
      setType(tx.type);
      setCategoryId(tx.categoryId || '');
      setDate(tx.date);
      setDescription(tx.description);
      setIsRecurring(tx.isRecurring);
    } else {
      setEditingTx(null);
      setAmount('');
      setType('expense');
      
      // Auto-populate first matching category
      const expenseCats = categories.filter(c => c.type === 'expense');
      setCategoryId(expenseCats.length > 0 ? expenseCats[0].id : '');
      
      setDate(new Date().toISOString().split('T')[0]);
      setDescription('');
      setIsRecurring(false);
    }
    setShowFormModal(true);
  };

  const handleTypeToggle = (newType: 'income' | 'expense') => {
    setType(newType);
    const matchedCats = categories.filter(c => c.type === newType);
    if (matchedCats.length > 0) {
      setCategoryId(matchedCats[0].id);
    } else {
      setCategoryId('');
    }
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    const parsedAmount = parseFloat(amount);
    if (isNaN(parsedAmount) || parsedAmount <= 0) {
      setErrorMsg('Please supply a valid quantity greater than zero.');
      return;
    }

    if (!categoryId) {
      setErrorMsg('Please select a category.');
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        amount: parsedAmount,
        type,
        categoryId,
        date,
        description: description.trim() || `${type.charAt(0).toUpperCase() + type.slice(1)} Movement`,
        isRecurring
      };

      if (editingTx) {
        await onUpdateTransaction(editingTx.id, payload);
      } else {
        await onAddTransaction(payload);
      }
      setShowFormModal(false);
    } catch (err: any) {
      setErrorMsg(err.message || 'Could not serialize transaction.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await onDeleteTransaction(id);
    } catch (err: any) {
      console.error('Could not delete transaction:', err);
    }
  };

  const handleCreateCategorySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setCatError('');
    if (!newCatName.trim()) {
      setCatError('Category name is required.');
      return;
    }

    try {
      await onCreateCategory(newCatName.trim(), newCatType, newCatIcon, newCatColor);
      setNewCatName('');
      setShowCategoryModal(false);
    } catch (err: any) {
      setCatError(err.message || 'Error creating category.');
    }
  };

  // --- FILTER & SORT ACTIONS ---
  const filteredTransactions = transactions
    .filter(tx => {
      // 1. Text Search
      const searchMatch = 
        tx.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
        categories.find(c => c.id === tx.categoryId)?.name.toLowerCase().includes(searchTerm.toLowerCase());
      
      // 2. Type filter
      const typeMatch = typeFilter === 'all' || tx.type === typeFilter;

      // 3. Category Filter
      const categoryMatch = categoryFilter === 'all' || tx.categoryId === categoryFilter;

      return searchMatch && typeMatch && categoryMatch;
    })
    .sort((a, b) => {
      if (sortBy === 'date-desc') return new Date(b.date).getTime() - new Date(a.date).getTime();
      if (sortBy === 'date-asc') return new Date(a.date).getTime() - new Date(b.date).getTime();
      if (sortBy === 'amount-desc') return b.amount - a.amount;
      if (sortBy === 'amount-asc') return a.amount - b.amount;
      return 0;
    });

  return (
    <div className="space-y-6 pb-12">
      
      {/* Title Header Section */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-neutral-900 font-sans">Ledger Operations</h1>
          <p className="text-sm text-neutral-500">
            Audit, filter, and track all physical incomes and cash outflows logged inside your folder.
          </p>
        </div>

        {/* Buttons drawer */}
        <div className="flex items-center space-x-3">
          <button
            id="btn-add-category-quick"
            onClick={() => setShowCategoryModal(true)}
            className="inline-flex items-center space-x-2 bg-neutral-100 border border-neutral-300 hover:bg-neutral-200 text-neutral-700 px-4 py-2.5 rounded-lg text-sm font-semibold transition cursor-pointer"
          >
            <Icon name="Layers" size={15} />
            <span>New Category</span>
          </button>
          
          <button
            id="btn-add-transaction-full"
            onClick={() => openForm(null)}
            className="inline-flex items-center space-x-2 bg-emerald-600 hover:bg-emerald-500 text-white px-5 py-2.5 rounded-lg text-sm font-bold shadow-sm transition active:scale-95 cursor-pointer"
          >
            <Icon name="Plus" size={15} />
            <span>Add Movement</span>
          </button>
        </div>
      </div>

      {/* FILTER & CONTROL PANEL BOARD */}
      <div className="bg-white border border-neutral-200 p-5 rounded-2xl shadow-sm space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3.5">
          
          {/* SEARCH */}
          <div className="lg:col-span-4 space-y-1">
            <label className="text-xs font-bold text-neutral-500 block">Search keyword</label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-neutral-400">
                <Icon name="Search" size={15} />
              </span>
              <input
                id="filter-input-search"
                type="text"
                placeholder="Find by description or tag..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-9 pr-3 py-2 border border-neutral-300 rounded-lg text-sm text-neutral-800 placeholder-neutral-400 focus:ring-1 focus:ring-emerald-500 focus:outline-none"
              />
            </div>
          </div>

          {/* TYPE FILTER Toggle */}
          <div className="lg:col-span-2 space-y-1">
            <label className="text-xs font-bold text-neutral-500 block">Move status</label>
            <select
              id="filter-select-type"
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value as any)}
              className="w-full px-3 py-2 bg-white border border-neutral-300 rounded-lg text-sm text-neutral-800 focus:outline-none focus:ring-1 focus:ring-emerald-500"
            >
              <option value="all">All Movements</option>
              <option value="income">Incomes Only</option>
              <option value="expense">Expenses Only</option>
            </select>
          </div>

          {/* CATEGORY FILTER */}
          <div className="lg:col-span-3 space-y-1">
            <label className="text-xs font-bold text-neutral-500 block">Category tag</label>
            <select
              id="filter-select-category"
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="w-full px-3 py-2 bg-white border border-neutral-300 rounded-lg text-sm text-neutral-800 focus:outline-none focus:ring-1 focus:ring-emerald-500"
            >
              <option value="all">All Categories</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </div>

          {/* SORT BY */}
          <div className="lg:col-span-3 space-y-1">
            <label className="text-xs font-bold text-neutral-500 block">Sort Order</label>
            <select
              id="filter-select-sort"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="w-full px-3 py-2 bg-white border border-neutral-300 rounded-lg text-sm text-neutral-800 focus:outline-none"
            >
              <option value="date-desc">Newest First</option>
              <option value="date-asc">Oldest First</option>
              <option value="amount-desc">Highest Amount</option>
              <option value="amount-asc">Lowest Amount</option>
            </select>
          </div>

        </div>
      </div>

      {/* LEDGER DATA LIST TABULAR SHEETS */}
      <div className="bg-white border border-neutral-200 rounded-2xl shadow-sm overflow-hidden">
        {filteredTransactions.length === 0 ? (
          <div className="py-20 flex flex-col items-center justify-center text-center max-w-md mx-auto space-y-3.5">
            <div className="h-14 w-14 bg-neutral-50 text-neutral-300 border border-neutral-200/50 rounded-2xl flex items-center justify-center">
              <Icon name="Filter" size={28} />
            </div>
            <div className="space-y-1">
              <span className="font-bold text-neutral-800 block text-sm">No Matching Movements Found</span>
              <p className="text-xs text-neutral-450 text-neutral-500">
                Verify your dashboard queries, search spellings, or try resetting the filters panel.
              </p>
            </div>
            {(searchTerm || typeFilter !== 'all' || categoryFilter !== 'all') && (
              <button
                onClick={() => {
                  setSearchTerm('');
                  setTypeFilter('all');
                  setCategoryFilter('all');
                }}
                className="text-xs text-emerald-600 font-bold hover:underline cursor-pointer"
              >
                Clear all filters
              </button>
            )}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-neutral-200 bg-neutral-50 text-[10px] font-bold text-neutral-450 uppercase tracking-wider text-neutral-500 select-none">
                  <th className="px-6 py-4">Transaction detail</th>
                  <th className="px-6 py-4">Category</th>
                  <th className="px-6 py-4">Booking date</th>
                  <th className="px-6 py-4 text-right">Value</th>
                  <th className="px-6 py-4 text-center">Settings</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100 text-sm">
                {filteredTransactions.map((tx) => {
                  const cat = categories.find(c => c.id === tx.categoryId);
                  return (
                    <tr key={tx.id} className="hover:bg-neutral-50/50 transition">
                      
                      {/* Name description */}
                      <td className="px-6 py-4 max-w-xs md:max-w-md">
                        <div className="flex items-center space-x-3.5">
                          <div 
                            className="h-9 w-9 rounded-xl flex items-center justify-center border border-neutral-200 shrink-0"
                            style={{ 
                              backgroundColor: (cat?.color || '#9ca3af') + '15',
                              color: cat?.color || '#9ca3af'
                            }}
                          >
                            <Icon name={cat?.icon || 'Tag'} size={16} />
                          </div>
                          <div className="truncate">
                            <span className="font-bold text-neutral-800 block truncate">{tx.description}</span>
                            {tx.isRecurring && (
                              <span className="inline-flex items-center text-[9px] font-bold bg-neutral-100 text-neutral-600 px-1.5 py-0.2 rounded mt-0.5">
                                Monthly contract
                              </span>
                            )}
                          </div>
                        </div>
                      </td>

                      {/* Category Badge */}
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span 
                          className="inline-flex items-center space-x-1.5 text-xs font-bold px-2.5 py-1 rounded-full text-white shadow-xs"
                          style={{ backgroundColor: cat?.color || '#9ca3af' }}
                        >
                          <Icon name={cat?.icon || 'Tag'} size={11} className="text-white/80" />
                          <span>{cat?.name || 'Uncategorized'}</span>
                        </span>
                      </td>

                      {/* Date */}
                      <td className="px-6 py-4 whitespace-nowrap text-xs text-neutral-500 font-medium font-sans">
                        {new Date(tx.date).toLocaleDateString('default', { month: 'long', day: 'numeric', year: 'numeric' })}
                      </td>

                      {/* Value amount */}
                      <td className="px-6 py-4 whitespace-nowrap text-right">
                        <span className={`font-mono text-sm font-extrabold ${tx.type === 'income' ? 'text-emerald-600' : 'text-neutral-900'}`}>
                          {tx.type === 'income' ? '+' : '-'}{formatCurrency(tx.amount)}
                        </span>
                      </td>

                      {/* Settings parameters */}
                      <td className="px-6 py-4 whitespace-nowrap text-center">
                        <div className="flex items-center justify-center space-x-2">
                          <button
                            title="Edit transaction"
                            onClick={() => openForm(tx)}
                            className="p-1 px-1.5 rounded-lg border border-neutral-200 hover:bg-neutral-100 transition text-neutral-500 hover:text-neutral-800 cursor-pointer"
                          >
                            <Icon name="Edit2" size={13} />
                          </button>
                          <button
                            title="Delete transaction"
                            onClick={() => handleDelete(tx.id)}
                            className="p-1 px-1.5 rounded-lg border border-rose-100 bg-rose-50 hover:bg-rose-100 transition text-rose-500 hover:text-rose-700 cursor-pointer"
                          >
                            <Icon name="Trash2" size={13} />
                          </button>
                        </div>
                      </td>

                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* QUICK ADD NEW / EDIT TRANSACTION FORM DIALOG OVERLAY */}
      {showFormModal && (
        <div className="fixed inset-0 bg-neutral-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fadeIn">
          <div className="bg-white border border-neutral-200 max-w-md w-full rounded-2xl shadow-2xl p-6 space-y-5 animate-slideUp">
            
            {/* Header */}
            <div className="flex items-center justify-between">
              <h3 className="font-sans text-lg font-bold text-neutral-900">
                {editingTx ? 'Modify Booking Info' : 'New Bookkeeping Entry'}
              </h3>
              <button 
                onClick={() => setShowFormModal(false)}
                className="p-1 rounded-lg hover:bg-neutral-100 transition text-neutral-400 hover:text-neutral-600 cursor-pointer"
              >
                <Icon name="Mail" size={16} className="rotate-45" />
              </button>
            </div>

            {errorMsg && (
              <div className="rounded-xl bg-rose-50 p-3.5 border border-rose-100 flex items-start space-x-2.5 text-rose-800 text-xs font-medium">
                <Icon name="AlertTriangle" size={15} className="text-rose-500 shrink-0 mt-0.5" />
                <span>{errorMsg}</span>
              </div>
            )}

            {/* Form list fields */}
            <form onSubmit={handleFormSubmit} className="space-y-4">
              
              {/* Type switches togglers */}
              <div className="grid grid-cols-2 gap-2 bg-neutral-100 p-1 rounded-xl">
                <button
                  type="button"
                  onClick={() => handleTypeToggle('expense')}
                  className={`py-2 rounded-lg text-xs font-bold transition text-center cursor-pointer ${
                    type === 'expense' 
                      ? 'bg-neutral-900 text-white shadow-xs' 
                      : 'text-neutral-500 hover:text-neutral-800'
                  }`}
                >
                  EXPENSE MOVEMENT
                </button>
                <button
                  type="button"
                  onClick={() => handleTypeToggle('income')}
                  className={`py-2 rounded-lg text-xs font-bold transition text-center cursor-pointer ${
                    type === 'income' 
                      ? 'bg-neutral-900 text-white shadow-xs' 
                      : 'text-neutral-500 hover:text-neutral-800'
                  }`}
                >
                  INCOME REVENUE
                </button>
              </div>

              {/* Amount */}
              <div className="space-y-1">
                <label className="text-xs font-bold text-neutral-600">Sum ({userProfile.currency || 'USD'})</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-neutral-400 font-mono font-bold text-sm">
                    {getCurrencySymbol(userProfile.currency)}
                  </div>
                  <input
                    id="txform-input-amount"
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

              {/* Category selector & Dates inputs */}
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-neutral-600">Category Tag</label>
                  <select
                    id="txform-select-category"
                    required
                    value={categoryId}
                    onChange={(e) => setCategoryId(e.target.value)}
                    className="block w-full px-2.5 py-2.5 bg-white border border-neutral-300 rounded-xl text-neutral-800 focus:ring-1 focus:ring-emerald-500 focus:outline-none text-xs font-bold"
                  >
                    <option value="" disabled>Select tag</option>
                    {categories
                      .filter(c => c.type === type)
                      .map(c => (
                        <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-neutral-600">Date Logged</label>
                  <input
                    id="txform-input-date"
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
                  id="txform-input-description"
                  type="text"
                  placeholder="E.g. Freelance Consulting Payment"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="block w-full px-3 py-2.5 border border-neutral-300 rounded-xl text-sm placeholder-neutral-400 focus:ring-1 focus:ring-emerald-500 focus:outline-none"
                />
              </div>

              {/* Recurring */}
              <div className="flex items-center space-x-2.5 py-1">
                <input
                  id="txform-check-recurring"
                  type="checkbox"
                  checked={isRecurring}
                  onChange={(e) => setIsRecurring(e.target.checked)}
                  className="h-4 w-4 rounded border-neutral-300 text-emerald-600 focus:ring-emerald-500"
                />
                <label className="text-xs font-semibold text-neutral-600 select-none">Mark as recurring monthly transaction</label>
              </div>

              {/* Submits */}
              <button
                id="txform-btn-submit"
                type="submit"
                disabled={submitting}
                className="w-full flex justify-center py-3 border border-transparent rounded-xl shadow-sm text-sm font-bold text-white bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 transition cursor-pointer"
              >
                {submitting ? 'Processing operation...' : editingTx ? 'Apply parameters' : 'Insert bookkeeping'}
              </button>

            </form>
          </div>
        </div>
      )}

      {/* NEW QUICK CATEGORY REGISTER MODAL OVERLAY */}
      {showCategoryModal && (
        <div className="fixed inset-0 bg-neutral-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fadeIn">
          <div className="bg-white border border-neutral-200 max-w-sm w-full rounded-2xl shadow-2xl p-6 space-y-4 animate-slideUp">
            
            {/* Header */}
            <div className="flex items-center justify-between">
              <h3 className="font-sans text-base font-bold text-neutral-900">Configure Category</h3>
              <button 
                onClick={() => {
                  setCatError('');
                  setShowCategoryModal(false);
                }}
                className="p-1 rounded-lg hover:bg-neutral-100 transition text-neutral-400 hover:text-neutral-600 cursor-pointer"
              >
                <Icon name="Mail" size={14} className="rotate-45" />
              </button>
            </div>

            {catError && (
              <div className="rounded-lg bg-rose-50 p-2.5 border border-rose-100 text-rose-800 text-[11px] font-medium">
                {catError}
              </div>
            )}

            {/* Form */}
            <form onSubmit={handleCreateCategorySubmit} className="space-y-4">
              
              <div className="space-y-1">
                <label className="text-xs font-bold text-neutral-600">Category Tag Name</label>
                <input
                  id="cat-input-name"
                  type="text"
                  required
                  placeholder="E.g. Subscriptions, Gifts"
                  value={newCatName}
                  onChange={(e) => setNewCatName(e.target.value)}
                  className="block w-full px-3 py-2 border border-neutral-300 rounded-xl text-sm placeholder-neutral-450 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                />
              </div>

              {/* Type Category selection */}
              <div className="grid grid-cols-2 gap-2 bg-neutral-100 p-1 rounded-xl">
                <button
                  type="button"
                  onClick={() => setNewCatType('expense')}
                  className={`py-1.5 rounded-lg text-xs font-bold transition text-center cursor-pointer ${
                    newCatType === 'expense' 
                      ? 'bg-neutral-950 text-white shadow-xs' 
                      : 'text-neutral-500'
                  }`}
                >
                  EXPENSE
                </button>
                <button
                  type="button"
                  onClick={() => setNewCatType('income')}
                  className={`py-1.5 rounded-lg text-xs font-bold transition text-center cursor-pointer ${
                    newCatType === 'income' 
                      ? 'bg-neutral-950 text-white shadow-xs' 
                      : 'text-neutral-500'
                  }`}
                >
                  INCOME
                </button>
              </div>

              {/* Color swatch selection picker */}
              <div className="space-y-1">
                <label className="text-xs font-bold text-neutral-600">Assign color theme</label>
                <div className="flex flex-wrap gap-2 py-1">
                  {['#10B981', '#3B82F6', '#8B5CF6', '#EC4899', '#EF4444', '#F59E0B', '#06B6D4', '#6B7280', '#059669', '#2563EB'].map(col => (
                    <button
                      type="button"
                      key={col}
                      onClick={() => setNewCatColor(col)}
                      className={`h-6.5 w-6.5 rounded-lg cursor-pointer flex items-center justify-center transition border ${
                        newCatColor === col ? 'border-neutral-900 scale-110 shadow-sm' : 'border-transparent'
                      }`}
                      style={{ backgroundColor: col }}
                    >
                      {newCatColor === col && <div className="h-2 w-2 rounded-full bg-white" />}
                    </button>
                  ))}
                </div>
              </div>

              {/* Icon select grid picker */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-neutral-600">Select Icon</label>
                <div className="grid grid-cols-6 gap-2 max-h-32 overflow-y-auto p-1.5 border border-neutral-200 rounded-xl bg-neutral-50/50">
                  {AVAILABLE_ICONS.slice(0, 18).map(icName => (
                    <button
                      type="button"
                      key={icName}
                      onClick={() => setNewCatIcon(icName)}
                      className={`p-2 rounded-lg cursor-pointer flex items-center justify-center transition border ${
                        newCatIcon === icName 
                          ? 'border-emerald-500 bg-emerald-50 text-emerald-600 shadow-xs' 
                          : 'border-transparent bg-white text-neutral-500 hover:text-neutral-800'
                      }`}
                    >
                      <Icon name={icName} size={15} />
                    </button>
                  ))}
                </div>
              </div>

              <button
                id="cat-btn-submit"
                type="submit"
                className="w-full py-2.5 border border-transparent rounded-xl shadow-xs text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-500 transition cursor-pointer"
              >
                Create Tag Category
              </button>

            </form>
          </div>
        </div>
      )}

    </div>
  );
}
