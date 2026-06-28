import React, { useState, useCallback } from 'react'
import type { Currency, ConversionResult, ConversionState } from './types'
import { CURRENCIES, fetchRates, convertCurrency, getRate, formatNumber } from './utils'

const s: Record<string, React.CSSProperties> = {
  card: { background:'var(--surface)', border:'1px solid var(--border)', borderRadius:'16px', padding:'40px', width:'100%', maxWidth:'480px', boxShadow:'0 24px 64px rgba(0,0,0,0.5)' },
  logoRow: { display:'flex', alignItems:'center', gap:'10px', marginBottom:'32px' },
  logoIcon: { width:'36px', height:'36px', background:'linear-gradient(135deg,var(--accent),var(--accent2))', borderRadius:'10px', display:'flex', alignItems:'center', justifyContent:'center', fontSize:'18px' },
  logoText: { fontFamily:"'Space Grotesk',sans-serif", fontSize:'18px', fontWeight:700 },
  fieldLabel: { fontSize:'11px', fontWeight:600, letterSpacing:'0.08em', color:'var(--muted)', textTransform:'uppercase' as const, marginBottom:'8px' },
  inputRow: { display:'flex', gap:'10px', marginBottom:'16px' },
  amountInput: { flex:1, background:'var(--surface2)', border:'1px solid var(--border)', borderRadius:'12px', padding:'14px 16px', color:'var(--text)', fontFamily:"'Space Grotesk',sans-serif", fontSize:'22px', fontWeight:700, outline:'none', width:'100%' },
  select: { background:'var(--surface2)', border:'1px solid var(--border)', borderRadius:'12px', padding:'14px 16px', color:'var(--text)', fontFamily:"'Inter',sans-serif", fontSize:'14px', fontWeight:600, outline:'none', cursor:'pointer', minWidth:'120px' },
  swapBtn: { width:'100%', background:'transparent', border:'1px dashed var(--border)', borderRadius:'10px', color:'var(--muted)', fontSize:'13px', fontWeight:500, padding:'10px', cursor:'pointer', margin:'4px 0 20px', display:'flex', alignItems:'center', justifyContent:'center', gap:'6px' },
  resultBox: { background:'linear-gradient(135deg,rgba(79,142,247,0.08),rgba(124,106,247,0.08))', border:'1px solid rgba(79,142,247,0.2)', borderRadius:'14px', padding:'24px', marginBottom:'20px', minHeight:'90px', display:'flex', flexDirection:'column' as const, justifyContent:'center' },
  resultAmount: { fontFamily:"'Space Grotesk',sans-serif", fontSize:'36px', fontWeight:700, color:'var(--success)', letterSpacing:'-1px', marginBottom:'4px' },
  resultLabel: { fontSize:'13px', color:'var(--muted)' },
  rateRow: { display:'flex', justifyContent:'space-between', alignItems:'center', fontSize:'12px', color:'var(--muted)', marginBottom:'20px' },
  rateBadge: { background:'var(--surface2)', border:'1px solid var(--border)', borderRadius:'20px', padding:'4px 12px', fontSize:'12px', color:'var(--muted)' },
  convertBtn: { width:'100%', background:'linear-gradient(135deg,var(--accent),var(--accent2))', border:'none', borderRadius:'12px', padding:'16px', color:'white', fontFamily:"'Inter',sans-serif", fontSize:'15px', fontWeight:600, cursor:'pointer' },
  errorText: { color:'#f87171', fontSize:'13px', marginTop:'12px', textAlign:'center' as const },
  footer: { marginTop:'24px', fontSize:'11px', color:'var(--muted)', textAlign:'center' as const },
}

export default function App() {
  const [amount, setAmount] = useState<string>('100')
  const [fromCurrency, setFromCurrency] = useState<string>('GBP')
  const [toCurrency, setToCurrency] = useState<string>('USD')
  const [result, setResult] = useState<ConversionResult | null>(null)
  const [state, setState] = useState<ConversionState>('idle')
  const [error, setError] = useState<string>('')

  const handleConvert = useCallback(async () => {
    setError('')
    const parsed = parseFloat(amount)
    if (isNaN(parsed) || parsed <= 0) { setError('Please enter a valid amount greater than 0.'); return }
    setState('loading')
    try {
      const rates = await fetchRates()
      const converted = convertCurrency(parsed, fromCurrency, toCurrency, rates)
      const rate = getRate(fromCurrency, toCurrency, rates)
      setResult({ amount: parsed, fromCurrency, toCurrency, convertedAmount: converted, rate })
      setState('success')
    } catch {
      setError('Could not fetch exchange rates. Please try again.')
      setState('error')
    }
  }, [amount, fromCurrency, toCurrency])

  const handleSwap = () => {
    setFromCurrency(toCurrency)
    setToCurrency(fromCurrency)
    setResult(null)
    setState('idle')
  }

  const renderOption = (c: Currency) => (
    <option key={c.code} value={c.code}>{c.flag} {c.code} — {c.name}</option>
  )

  return (
    <>
      <div style={s.card}>
        <div style={s.logoRow}>
          <div style={s.logoIcon}>💱</div>
          <div style={s.logoText}>Fx<span style={{color:'var(--accent)'}}>Shift</span></div>
        </div>
        <div style={s.fieldLabel}>Amount</div>
        <div style={s.inputRow}>
          <input type="number" style={s.amountInput} value={amount} onChange={e => setAmount(e.target.value)} min="0" step="any" />
          <select style={s.select} value={fromCurrency} onChange={e => setFromCurrency(e.target.value)}>
            {CURRENCIES.map(renderOption)}
          </select>
        </div>
        <button style={s.swapBtn} onClick={handleSwap}>⇅ Swap currencies</button>
        <div style={s.fieldLabel}>Convert to</div>
        <div style={{marginBottom:'20px'}}>
          <select style={{...s.select, width:'100%'}} value={toCurrency} onChange={e => setToCurrency(e.target.value)}>
            {CURRENCIES.map(renderOption)}
          </select>
        </div>
        <div style={s.resultBox}>
          {state === 'success' && result ? (
            <>
              <div style={s.resultAmount}>{formatNumber(result.convertedAmount)} {result.toCurrency}</div>
              <div style={s.resultLabel}>{formatNumber(result.amount)} {result.fromCurrency} at today's rate</div>
            </>
          ) : (
            <>
              <div style={{...s.resultAmount, color:'var(--muted)'}}>—</div>
              <div style={s.resultLabel}>Enter an amount and click Convert</div>
            </>
          )}
        </div>
        <div style={s.rateRow}>
          <span>Live exchange rate</span>
          <span style={s.rateBadge}>{result ? `1 ${result.fromCurrency} = ${result.rate.toFixed(4)} ${result.toCurrency}` : '—'}</span>
        </div>
        <button style={{...s.convertBtn, opacity: state === 'loading' ? 0.6 : 1}} onClick={handleConvert} disabled={state === 'loading'}>
          {state === 'loading' ? 'Converting...' : 'Convert'}
        </button>
        {error && <div style={s.errorText}>{error}</div>}
      </div>
      <div style={s.footer}>Rates via Frankfurter API · Built with React + TypeScript</div>
    </>
  )
}