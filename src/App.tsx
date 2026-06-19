/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useCallback } from 'react';
import { db } from './lib/supabase';
import { 
  UserProfile, 
  Category, 
  Transaction, 
  Budget, 
  AuthUser 
} from './types';

// Page components
import LandingPage from './components/LandingPage';
import Auth from './components/Auth';
import Navbar from './components/Navbar';
import Dashboard from './components/Dashboard';
import TransactionsList from './components/TransactionsList';
import Reports from './components/Reports';
import BudgetsManager from './components/BudgetsManager';
import Settings from './components/Settings';
import { Icon } from './components/Icons';

export default function App() {
  // Screen/View router states
  // Possible values: 'landing', 'auth', 'dashboard', 'transactions', 'reports', 'budgets', 'settings'
  const [currentView, setCurrentView] = useState<string>('landing');
  
  // App context states
  const [user, setUser] = useState<AuthUser | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [budgets, setBudgets] = useState<Budget[]>([]);

  // Page level diagnostics loader state
  const [appInitializing, setAppInitializing] = useState<boolean>(true);
  const [syncing, setSyncing] = useState<boolean>(false);

  // 1. App Startup: Check session presence from the broker
  useEffect(() => {
    async function checkCurrentSession() {
      try {
        const currentUser = await db.auth.getCurrentUser();
        if (currentUser) {
          setUser(currentUser);
          await loadUserData(currentUser);
        }
      } catch (err) {
        console.error('Session initialization error:', err);
      } finally {
        setAppInitializing(false);
      }
    }
    checkCurrentSession();
  }, []);

  // 2. Fetch all collections for the active session, with safety fallback seeds
  const loadUserData = async (authenticatedUser: AuthUser) => {
    setSyncing(true);
    try {
      // Profile details
      const profile = await db.profiles.get(authenticatedUser.id);
      if (profile) {
        setUserProfile(profile);
        // Apply preference configurations for Dark Mode immediately
        if (profile.darkMode) {
          document.documentElement.classList.add('dark');
        } else {
          document.documentElement.classList.remove('dark');
        }
      } else {
        // Fallback default mock profile
        const fallbackProfile: UserProfile = {
          id: authenticatedUser.id,
          email: authenticatedUser.email,
          fullName: authenticatedUser.fullName || authenticatedUser.email.split('@')[0],
          avatarUrl: authenticatedUser.avatarUrl || `https://api.dicebear.com/7.x/adventurer/svg?seed=${authenticatedUser.id}`,
          currency: 'USD',
          darkMode: false,
          createdAt: new Date().toISOString()
        };
        setUserProfile(fallbackProfile);
      }

      // Parallelize listings loads to maximize performance safely!
      const [allCats, allTxs, allBudgets] = await Promise.all([
        db.categories.list(authenticatedUser.id),
        db.transactions.list(authenticatedUser.id),
        db.budgets.list(authenticatedUser.id)
      ]);

      setCategories(allCats);
      setTransactions(allTxs);
      setBudgets(allBudgets);

      // Route authenticated user to main Dashboard instantly
      setCurrentView('dashboard');
    } catch (err) {
      console.error('Error hydrating application database context:', err);
    } finally {
      setSyncing(false);
    }
  };

  // --- ACTIONS SYSTEM BRIDGE ---

  const handleAuthSuccess = async (authUser: AuthUser) => {
    setUser(authUser);
    await loadUserData(authUser);
  };

  const handleSignOut = async () => {
    try {
      await db.auth.signOut();
    } catch (err) {
      console.error('Sign out error:', err);
    }
    setUser(null);
    setUserProfile(null);
    setCategories([]);
    setTransactions([]);
    setBudgets([]);
    setCurrentView('landing');
    document.documentElement.classList.remove('dark');
  };

  const handleAddTransaction = async (txData: {
    amount: number;
    type: 'income' | 'expense';
    categoryId: string;
    date: string;
    description: string;
    isRecurring: boolean;
  }) => {
    if (!user) return;
    const newTx = await db.transactions.create(user.id, txData);
    if (newTx) {
      setTransactions(prev => [newTx, ...prev]);
    }
  };

  const handleUpdateTransaction = async (id: string, txData: any) => {
    if (!user) return;
    const updated = await db.transactions.update(user.id, id, txData);
    if (updated) {
      setTransactions(prev => prev.map(t => t.id === id ? updated : t));
    }
  };

  const handleDeleteTransaction = async (id: string) => {
    if (!user) return;
    const { success } = await db.transactions.delete(user.id, id);
    if (success) {
      setTransactions(prev => prev.filter(t => t.id !== id));
    }
  };

  const handleUpsertBudget = async (categoryId: string, limitAmount: number, month: number, year: number) => {
    if (!user) return;
    const newBudget = await db.budgets.upsert(user.id, {
      categoryId,
      limitAmount,
      month,
      year
    });
    if (newBudget) {
      setBudgets(prev => {
        const exists = prev.some(b => b.id === newBudget.id);
        if (exists) {
          return prev.map(b => b.id === newBudget.id ? newBudget : b);
        } else {
          return [...prev, newBudget];
        }
      });
    }
  };

  const handleCreateCategory = async (name: string, type: 'income' | 'expense', icon: string, color: string) => {
    if (!user) return;
    const newCat = await db.categories.create(user.id, name, type, icon, color);
    if (newCat) {
      setCategories(prev => [...prev, newCat]);
    }
  };

  const handleUpdateProfile = async (payload: Partial<UserProfile>) => {
    if (!user || !userProfile) return;
    const updated = await db.profiles.update(user.id, payload);
    if (updated) {
      setUserProfile(updated);
      
      // Keep main AuthUser object in sync with display details
      setUser(prev => prev ? {
        ...prev,
        fullName: updated.fullName,
        avatarUrl: updated.avatarUrl
      }: null);
    }
  };

  const handlePurgeLocalData = () => {
    // Purge local storage
    const keysToPurge = Object.keys(localStorage).filter(k => k.startsWith('money_tracker_'));
    keysToPurge.forEach(k => localStorage.removeItem(k));
    
    // Reset React state
    setUser(null);
    setUserProfile(null);
    setCategories([]);
    setTransactions([]);
    setBudgets([]);
    setCurrentView('auth');
    document.documentElement.classList.remove('dark');
  };

  // --- RENDER PORTALS NAVIGATION VIEW DISPATCHERS ---

  const renderActiveView = () => {
    if (!userProfile) return null;

    switch (currentView) {
      case 'dashboard':
        return (
          <Dashboard 
            userProfile={userProfile}
            transactions={transactions}
            categories={categories}
            budgets={budgets}
            onAddTransactionQuick={handleAddTransaction}
            onNavigateToView={setCurrentView}
          />
        );
      case 'transactions':
        return (
          <TransactionsList 
            userProfile={userProfile}
            transactions={transactions}
            categories={categories}
            onAddTransaction={handleAddTransaction}
            onUpdateTransaction={handleUpdateTransaction}
            onDeleteTransaction={handleDeleteTransaction}
            onCreateCategory={handleCreateCategory}
          />
        );
      case 'reports':
        return (
          <Reports 
            userProfile={userProfile}
            transactions={transactions}
            categories={categories}
          />
        );
      case 'budgets':
        return (
          <BudgetsManager 
            userProfile={userProfile}
            budgets={budgets}
            categories={categories}
            transactions={transactions}
            onUpsertBudget={handleUpsertBudget}
          />
        );
      case 'settings':
        return (
          <Settings 
            userProfile={userProfile}
            onUpdateProfile={handleUpdateProfile}
            onPurgeLocalData={handlePurgeLocalData}
          />
        );
      default:
        return (
          <div className="flex h-[60vh] flex-col items-center justify-center text-center">
            <Icon name="Loader2" size={32} className="animate-spin text-emerald-600 mb-2" />
            <span className="text-xs text-neutral-400 font-semibold uppercase tracking-wider">Redirecting view portal...</span>
          </div>
        );
    }
  };

  // 1. Initial full screen bootstrap loader
  if (appInitializing) {
    return (
      <div className="min-h-screen bg-neutral-50 flex flex-col items-center justify-center text-center p-6 select-none transition-colors duration-300">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-600 text-white shadow-xl shadow-emerald-600/10 mb-4 animate-bounce">
          <Icon name="TrendingUp" size={26} />
        </div>
        <div className="space-y-1">
          <span className="font-sans text-lg font-extrabold text-neutral-800 tracking-tight block">Money Tracker</span>
          <div className="flex items-center space-x-2 justify-center py-2 text-xs text-neutral-400 font-bold tracking-widest uppercase">
            <Icon name="Loader2" size={14} className="animate-spin text-emerald-600" />
            <span>Winding up storage engines...</span>
          </div>
        </div>
      </div>
    );
  }

  // 2. Unauthenticated views router
  if (!user) {
    if (currentView === 'auth') {
      return (
        <Auth 
          onAuthSuccess={handleAuthSuccess}
          onBack={() => setCurrentView('landing')}
        />
      );
    }
    return (
      <LandingPage 
        onGetStarted={() => setCurrentView('auth')}
      />
    );
  }

  // 3. Authenticated Portal Container Wrapper
  if (!userProfile) {
    return (
      <div className="min-h-screen bg-neutral-50 flex flex-col items-center justify-center text-center p-6 select-none transition-colors duration-300">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-600 text-white shadow-xl shadow-emerald-500/20 mb-4 animate-pulse">
          <Icon name="TrendingUp" size={26} />
        </div>
        <div className="space-y-1">
          <span className="font-sans text-lg font-extrabold text-neutral-800 tracking-tight block font-display">WealthSync</span>
          <div className="flex items-center space-x-2 justify-center py-2 text-xs text-neutral-450 font-bold tracking-widest uppercase">
            <Icon name="Loader2" size={14} className="animate-spin text-emerald-500" />
            <span>Retrieving profile records...</span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-neutral-50 text-neutral-900 transition-colors duration-300 flex flex-col md:flex-row">
      
      {/* Universal header navigation / sidebar */}
      <Navbar 
        userProfile={userProfile!}
        activeView={currentView}
        onNavigate={setCurrentView}
        onSignOut={handleSignOut}
      />

      {/* Main Workspace Frame container shifting for sidebar */}
      <div className="flex-1 flex flex-col min-w-0 md:pl-64 min-h-screen">
        {/* Syncing indicator overlay bar */}
        {syncing && (
          <div className="bg-emerald-600 text-white text-[10px] py-1 font-bold tracking-wider text-center flex items-center justify-center space-x-2 shadow-inner select-none animate-fadeIn shrink-0">
            <Icon name="Loader2" size={11} className="animate-spin" />
            <span>SYNCHRONIZING SECURE LEDGER FOLDERS ...</span>
          </div>
        )}

        {/* Main Workspace Frame */}
        <div className="flex-1 w-full px-4 sm:px-6 lg:px-10 py-8">
          {renderActiveView()}
        </div>
      </div>

    </div>
  );
}
