# WealthSync — Smart Personal Finance Tracker

WealthSync is a modern, responsive full-stack finance ledger and budget tracking application designed with a sleek, minimalist aesthetic. It empowers users to monitor transactions, establish limits on monthly budgets, visualize metrics with native graphical dashboards, and audit security events seamlessly.

Whether synchronized with a production-grade cloud database (Supabase) or run entirely locally in a private local sandbox session, WealthSync provides absolute data control and fluid accounting tools.

---

## 🌟 Key Features

*   **Universal Multi-Currency Ledger:** Register and organize financial movements in 40+ supported currencies (USD, EUR, GBP, INR, CAD, AUD, etc.) with custom automatic currency sign mapping.
*   **Intuitive Transaction Flow:** Register standard and recurring monthly incomes/expenses instantly. Keep track of category icons and descriptive audit tags.
*   **Category-Based Monthly Budgets:** Set specific spending limits for each category. Dynamic, colorful progress bars notify you before you exceed thresholds.
*   **Deep Financial Analytics:** Beautiful interactive reports using standard React metrics interfaces with real-time balance trends, cash flows, and category distributions.
*   **Aesthetic Retaining Profiles:** Quick-select returning user profile cards to bypass manual email entry, and manage secure session memory easily from clean logout controls.
*   **Security & Location Stamp Logs:** Track a complete chronological history of authorized devices, browser engines, gateway IP addresses, and previous session authentications within your profile settings.

---

## 🛠️ Tech Stack & Architecture

WealthSync is crafted as a high-density Single Page Application (SPA) paired with client-driven persistent abstractions:

*   **Runtime & Language:** React 18+ (Vite) and TypeScript.
*   **Styling Engine:** Tailwind CSS utilizing high-contrast, professional, accessibility-compliant off-white custom themes.
*   **Icons & Assets:** Vector glyph designs loaded from `lucide-react`.
*   **Charts & Visualizations:** Native charts built with `recharts` for fast rendering and fluid transitions.
*   **Data Persistence Layer:**
    *   **Primary Cloud Engine:** Directly connects with **Supabase Realtime API** for user profiles, budgets, and ledger items.
    *   **Robust Local Fallback Adapter:** Dynamically converts into an offline key-value sandbox on the user's `localStorage` if environment API keys are absent, ensuring the application remains fully functional immediately on boot.

---

## 💻 Local Development Setup (VS Code)

To download, modify, and experiment with WealthSync on your machine:

### 1. Prerequisites
Ensure you have **Node.js** (v18 or higher recommended) and **npm** installed.

### 2. Obtain Codebase
Export the archive of this workspace or duplicate files into your directory of choice, then open the folder in **VS Code**:
```bash
cd wealthsync
code .
```

### 3. Install Dependencies
Run npm install to retrieve required libraries:
```bash
npm install
```

### 4. Optional: Configure Supabase Database
If you wish to use cloud storage instead of local storage, rename `.env.example` to `.env` and fill in your Supabase project credentials:
```env
VITE_SUPABASE_URL=https://your-supabase-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-supabase-anon-key-here
```
*(If left empty or unset, WealthSync automatically defaults to secure local sandbox mode).*

### 5. Launch Local Dev Server
```bash
npm run dev
```
Open your browser to `http://localhost:3000` (or the local address specified in terminal outputs) to interact with the application.

---

## 🚀 Deploing to Vercel or Netlify

WealthSync is structured as a client-side Vite application producing static bundles inside `dist/`. This makes hosting extremely easy and absolutely free.

### Deploying to Vercel
1. Install the Vercel CLI (`npm install -g vercel`) or connect your GitHub repository directly in the [Vercel Dashboard](https://vercel.com).
2. Configure the following project parameters on creation:
    *   **Framework Preset:** Only select `Vite`.
    *   **Build Command:** `npm run build`
    *   **Output Directory:** `dist`
3. If using Supabase, add `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` as Environment Variables.
4. Click **Deploy**.

### Deploying to Netlify
1. Connect your repository to [Netlify](https://netlify.com) or run `netlify deploy` in your command terminal.
2. Provide the build configuration:
    *   **Base Directory:** `.`
    *   **Build Command:** `npm run build`
    *   **Publish Directory:** `dist`
3. Add a `_redirects` file under your static asset rules or public overrides folder to route SPA queries to `/index.html` seamlessly:
    ```text
    /*    /index.html   200
    ```
4. Trigger the deployment launch!

---

## 👩‍💻 Developed By

**Mahima Kushwaha**
*Backend Developer & IT Engineer*

*   **GitHub:** [Aryaa-mahi](https://github.com/Aryaa-mahi)
*   **LinkedIn:** [Mahima Kushwaha](https://linkedin.com/in/mahima-kushwaha-751195323)
*   **Email:** [mahimakushwaha00@gmail.com](mailto:mahimakushwaha00@gmail.com)

---

## ☕ Support & Donations

If you find this tracker useful, you can support development through:

*   **UPI ID:** `mahimakushwaha00@okaxis`
*   **Buy Me A Coffee:** [Contribute here](https://buymeacoffee.com/mahimakushwaha)