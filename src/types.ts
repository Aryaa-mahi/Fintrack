export type TransactionType = 'income' | 'expense';

export interface UserProfile {
  id: string;
  email: string;
  fullName: string;
  avatarUrl: string;
  currency: string;
  darkMode: boolean;
  createdAt: string;
}

export interface Category {
  id: string;
  userId: string | null; // null means default global categories
  name: string;
  type: TransactionType;
  icon: string; // Lucide icon name
  color: string; // Hex or Tailwind color class
  createdAt: string;
}

export interface Transaction {
  id: string;
  userId: string;
  categoryId: string | null;
  amount: number;
  type: TransactionType;
  date: string; // YYYY-MM-DD
  description: string;
  isRecurring: boolean;
  recurringPeriod?: 'daily' | 'weekly' | 'monthly' | 'yearly';
  createdAt: string;
}

export interface Budget {
  id: string;
  userId: string;
  categoryId: string;
  limitAmount: number;
  month: number; // 1-12
  year: number;
  createdAt: string;
}

export interface AuthUser {
  id: string;
  email: string;
  fullName?: string;
  avatarUrl?: string;
}

export interface AuthResponse {
  user: AuthUser | null;
  session: { access_token: string } | null;
  error: string | null;
}

export interface LoginActivity {
  id: string;
  userId: string;
  timestamp: string;
  ipAddress: string;
  deviceInfo: string;
  status: 'success' | 'attempted';
}

