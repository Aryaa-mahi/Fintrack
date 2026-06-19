import React from 'react';
import { 
  Briefcase, 
  ShoppingCart, 
  Zap, 
  Car, 
  Home, 
  Tv, 
  HeartPulse, 
  Coffee, 
  Laptop, 
  TrendingUp, 
  Utensils, 
  Tag, 
  DollarSign, 
  TrendingDown, 
  User, 
  LogOut, 
  Settings, 
  PieChart, 
  Calendar,
  Layers, 
  Sliders, 
  ChevronRight, 
  CheckCircle, 
  Loader2, 
  Info,
  ChevronLeft,
  Search,
  Plus,
  Trash2,
  Edit2,
  Filter,
  Download,
  AlertTriangle,
  BookOpen,
  Bell,
  Sun,
  Moon,
  CloudLightning,
  Smartphone,
  Lock,
  Mail,
  HelpCircle,
  Activity,
  ShieldAlert
} from 'lucide-react';

const iconMap: { [key: string]: React.ComponentType<any> } = {
  Briefcase,
  ShoppingCart,
  Zap,
  Car,
  Home,
  Tv,
  HeartPulse,
  Coffee,
  Laptop,
  TrendingUp,
  Utensils,
  Tag,
  DollarSign,
  TrendingDown,
  User,
  LogOut,
  Settings,
  PieChart,
  Calendar,
  Layers,
  Sliders,
  ChevronRight,
  CheckCircle,
  Loader2,
  Info,
  ChevronLeft,
  Search,
  Plus,
  Trash2,
  Edit2,
  Filter,
  Download,
  AlertTriangle,
  BookOpen,
  Bell,
  Sun,
  Moon,
  CloudLightning,
  Smartphone,
  Lock,
  Mail,
  HelpCircle,
  Activity,
  ShieldAlert
};

interface IconProps extends React.ComponentPropsWithoutRef<'svg'> {
  name: string;
  className?: string;
  size?: number;
}

export function Icon({ name, className = '', size = 20, ...props }: IconProps) {
  const LucideIcon = iconMap[name] || HelpCircle;
  return <LucideIcon className={className} size={size} {...props} />;
}

export const AVAILABLE_ICONS = Object.keys(iconMap).filter(key => 
  !['Loader2', 'ChevronRight', 'ChevronLeft', 'Plus', 'Trash2', 'Edit2', 'Filter', 'Download'].includes(key)
);
