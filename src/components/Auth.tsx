import React, { useState } from 'react';
import { db } from '../lib/supabase';
import { Icon } from './Icons';

interface AuthProps {
  onAuthSuccess: (user: any) => void;
  onBack: () => void;
}

export default function Auth({ onAuthSuccess, onBack }: AuthProps) {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState(() => {
    return localStorage.getItem('money_tracker_last_email') || '';
  });
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [loading, setLoading] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const [validationErrors, setValidationErrors] = useState<{ [key: string]: string }>({});

  const [savedAccounts, setSavedAccounts] = useState<any[]>(() => {
    try {
      const raw = localStorage.getItem('money_tracker_saved_accounts');
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });

  const handleSelectAccount = (selectedEmail: string) => {
    setEmail(selectedEmail);
    // Focus the password input after a dynamic micro-tick
    setTimeout(() => {
      const passwordInput = document.getElementById('auth-input-password');
      if (passwordInput) {
        passwordInput.focus();
      }
    }, 50);
  };

  const handleRemoveAccount = (e: React.MouseEvent, emailToRemove: string) => {
    e.stopPropagation();
    const updated = savedAccounts.filter(x => x.email !== emailToRemove);
    setSavedAccounts(updated);
    localStorage.setItem('money_tracker_saved_accounts', JSON.stringify(updated));
    if (email === emailToRemove) {
      setEmail('');
    }
  };

  const validateForm = () => {
    const errs: { [key: string]: string } = {};
    if (!email) {
      errs.email = 'Email address is required';
    } else if (!/\S+@\S+\.\S+/.test(email)) {
      errs.email = 'Please provide a valid email format';
    }

    if (!password) {
      errs.password = 'Password is required';
    } else if (password.length < 6) {
      errs.password = 'Password must be at least 6 characters';
    }

    if (!isLogin && !fullName) {
      errs.fullName = 'Full Name is required';
    }

    setValidationErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    if (!validateForm()) return;

    setLoading(true);
    try {
      if (isLogin) {
        // Sign In
        const { user, error } = await db.auth.signIn(email, password);
        if (error) {
          setErrorMsg(error);
        } else if (user) {
          localStorage.setItem('money_tracker_last_email', email);
          
          try {
            const savedRaw = localStorage.getItem('money_tracker_saved_accounts');
            let savedList = savedRaw ? JSON.parse(savedRaw) : [];
            if (!Array.isArray(savedList)) savedList = [];
            savedList = savedList.filter((x: any) => x.email.toLowerCase() !== user.email.toLowerCase());
            savedList.unshift({
              email: user.email,
              fullName: user.fullName || email.split('@')[0],
              avatarUrl: user.avatarUrl || `https://api.dicebear.com/7.x/adventurer/svg?seed=${user.id}`
            });
            localStorage.setItem('money_tracker_saved_accounts', JSON.stringify(savedList.slice(0, 5)));
          } catch (e) {
            console.error('Failed to log saved account trace:', e);
          }

          onAuthSuccess(user);
        }
      } else {
        // Sign Up
        const { user, error } = await db.auth.signUp(email, password, fullName);
        if (error) {
          setErrorMsg(error);
        } else if (user) {
          localStorage.setItem('money_tracker_last_email', email);

          try {
            const savedRaw = localStorage.getItem('money_tracker_saved_accounts');
            let savedList = savedRaw ? JSON.parse(savedRaw) : [];
            if (!Array.isArray(savedList)) savedList = [];
            savedList = savedList.filter((x: any) => x.email.toLowerCase() !== user.email.toLowerCase());
            savedList.unshift({
              email: user.email,
              fullName: user.fullName || fullName || email.split('@')[0],
              avatarUrl: user.avatarUrl || `https://api.dicebear.com/7.x/adventurer/svg?seed=${user.id}`
            });
            localStorage.setItem('money_tracker_saved_accounts', JSON.stringify(savedList.slice(0, 5)));
          } catch (e) {
            console.error('Failed to log saved account trace:', e);
          }

          setSuccessMsg('Account created successfully! Welcome to Money Tracker.');
          // Automatically transition to dashboard in 1 second
          setTimeout(() => {
            onAuthSuccess(user);
          }, 1200);
        }
      }
    } catch (err: any) {
      setErrorMsg(err.message || 'An unexpected authentication error occurred.');
    } finally {
      setLoading(false);
    }
  };

  // Quick bypass to launch direct Local Offline demo immediately!
  const handleQuickSandboxAccess = async () => {
    setLoading(true);
    setErrorMsg('');
    try {
      // Sign up a automatic sandbox account
      const demoEmail = `sandbox_${Math.random().toString(36).substr(2, 6)}@moneytracker.demo`;
      const { user, error } = await db.auth.signUp(demoEmail, 'sandbox123', 'Demo Sandbox User');
      if (error) {
        // If random exists somehow, just login fallback
        setErrorMsg(error);
      } else if (user) {
        onAuthSuccess(user);
      }
    } catch {
      setErrorMsg('Could not bootstrap quick demo sandbox. Please use standard registration.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div id="auth-panel" className="min-h-screen bg-neutral-50 flex flex-col justify-center py-12 px-6 lg:px-8 transition-colors duration-300">
      
      {/* Back Button */}
      <div className="absolute top-6 left-6">
        <button 
          id="btn-auth-back"
          onClick={onBack}
          className="inline-flex items-center space-x-1.5 text-xs text-neutral-500 hover:text-neutral-800 transition py-2 px-3 rounded-lg border border-neutral-200/60 bg-white"
        >
          <Icon name="ChevronLeft" size={14} />
          <span>Home page</span>
        </button>
      </div>

      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        <div className="flex h-12 w-12 mx-auto items-center justify-center rounded-2xl bg-emerald-600 text-white shadow-lg shadow-emerald-500/20">
          <Icon name="TrendingUp" size={26} />
        </div>
        <h2 className="mt-6 text-center text-3xl font-extrabold tracking-tight text-neutral-900 font-sans">
          {isLogin ? 'Sign in to Money Tracker' : 'Create your free account'}
        </h2>
        <p className="mt-2 text-center text-sm text-neutral-500">
          {isLogin ? "Don't have an account? " : 'Already registered? '}
          <button
            id="btn-auth-toggle"
            type="button"
            onClick={() => {
              setIsLogin(!isLogin);
              setValidationErrors({});
              setErrorMsg('');
              setSuccessMsg('');
            }}
            className="font-semibold text-emerald-600 hover:text-emerald-500 transition cursor-pointer underline"
          >
            {isLogin ? 'Register a new account' : 'Sign in to existing account'}
          </button>
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-white py-8 px-4 border border-neutral-200 rounded-2xl sm:px-10 shadow-xl shadow-neutral-100 space-y-6">
          
          {/* Status Message Alerts */}
          {errorMsg && (
            <div className="rounded-xl bg-rose-50 p-4 border border-rose-100 flex items-start space-x-3 text-rose-800 text-sm animate-fadeIn">
              <Icon name="AlertTriangle" size={18} className="text-rose-500 shrink-0 mt-0.5" />
              <div>
                <span className="font-semibold">Authentication failed: </span>
                <span>{errorMsg}</span>
              </div>
            </div>
          )}

          {successMsg && (
            <div className="rounded-xl bg-emerald-50 p-4 border border-emerald-100 flex items-start space-x-3 text-emerald-800 text-sm animate-fadeIn">
              <Icon name="CheckCircle" size={18} className="text-emerald-500 shrink-0 mt-0.5" />
              <span>{successMsg}</span>
            </div>
          )}

          {/* Integration Status Subtitle */}
          <div className="flex items-center space-x-2 rounded-xl bg-neutral-50 p-3 border border-neutral-150 text-xs text-neutral-600 font-medium">
            <div className={`h-2.5 w-2.5 rounded-full ${db.isCloudLinked ? 'bg-emerald-500 animate-pulse' : 'bg-amber-500'}`} />
            <span className="truncate">{db.connectionDetail}</span>
          </div>

          {/* Saved account fast logins selectors */}
          {isLogin && savedAccounts.length > 0 && (
            <div className="space-y-2 border-b border-neutral-100 pb-4 animate-fadeIn">
              <span className="block text-xs font-bold text-neutral-500 uppercase tracking-widest text-[9px]">
                Returning User? Pick Saved Profile:
              </span>
              <div className="grid grid-cols-1 gap-2 max-h-48 overflow-y-auto pr-1">
                {savedAccounts.map((account) => (
                  <div
                    key={account.email}
                    onClick={() => handleSelectAccount(account.email)}
                    className={`flex items-center justify-between p-2.5 rounded-xl border transition pointer-events-auto cursor-pointer ${
                      email.toLowerCase() === account.email.toLowerCase()
                        ? 'bg-emerald-50/50 border-emerald-300 ring-1 ring-emerald-500/25'
                        : 'bg-neutral-50 border-neutral-200 hover:bg-neutral-100/50'
                    }`}
                  >
                    <div className="flex items-center space-x-2.5 min-w-0">
                      <img
                        src={account.avatarUrl || `https://api.dicebear.com/7.x/adventurer/svg?seed=${encodeURIComponent(account.fullName)}`}
                        alt={account.fullName}
                        className="h-8.5 w-8.5 rounded-lg border border-neutral-200 shadow-xs shrink-0"
                        referrerPolicy="no-referrer"
                      />
                      <div className="min-w-0 leading-tight">
                        <span className="font-extrabold text-neutral-800 text-xs block truncate">
                          {account.fullName}
                        </span>
                        <span className="text-[10px] text-neutral-500 block truncate">
                          {account.email}
                        </span>
                      </div>
                    </div>
                    
                    <button
                      type="button"
                      onClick={(e) => handleRemoveAccount(e, account.email)}
                      className="p-1 rounded-md text-neutral-400 hover:text-rose-600 hover:bg-rose-50 transition shrink-0"
                      title="Forget this account"
                    >
                      <Icon name="Trash2" size={13} />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          <form id="auth-form" className="space-y-5" onSubmit={handleSubmit}>
            {!isLogin && (
              <div className="space-y-1">
                <label className="block text-sm font-semibold text-neutral-700">Full Name</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-neutral-400">
                    <Icon name="User" size={16} />
                  </div>
                  <input
                    id="auth-input-fullname"
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="E.g. Jane Doe"
                    className="block w-full pl-10 pr-3 py-2.5 border border-neutral-300 rounded-xl bg-neutral-50/50 text-neutral-900 placeholder-neutral-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 text-sm transition"
                  />
                </div>
                {validationErrors.fullName && (
                  <p className="text-xs text-rose-500 font-semibold">{validationErrors.fullName}</p>
                )}
              </div>
            )}

            <div className="space-y-1">
              <label className="block text-sm font-semibold text-neutral-700">Email Address</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-neutral-400">
                  <Icon name="Mail" size={16} />
                </div>
                <input
                  id="auth-input-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="jane.doe@example.com"
                  className="block w-full pl-10 pr-3 py-2.5 border border-neutral-300 rounded-xl bg-neutral-50/50 text-neutral-900 placeholder-neutral-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 text-sm transition"
                />
              </div>
              {validationErrors.email && (
                <p className="text-xs text-rose-500 font-semibold">{validationErrors.email}</p>
              )}
            </div>

            <div className="space-y-1">
              <label className="block text-sm font-semibold text-neutral-700">Password</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-neutral-400">
                  <Icon name="Lock" size={16} />
                </div>
                <input
                  id="auth-input-password"
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="block w-full pl-10 pr-3 py-2.5 border border-neutral-300 rounded-xl bg-neutral-50/50 text-neutral-900 placeholder-neutral-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 text-sm transition"
                />
              </div>
              <p className="text-[10px] text-neutral-400 font-medium">Must be at least 6 characters</p>
              {validationErrors.password && (
                <p className="text-xs text-rose-500 font-semibold">{validationErrors.password}</p>
              )}
            </div>

            <button
              id="auth-btn-submit"
              type="submit"
              disabled={loading}
              className="w-full flex justify-center py-3 px-4 border border-transparent rounded-xl shadow-sm text-sm font-semibold text-white bg-emerald-600 hover:bg-emerald-500 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-emerald-500 disabled:opacity-50 transition cursor-pointer"
            >
              {loading ? (
                <div className="flex items-center space-x-2">
                  <Icon name="Loader2" size={16} className="animate-spin text-white" />
                  <span>Loading...</span>
                </div>
              ) : (
                <span>{isLogin ? 'Sign In Successfully' : 'Create Free Account'}</span>
              )}
            </button>
          </form>

          {/* Quick Sandbox Override Bypass Button - SUPER USEFUL */}
          {!db.isCloudLinked && (
            <div className="relative pt-2">
              <div className="absolute inset-0 flex items-center" aria-hidden="true">
                <div className="w-full border-t border-neutral-200" />
              </div>
              <div className="relative flex justify-center text-xs font-semibold uppercase tracking-wider">
                <span className="bg-white px-3 text-neutral-400">Or evaluate offline</span>
              </div>
            </div>
          )}

          {!db.isCloudLinked && (
            <button
              id="auth-btn-sandbox"
              type="button"
              disabled={loading}
              onClick={handleQuickSandboxAccess}
              className="w-full inline-flex items-center justify-center space-x-2 py-3 px-4 border border-dashed border-emerald-300 rounded-xl text-sm font-semibold text-emerald-800 bg-emerald-50/50 hover:bg-emerald-50 transition cursor-pointer"
            >
              <Icon name="Zap" size={16} className="text-emerald-600 shrink-0" />
              <span>Instantly Enter Sandbox Demo Mode</span>
            </button>
          )}

        </div>
      </div>
    </div>
  );
}
