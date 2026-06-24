'use client'
import { PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer } from 'recharts'

const INVESTMENTS = [
  {id:'MMF-001', type:'Money Market Fund', counterparty:'BlackRock MMF', currency:'USD', amount:150, maturity:'Daily', yield_rate:'5.2%', market_value:150.3},
  {id:'MMF-002', type:'Money Market Fund', counterparty:'Fidelity MMF', currency:'USD', amount:120, maturity:'Daily', yield_rate:'5.1%', market_value:120.2},
  {id:'MMF-003', type:'Money Market Fund', counterparty:'Vanguard MMF', currency:'EUR', amount:100, maturity:'Daily', yield_rate:'5.2%', market_value:100.1},
  {id:'MMF-004', type:'Money Market Fund', counterparty:'JPMorgan MMF', currency:'GBP', amount:80, maturity:'Daily', yield_rate:'5.3%', market_value:80.1},
  {id:'TBILL-001', type:'T-Bills', counterparty:'US Treasury', currency:'USD', amount:100, maturity:'2026-09-22', yield_rate:'5.4%', market_value:98.7},
  {id:'TBILL-002', type:'T-Bills', counterparty:'US Treasury', currency:'USD', amount:80, maturity:'2026-08-23', yield_rate:'5.3%', market_value:79.2},
  {id:'TBILL-003', type:'T-Bills', counterparty:'UK Gilts', currency:'GBP', amount:75, maturity:'2026-10-22', yield_rate:'5.2%', market_value:73.8},
  {id:'TBILL-004', type:'T-Bills', counterparty:'German Bund', currency:'EUR', amount:65, maturity:'2026-09-22', yield_rate:'4.1%', market_value:64.2},
  {id:'TD-001', type:'Term Deposit', counterparty:'HSBC', currency:'USD', amount:80, maturity:'2026-12-21', yield_rate:'5.6%', market_value:80.0},
  {id:'TD-002', type:'Term Deposit', counterparty:'Citi', currency:'EUR', amount:75, maturity:'2026-09-22', yield_rate:'5.5%', market_value:75.0},
  {id:'TD-003', type:'Term Deposit', counterparty:'BNP Paribas', currency:'CHF', amount:40, maturity:'2027-03-21', yield_rate:'5.7%', market_value:40.0},
  {id:'TD-004', type:'Term Deposit', counterparty:'Barclays', currency:'GBP', amount:35, maturity:'2027-06-24', yield_rate:'5.8%', market_value:35.0},
]

const PIE_DATA = [
  {name:'Money Market Fund', value:450, color:'#3B82F6'},
  {name:'T-Bills', value:320, color:'#10B981'},
  {name:'Term Deposit', value:230, color:'#F59E0B'},
]

export default function InvestmentsPage() {
  const total = INVESTMENTS.reduce((s, i) => s + i.amount, 0)
  const weightedYield = INVESTMENTS.reduce((s, i) => s + parseFloat(i.yield_rate) * i.amount, 0) / total

  return (
    <div>
      <div style={{marginBottom:'24px'}}>
        <h1 style={{fontSize:'28px', fontWeight:'700', color:'white', margin:'0 0 4px 0'}}>Investment Portfolio</h1>
        <p style={{fontSize:'14px', color:'#64748B', margin:0}}>Short-term investments · Source: Treasury Management System</p>
      </div>

      <div style={{display:'grid', gridTemplateColumns:'repeat(3, 1fr)', gap:'16px', marginBottom:'24px'}}>
        {[
          {label:'Total Portfolio', value:`$${total.toLocaleString()}M`, color:'white'},
          {label:'Weighted Yield', value:`${weightedYield.toFixed(2)}%`, color:'#10B981'},
          {label:'Total Investments', value:'12', color:'#3B82F6'},
        ].map((k, i) => (
          <div key={i} style={{backgroundColor:'#111827', border:'1px solid #1E3A5F', borderRadius:'12px', padding:'20px'}}>
            <div style={{fontSize:'13px', color:'#64748B', marginBottom:'8px'}}>{k.label}</div>
            <div style={{fontSize:'28px', fontWeight:'700', color:k.color}}>{k.value}</div>
          </div>
        ))}
      </div>

      <div style={{display:'grid', gridTemplateColumns:'1fr 2fr', gap:'16px', marginBottom:'24px'}}>
        <div style={{backgroundColor:'#111827', border:'1px solid #1E3A5F', borderRadius:'12px', padding:'20px'}}>
          <h2 style={{fontSize:'16px', fontWeight:'600', color:'white', margin:'0 0 16px 0'}}>Allocation</h2>
          <ResponsiveContainer width="100%" height={250}>
            <PieChart>
              <Pie data={PIE_DATA} cx="50%" cy="50%" innerRadius={60} outerRadius={100} dataKey="value">
                {PIE_DATA.map((entry, i) => <Cell key={i} fill={entry.color} />)}
              </Pie>
              <Tooltip formatter={(v: any) => [`$${Number(v).toFixed(1)}M`]} contentStyle={{backgroundColor:'#1E2A45', border:'1px solid #3B82F6', borderRadius:'8px', color:'white'}} />
              <Legend wrapperStyle={{color:'#94A3B8', fontSize:'12px'}} />
            </PieChart>
          </ResponsiveContainer>
        </div>

        <div style={{backgroundColor:'#111827', border:'1px solid #1E3A5F', borderRadius:'12px', padding:'20px'}}>
          <h2 style={{fontSize:'16px', fontWeight:'600', color:'white', margin:'0 0 16px 0'}}>By Type</h2>
          {PIE_DATA.map((p, i) => (
            <div key={i} style={{marginBottom:'16px'}}>
              <div style={{display:'flex', justifyContent:'space-between', marginBottom:'6px'}}>
                <span style={{fontSize:'13px', color:'#94A3B8'}}>{p.name}</span>
                <span style={{fontSize:'13px', color:'white', fontWeight:'600'}}>${p.value}M ({Math.round(p.value/total*100)}%)</span>
              </div>
              <div style={{height:'6px', backgroundColor:'#1E2A45', borderRadius:'3px'}}>
                <div style={{height:'100%', width:`${p.value/total*100}%`, backgroundColor:p.color, borderRadius:'3px'}}></div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div style={{backgroundColor:'#111827', border:'1px solid #1E3A5F', borderRadius:'12px', padding:'20px'}}>
        <h2 style={{fontSize:'16px', fontWeight:'600', color:'white', margin:'0 0 16px 0'}}>Investment Details</h2>
        <div style={{overflowX:'auto'}}>
          <table style={{width:'100%', borderCollapse:'collapse'}}>
            <thead>
              <tr>
                {['Type','Counterparty','Currency','Amount (M)','Maturity','Yield','Market Value'].map(h => (
                  <th key={h} style={{textAlign:'left', padding:'10px 12px', fontSize:'12px', color:'#64748B', borderBottom:'1px solid #1E3A5F'}}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {INVESTMENTS.map((inv, i) => (
                <tr key={i} style={{borderBottom:'1px solid #1E2A45'}}>
                  <td style={{padding:'10px 12px', fontSize:'13px', color:'#E2E8F0'}}>{inv.type}</td>
                  <td style={{padding:'10px 12px', fontSize:'13px', color:'#94A3B8'}}>{inv.counterparty}</td>
                  <td style={{padding:'10px 12px', fontSize:'13px', color:'#94A3B8'}}>{inv.currency}</td>
                  <td style={{padding:'10px 12px', fontSize:'13px', color:'white', fontWeight:'600'}}>${inv.amount}M</td>
                  <td style={{padding:'10px 12px', fontSize:'13px', color:'#94A3B8'}}>{inv.maturity}</td>
                  <td style={{padding:'10px 12px', fontSize:'13px', color:'#10B981', fontWeight:'600'}}>{inv.yield_rate}</td>
                  <td style={{padding:'10px 12px', fontSize:'13px', color:'#94A3B8'}}>${inv.market_value.toFixed(1)}M</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
