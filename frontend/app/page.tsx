'use client'
import Link from 'next/link'

export default function DashboardPage() {
  const kpis = [
    { label: 'Total Cash', value: '$2,412.5M', change: '+2.3% from yesterday', color: '#10B981', bg: '#064E3B' },
    { label: 'Cash at Risk', value: '$45.2M', change: 'FX exposure', color: '#EF4444', bg: '#450A0A' },
    { label: 'Days Cash on Hand', value: '127 days', change: 'Above 90-day minimum', color: '#3B82F6', bg: '#1E3A5F' },
    { label: 'FX Exposure', value: '$312.4M', change: 'Multi-currency', color: '#F59E0B', bg: '#451A03' },
  ]

  const activity = [
    { text: 'HSBC USD account balance updated', time: '2 min ago', color: '#3B82F6' },
    { text: 'Oracle AP aging report generated', time: '15 min ago', color: '#10B981' },
    { text: 'FX conversion EUR/USD completed', time: '1 hr ago', color: '#F59E0B' },
    { text: 'Kyriba reconciliation run completed', time: '2 hr ago', color: '#3B82F6' },
    { text: 'Investment maturity alert: T-Bill TD-002', time: '3 hr ago', color: '#EF4444' },
  ]

  return (
    <div>
      <div style={{marginBottom:'24px'}}>
        <h1 style={{fontSize:'28px', fontWeight:'700', color:'white', margin:'0 0 4px 0'}}>Dashboard</h1>
        <p style={{fontSize:'14px', color:'#64748B', margin:0}}>Treasury Management Overview</p>
      </div>

      <div style={{display:'grid', gridTemplateColumns:'repeat(4, 1fr)', gap:'16px', marginBottom:'24px'}}>
        {kpis.map((kpi, i) => (
          <div key={i} style={{backgroundColor:'#111827', border:'1px solid #1E3A5F', borderRadius:'12px', padding:'20px'}}>
            <div style={{fontSize:'13px', color:'#64748B', marginBottom:'8px'}}>{kpi.label}</div>
            <div style={{fontSize:'28px', fontWeight:'700', color:'white', marginBottom:'6px'}}>{kpi.value}</div>
            <div style={{fontSize:'12px', color:kpi.color}}>{kpi.change}</div>
          </div>
        ))}
      </div>

      <div style={{display:'grid', gridTemplateColumns:'1fr 1fr', gap:'16px', marginBottom:'24px'}}>
        <div style={{backgroundColor:'#111827', border:'1px solid #1E3A5F', borderRadius:'12px', padding:'20px'}}>
          <h2 style={{fontSize:'16px', fontWeight:'600', color:'white', margin:'0 0 16px 0'}}>System Status</h2>
          {[
            {name:'Kyriba', status:'Connected'},
            {name:'Oracle ERP', status:'Connected'},
            {name:'Power BI', status:'Connected'},
          ].map((s, i) => (
            <div key={i} style={{display:'flex', alignItems:'center', justifyContent:'space-between', padding:'10px 0', borderBottom: i < 2 ? '1px solid #1E3A5F' : 'none'}}>
              <span style={{fontSize:'14px', color:'#94A3B8'}}>{s.name}</span>
              <div style={{display:'flex', alignItems:'center', gap:'6px'}}>
                <span style={{width:'8px', height:'8px', backgroundColor:'#10B981', borderRadius:'50%', display:'inline-block'}}></span>
                <span style={{fontSize:'12px', color:'#10B981'}}>{s.status}</span>
              </div>
            </div>
          ))}
        </div>

        <div style={{backgroundColor:'#111827', border:'1px solid #1E3A5F', borderRadius:'12px', padding:'20px'}}>
          <h2 style={{fontSize:'16px', fontWeight:'600', color:'white', margin:'0 0 16px 0'}}>Quick Actions</h2>
          <div style={{display:'flex', flexDirection:'column', gap:'10px'}}>
            {[
              {label:'View Cash Position', href:'/cash-position', color:'#3B82F6'},
              {label:'Run Forecast', href:'/forecast', color:'#10B981'},
              {label:'Open AI Agent', href:'/agent', color:'#A855F7'},
            ].map((a, i) => (
              <Link key={i} href={a.href} style={{
                display:'block', padding:'10px 16px', backgroundColor:'#1E2A45',
                border:`1px solid ${a.color}33`, borderRadius:'8px', color:a.color,
                textDecoration:'none', fontSize:'14px', fontWeight:'500'
              }}>{a.label}</Link>
            ))}
          </div>
        </div>
      </div>

      <div style={{backgroundColor:'#111827', border:'1px solid #1E3A5F', borderRadius:'12px', padding:'20px'}}>
        <h2 style={{fontSize:'16px', fontWeight:'600', color:'white', margin:'0 0 16px 0'}}>Recent Activity</h2>
        {activity.map((a, i) => (
          <div key={i} style={{display:'flex', alignItems:'center', justifyContent:'space-between', padding:'10px 0', borderBottom: i < activity.length-1 ? '1px solid #1E3A5F' : 'none'}}>
            <div style={{display:'flex', alignItems:'center', gap:'10px'}}>
              <span style={{width:'8px', height:'8px', backgroundColor:a.color, borderRadius:'50%', display:'inline-block', flexShrink:0}}></span>
              <span style={{fontSize:'14px', color:'#94A3B8'}}>{a.text}</span>
            </div>
            <span style={{fontSize:'12px', color:'#475569', flexShrink:0, marginLeft:'16px'}}>{a.time}</span>
          </div>
        ))}
      </div>
    </div>
  )
}
