# Deployment & Setup Guide for Money Tracker

Welcome to the **Money Tracker** production-ready deployment manual. This document guides you through setting up your live database on Supabase, synchronizing environment parameters, and launching your built web assets.

---

## Step 1: Bootstrap your Supabase Cloud Database

1. Sign up for a free account at **[Supabase](https://supabase.com)**.
2. Initialize a new project and select your preferred regional server distance.
3. Once the database is ready, navigate to the **SQL Editor** tab inside the Supabase left drawer.
4. Click **New Query**, copy the contents of our pre-made `supabase_schema.sql` (found at the root of this project), paste it into the query workspace, and click **Run**.
   * *This compiles the custom profiles, categories, transactions, and budgets relational schema tables, sets up secure Cascade Deletes, isolates tables with custom Row-Level Security (RLS) policies, and creates automatic database triggers that auto-generate custom default categories whenever a new user signs up.*

---

## Step 2: Configure Environment Secrets

To connect your React front-end directly to your Supabase PostgreSQL cluster:

1. Locate your **Project API Credentials** under the Supabase Settings Menu (`Project Settings` > `API`).
2. Retrieve your `Project URL` and `anon public` key.
3. Configure the following environment variables. In the Google AI Studio UI, open the **Secrets / Settings** panel and add:

```env
VITE_SUPABASE_URL="https://your-unique-id.supabase.co"
VITE_SUPABASE_ANON_KEY="your-anon-public-jwt-key"
```

*The frontend application is built around a twin-engine adapter. If these keys are not present, the system defaults to a Local Sandbox engine storing data in `localStorage` securely so you can test features instantly with no setup. If keys are present, it syncs immediately to the cloud!*

---

## Step 3: Run the Application Locally

To execute, build, or preview the frontend assets:

```bash
# 1. Install packages
npm install

# 2. Start development server
npm run dev

# 3. Build optimized production assets
npm run build
```

---

## Front-End Core Architecture Breakdown

* **`/src/types.ts`**: Declare strict TypeScript interfaces guiding transactions, category tags, monthly, and overall budgeting goals.
* **`/src/lib/supabase.ts`**: Unified database broker. Handles session creation, coordinates cloud-level integrations, or proxies operations smoothly into offline adapters.
* **`/src/components/Icons.tsx`**: Dynamic Lucide mapping catalog allowing custom styling on budget limit categories.
* **`/src/components/LandingPage.tsx`**: Swiss/Modern design hero introductory section.
* **`/src/components/Auth.tsx`**: Validated sign-in/registration portal.
* **`/src/components/Dashboard.tsx`**: Home console aggregate showing current month budgets, limits warnings, active balances, and breakdown metrics.
* **`/src/components/TransactionsList.tsx`**: Grid ledger supporting extensive searches, sorting, category setup, and transaction creation.
* **`/src/components/Reports.tsx`**: Clustered horizontal SVG diagrams presenting historical trends, category aggregates, and dynamic CSV output encoders.
* **`/src/components/BudgetsManager.tsx`**: Set monthly caps against expense categories with color-coded safety margins.
* **`/src/components/Settings.tsx`**: Profile selectors, custom currencies (USD, EUR, GBP, INR, etc.), dark mode toggles, and cache purging.
