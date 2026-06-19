import { createClient } from '@supabase/supabase-js';
import { 
  UserProfile, 
  Category, 
  Transaction, 
  Budget, 
  AuthUser, 
  AuthResponse,
  TransactionType,
  LoginActivity
} from '../types';

// Read config from Environment Variables
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || '';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || '';

// Detect if we have real Supabase configuration
export const isSupabaseConfigured = 
  supabaseUrl && 
  supabaseAnonKey && 
  !supabaseUrl.includes('YOUR_') && 
  !supabaseAnonKey.includes('YOUR_');

// Initialize Real Supabase if configured
export const supabase = isSupabaseConfigured 
  ? createClient(supabaseUrl, supabaseAnonKey) 
  : null;

// ==========================================
// OFFLINE / LOCAL STORAGE DB ADAPTER ENGINE
// ==========================================
const LS_PREFIX = 'money_tracker_';

function getLS<T>(key: string, defaultValue: T): T {
  const data = localStorage.getItem(LS_PREFIX + key);
  if (!data) return defaultValue;
  try {
    return JSON.parse(data) as T;
  } catch {
    return defaultValue;
  }
}

function setLS<T>(key: string, value: T): void {
  localStorage.setItem(LS_PREFIX + key, JSON.stringify(value));
}

// Default Categories Seed list
const DEFAULT_CATEGORIES_TEMPLATE = [
  { name: 'Salaries', type: 'income' as TransactionType, icon: 'Briefcase', color: '#10B981' },
  { name: 'Freelance', type: 'income' as TransactionType, icon: 'Laptop', color: '#3B82F6' },
  { name: 'Investments', type: 'income' as TransactionType, icon: 'TrendingUp', color: '#8B5CF6' },
  { name: 'Groceries', type: 'expense' as TransactionType, icon: 'ShoppingCart', color: '#F59E0B' },
  { name: 'Restaurants', type: 'expense' as TransactionType, icon: 'Coffee', color: '#EF4444' },
  { name: 'Rent & Housing', type: 'expense' as TransactionType, icon: 'Home', color: '#3B82F6' },
  { name: 'Utilities', type: 'expense' as TransactionType, icon: 'Zap', color: '#F59E0B' },
  { name: 'Transport', type: 'expense' as TransactionType, icon: 'Car', color: '#06B6D4' },
  { name: 'Entertainment', type: 'expense' as TransactionType, icon: 'Tv', color: '#EC4899' },
  { name: 'Healthcare', type: 'expense' as TransactionType, icon: 'HeartPulse', color: '#10B981' },
];

class LocalDbAdapter {
  // Current session state
  private activeUser: AuthUser | null = null;

  constructor() {
    this.activeUser = getLS<AuthUser | null>('active_user', null);
  }

  // --- Auth API ---
  auth = {
    getCurrentUser: async (): Promise<AuthUser | null> => {
      return this.activeUser;
    },

    signUp: async (email: string, password: string, fullName: string): Promise<AuthResponse> => {
      const users = getLS<{ [email: string]: any }>('users_db', {});
      const emailLower = email.toLowerCase();

      if (users[emailLower]) {
        return { user: null, session: null, error: 'User already exists.' };
      }

      const newUserId = 'local-usr-' + Math.random().toString(36).substr(2, 9);
      
      const newProfile: UserProfile = {
        id: newUserId,
        email: emailLower,
        fullName: fullName || emailLower.split('@')[0],
        avatarUrl: `https://api.dicebear.com/7.x/adventurer/svg?seed=${encodeURIComponent(fullName || 'User')}`,
        currency: 'USD',
        darkMode: false,
        createdAt: new Date().toISOString()
      };

      // Save user record
      users[emailLower] = {
        id: newUserId,
        email: emailLower,
        password: password, // simple storage
        profile: newProfile
      };
      setLS('users_db', users);

      // Seed Default custom categories for this user
      const categories = getLS<Category[]>('categories', []);
      const userCats: Category[] = DEFAULT_CATEGORIES_TEMPLATE.map(t => ({
        id: 'local-cat-' + Math.random().toString(36).substr(2, 9),
        userId: newUserId,
        name: t.name,
        type: t.type,
        icon: t.icon,
        color: t.color,
        createdAt: new Date().toISOString()
      }));
      setLS('categories', [...categories, ...userCats]);

      // Seed dummy transactions & budgets for real dashboard experience!
      this.seedDummyDataForUser(newUserId, userCats);

      const authUser: AuthUser = {
        id: newUserId,
        email: emailLower,
        fullName: newProfile.fullName,
        avatarUrl: newProfile.avatarUrl
      };

      this.activeUser = authUser;
      setLS('active_user', authUser);

      // Save Profile in profiles table too
      const profiles = getLS<{ [id: string]: UserProfile }>('profiles', {});
      profiles[newUserId] = newProfile;
      setLS('profiles', profiles);

      return { user: authUser, session: { access_token: 'local-token-jwt' }, error: null };
    },

    signIn: async (email: string, password: string): Promise<AuthResponse> => {
      const users = getLS<{ [email: string]: any }>('users_db', {});
      const emailLower = email.toLowerCase();
      const userRecord = users[emailLower];

      if (!userRecord || userRecord.password !== password) {
        return { user: null, session: null, error: 'Invalid email or password.' };
      }

      const authUser: AuthUser = {
        id: userRecord.id,
        email: emailLower,
        fullName: userRecord.profile.fullName,
        avatarUrl: userRecord.profile.avatarUrl
      };

      this.activeUser = authUser;
      setLS('active_user', authUser);

      return { user: authUser, session: { access_token: 'local-token-jwt' }, error: null };
    },

    signOut: async (): Promise<{ error: string | null }> => {
      this.activeUser = null;
      setLS('active_user', null);
      return { error: null };
    }
  };

  // --- Seed Demo Data helper ---
  private seedDummyDataForUser(userId: string, userCats: Category[]) {
    const transactions: Transaction[] = [];
    const budgets: Budget[] = [];
    const now = new Date();
    
    // Get category IDs
    const salariesCat = userCats.find(c => c.name === 'Salaries');
    const freelanceCat = userCats.find(c => c.name === 'Freelance');
    const groceriesCat = userCats.find(c => c.name === 'Groceries');
    const rentCat = userCats.find(c => c.name === 'Rent & Housing');
    const restaurantsCat = userCats.find(c => c.name === 'Restaurants');
    const travelCat = userCats.find(c => c.name === 'Transport');
    const utilitiesCat = userCats.find(c => c.name === 'Utilities');
    const leisureCat = userCats.find(c => c.name === 'Entertainment');

    const year = now.getFullYear();
    const month = now.getMonth() + 1; // 1-12

    // Helper to generate full ISO date string in current month
    const makeDate = (day: number) => {
      const d = day < 10 ? `0${day}` : `${day}`;
      const m = month < 10 ? `0${month}` : `${month}`;
      return `${year}-${m}-${d}`;
    };

    // Helper to generate last month's date
    const makePrevDate = (day: number) => {
      let prevM = month - 1;
      let prevY = year;
      if (prevM === 0) {
        prevM = 12;
        prevY -= 1;
      }
      const d = day < 10 ? `0${day}` : `${day}`;
      const m = prevM < 10 ? `0${prevM}` : `${prevM}`;
      return `${prevY}-${m}-${d}`;
    };

    // Add Income
    if (salariesCat) {
      transactions.push({
        id: 'tx-s1', userId, categoryId: salariesCat.id, amount: 4800, type: 'income',
        date: makeDate(1), description: 'Monthly Corporate Salary', isRecurring: true, createdAt: new Date().toISOString()
      });
      transactions.push({
        id: 'tx-s2', userId, categoryId: salariesCat.id, amount: 4800, type: 'income',
        date: makePrevDate(1), description: 'Previous Month Salary', isRecurring: true, createdAt: new Date().toISOString()
      });
    }
    if (freelanceCat) {
      transactions.push({
        id: 'tx-f1', userId, categoryId: freelanceCat.id, amount: 850, type: 'income',
        date: makeDate(15), description: 'UI Design Overhaul contract', isRecurring: false, createdAt: new Date().toISOString()
      });
      transactions.push({
        id: 'tx-f2', userId, categoryId: freelanceCat.id, amount: 1200, type: 'income',
        date: makePrevDate(12), description: 'E-commerce consulting', isRecurring: false, createdAt: new Date().toISOString()
      });
    }

    // Add Expenses current month
    if (rentCat) {
      transactions.push({
        id: 'tx-e1', userId, categoryId: rentCat.id, amount: 1500, type: 'expense',
        date: makeDate(2), description: 'Monthly Apartment Rental', isRecurring: true, createdAt: new Date().toISOString()
      });
      transactions.push({
        id: 'tx-e16', userId, categoryId: rentCat.id, amount: 1500, type: 'expense',
        date: makePrevDate(2), description: 'Previous Month Apartment Rent', isRecurring: true, createdAt: new Date().toISOString()
      });
    }
    if (groceriesCat) {
      transactions.push({
        id: 'tx-e2', userId, categoryId: groceriesCat.id, amount: 165.40, type: 'expense',
        date: makeDate(4), description: 'Week 1 Whole Foods run', isRecurring: false, createdAt: new Date().toISOString()
      });
      transactions.push({
        id: 'tx-e3', userId, categoryId: groceriesCat.id, amount: 142.10, type: 'expense',
        date: makeDate(11), description: 'Week 2 Groceries and household stock', isRecurring: false, createdAt: new Date().toISOString()
      });
      transactions.push({
        id: 'tx-e4', userId, categoryId: groceriesCat.id, amount: 189.50, type: 'expense',
        date: makePrevDate(5), description: 'Grocery Bulk shopping', isRecurring: false, createdAt: new Date().toISOString()
      });
    }
    if (restaurantsCat) {
      transactions.push({
        id: 'tx-e5', userId, categoryId: restaurantsCat.id, amount: 76.20, type: 'expense',
        date: makeDate(5), description: 'Dinner with friends at Bistro', isRecurring: false, createdAt: new Date().toISOString()
      });
      transactions.push({
        id: 'tx-e6', userId, categoryId: restaurantsCat.id, amount: 24.50, type: 'expense',
        date: makeDate(9), description: 'Coffee and brunch croissants', isRecurring: false, createdAt: new Date().toISOString()
      });
      transactions.push({
        id: 'tx-e7', userId, categoryId: restaurantsCat.id, amount: 110.00, type: 'expense',
        date: makePrevDate(18), description: 'Anniversary Dinner celebrate', isRecurring: false, createdAt: new Date().toISOString()
      });
    }
    if (travelCat) {
      transactions.push({
        id: 'tx-e8', userId, categoryId: travelCat.id, amount: 45.00, type: 'expense',
        date: makeDate(3), description: 'Gas station refuel', isRecurring: false, createdAt: new Date().toISOString()
      });
      transactions.push({
        id: 'tx-e9', userId, categoryId: travelCat.id, amount: 18.50, type: 'expense',
        date: makeDate(10), description: 'Uber ride downtown', isRecurring: false, createdAt: new Date().toISOString()
      });
    }
    if (utilitiesCat) {
      transactions.push({
        id: 'tx-e10', userId, categoryId: utilitiesCat.id, amount: 124.90, type: 'expense',
        date: makeDate(6), description: 'Electricity & Gas bill grid', isRecurring: true, createdAt: new Date().toISOString()
      });
      transactions.push({
        id: 'tx-e11', userId, categoryId: utilitiesCat.id, amount: 55.00, type: 'expense',
        date: makeDate(8), description: 'Optic Fiber Internet subscription', isRecurring: true, createdAt: new Date().toISOString()
      });
    }
    if (leisureCat) {
      transactions.push({
        id: 'tx-e12', userId, categoryId: leisureCat.id, amount: 15.99, type: 'expense',
        date: makeDate(7), description: 'Netflix UHD stream recurring', isRecurring: true, createdAt: new Date().toISOString()
      });
      transactions.push({
        id: 'tx-e13', userId, categoryId: leisureCat.id, amount: 120.00, type: 'expense',
        date: makeDate(12), description: 'Concert live tickets premium', isRecurring: false, createdAt: new Date().toISOString()
      });
    }

    // Set Budgets for this current month
    if (groceriesCat) budgets.push({ id: 'bg1', userId, categoryId: groceriesCat.id, limitAmount: 500, month, year, createdAt: new Date().toISOString() });
    if (restaurantsCat) budgets.push({ id: 'bg2', userId, categoryId: restaurantsCat.id, limitAmount: 250, month, year, createdAt: new Date().toISOString() });
    if (travelCat) budgets.push({ id: 'bg3', userId, categoryId: travelCat.id, limitAmount: 150, month, year, createdAt: new Date().toISOString() });
    if (utilitiesCat) budgets.push({ id: 'bg4', userId, categoryId: utilitiesCat.id, limitAmount: 200, month, year, createdAt: new Date().toISOString() });
    if (leisureCat) budgets.push({ id: 'bg5', userId, categoryId: leisureCat.id, limitAmount: 300, month, year, createdAt: new Date().toISOString() });

    // Save
    const allTxs = getLS<Transaction[]>('transactions', []);
    setLS('transactions', [...allTxs, ...transactions]);

    const allBudgets = getLS<Budget[]>('budgets', []);
    setLS('budgets', [...allBudgets, ...budgets]);
  }

  // --- Profiles API ---
  profiles = {
    get: async (id: string): Promise<UserProfile | null> => {
      const profiles = getLS<{ [id: string]: UserProfile }>('profiles', {});
      return profiles[id] || null;
    },
    update: async (id: string, payload: Partial<UserProfile>): Promise<UserProfile | null> => {
      const profiles = getLS<{ [id: string]: UserProfile }>('profiles', {});
      if (!profiles[id]) return null;
      profiles[id] = { ...profiles[id], ...payload, id }; // lock ID safety
      setLS('profiles', profiles);
      return profiles[id];
    }
  };

  // --- Categories API ---
  categories = {
    list: async (userId: string): Promise<Category[]> => {
      const all = getLS<Category[]>('categories', []);
      // Filter for global (userId = null) or current user
      return all.filter(c => c.userId === null || c.userId === userId);
    },
    create: async (userId: string, name: string, type: TransactionType, icon: string, color: string): Promise<Category> => {
      const all = getLS<Category[]>('categories', []);
      const newCat: Category = {
        id: 'local-cat-' + Math.random().toString(36).substr(2, 9),
        userId,
        name,
        type,
        icon,
        color,
        createdAt: new Date().toISOString()
      };
      setLS('categories', [...all, newCat]);
      return newCat;
    },
    delete: async (id: string): Promise<{ success: boolean; error: string | null }> => {
      const all = getLS<Category[]>('categories', []);
      const filtered = all.filter(c => c.id !== id);
      setLS('categories', filtered);
      return { success: true, error: null };
    }
  };

  // --- Transactions API ---
  transactions = {
    list: async (userId: string): Promise<Transaction[]> => {
      const all = getLS<Transaction[]>('transactions', []);
      return all.filter(t => t.userId === userId);
    },
    create: async (userId: string, tx: Omit<Transaction, 'id' | 'userId' | 'createdAt'>): Promise<Transaction> => {
      const all = getLS<Transaction[]>('transactions', []);
      const newTx: Transaction = {
        ...tx,
        id: 'local-tx-' + Math.random().toString(36).substr(2, 9),
        userId,
        createdAt: new Date().toISOString()
      };
      setLS('transactions', [...all, newTx]);
      return newTx;
    },
    update: async (userId: string, id: string, tx: Partial<Transaction>): Promise<Transaction | null> => {
      const all = getLS<Transaction[]>('transactions', []);
      const index = all.findIndex(t => t.id === id && t.userId === userId);
      if (index === -1) return null;
      all[index] = { ...all[index], ...tx, id, userId }; // safety on identity keys
      setLS('transactions', all);
      return all[index];
    },
    delete: async (userId: string, id: string): Promise<{ success: boolean; error: string | null }> => {
      const all = getLS<Transaction[]>('transactions', []);
      const filtered = all.filter(t => !(t.id === id && t.userId === userId));
      setLS('transactions', filtered);
      return { success: true, error: null };
    }
  };

  // --- Budgets API ---
  budgets = {
    list: async (userId: string): Promise<Budget[]> => {
      const all = getLS<Budget[]>('budgets', []);
      return all.filter(b => b.userId === userId);
    },
    upsert: async (userId: string, budget: Omit<Budget, 'id' | 'userId' | 'createdAt'>): Promise<Budget> => {
      const all = getLS<Budget[]>('budgets', []);
      const index = all.findIndex(b => 
        b.userId === userId && 
        b.categoryId === budget.categoryId && 
        b.month === budget.month && 
        b.year === budget.year
      );

      if (index !== -1) {
        // Update existing budget
        all[index] = { 
          ...all[index], 
          limitAmount: budget.limitAmount 
        };
        setLS('budgets', all);
        return all[index];
      } else {
        // Insert new budget
        const newBudget: Budget = {
          ...budget,
          id: 'local-bg-' + Math.random().toString(36).substr(2, 9),
          userId,
          createdAt: new Date().toISOString()
        };
        setLS('budgets', [...all, newBudget]);
        return newBudget;
      }
    },
    delete: async (userId: string, id: string): Promise<{ success: boolean; error: string | null }> => {
      const all = getLS<Budget[]>('budgets', []);
      const filtered = all.filter(b => !(b.id === id && b.userId === userId));
      setLS('budgets', filtered);
      return { success: true, error: null };
    }
  };

  // --- Login Activities API ---
  loginActivities = {
    list: async (userId: string): Promise<LoginActivity[]> => {
      const all = getLS<LoginActivity[]>('login_activities', []);
      return all.filter(a => a.userId === userId).sort((a, b) => b.timestamp.localeCompare(a.timestamp));
    },
    create: async (userId: string, status: 'success' | 'attempted'): Promise<LoginActivity> => {
      const all = getLS<LoginActivity[]>('login_activities', []);
      const userAgent = navigator.userAgent;
      
      let deviceInfo = 'Web Browser';
      if (/chrome|crios/i.test(userAgent)) deviceInfo = 'Chrome Browser';
      else if (/safari/i.test(userAgent) && !/chrome|crios/i.test(userAgent)) deviceInfo = 'Safari Browser';
      else if (/firefox|iceweasel/i.test(userAgent)) deviceInfo = 'Firefox Browser';
      else if (/edge/i.test(userAgent)) deviceInfo = 'Edge Browser';
      
      if (/iphone|ipad|ipod/i.test(userAgent)) deviceInfo += ' on iOS';
      else if (/android/i.test(userAgent)) deviceInfo += ' on Android';
      else if (/macintosh/i.test(userAgent)) deviceInfo += ' on macOS';
      else if (/windows/i.test(userAgent)) deviceInfo += ' on Windows';
      else if (/linux/i.test(userAgent)) deviceInfo += ' on Linux';

      const ipAddress = "192.168.1.185 (User Gateway)";

      const newActivity: LoginActivity = {
        id: 'bg-lgn-' + Math.random().toString(36).substr(2, 9),
        userId,
        timestamp: new Date().toISOString(),
        ipAddress,
        deviceInfo,
        status
      };

      const filteredAndTruncated = [newActivity, ...all].slice(0, 50);
      setLS('login_activities', filteredAndTruncated);
      return newActivity;
    },
    clear: async (userId: string): Promise<boolean> => {
      const all = getLS<LoginActivity[]>('login_activities', []);
      const remaining = all.filter(a => a.userId !== userId);
      setLS('login_activities', remaining);
      return true;
    }
  };
}

const localDbInstance = new LocalDbAdapter();

// ==========================================
// UNIFIED API BROKER (TRANSITIONS SEAMLESSLY)
// ==========================================
export const db = {
  // General details
  isCloudLinked: isSupabaseConfigured,
  connectionDetail: isSupabaseConfigured 
    ? 'Synced to Supabase Cloud Database' 
    : 'Running locally with offline Sandbox Engine persistence',

  // AUTH namespace
  auth: {
    getCurrentUser: async (): Promise<AuthUser | null> => {
      if (supabase) {
        const { data: { session }, error } = await supabase.auth.getSession();
        if (error || !session) return null;
        
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) return null;

        // Fetch display profile
        const { data: profile } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', user.id)
          .single();

        return {
          id: user.id,
          email: user.email || '',
          fullName: profile?.full_name || user.user_metadata?.full_name || user.email?.split('@')[0] || '',
          avatarUrl: profile?.avatar_url || user.user_metadata?.avatar_url || `https://api.dicebear.com/7.x/adventurer/svg?seed=${user.id}`
        };
      }
      return localDbInstance.auth.getCurrentUser();
    },

    signUp: async (email: string, password: string, fullName: string): Promise<AuthResponse> => {
      if (supabase) {
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: {
              full_name: fullName,
              avatar_url: `https://api.dicebear.com/7.x/adventurer/svg?seed=${encodeURIComponent(fullName)}`
            }
          }
        });

        if (error) return { user: null, session: null, error: error.message };
        if (data.user) {
          const u: AuthUser = {
            id: data.user.id,
            email: data.user.email || '',
            fullName: fullName,
            avatarUrl: `https://api.dicebear.com/7.x/adventurer/svg?seed=${encodeURIComponent(fullName)}`
          };
          await localDbInstance.loginActivities.create(u.id, 'success');
          return { user: u, session: data.session ? { access_token: data.session.access_token } : null, error: null };
        }
      }
      const res = await localDbInstance.auth.signUp(email, password, fullName);
      if (res.user) {
        await localDbInstance.loginActivities.create(res.user.id, 'success');
      }
      return res;
    },

    signIn: async (email: string, password: string): Promise<AuthResponse> => {
      if (supabase) {
        const { data, error } = await supabase.auth.signInWithPassword({
          email,
          password
        });

        if (error) return { user: null, session: null, error: error.message };
        if (data.user) {
          // Fetch associated profile
          const { data: profile } = await supabase
            .from('profiles')
            .select('*')
            .eq('id', data.user.id)
            .single();

          const u: AuthUser = {
            id: data.user.id,
            email: data.user.email || '',
            fullName: profile?.full_name || data.user.user_metadata?.full_name || data.user.email?.split('@')[0],
            avatarUrl: profile?.avatar_url || data.user.user_metadata?.avatar_url || `https://api.dicebear.com/7.x/adventurer/svg?seed=${data.user.id}`
          };
          await localDbInstance.loginActivities.create(u.id, 'success');
          return { user: u, session: data.session ? { access_token: data.session.access_token } : null, error: null };
        }
      }
      const res = await localDbInstance.auth.signIn(email, password);
      if (res.user) {
        await localDbInstance.loginActivities.create(res.user.id, 'success');
      }
      return res;
    },

    signOut: async (): Promise<{ error: string | null }> => {
      if (supabase) {
        const { error } = await supabase.auth.signOut();
        return { error: error ? error.message : null };
      }
      return localDbInstance.auth.signOut();
    }
  },

  // PROFILE / CHANNELS namespace
  profiles: {
    get: async (id: string): Promise<UserProfile | null> => {
      if (supabase) {
        const { data, error } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', id)
          .single();
        if (error || !data) return null;
        return {
          id: data.id,
          email: data.email,
          fullName: data.full_name,
          avatarUrl: data.avatar_url,
          currency: data.currency,
          darkMode: data.dark_mode,
          createdAt: data.created_at
        };
      }
      return localDbInstance.profiles.get(id);
    },
    update: async (id: string, payload: Partial<UserProfile>): Promise<UserProfile | null> => {
      if (supabase) {
        // Map types to DB columns
        const dbFields: any = {};
        if (payload.fullName !== undefined) dbFields.full_name = payload.fullName;
        if (payload.avatarUrl !== undefined) dbFields.avatar_url = payload.avatarUrl;
        if (payload.currency !== undefined) dbFields.currency = payload.currency;
        if (payload.darkMode !== undefined) dbFields.dark_mode = payload.darkMode;

        const { data, error } = await supabase
          .from('profiles')
          .update(dbFields)
          .eq('id', id)
          .select()
          .single();
        if (error || !data) return null;
        return {
          id: data.id,
          email: data.email,
          fullName: data.full_name,
          avatarUrl: data.avatar_url,
          currency: data.currency,
          darkMode: data.dark_mode,
          createdAt: data.created_at
        };
      }
      return localDbInstance.profiles.update(id, payload);
    }
  },

  // CATEGORIES namespace
  categories: {
    list: async (userId: string): Promise<Category[]> => {
      if (supabase) {
        const { data, error } = await supabase
          .from('categories')
          .select('*')
          .or(`user_id.is.null,user_id.eq.${userId}`)
          .order('name', { ascending: true });
        if (error) return [];
        return data.map((d: any) => ({
          id: d.id,
          userId: d.user_id,
          name: d.name,
          type: d.type,
          icon: d.icon,
          color: d.color,
          createdAt: d.created_at
        }));
      }
      return localDbInstance.categories.list(userId);
    },
    create: async (userId: string, name: string, type: TransactionType, icon: string, color: string): Promise<Category | null> => {
      if (supabase) {
        const { data, error } = await supabase
          .from('categories')
          .insert({
            user_id: userId,
            name,
            type,
            icon,
            color
          })
          .select()
          .single();
        if (error || !data) return null;
        return {
          id: data.id,
          userId: data.user_id,
          name: data.name,
          type: data.type,
          icon: data.icon,
          color: data.color,
          createdAt: data.created_at
        };
      }
      return localDbInstance.categories.create(userId, name, type, icon, color);
    },
    delete: async (id: string): Promise<{ success: boolean; error: string | null }> => {
      if (supabase) {
        const { error } = await supabase
          .from('categories')
          .delete()
          .eq('id', id);
        return { success: !error, error: error ? error.message : null };
      }
      return localDbInstance.categories.delete(id);
    }
  },

  // TRANSACTIONS namespace
  transactions: {
    list: async (userId: string): Promise<Transaction[]> => {
      if (supabase) {
        const { data, error } = await supabase
          .from('transactions')
          .select('*')
          .eq('user_id', userId)
          .order('date', { ascending: false });
        if (error) return [];
        return data.map((d: any) => ({
          id: d.id,
          userId: d.user_id,
          categoryId: d.category_id,
          amount: Number(d.amount),
          type: d.type,
          date: d.date,
          description: d.description || '',
          isRecurring: d.is_recurring,
          recurringPeriod: d.recurring_period,
          createdAt: d.created_at
        }));
      }
      return localDbInstance.transactions.list(userId);
    },
    create: async (userId: string, tx: Omit<Transaction, 'id' | 'userId' | 'createdAt'>): Promise<Transaction | null> => {
      if (supabase) {
        const { data, error } = await supabase
          .from('transactions')
          .insert({
            user_id: userId,
            category_id: tx.categoryId,
            amount: tx.amount,
            type: tx.type,
            date: tx.date,
            description: tx.description,
            is_recurring: tx.isRecurring,
            recurring_period: tx.recurringPeriod
          })
          .select()
          .single();
        if (error || !data) return null;
        return {
          id: data.id,
          userId: data.user_id,
          categoryId: data.category_id,
          amount: Number(data.amount),
          type: data.type,
          date: data.date,
          description: data.description || '',
          isRecurring: data.is_recurring,
          recurringPeriod: data.recurring_period,
          createdAt: data.created_at
        };
      }
      return localDbInstance.transactions.create(userId, tx);
    },
    update: async (userId: string, id: string, tx: Partial<Transaction>): Promise<Transaction | null> => {
      if (supabase) {
        const sendFields: any = {};
        if (tx.categoryId !== undefined) sendFields.category_id = tx.categoryId;
        if (tx.amount !== undefined) sendFields.amount = tx.amount;
        if (tx.type !== undefined) sendFields.type = tx.type;
        if (tx.date !== undefined) sendFields.date = tx.date;
        if (tx.description !== undefined) sendFields.description = tx.description;
        if (tx.isRecurring !== undefined) sendFields.is_recurring = tx.isRecurring;
        if (tx.recurringPeriod !== undefined) sendFields.recurring_period = tx.recurringPeriod;

        const { data, error } = await supabase
          .from('transactions')
          .update(sendFields)
          .eq('id', id)
          .eq('user_id', userId)
          .select()
          .single();
        if (error || !data) return null;
        return {
          id: data.id,
          userId: data.user_id,
          categoryId: data.category_id,
          amount: Number(data.amount),
          type: data.type,
          date: data.date,
          description: data.description || '',
          isRecurring: data.is_recurring,
          recurringPeriod: data.recurring_period,
          createdAt: data.created_at
        };
      }
      return localDbInstance.transactions.update(userId, id, tx);
    },
    delete: async (userId: string, id: string): Promise<{ success: boolean; error: string | null }> => {
      if (supabase) {
        const { error } = await supabase
          .from('transactions')
          .delete()
          .eq('id', id)
          .eq('user_id', userId);
        return { success: !error, error: error ? error.message : null };
      }
      return localDbInstance.transactions.delete(userId, id);
    }
  },

  // BUDGETS namespace
  budgets: {
    list: async (userId: string): Promise<Budget[]> => {
      if (supabase) {
        const { data, error } = await supabase
          .from('budgets')
          .select('*')
          .eq('user_id', userId);
        if (error) return [];
        return data.map((d: any) => ({
          id: d.id,
          userId: d.user_id,
          categoryId: d.category_id,
          limitAmount: Number(d.limit_amount),
          month: d.month,
          year: d.year,
          createdAt: d.created_at
        }));
      }
      return localDbInstance.budgets.list(userId);
    },
    upsert: async (userId: string, budget: Omit<Budget, 'id' | 'userId' | 'createdAt'>): Promise<Budget | null> => {
      if (supabase) {
        // Use Supabase upsert on custom columns: user_id, category_id, month, year
        const { data, error } = await supabase
          .from('budgets')
          .upsert({
            user_id: userId,
            category_id: budget.categoryId,
            limit_amount: budget.limitAmount,
            month: budget.month,
            year: budget.year
          }, {
            onConflict: 'user_id,category_id,month,year'
          })
          .select()
          .single();
        if (error || !data) {
          console.error('Budgets upsert error:', error);
          return null;
        }
        return {
          id: data.id,
          userId: data.user_id,
          categoryId: data.category_id,
          limitAmount: Number(data.limit_amount),
          month: data.month,
          year: data.year,
          createdAt: data.created_at
        };
      }
      return localDbInstance.budgets.upsert(userId, budget);
    },
    delete: async (userId: string, id: string): Promise<{ success: boolean; error: string | null }> => {
      if (supabase) {
        const { error } = await supabase
          .from('budgets')
          .delete()
          .eq('id', id)
          .eq('user_id', userId);
        return { success: !error, error: error ? error.message : null };
      }
      return localDbInstance.budgets.delete(userId, id);
    }
  },

  // LOGIN ACTIVITIES namespace
  loginActivities: {
    list: async (userId: string): Promise<LoginActivity[]> => {
      return localDbInstance.loginActivities.list(userId);
    },
    clear: async (userId: string): Promise<boolean> => {
      return localDbInstance.loginActivities.clear(userId);
    }
  }
};
