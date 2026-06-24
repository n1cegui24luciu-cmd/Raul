'use client'
import { useState } from 'react'

const ITEMS = Array.from({length: 20}, (_, i) => {
  const statuses = ['matched','matched','matched','matched','matched','matched','matched','matched','matched','unmatched','unmatched','matched','matched','matched','matched','matched','matched','exception','matched','matched']
  const descs = ['Wire transfer from HSBC','Supplier payment Acme Corp','FX conversion EUR/USD','Intercompany transfer','Bank fee deduction','Interest income','Payroll payment','Tax payment','Vendor refund','Customer payment received','Loan repayment','Dividend payment','Trade settlement','Insurance premium','Rent payment','Utility payment','Software license fee','Consulting fee','Travel expense','Marketing payment']
  const bankAmt = Math.round((10 + i * 22.3) * 100) / 100
  const status = statuses[i]
  const bookAmt = status === 'matched' ? bankAmt : status === 'unmatched' ? Math.round(bankAmt * 1.04 * 100) / 100 : Math.round(bankAmt * 0.7 * 100) / 100
  return {
    id: `RECON-${String(i+1).padStart(3,'0')}`,
    date: `2026-06-${String(20 + (i % 4)).padStart(2,'0')}`,
    description: descs[i],
    bank_amount: bankAmt,
    book_amount: bookAmt,
    difference: Math.round((bankAmt - bookAmt) * 100) / 100,
    status,
    source: 'Kyriba + Oracle'
  }
})

const STATUS_COLORS: Record<string,{bg:string,color:string,border:string}> = {
  matched: {bg:'#064E3B', color:'#10B981', border:'#10B981'},
  unmatched: {bg:'#451A03', color:'#F59E0B', border:'#F59E0B'},
  exception: {bg:'#450A0A', color:'#EF4444', border:'#EF4444'},
}

export default function ReconciliationPage() {
  const [filter, setFilter] = useState('all')

  const filtered = filter === 'all' ? ITEMS : ITEMS.filter(i => i.status === filter)
  const matched = ITEMS.filter(i => i.status === 'matched').length
  const unmatched = ITEMS.filter(i => i.status === 'unmatched').length
  const exceptions = ITEMS.filter(i => i.status === 'exception').length
  const matchRate = Math.round(matched / ITEMS.length * 1000) / 10

  return (
    <div>
      <div style={{marginBottom:'24px'}}>
        <h1 style={{fontSize:'28px', fontWeight:'700', color:'white', margin:'0 0 4px 0'}}>Bank Reconciliation</h1>
        <p style={{fontSize:'14px', color:'#64748B', margin:0}}>Automated matching · Source: Kyriba + Oracle</p>
      </div>

      <div style={{display:'grid', gridTemplateColumns:'repeat(4, 1fr)', gap:'16px', marginBottom:'24px'}}>
        {[
          {label:'Auto-Match Rate', value:`${matchRate}%`, color:'#10B981'},
          {label:'Total Items', value:String(ITEMS.length), color:'white'},
          {label:'Matched', value:String(matched), color:'#10B981'},
          {label:'Exceptions', value:String(exceptions), color:'#EF4444'},
        ].map((k, i) => (
          <div key={i} style={{backgroundColor:'#111827', border:'1px solid #1E3A5F', borderRadius:'12px', padding:'20px'}}>
            <div style={{fontSize:'13px', color:'#64748B', marginBottom:'8px'}}>{k.label}</div>
            <div style={{fontSize:'28px', fontWeight:'700', color:k.color}}>{k.value}</div>
            {i === 0 && (
              <div style={{marginTop:'8px', height:'4px', backgroundColor:'#1E2A45', borderRadius:'2px'}}>
                <div style={{height:'100%', width:`${matchRate}%`, backgroundColor:'#10B981', borderRadius:'2px'}}></div>
              </div>
            )}
          </div>
        ))}
      </div>

      <div style={{backgroundColor:'#111827', border:'1px solid #1E3A5F', borderRadius:'12px', padding:'20px'}}>
        <div style={{display:'flex', gap:'8px', marginBottom:'16px'}}>
          {['all','matched','unmatched','exception'].map(f => (
            <button key={f} onClick={() => setFilter(f)} style={{
              padding:'6px 16px', borderRadius:'20px', fontSize:'13px', cursor:'pointer',
              backgroundColor: filter === f ? '#3B82F6' : '#1E2A45',
              color: filter === f ? 'white' : '#94A3B8',
              border: `1px solid ${filter === f ? '#3B82F6' : '#1E3A5F'}`
            }}>{f.charAt(0).toUpperCase() + f.slice(1)}</button>
          ))}
        </div>

        <div style={{overflowX:'auto'}}>
          <table style={{width:'100%', borderCollapse:'collapse'}}>
            <thead>
              <tr>
                {['Date','Description','Bank Amount','Book Amount','Difference','Status','Source'].map(h => (
                  <th key={h} style={{textAlign:'left', padding:'10px 12px', fontSize:'12px', color:'#64748B', borderBottom:'1px solid #1E3A5F'}}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map((item, i) => {
                const sc = STATUS_COLORS[item.status]
                return (
                  <tr key={i} style={{borderBottom:'1px solid #1E2A45'}}>
                    <td style={{padding:'10px 12px', fontSize:'13px', color:'#94A3B8'}}>{item.date}</td>
                    <td style={{padding:'10px 12px', fontSize:'13px', color:'#E2E8F0'}}>{item.description}</td>
                    <td style={{padding:'10px 12px', fontSize:'13px', color:'white', fontWeight:'600'}}>${item.bank_amount.toFixed(2)}</td>
                    <td style={{padding:'10px 12px', fontSize:'13px', color:'#94A3B8'}}>${item.book_amount.toFixed(2)}</td>
                    <td style={{padding:'10px 12px', fontSize:'13px', color: item.difference === 0 ? '#10B981' : '#EF4444'}}>{item.difference === 0 ? '—' : `$${Math.abs(item.difference).toFixed(2)}`}</td>
                    <td style={{padding:'10px 12px'}}>
                      <span style={{fontSize:'11px', padding:'2px 8px', borderRadius:'4px', backgroundColor:sc.bg, color:sc.color, border:`1px solid ${sc.border}`}}>{item.status}</span>
                    </td>
                    <td style={{padding:'10px 12px', fontSize:'11px', color:'#64748B'}}>{item.source}</td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
