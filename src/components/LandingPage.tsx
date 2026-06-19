import React from 'react';
import { Icon } from './Icons';

interface LandingPageProps {
  onGetStarted: () => void;
}

export default function LandingPage({ onGetStarted }: LandingPageProps) {
  return (
    <div id="landing-page" className="min-h-screen bg-neutral-50 text-neutral-900 transition-colors duration-300">
      {/* Top Header/Nav */}
      <header className="mx-auto max-w-7xl px-6 py-6 flex items-center justify-between border-b border-neutral-200/50">
        <div className="flex items-center space-x-2">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-600 text-white shadow-md shadow-emerald-500/20">
            <Icon name="TrendingUp" size={22} />
          </div>
          <span className="font-sans text-xl font-bold tracking-tight text-neutral-900">Money Tracker</span>
        </div>
        <button 
          id="btn-nav-login"
          onClick={onGetStarted}
          className="rounded-lg bg-neutral-900 px-5 py-2 text-sm font-medium text-white transition-all hover:bg-neutral-800 hover:shadow-lg hover:shadow-neutral-900/10 active:scale-95 cursor-pointer"
        >
          Sign In
        </button>
      </header>

      {/* Main Hero Grid */}
      <main className="mx-auto max-w-7xl px-6 pt-12 pb-24 md:pt-20">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-8 items-center">
          
          {/* Hero Left Content */}
          <div className="lg:col-span-6 space-y-8 text-left">
            <h1 className="font-sans text-4xl font-extrabold tracking-tight text-neutral-900 sm:text-5xl md:text-6xl leading-[1.1] max-w-xl">
              Take complete control of your <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-600 to-teal-600">financial future</span>.
            </h1>
            
            <p className="text-lg text-neutral-600 leading-relaxed max-w-lg">
              A premium, comprehensive wealth manager designed to track transactions, structure budgets, analyze income, and deliver stunning modular reports. 
            </p>

            {/* CTAs */}
            <div className="flex flex-col sm:flex-row gap-4 sm:items-center">
              <button 
                id="btn-hero-start"
                onClick={onGetStarted}
                className="rounded-xl bg-emerald-600 px-8 py-4 text-base font-semibold text-white shadow-lg shadow-emerald-600/20 transition-all hover:bg-emerald-500 hover:shadow-xl hover:shadow-emerald-500/30 active:scale-[0.98] cursor-pointer text-center"
              >
                Get Started for Free
              </button>
              <a 
                href="#features-section" 
                className="inline-flex items-center justify-center space-x-2 rounded-xl border border-neutral-300 bg-white px-6 py-4 text-base font-medium text-neutral-700 transition hover:bg-neutral-50 active:bg-neutral-100 text-center"
              >
                <span>Learn features</span>
                <Icon name="ChevronRight" size={16} />
              </a>
            </div>

            {/* Security Notice */}
            <div className="flex items-center space-x-6 text-xs text-neutral-500">
              <div className="flex items-center space-x-1.5">
                <Icon name="Lock" size={14} className="text-neutral-400" />
                <span>Row Level Security (RLS)</span>
              </div>
              <div className="flex items-center space-x-1.5">
                <Icon name="Layers" size={14} className="text-neutral-400" />
                <span>Double-Engine DB Adaptable</span>
              </div>
            </div>
          </div>

          {/* Hero Right Visual: Dashboard Preview Mockup */}
          <div className="lg:col-span-6 relative">
            <div className="absolute -inset-2 rounded-2xl bg-gradient-to-tr from-emerald-100 to-teal-50 blur-xl opacity-80" />
            <div className="relative border border-neutral-200 bg-white rounded-2xl shadow-2xl overflow-hidden">
              
              {/* Fake Window Header bar */}
              <div className="bg-neutral-900 px-4 py-3 flex items-center justify-between">
                <div className="flex space-x-1.5">
                  <div className="w-3 h-3 rounded-full bg-red-400/80" />
                  <div className="w-3 h-3 rounded-full bg-yellow-400/80" />
                  <div className="w-3 h-3 rounded-full bg-green-400/80" />
                </div>
                <div className="text-[11px] text-neutral-400 font-mono tracking-wider">MONEY_TRACKER_UI_V1</div>
                <div className="w-8" />
              </div>

              {/* Mock Dashboard UI Layout */}
              <div className="p-6 bg-neutral-50 space-y-6">
                
                {/* Visual Stats Row */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-white border border-neutral-150 p-4 rounded-xl flex items-center justify-between">
                    <div className="space-y-1">
                      <span className="text-[10px] text-neutral-400 font-semibold tracking-wider block">MONTHLY INCOME</span>
                      <span className="font-mono text-lg font-bold text-emerald-600">+$5,650.00</span>
                    </div>
                    <div className="h-8 w-8 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center">
                      <Icon name="TrendingUp" size={16} />
                    </div>
                  </div>
                  <div className="bg-white border border-neutral-150 p-4 rounded-xl flex items-center justify-between">
                    <div className="space-y-1">
                      <span className="text-[10px] text-neutral-400 font-semibold tracking-wider block">MONTHLY EXPENSES</span>
                      <span className="font-mono text-lg font-bold text-rose-600">-$2,120.49</span>
                    </div>
                    <div className="h-8 w-8 rounded-lg bg-rose-50 text-rose-600 flex items-center justify-center">
                      <Icon name="TrendingDown" size={16} />
                    </div>
                  </div>
                </div>

                {/* Simulated Chart Container */}
                <div className="bg-white border border-neutral-150 p-4 rounded-xl space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] text-neutral-500 font-bold font-sans">ACTIVITIES & FLOWS</span>
                    <span className="text-[10px] text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full font-semibold">Healthy Balance</span>
                  </div>
                  
                  {/* Dummy SVG Mini Area Graph */}
                  <svg viewBox="0 0 300 100" className="w-full h-24 text-emerald-500 overflow-visible">
                    <defs>
                      <linearGradient id="mockgrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#10B981" stopOpacity="0.25" />
                        <stop offset="100%" stopColor="#10B981" stopOpacity="0.00" />
                      </linearGradient>
                    </defs>
                    {/* Grid lines */}
                    <line x1="0" y1="0" x2="300" y2="0" stroke="#f1f5f9" strokeWidth="1" />
                    <line x1="0" y1="50" x2="300" y2="50" stroke="#f1f5f9" strokeWidth="1" />
                    <line x1="0" y1="100" x2="300" y2="100" stroke="#f1f5f9" strokeWidth="1" />
                    {/* SVG Line path */}
                    <path 
                      d="M 0 80 Q 50 20 100 60 T 200 10 T 300 40 L 300 100 L 0 100 Z" 
                      fill="url(#mockgrad)" 
                    />
                    <path 
                      d="M 0 80 Q 50 20 100 60 T 200 10 T 300 40" 
                      fill="none" 
                      stroke="#10B981" 
                      strokeWidth="3" 
                      strokeLinecap="round"
                    />
                    {/* Visual pulse nodes */}
                    <circle cx="200" cy="10" r="5" fill="#10B981" stroke="white" strokeWidth="2" />
                    <circle cx="300" cy="40" r="4" fill="#10B981" stroke="white" strokeWidth="2" />
                  </svg>
                </div>

                {/* Quick Transaction List */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-neutral-400 text-[10px] font-bold uppercase tracking-widest pl-1">
                    <span>Recent Transactions</span>
                    <span>Action</span>
                  </div>
                  <div className="bg-white border border-neutral-150 p-3 rounded-xl flex items-center justify-between text-xs hover:bg-neutral-50/50 transition">
                    <div className="flex items-center space-x-3">
                      <div className="h-8 w-8 rounded-lg bg-orange-100 text-orange-600 flex items-center justify-center">
                        <Icon name="ShoppingCart" size={14} />
                      </div>
                      <div>
                        <div className="font-semibold text-neutral-800">Organic Groceries Store</div>
                        <div className="text-[10px] text-neutral-400">June 14, 2026</div>
                      </div>
                    </div>
                    <span className="font-bold text-rose-600 font-mono">-$165.40</span>
                  </div>
                  <div className="bg-white border border-neutral-150 p-3 rounded-xl flex items-center justify-between text-xs hover:bg-neutral-50/50 transition">
                    <div className="flex items-center space-x-3">
                      <div className="h-8 w-8 rounded-lg bg-blue-100 text-blue-600 flex items-center justify-center">
                        <Icon name="Briefcase" size={14} />
                      </div>
                      <div>
                        <div className="font-semibold text-neutral-800">Monthly Payroll Transfer</div>
                        <div className="text-[10px] text-neutral-400">June 1, 2026</div>
                      </div>
                    </div>
                    <span className="font-bold text-emerald-600 font-mono">+$4,800.00</span>
                  </div>
                </div>

              </div>

            </div>
          </div>

        </div>
      </main>

      {/* Detail Features block */}
      <section id="features-section" className="bg-white border-t border-neutral-200 py-24 scroll-mt-6">
        <div className="mx-auto max-w-7xl px-6">
          <div className="text-center max-w-3xl mx-auto space-y-4 mb-20">
            <h2 className="font-sans text-xs font-bold uppercase tracking-widest text-emerald-600">Enterprise Capabilities</h2>
            <p className="font-sans text-3xl font-extrabold tracking-tight text-neutral-900 sm:text-4xl">
              Engineered with precision down to the pixel.
            </p>
            <p className="text-neutral-500 text-base">
              A rich suite of tools designed to satisfy simple tracking habits and deep financial audits.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {/* Feature 1 */}
            <div className="bg-neutral-50 border border-neutral-200/60 p-8 rounded-2xl text-left space-y-4 hover:shadow-xl hover:shadow-neutral-100 transition duration-300">
              <div className="h-12 w-12 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shadow-sm">
                <Icon name="Lock" size={24} />
              </div>
              <h3 className="font-sans text-lg font-bold text-neutral-900">Protected Auth & RLS</h3>
              <p className="text-neutral-600 text-sm leading-relaxed">
                Connect seamlessly with Supabase Authentication. Your data is isolated with custom Postgres Row-Level Security policy layers.
              </p>
            </div>

            {/* Feature 2 */}
            <div className="bg-neutral-50 border border-neutral-200/60 p-8 rounded-2xl text-left space-y-4 hover:shadow-xl hover:shadow-neutral-100 transition duration-300">
              <div className="h-12 w-12 rounded-xl bg-teal-50 text-teal-600 flex items-center justify-center shadow-sm">
                <Icon name="PieChart" size={24} />
              </div>
              <h3 className="font-sans text-lg font-bold text-neutral-900">Dynamic Charts & Reports</h3>
              <p className="text-neutral-600 text-sm leading-relaxed">
                Analyze expenses by categories using high-fidelity vector donuts, progress trends, and complete monthly evaluations.
              </p>
            </div>

            {/* Feature 3 */}
            <div className="bg-neutral-50 border border-neutral-200/60 p-8 rounded-2xl text-left space-y-4 hover:shadow-xl hover:shadow-neutral-100 transition duration-300">
              <div className="h-12 w-12 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shadow-sm">
                <Icon name="Sliders" size={24} />
              </div>
              <h3 className="font-sans text-lg font-bold text-neutral-900">Category Budgets</h3>
              <p className="text-neutral-600 text-sm leading-relaxed">
                Set hard expense limits on critical categories. Stay synchronized with visual health indicators and real-time over-budget warnings.
              </p>
            </div>

            {/* Feature 4 */}
            <div className="bg-neutral-50 border border-neutral-200/60 p-8 rounded-2xl text-left space-y-4 hover:shadow-xl hover:shadow-neutral-100 transition duration-300">
              <div className="h-12 w-12 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center shadow-sm">
                <Icon name="Mail" size={24} />
              </div>
              <h3 className="font-sans text-lg font-bold text-neutral-900">CSV Spreadsheet Export</h3>
              <p className="text-neutral-600 text-sm leading-relaxed">
                Need to perform a deep Excel or Google Sheets audit? Instantly download all transactions fully formatted with one single trigger.
              </p>
            </div>

            {/* Feature 5 */}
            <div className="bg-neutral-50 border border-neutral-200/60 p-8 rounded-2xl text-left space-y-4 hover:shadow-xl hover:shadow-neutral-100 transition duration-300">
              <div className="h-12 w-12 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center shadow-sm">
                <Icon name="Sun" size={24} />
              </div>
              <h3 className="font-sans text-lg font-bold text-neutral-900">Tailored UI & Dark Mode</h3>
              <p className="text-neutral-600 text-sm leading-relaxed">
                Toggle between light-mode day view or eye-soothing dark modes that respect system themes and maintain aesthetic balance.
              </p>
            </div>

            {/* Feature 6 */}
            <div className="bg-neutral-50 border border-neutral-200/60 p-8 rounded-2xl text-left space-y-4 hover:shadow-xl hover:shadow-neutral-100 transition duration-300">
              <div className="h-12 w-12 rounded-xl bg-red-50 text-red-600 flex items-center justify-center shadow-sm">
                <Icon name="Zap" size={24} />
              </div>
              <h3 className="font-sans text-lg font-bold text-neutral-900">Hybrid Sandbox Adapters</h3>
              <p className="text-neutral-600 text-sm leading-relaxed">
                No database set up yet? No problem. The local sandbox engine enables zero-config tryouts instantly, caching data inside your browser securely.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Creator & Support Spotlight (Mahima Kushwaha) */}
      <section className="bg-neutral-50/50 border-t border-b border-neutral-200 py-16">
        <div className="mx-auto max-w-4xl px-6">
          <div className="bg-white border border-neutral-200 rounded-3xl p-8 sm:p-10 shadow-sm flex flex-col md:flex-row items-center md:items-start justify-between gap-8 animate-fadeIn">
            <div className="space-y-4 text-center md:text-left">
              <div className="inline-flex items-center gap-2 bg-emerald-50 border border-emerald-100 text-emerald-700 text-xs font-bold px-3 py-1 rounded-full">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                <span>MEET THE DEVELOPER</span>
              </div>
              <div className="space-y-1">
                <h3 className="font-sans text-2xl font-extrabold text-neutral-900 tracking-tight">Mahima Kushwaha</h3>
                <span className="text-xs font-bold font-mono uppercase tracking-widest text-neutral-450 block">Backend Developer & IT Engineer</span>
              </div>
              <p className="text-neutral-600 text-sm max-w-md leading-relaxed">
                Empowered with hands-on expertise in Node.js, Express.js, MongoDB, REST APIs, and responsive design, Mahima engineers reliable, lightning-fast databases and highly polished user interfaces.
              </p>
              
              {/* Personal Connected Badges */}
              <div className="flex flex-wrap items-center justify-center md:justify-start gap-3 pt-2">
                <a 
                  href="https://github.com/Aryaa-mahi" 
                  target="_blank" 
                  rel="noreferrer"
                  className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-lg border border-neutral-200 hover:border-neutral-300 hover:bg-neutral-50 text-neutral-700 font-semibold text-xs transition"
                >
                  <Icon name="Github" size={13} className="shrink-0 text-neutral-600" />
                  <span>GitHub</span>
                </a>
                <a 
                  href="https://linkedin.com/in/mahima-kushwaha-751195323" 
                  target="_blank" 
                  rel="noreferrer"
                  className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-lg border border-neutral-200 hover:border-neutral-300 hover:bg-neutral-50 text-neutral-700 font-semibold text-xs transition"
                >
                  <Icon name="Linkedin" size={13} className="shrink-0 text-emerald-600" />
                  <span>LinkedIn</span>
                </a>
                <a 
                  href="mailto:mahimakushwaha00@gmail.com"
                  className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-lg border border-neutral-200 hover:border-neutral-300 hover:bg-neutral-50 text-neutral-700 font-semibold text-xs transition"
                >
                  <Icon name="Mail" size={13} className="shrink-0 text-neutral-400" />
                  <span>Email</span>
                </a>
              </div>
            </div>

            {/* Donation / Buy me a Coffee widget Card */}
            <div className="w-full md:w-auto shrink-0 md:max-w-xs bg-neutral-50 border border-neutral-200 p-6 rounded-2xl space-y-4">
              <div className="flex items-center space-x-2.5">
                <div className="h-9 w-9 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center border border-amber-100 shadow-xs shrink-0">
                  <Icon name="Coffee" size={18} />
                </div>
                <div className="leading-tight">
                  <span className="text-xs font-extrabold text-neutral-800 block">Buy Me a Coffee</span>
                  <span className="text-[10px] text-neutral-400 block font-semibold">Support Mahima's dev journey!</span>
                </div>
              </div>

              {/* UPI and Coffee actions */}
              <div className="space-y-2.5">
                <div className="bg-white border rounded-xl p-3 flex flex-col space-y-1">
                  <span className="text-[9px] text-neutral-400 font-bold uppercase tracking-wider block">Scan or Transfer UPI ID:</span>
                  <div className="flex items-center justify-between gap-1">
                    <span className="font-mono text-xs font-bold text-neutral-800 tracking-tight break-all">mahimakushwaha00@okaxis</span>
                    <button
                      type="button"
                      onClick={() => {
                        navigator.clipboard.writeText('mahimakushwaha00@okaxis');
                        alert('UPI ID copied to clipboard!');
                      }}
                      className="p-1 rounded bg-neutral-100 text-neutral-500 hover:text-emerald-600 cursor-pointer transition select-none shrink-0"
                      title="Copy UPI ID"
                    >
                      <Icon name="Copy" size={11} />
                    </button>
                  </div>
                </div>

                <a 
                  href="https://buymeacoffee.com/mahimakushwaha"
                  target="_blank"
                  rel="noreferrer"
                  className="w-full flex items-center justify-center gap-2 py-2.5 border border-transparent rounded-xl shadow-xs text-xs font-bold text-white bg-amber-600 hover:bg-amber-500 transition cursor-pointer text-center"
                >
                  <Icon name="Coffee" size={14} />
                  <span>Contribute Coffee</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-neutral-900 text-neutral-400 py-12 px-6">
        <div className="mx-auto max-w-7xl flex flex-col md:flex-row items-center justify-between gap-6 text-sm">
          <div className="flex items-center space-x-2">
            <div className="h-7 w-7 rounded-lg bg-emerald-600 text-white flex items-center justify-center">
              <Icon name="TrendingUp" size={16} />
            </div>
            <span className="font-sans font-bold text-white tracking-tight">Money Tracker</span>
          </div>
          <p>© 2026 Money Tracker Inc. Engineered as a high-fidelity cloud-adaptive web application.</p>
          <div className="flex space-x-4">
            <span className="hover:text-white transition cursor-pointer">Security Policy</span>
            <span>•</span>
            <span className="hover:text-white transition cursor-pointer">Supabase Stack</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
