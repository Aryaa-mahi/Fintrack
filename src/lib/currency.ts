export interface CurrencyInfo {
  code: string;
  symbol: string;
  name: string;
}

export const CURRENCIES: CurrencyInfo[] = [
  { code: 'USD', symbol: '$', name: 'USD ($) - US Dollar' },
  { code: 'EUR', symbol: '€', name: 'EUR (€) - Euro' },
  { code: 'GBP', symbol: '£', name: 'GBP (£) - British Pound' },
  { code: 'INR', symbol: '₹', name: 'INR (₹) - Indian Rupee' },
  { code: 'CAD', symbol: 'C$', name: 'CAD (C$) - Canadian Dollar' },
  { code: 'AUD', symbol: 'A$', name: 'AUD (A$) - Australian Dollar' },
  { code: 'JPY', symbol: '¥', name: 'JPY (¥) - Japanese Yen' },
  { code: 'CNY', symbol: '¥', name: 'CNY (¥) - Chinese Yuan' },
  { code: 'SGD', symbol: 'S$', name: 'SGD (S$) - Singapore Dollar' },
  { code: 'CHF', symbol: 'CHF', name: 'CHF - Swiss Franc' },
  { code: 'NZD', symbol: 'NZ$', name: 'NZD (NZ$) - New Zealand Dollar' },
  { code: 'HKD', symbol: 'HK$', name: 'HKD (HK$) - Hong Kong Dollar' },
  { code: 'SEK', symbol: 'kr', name: 'SEK (kr) - Swedish Krona' },
  { code: 'NOK', symbol: 'kr', name: 'NOK (kr) - Norwegian Krone' },
  { code: 'DKK', symbol: 'kr', name: 'DKK (kr) - Danish Krone' },
  { code: 'RUB', symbol: '₽', name: 'RUB (₽) - Russian Ruble' },
  { code: 'ZAR', symbol: 'R', name: 'ZAR (R) - South African Rand' },
  { code: 'TRY', symbol: '₺', name: 'TRY (₺) - Turkish Lira' },
  { code: 'BRL', symbol: 'R$', name: 'BRL (R$) - Brazilian Real' },
  { code: 'MXN', symbol: 'Mex$', name: 'MXN (Mex$) - Mexican Peso' },
  { code: 'KRW', symbol: '₩', name: 'KRW (₩) - South Korean Won' },
  { code: 'AED', symbol: 'AED', name: 'AED - United Arab Emirates Dirham' },
  { code: 'SAR', symbol: 'SR', name: 'SAR - Saudi Riyal' },
  { code: 'ILS', symbol: '₪', name: 'ILS (₪) - Israeli Shekel' },
  { code: 'PKR', symbol: '₨', name: 'PKR (₨) - Pakistani Rupee' },
  { code: 'PHP', symbol: '₱', name: 'PHP (₱) - Philippine Peso' },
  { code: 'IDR', symbol: 'Rp', name: 'IDR (Rp) - Indonesian Rupiah' },
  { code: 'MYR', symbol: 'RM', name: 'MYR (RM) - Malaysian Ringgit' },
  { code: 'THB', symbol: '฿', name: 'THB (฿) - Thai Baht' },
  { code: 'VND', symbol: '₫', name: 'VND (₫) - Vietnamese Dong' },
  { code: 'NGN', symbol: '₦', name: 'NGN (₦) - Nigerian Naira' },
  { code: 'EGP', symbol: 'EGP', name: 'EGP - Egyptian Pound' },
  { code: 'COP', symbol: 'Col$', name: 'COP (Col$) - Colombian Peso' },
  { code: 'ARS', symbol: 'Arg$', name: 'ARS (Arg$) - Argentine Peso' },
  { code: 'CLP', symbol: 'CLP$', name: 'CLP (CLP$) - Chilean Peso' },
  { code: 'PLN', symbol: 'zł', name: 'PLN (zł) - Polish Zloty' },
  { code: 'CZK', symbol: 'Kč', name: 'CZK (Kč) - Czech Koruna' },
  { code: 'HUF', symbol: 'Ft', name: 'HUF (Ft) - Hungarian Forint' },
  { code: 'UAH', symbol: '₴', name: 'UAH (₴) - Ukrainian Hryvnia' },
  { code: 'RON', symbol: 'lei', name: 'RON (lei) - Romanian Leu' },
  { code: 'DZD', symbol: 'DA', name: 'DZD (DA) - Algerian Dinar' },
  { code: 'MAD', symbol: 'DH', name: 'MAD (DH) - Moroccan Dirham' }
];

export const getCurrencySymbol = (code: string): string => {
  const cleanCode = (code || 'USD').toUpperCase().trim();
  
  // Try matching from the predefined list first
  const found = CURRENCIES.find(c => c.code === cleanCode);
  if (found) return found.symbol;
  
  // Fallback to dynamic Intl formatting if supported
  try {
    const formatter = new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: cleanCode,
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    });
    const formatted = formatter.format(0);
    // Strip out numbers, whitespace and separation marks to obtain just the symbol/code
    const symbol = formatted.replace(/[0-9\s.,-]/g, '');
    return symbol || '$';
  } catch {
    return '$';
  }
};
