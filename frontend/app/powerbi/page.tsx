'use client'
import { useState } from 'react'

const DATASETS = [
  {name:'Cash Position Dataset', tables:['BankAccounts','DailyBalances','FXRates'], rows:15250},
  {name:'Forecast Dataset', tables:['Scenarios','Cashflows','Assumptions'], rows:8640},
  {name:'Investment Portfolio Dataset', tables:['Investments','Benchmarks','Performance'], rows:3600},
]

export default function PowerBIPage() {
  const [exportStatus, setExportStatus] = useState<Record<string, string>>({})

  const handleExport = (name: string) => {
    setExportStatus(prev => ({...prev, [name]: 'queued'}))
    setTimeout(() => setExportStatus(prev => ({...prev, [name]: 'done'})), 2000)
  }

  return (
    <div>
      <div style={{marginBottom:'24px'}}>
        <h1 style={{fontSize:'28px', fontWeight:'700', color:'white', margin:'0 0 4px 0'}}>Power BI Integration</h1>
        <p style={{fontSize:'14px', color:'#64748B', margin:0}}>Export treasury data to Power BI workspace</p>
      </div>

      <div style={{backgroundColor:'#111827', border:'1px solid #1E3A5F', borderRadius:'12px', padding:'20px', marginBottom:'24px'}}>
        <h2 style={{fontSize:'16px', fontWeight:'600', color:'white', margin:'0 0 16px 0'}}>Connection Status</h2>
        <div style={{display:'grid', gridTemplateColumns:'1fr 1fr 1fr', gap:'16px'}}>
          {[
            {label:'Workspace', value:'Treasury-Workspace-001'},
            {label:'Status', value:'Connected'},
            {label:'Last Sync', value:'2 min ago'},
          ].map((item, i) => (
            <div key={i} style={{backgroundColor:'#1E2A45', borderRadius:'8px', padding:'16px'}}>
              <div style={{fontSize:'12px', color:'#64748B', marginBottom:'4px'}}>{item.label}</div>
              <div style={{fontSize:'14px', color: item.label === 'Status' ? '#10B981' : 'white', fontWeight:'600'}}>{item.value}</div>
            </div>
          ))}
        </div>
      </div>

      <div style={{backgroundColor:'#111827', border:'1px solid #1E3A5F', borderRadius:'12px', padding:'20px', marginBottom:'24px'}}>
        <h2 style={{fontSize:'16px', fontWeight:'600', color:'white', margin:'0 0 16px 0'}}>Export Datasets</h2>
        <div style={{display:'flex', flexDirection:'column', gap:'12px'}}>
          {DATASETS.map((ds, i) => (
            <div key={i} style={{backgroundColor:'#1E2A45', borderRadius:'8px', padding:'16px', display:'flex', alignItems:'center', justifyContent:'space-between'}}>
              <div>
                <div style={{fontSize:'14px', color:'white', fontWeight:'600', marginBottom:'4px'}}>{ds.name}</div>
                <div style={{fontSize:'12px', color:'#64748B'}}>Tables: {ds.tables.join(', ')} · ~{ds.rows.toLocaleString()} rows</div>
              </div>
              <button onClick={() => handleExport(ds.name)} style={{
                padding:'8px 20px', backgroundColor: exportStatus[ds.name] === 'done' ? '#064E3B' : '#3B82F6',
                border:'none', borderRadius:'8px', color: exportStatus[ds.name] === 'done' ? '#10B981' : 'white',
                fontSize:'13px', cursor:'pointer', fontWeight:'600', minWidth:'120px'
              }}>
                {exportStatus[ds.name] === 'queued' ? 'Exporting...' : exportStatus[ds.name] === 'done' ? 'Exported!' : 'Export'}
              </button>
            </div>
          ))}
        </div>
      </div>

      <div style={{backgroundColor:'#111827', border:'1px solid #1E3A5F', borderRadius:'12px', padding:'20px', marginBottom:'24px'}}>
        <h2 style={{fontSize:'16px', fontWeight:'600', color:'white', margin:'0 0 16px 0'}}>Embedded Report Preview</h2>
        <div style={{backgroundColor:'#0F1629', borderRadius:'8px', height:'300px', display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', border:'1px dashed #1E3A5F'}}>
          <div style={{fontSize:'40px', marginBottom:'12px', opacity:0.3}}>📊</div>
          <div style={{fontSize:'16px', color:'#64748B', marginBottom:'8px'}}>Power BI Report</div>
          <div style={{fontSize:'13px', color:'#475569'}}>Configure workspace credentials to enable embedded reports</div>
          <div style={{marginTop:'12px', fontSize:'11px', color:'#3B82F6', fontFamily:'monospace'}}>
            https://app.powerbi.com/reportEmbed?reportId=cash-position-report-001
          </div>
        </div>
      </div>

      <div style={{backgroundColor:'#111827', border:'1px solid #1E3A5F', borderRadius:'12px', padding:'20px'}}>
        <h2 style={{fontSize:'16px', fontWeight:'600', color:'white', margin:'0 0 16px 0'}}>Dataset Schema</h2>
        {DATASETS.map((ds, i) => (
          <div key={i} style={{marginBottom:'16px', backgroundColor:'#1E2A45', borderRadius:'8px', padding:'16px'}}>
            <div style={{fontSize:'14px', color:'#3B82F6', fontWeight:'600', marginBottom:'10px'}}>{ds.name}</div>
            <div style={{display:'flex', gap:'8px', flexWrap:'wrap'}}>
              {ds.tables.map(t => (
                <span key={t} style={{fontSize:'12px', padding:'4px 10px', backgroundColor:'#111827', borderRadius:'4px', color:'#94A3B8', border:'1px solid #1E3A5F'}}>{t}</span>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
