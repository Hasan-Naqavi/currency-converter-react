export interface Currency {
  code: string
  name: string
  flag: string
}

export interface ConversionResult {
  amount: number
  fromCurrency: string
  toCurrency: string
  convertedAmount: number
  rate: number
}

export type ConversionState = 'idle' | 'loading' | 'success' | 'error'