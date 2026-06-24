'use client'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts'

const ACCOUNTS = [
  { entity:'Treasury Corp HQ', bank:'HSBC', account:'HSBC-USD-001', currency:'USD', balance:185.4, available:180.0 },
  { entity:'EMEA Holdings', bank:'HSBC', account:'HSBC-EUR-002', currency:'EUR', balance:154.8, available:150.0 },
  { entity:'UK Entity', bank:'HSBC', account:'HSBC-GBP-003', currency:'GBP', balance:124.3, available:120.0 },
  { entity:'US Subsidiary', bank:'Citi', account:'CITI-USD-001', currency:'USD', balance:210.5, available:205.0 },
  { entity:'France SAS', bank:'Citi', account:'CITI-EUR-002', currency:'EUR', balance:94.6, available:90.0 },
  { entity:'APAC Operations', bank:'Citi', account:'CITI-JPY-003', currency:'JPY', balance:21.8, available:21.0 },
  { entity:'France SAS', bank:'BNP Paribas', account:'BNP-EUR-001', currency:'EUR', balance:179.9, available:175.0 },
  { entity:'EMEA Holdings', bank:'BNP Paribas', account:'BNP-CHF-002', currency:'CHF', balance:84.4, available:80.0 },
  { entity:'Treasury Corp HQ', bank:'BNP Paribas', account:'BNP-USD-003', currency:'USD', balance:120.0, available:115.0 },
  { entity:'Treasury Corp HQ', bank:'JPMorgan', account:'JPM-USD-001', currency:'USD', balance:245.0, available:240.0 },
  { entity:'Singapore PTE', bank:'JPMorgan', account:'JPM-SGD-002', currency:'USD', balance:58.3, available:55.0 },
  { entity:'UAE FZCO', bank:'JPMorgan', account:'JPM-AED-003', currency:'AED', balance:115.6, available:110.0 },
  { entity:'UK Entity', bank:'Barclays', account:'BARC-GBP-001', currency:'GBP', balance:183.6, available:180.0 },
  { entity:'EMEA Holdings', bank:'Barclays', account:'BARC-EUR-002', currency:'EUR', balance:67.4, available:65.0 },
  { entity:'US Subsidiary', bank:'Barclays', account:'BARC-USD-003', currency:'USD', balance:78.9, available:75.0 },
]

const WATERFALL = [
  { name: 'Opening\nBalance', value: 2385.2, fill: '#3B82F6' },
  { name: '+Inflows', value: 125.4, fill: '#10B981' },
  { name: '-Outflows', value: -98.1, fill: '#EF4444' },
  { name: 'Closing\nBalance', value: 2412.5, fill: '#3B82F6' },
]

export default function CashPositionPage() {
  const total = ACCOUNTS.reduce((s, a) => s + a.balance, 0)

  return (
    <div>
      <div style={{marginBottom:'24px'}}>
        <h1 style={{fontSize:'28px', fontWeight:'700', color:'white', margin:'0 0 4px 0'}}>Cash Position</h1>
        <p style={{fontSize:'14px', color:'#64748B', margin:0}}>Real-time cash across all entities and banks · Source: Kyriba</p>
      </div>

      <div style={{display:'grid', gridTemplateColumns:'repeat(4, 1fr)', gap:'16px', marginBottom:'24px'}}>
        {[
          {label:'Total Cash', value:'$2,412.5M'},
          {label:'Accounts', value:'15'},
          {label:'Currencies', value:'6'},
          {label:'Entities', value:'8'},
        ].map((k, i) => (
          <div key={i} style={{backgroundColor:'#111827', border:'1px solid #1E3A5F', borderRadius:'12px', padding:'20px'}}>
            <div style={{fontSize:'13px', color:'#64748B', marginBottom:'8px'}}>{k.label}</div>
            <div style={{fontSize:'28px', fontWeight:'700', color:'white'}}>{k.value}</div>
          </div>
        ))}
      </div>

      <div style={{backgroundColor:'#111827', border:'1px solid #1E3A5F', borderRadius:'12px', padding:'20px', marginBottom:'24px'}}>
        <h2 style={{fontSize:'16px', fontWeight:'600', color:'white', margin:'0 0 16px 0'}}>Daily Cash Waterfall</h2>
        <ResponsiveContainer width="100%" height={250}>
          <BarChart data={WATERFALL} margin={{top:10, right:10, left:20, bottom:10}}>
            <XAxis dataKey="name" tick={{fill:'#64748B', fontSize:11}} />
            <YAxis tick={{fill:'#64748B', fontSize:11}} tickFormatter={v => `$${v}M`} />
            <Tooltip formatter={(v: any) => [`$${Math.abs(Number(v)).toFixed(1)}M`]} contentStyle={{backgroundColor:'#1E2A45', border:'1px solid #3B82F6', borderRadius:'8px', color:'white'}} />
            <Bar dataKey="value" radius={[4,4,0,0]}>
              {WATERFALL.map((e, i) => <Cell key={i} fill={e.fill} />)}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div style={{backgroundColor:'#111827', border:'1px solid #1E3A5F', borderRadius:'12px', padding:'20px'}}>
        <h2 style={{fontSize:'16px', fontWeight:'600', color:'white', margin:'0 0 16px 0'}}>Account Details</h2>
        <div style={{overflowX:'auto'}}>
          <table style={{width:'100%', borderCollapse:'collapse'}}>
            <thead>
              <tr>
                {['Entity','Bank','Account','Currency','Balance (M)','Available (M)','Source'].map(h => (
                  <th key={h} style={{textAlign:'left', padding:'10px 12px', fontSize:'12px', color:'#64748B', borderBottom:'1px solid #1E3A5F', fontWeight:'600'}}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {ACCOUNTS.map((a, i) => (
                <tr key={i} style={{borderBottom:'1px solid #1E2A45'}}>
                  <td style={{padding:'10px 12px', fontSize:'13px', color:'#E2E8F0'}}>{a.entity}</td>
                  <td style={{padding:'10px 12px', fontSize:'13px', color:'#94A3B8'}}>{a.bank}</td>
                  <td style={{padding:'10px 12px', fontSize:'12px', color:'#64748B', fontFamily:'monospace'}}>{a.account}</td>
                  <td style={{padding:'10px 12px', fontSize:'13px', color:'#E2E8F0'}}>{a.currency}</td>
                  <td style={{padding:'10px 12px', fontSize:'13px', color:'white', fontWeight:'600'}}>${a.balance.toFixed(1)}M</td>
                  <td style={{padding:'10px 12px', fontSize:'13px', color:'#94A3B8'}}>${a.available.toFixed(1)}M</td>
                  <td style={{padding:'10px 12px'}}>
                    <span style={{fontSize:'11px', padding:'2px 8px', borderRadius:'4px', backgroundColor:'#1E3A5F', color:'#3B82F6', border:'1px solid #3B82F6'}}>Kyriba</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
