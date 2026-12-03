import type { IncomePeriod } from '../types';

const inrFormatter = new Intl.NumberFormat('en-IN', {
  maximumFractionDigits: 0,
});

export function formatINR(amount: number): string {
  const safe = Number.isFinite(amount) ? Math.round(amount) : 0;
  return `₹${inrFormatter.format(safe)}`;
}

export function formatIndianDigits(raw: string): string {
  const digits = raw.replace(/[^\d]/g, '').slice(0, 10);
  if (!digits) return '';
  const num = Number(digits);
  if (!Number.isFinite(num)) return '';
  return inrFormatter.format(num);
}

export function parseINRInput(formatted: string): number {
  const cleaned = formatted.replace(/[^\d]/g, '');
  if (!cleaned) return 0;
  const num = Number(cleaned);
  return Number.isFinite(num) ? num : 0;
}

export function formatCompactINR(amount: number): string {
  const abs = Math.abs(amount);
  if (abs >= 10000000) {
    return `₹${(amount / 10000000).toFixed(2).replace(/\.00$/, '')} Cr`;
  }
  if (abs >= 100000) {
    return `₹${(amount / 100000).toFixed(2).replace(/\.00$/, '')} L`;
  }
  if (abs >= 1000) {
    return `₹${(amount / 1000).toFixed(1).replace(/\.0$/, '')}K`;
  }
  return formatINR(amount);
}

/**
 * Converts INR amounts into natural spoken Indian English/Hinglish phrases
 * so Web Speech API pronounces "₹1,50,000" cleanly instead of reading digits.
 */
export function spokenINR(amount: number): string {
  const rounded = Math.round(amount);
  if (rounded >= 10000000) {
    const crores = (rounded / 10000000).toFixed(1).replace(/\.0$/, '');
    return `${crores} crore rupees`;
  }
  if (rounded >= 100000) {
    const lakhs = Math.round(rounded / 10000) / 10;
    if (lakhs >= 100) return '1 crore rupees';
    const label = Number.isInteger(lakhs) ? `${lakhs}` : `${lakhs.toFixed(1)}`;
    return `${label} lakh rupees`;
  }
  if (rounded >= 1000) {
    const thousands = Math.round(rounded / 100) / 10;
    if (thousands >= 100) return '1 lakh rupees';
    const label = Number.isInteger(thousands) ? `${thousands}` : `${thousands.toFixed(1)}`;
    return `${label} thousand rupees`;
  }
  return `${rounded} rupees`;
}

export function validateIncome(amount: number, period: IncomePeriod): string | null {
  if (!Number.isFinite(amount) || amount <= 0) {
    return 'Enter a valid INR amount greater than zero.';
  }

  const limits: Record<IncomePeriod, { min: number; max: number; label: string }> = {
    daily: { min: 100, max: 10000000, label: 'Daily income' },
    monthly: { min: 2000, max: 250000000, label: 'Monthly income' },
    yearly: { min: 24000, max: 3000000000, label: 'Yearly income' },
  };

  const rule = limits[period];
  if (amount < rule.min) {
    return `${rule.label} must be at least ${formatINR(rule.min)}.`;
  }
  if (amount > rule.max) {
    return `${rule.label} seems unrealistically high (max ${formatCompactINR(rule.max)}).`;
  }
  return null;
}

export function validatePrice(price: number): string | null {
  if (!Number.isFinite(price) || price <= 0) {
    return 'Enter the product price in INR to run the reality check.';
  }
  if (price < 50) {
    return 'Minimum price for a dramatic reality check is ₹50.';
  }
  if (price > 500000000) {
    return 'Price exceeds ₹50 Cr — please check the number of zeroes.';
  }
  return null;
}

export function normalizeUrl(raw: string): string | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;
  const candidate = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
  try {
    const url = new URL(candidate);
    if (!url.hostname.includes('.')) return null;
    return url.toString();
  } catch {
    return null;
  }
}
