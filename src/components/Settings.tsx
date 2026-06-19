import React, { useState, useEffect } from 'react';
import { UserProfile, LoginActivity } from '../types';
import { db } from '../lib/supabase';
import { Icon } from './Icons';
import { CURRENCIES } from '../lib/currency';

interface SettingsProps {
  userProfile: UserProfile;
  onUpdateProfile: (payload: Partial<UserProfile>) => Promise<void>;
  onPurgeLocalData: () => void;
}

export default function Settings({ userProfile, onUpdateProfile, onPurgeLocalData }: SettingsProps) {
  const [fullName, setFullName] = useState(userProfile.fullName || '');
  const [currency, setCurrency] = useState(userProfile.currency || 'USD');
  const [darkMode, setDarkMode] = useState(userProfile.darkMode || false);
  const [loading, setLoading] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [showConfirmPurge, setShowConfirmPurge] = useState(false);
  const [activities, setActivities] = useState<LoginActivity[]>([]);
  const [loadingActivities, setLoadingActivities] = useState(true);

  useEffect(() => {
    async function loadActivities() {
      try {
        const data = await db.loginActivities.list(userProfile.id);
        setActivities(data);
      } catch (err) {
        console.error('Failed to load login sessions logs:', err);
      } finally {
        setLoadingActivities(false);
      }
    }
    loadActivities();
  }, [userProfile.id]);

  const handleClearActivities = async () => {
    try {
      await db.loginActivities.clear(userProfile.id);
      setActivities([]);
    } catch (err) {
      console.error('Failed to clear login activities list:', err);
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSuccessMsg('');
    setErrorMsg('');
    setLoading(true);

    try {
      await onUpdateProfile({
        fullName: fullName.trim(),
        currency,
        darkMode
      });
      setSuccessMsg('Configurations applied successfully!');
      
      // If dark mode changed globally, document/dispatch event
      if (darkMode) {
        document.documentElement.classList.add('dark');
      } else {
        document.documentElement.classList.remove('dark');
      }
    } catch (err: any) {
      setErrorMsg(err.message || 'Could not save configurations.');
    } finally {
      setLoading(false);
    }
  };

  const handleClearCache = () => {
    onPurgeLocalData();
  };

  return (
    <div className="space-y-6 pb-12">
      
      {/* Title Header */}
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight text-neutral-900 font-sans">System Configurations</h1>
        <p className="text-sm text-neutral-500 font-sans">
          Manage currency standards, system interface theme modes, database integrations, and cached environments.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* LEFT WORKSPACE: Settings Form (7 cols) */}
        <div className="lg:col-span-7 bg-white border border-neutral-200 p-6 rounded-2xl shadow-sm space-y-6">
          
          <div className="border-b border-neutral-100 pb-3">
            <h3 className="font-sans text-base font-bold text-neutral-800">Public Profile</h3>
            <p className="text-xs text-neutral-450 text-neutral-500">Edit your credentials and display styles.</p>
          </div>

          {successMsg && (
            <div className="rounded-xl bg-emerald-50 p-3.5 border border-emerald-100 flex items-center space-x-2 text-emerald-800 text-xs font-semibold animate-fadeIn">
              <Icon name="CheckCircle" size={16} className="text-emerald-500 shrink-0" />
              <span>{successMsg}</span>
            </div>
          )}

          {errorMsg && (
            <div className="rounded-xl bg-rose-50 p-3.5 border border-rose-100 flex items-center space-x-2 text-rose-800 text-xs font-semibold animate-fadeIn">
              <Icon name="AlertTriangle" size={16} className="text-rose-500 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          <form onSubmit={handleSaveProfile} className="space-y-5">
            
            {/* Full Name input */}
            <div className="space-y-1">
              <label className="text-xs font-bold text-neutral-600 block">Full Name</label>
              <input
                id="settings-input-fullname"
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="E.g. Jane Doe"
                className="w-full px-3 py-2.5 border border-neutral-300 rounded-xl bg-neutral-50/50 text-sm text-neutral-800 focus:outline-none focus:ring-1 focus:ring-emerald-500"
              />
            </div>

            {/* Currency settings option selection */}
            <div className="space-y-1">
              <label className="text-xs font-bold text-neutral-600 block font-sans">Currency Standard</label>
              <select
                id="settings-select-currency"
                value={currency}
                onChange={(e) => setCurrency(e.target.value)}
                className="w-full px-3 py-2.5 bg-white border border-neutral-300 rounded-xl text-neutral-800 text-sm focus:outline-none focus:ring-1 focus:ring-emerald-500 focus:border-emerald-500"
              >
                {CURRENCIES.map((c) => (
                  <option key={c.code} value={c.code}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Toggle Theme Interface switch */}
            <div className="flex items-center justify-between p-4 border border-neutral-200 bg-neutral-50/30 rounded-xl">
              <div className="space-y-0.5">
                <span className="text-xs font-bold text-neutral-800 block">Eye-Safe Interface Mode</span>
                <p className="text-[10px] text-neutral-500 font-medium">Render the system with a soft charcoal palette overlay</p>
              </div>
              <button
                id="btn-settings-toggle-theme"
                type="button"
                onClick={() => setDarkMode(!darkMode)}
                className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${darkMode ? 'bg-emerald-600' : 'bg-neutral-200'}`}
              >
                <span
                  className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-xs ring-0 transition duration-200 ease-in-out ${darkMode ? 'translate-x-5' : 'translate-x-0'}`}
                />
              </button>
            </div>

            <button
              id="settings-btn-save"
              type="submit"
              disabled={loading}
              className="px-5 py-2.5 border border-transparent rounded-xl shadow-xs text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 transition cursor-pointer"
            >
              {loading ? 'Saving adjustments...' : 'Save Configurations'}
            </button>

          </form>

          {/* PURGE AND REBOOT SECTION */}
          <div className="pt-6 border-t border-neutral-100 space-y-4">
            <h4 className="text-xs font-bold text-neutral-800">Local Sandbox Purging</h4>
            <div className="p-4 border border-dashed border-rose-200 rounded-xl bg-rose-50/40 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-0.5">
                <span className="text-xs font-bold text-rose-800 block">Clear Sandbox Cache</span>
                <p className="text-[10px] text-rose-600/80 leading-normal max-w-sm">
                  Deletes all offline ledger transactions, custom categories, and budgets stored inside this browser's cache storage. This action is irreversible.
                </p>
              </div>
              
              {!showConfirmPurge ? (
                <button
                  id="btn-purge-local-trigger"
                  type="button"
                  onClick={() => setShowConfirmPurge(true)}
                  className="shrink-0 bg-rose-600 text-white hover:bg-rose-500 transition px-4 py-2 rounded-lg text-xs font-bold cursor-pointer shadow-sm text-center"
                >
                  Clear Cache DB
                </button>
              ) : (
                <div className="flex flex-col sm:flex-row gap-2 shrink-0">
                  <button
                    id="btn-purge-local-confirm"
                    type="button"
                    onClick={handleClearCache}
                    className="bg-rose-700 hover:bg-rose-800 text-white transition px-3.5 py-2 rounded-lg text-xs font-extrabold cursor-pointer shadow-sm text-center"
                  >
                    Yes, Purge Now
                  </button>
                  <button
                    id="btn-purge-local-cancel"
                    type="button"
                    onClick={() => setShowConfirmPurge(false)}
                    className="bg-neutral-700 hover:bg-neutral-600 text-white transition px-3.5 py-2 rounded-lg text-xs font-bold cursor-pointer shadow-sm text-center"
                  >
                    Cancel
                  </button>
                </div>
              )}
            </div>
          </div>

        </div>

        {/* RIGHT WORKSPACE: Database Sync Instructions (5 cols) */}
        <div className="lg:col-span-5 bg-white border border-neutral-200 p-6 rounded-2xl shadow-sm space-y-4">
          <div className="border-b border-neutral-105 pb-3">
            <h3 className="font-sans text-base font-bold text-neutral-800">Database Engine Sync</h3>
            <p className="text-xs text-neutral-500">Connected to your storage engines.</p>
          </div>

          <div className="space-y-4 text-xs font-medium text-neutral-600">
            {/* Sync status element */}
            <div className={`p-4 rounded-xl border flex items-center space-x-3.5 ${db.isCloudLinked ? 'border-emerald-250 bg-emerald-50/20 text-emerald-800' : 'border-amber-250 bg-amber-50/20 text-amber-800'}`}>
              <div className={`h-3 w-3 rounded-full ${db.isCloudLinked ? 'bg-emerald-500 animate-pulse' : 'bg-amber-500'} shrink-0`} />
              <div>
                <span className="font-bold text-sm block">
                  {db.isCloudLinked ? 'Supabase Sync Active' : 'Offline Sandbox Active'}
                </span>
                <p className="text-[10px] mt-0.5 opacity-80 leading-normal">
                  {db.connectionDetail}
                </p>
              </div>
            </div>

            {/* Instruction Checklist */}
            <div className="space-y-2 pt-2 text-neutral-500 leading-relaxed font-sans">
              <span className="font-bold text-neutral-800 block">How to sync your Supabase Cloud DB:</span>
              <ol className="list-decimal list-inside space-y-2 font-medium">
                <li>Create a free account or project at <a href="https://supabase.com" target="_blank" rel="noreferrer" className="text-emerald-600 underline font-semibold">supabase.com</a></li>
                <li>Execute our pre-made <code className="bg-neutral-100 text-neutral-800 px-1 py-0.5 rounded font-mono text-[10px] font-bold">/supabase_schema.sql</code> inside their Supabase SQL editor</li>
                <li>Add the following environment variables inside the <span className="font-bold text-neutral-700">Secrets panel</span> in Google AI Studio:</li>
              </ol>

              {/* Secrets panel environment template mockup */}
              <div className="p-3 bg-neutral-900 text-green-400 font-mono text-[10px] rounded-xl space-y-1 mt-4 overflow-x-auto border border-neutral-850">
                <div>VITE_SUPABASE_URL="https://your_project.supabase.co"</div>
                <div>VITE_SUPABASE_ANON_KEY="your_secret_role_anon_key"</div>
              </div>

              <div className="flex items-start space-x-2 rounded-lg bg-blue-50/50 p-3 border border-blue-100 text-[10px] text-blue-700 leading-normal">
                <Icon name="Info" size={12} className="text-blue-500 shrink-0 mt-0.5" />
                <span>
                  The application adapts instantly and automatically on reload! If the VITE environment variables are absent, it continues running offline smoothly.
                </span>
              </div>
            </div>
          </div>
        </div>

      </div>

      {/* FULL WIDTH: Recent Security & Login Activity */}
      <div className="bg-white border border-neutral-200 p-6 rounded-2xl shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-neutral-100 pb-3 gap-2">
          <div>
            <h3 className="font-sans text-base font-bold text-neutral-800 flex items-center gap-1.5">
              <Icon name="ShieldAlert" size={18} className="text-emerald-600 shrink-0" />
              <span>Registered Devices & Previous Login Activity</span>
            </h3>
            <p className="text-xs text-neutral-500 font-sans">
              Review and audit previous authentication event sessions logged under this account.
            </p>
          </div>
          {activities.length > 0 && (
            <button
              id="btn-clear-activities"
              type="button"
              onClick={handleClearActivities}
              className="text-xs font-semibold text-rose-600 hover:text-rose-700 bg-rose-50 hover:bg-rose-100/60 transition py-1.5 px-3 rounded-lg border border-rose-100 cursor-pointer self-start sm:self-center"
            >
              Clear Logs
            </button>
          )}
        </div>

        {loadingActivities ? (
          <div className="flex items-center space-x-2 py-6 justify-center text-xs text-neutral-400 font-medium">
            <Icon name="Loader2" size={16} className="animate-spin text-emerald-600" />
            <span>Retrieving secure connection stamps...</span>
          </div>
        ) : activities.length === 0 ? (
          <div className="flex flex-col items-center justify-center p-8 border border-dashed border-neutral-200 bg-neutral-50/50 rounded-xl space-y-2 text-center">
            <div className="h-10 w-10 rounded-full bg-neutral-100 flex items-center justify-center text-neutral-450">
              <Icon name="Activity" size={18} />
            </div>
            <div className="space-y-0.5">
              <span className="text-xs font-bold text-neutral-700 block">No access logs verified</span>
              <p className="text-[10px] text-neutral-400 max-w-xs leading-normal">
                Authentications are registered securely. Login again to populate active session histories.
              </p>
            </div>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-neutral-100">
              <thead>
                <tr className="text-[10px] uppercase tracking-wider text-neutral-400 font-bold text-left bg-neutral-50">
                  <th scope="col" className="px-4 py-2.5 rounded-l-lg">Signing Client / Device</th>
                  <th scope="col" className="px-4 py-2.5">Access IP Address</th>
                  <th scope="col" className="px-4 py-2.5">Timestamp</th>
                  <th scope="col" className="px-4 py-2.5 rounded-r-lg text-right">Status Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100 text-xs font-medium text-neutral-600 font-sans">
                {activities.map((act) => (
                  <tr key={act.id} className="hover:bg-neutral-50/50 transition">
                    <td className="px-4 py-3 flex items-center space-x-2.5">
                      <div className="p-1.5 rounded-lg bg-emerald-50 text-emerald-600">
                        <Icon name={act.deviceInfo.includes('on iOS') || act.deviceInfo.includes('on Android') ? 'Smartphone' : 'Laptop'} size={14} />
                      </div>
                      <span className="font-semibold text-neutral-800">{act.deviceInfo}</span>
                    </td>
                    <td className="px-4 py-3 text-neutral-500 font-mono text-[11px]">{act.ipAddress}</td>
                    <td className="px-4 py-3 text-neutral-500">
                      {new Date(act.timestamp).toLocaleString(undefined, {
                        dateStyle: 'medium',
                        timeStyle: 'short'
                      })}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <span className={`inline-flex items-center space-x-1 px-2 py-0.5 rounded-full text-[10px] font-bold ${act.status === 'success' ? 'bg-emerald-50 text-emerald-700 border border-emerald-100' : 'bg-amber-50 text-amber-700 border border-amber-100'}`}>
                        <span className="h-1 w-1 rounded-full bg-current" />
                        <span>{act.status === 'success' ? 'Authorized' : 'Attempted'}</span>
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

    </div>
  );
}
