'use client'
import { LineChart, Line, XAxis, YAxis, Tooltip, Legend, ResponsiveContainer, ReferenceLine } from 'recharts'

function generateForecast() {
  const data = []
  let base = 2412.5, opt = 2412.5, pess = 2412.5
  const today = new Date()
  for (let i = 0; i < 30; i++) {
    const d = new Date(today)
    d.setDate(today.getDate() + i)
    const net = (Math.sin(i * 0.4) * 15) + (Math.random() * 10 - 5)
    base += net
    opt += net * 1.1
    pess += net * 0.9
    data.push({
      date: d.toLocaleDateString('en-US', {month:'short', day:'numeric'}),
      base: Math.round(base * 10) / 10,
      optimistic: Math.round(opt * 10) / 10,
      pessimistic: Math.round(pess * 10) / 10,
    })
  }
  return data
}

const FORECAST_DATA = generateForecast()

export default function ForecastPage() {
  return (
    <div>
      <div style={{marginBottom:'24px', display:'flex', alignItems:'flex-start', justifyContent:'space-between'}}>
        <div>
          <h1 style={{fontSize:'28px', fontWeight:'700', color:'white', margin:'0 0 4px 0'}}>30-Day Liquidity Forecast</h1>
          <p style={{fontSize:'14px', color:'#64748B', margin:0}}>Scenario analysis · Source: Oracle ERP + Kyriba</p>
        </div>
        <button style={{padding:'10px 20px', backgroundColor:'#3B82F6', border:'none', borderRadius:'8px', color:'white', fontSize:'14px', cursor:'pointer', fontWeight:'600'}}>
          Export to Power BI
        </button>
      </div>

      <div style={{display:'grid', gridTemplateColumns:'repeat(3, 1fr)', gap:'16px', marginBottom:'24px'}}>
        {[
          {label:'Days Cash on Hand', value:'127', color:'#3B82F6'},
          {label:'Min Cash Requirement', value:'$500M', color:'#EF4444'},
          {label:'Current Balance', value:'$2,412M', color:'#10B981'},
        ].map((k, i) => (
          <div key={i} style={{backgroundColor:'#111827', border:'1px solid #1E3A5F', borderRadius:'12px', padding:'20px'}}>
            <div style={{fontSize:'13px', color:'#64748B', marginBottom:'8px'}}>{k.label}</div>
            <div style={{fontSize:'28px', fontWeight:'700', color:k.color}}>{k.value}</div>
          </div>
        ))}
      </div>

      <div style={{backgroundColor:'#111827', border:'1px solid #1E3A5F', borderRadius:'12px', padding:'20px', marginBottom:'24px'}}>
        <h2 style={{fontSize:'16px', fontWeight:'600', color:'white', margin:'0 0 16px 0'}}>Liquidity Scenarios</h2>
        <ResponsiveContainer width="100%" height={350}>
          <LineChart data={FORECAST_DATA} margin={{top:10, right:30, left:20, bottom:10}}>
            <XAxis dataKey="date" tick={{fill:'#64748B', fontSize:11}} interval={4} />
            <YAxis tick={{fill:'#64748B', fontSize:11}} tickFormatter={v => `$${v}M`} domain={['auto','auto']} />
            <Tooltip formatter={(v: any) => [`$${Number(v).toFixed(1)}M`]} contentStyle={{backgroundColor:'#1E2A45', border:'1px solid #3B82F6', borderRadius:'8px', color:'white'}} />
            <Legend wrapperStyle={{color:'#94A3B8', fontSize:'12px'}} />
            <ReferenceLine y={500} stroke="#EF4444" strokeDasharray="4 4" label={{value:'Min Required', fill:'#EF4444', fontSize:11}} />
            <Line type="monotone" dataKey="optimistic" stroke="#10B981" strokeWidth={2} dot={false} name="Optimistic" />
            <Line type="monotone" dataKey="base" stroke="#3B82F6" strokeWidth={2} dot={false} name="Base" />
            <Line type="monotone" dataKey="pessimistic" stroke="#EF4444" strokeWidth={2} dot={false} name="Pessimistic" />
          </LineChart>
        </ResponsiveContainer>
      </div>

      <div style={{backgroundColor:'#111827', border:'1px solid #1E3A5F', borderRadius:'12px', padding:'20px'}}>
        <h2 style={{fontSize:'16px', fontWeight:'600', color:'white', margin:'0 0 16px 0'}}>30-Day Cashflow Detail</h2>
        <div style={{overflowX:'auto'}}>
          <table style={{width:'100%', borderCollapse:'collapse'}}>
            <thead>
              <tr>
                {['Date','Base ($M)','Optimistic ($M)','Pessimistic ($M)'].map(h => (
                  <th key={h} style={{textAlign:'left', padding:'10px 12px', fontSize:'12px', color:'#64748B', borderBottom:'1px solid #1E3A5F'}}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {FORECAST_DATA.slice(0, 10).map((d, i) => (
                <tr key={i} style={{borderBottom:'1px solid #1E2A45'}}>
                  <td style={{padding:'10px 12px', fontSize:'13px', color:'#94A3B8'}}>{d.date}</td>
                  <td style={{padding:'10px 12px', fontSize:'13px', color:'#3B82F6', fontWeight:'600'}}>${d.base.toFixed(1)}M</td>
                  <td style={{padding:'10px 12px', fontSize:'13px', color:'#10B981'}}>${d.optimistic.toFixed(1)}M</td>
                  <td style={{padding:'10px 12px', fontSize:'13px', color:'#EF4444'}}>${d.pessimistic.toFixed(1)}M</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
