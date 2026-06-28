import type { Currency } from './types'

export const CURRENCIES: Currency[] = [
  { code: 'GBP', name: 'British Pound', flag: 'GBP' },
  { code: 'USD', name: 'US Dollar', flag: 'USD' },
  { code: 'EUR', name: 'Euro', flag: 'EUR' },
  { code: 'AED', name: 'UAE Dirham', flag: 'AED' },
  { code: 'SAR', name: 'Saudi Riyal', flag: 'SAR' },
  { code: 'PKR', name: 'Pakistani Rupee', flag: 'PKR' },
  { code: 'JPY', name: 'Japanese Yen', flag: 'JPY' },
  { code: 'INR', name: 'Indian Rupee', flag: 'INR' },
  { code: 'CAD', name: 'Canadian Dollar', flag: 'CAD' },
  { code: 'AUD', name: 'Australian Dollar', flag: 'AUD' },
  { code: 'CHF', name: 'Swiss Franc', flag: 'CHF' },
  { code: 'CNY', name: 'Chinese Yuan', flag: 'CNY' },
  { code: 'TRY', name: 'Turkish Lira', flag: 'TRY' },
  { code: 'NGN', name: 'Nigerian Naira', flag: 'NGN' },
  { code: 'ZAR', name: 'South African Rand', flag: 'ZAR' },
]

const FALLBACK_RATES: Record<string, number> = {
  GBP: 1, USD: 1.27, EUR: 1.17, AED: 4.66, SAR: 4.76,
  PKR: 354, JPY: 197, INR: 106, CAD: 1.74, AUD: 1.96,
  CHF: 1.13, CNY: 9.19, TRY: 43.5, NGN: 2030, ZAR: 23.5,
}

let cachedRates: Record<string, number> = {}

export async function fetchRates(): Promise<Record<string, number>> {
  if (Object.keys(cachedRates).length > 0) return cachedRates
  try {
    const res = await fetch('https://api.frankfurter.app/latest?from=USD')
    if (!res.ok) throw new Error('API error')
    const data = await res.json() as { rates: Record<string, number> }
    data.rates['USD'] = 1
    cachedRates = data.rates
    return cachedRates
  } catch {
    return FALLBACK_RATES
  }
}

export function convertCurrency(
  amount: number,
  from: string,
  to: string,
  rates: Record<string, number>
): number {
  const fromRate = from === 'USD' ? 1 : rates[from]
  const toRate = to === 'USD' ? 1 : rates[to]
  if (!fromRate || !toRate) return 0
  return (amount / fromRate) * toRate
}

export function getRate(
  from: string,
  to: string,
  rates: Record<string, number>
): number {
  const fromRate = from === 'USD' ? 1 : rates[from]
  const toRate = to === 'USD' ? 1 : rates[to]
  if (!fromRate || !toRate) return 0
  return toRate / fromRate
}

export function formatNumber(value: number, decimals = 2): string {
  return new Intl.NumberFormat('en-GB', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(value)
}