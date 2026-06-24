'use client'
import './globals.css'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { LayoutDashboard, Wallet, TrendingUp, CheckSquare, PieChart, MessageSquare, BarChart2, Bell } from 'lucide-react'

const navItems = [
  { href: '/', icon: LayoutDashboard, label: 'Dashboard' },
  { href: '/cash-position', icon: Wallet, label: 'Cash Position' },
  { href: '/forecast', icon: TrendingUp, label: 'Forecast' },
  { href: '/reconciliation', icon: CheckSquare, label: 'Reconciliation' },
  { href: '/investments', icon: PieChart, label: 'Investments' },
  { href: '/agent', icon: MessageSquare, label: 'Treasury AI' },
  { href: '/powerbi', icon: BarChart2, label: 'Power BI' },
]

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  return (
    <html lang="en">
      <body>
        <div style={{display:'flex', minHeight:'100vh', backgroundColor:'#0F1629'}}>
          <aside style={{width:'240px', backgroundColor:'#111827', borderRight:'1px solid #1E3A5F', display:'flex', flexDirection:'column', padding:'0'}}>
            <div style={{padding:'24px 20px', borderBottom:'1px solid #1E3A5F'}}>
              <div style={{display:'flex', alignItems:'center', gap:'10px'}}>
                <div style={{width:'32px', height:'32px', backgroundColor:'#3B82F6', borderRadius:'8px', display:'flex', alignItems:'center', justifyContent:'center', fontSize:'14px', fontWeight:'bold', color:'white'}}>T</div>
                <span style={{fontSize:'18px', fontWeight:'700', color:'white'}}>Treasury AI</span>
              </div>
            </div>
            <nav style={{padding:'16px 12px', flex:1}}>
              {navItems.map(({href, icon: Icon, label}) => {
                const isActive = pathname === href
                return (
                  <Link key={href} href={href} style={{
                    display:'flex', alignItems:'center', gap:'12px', padding:'10px 12px',
                    borderRadius:'8px', marginBottom:'4px', textDecoration:'none',
                    color: isActive ? 'white' : '#94A3B8',
                    backgroundColor: isActive ? '#1E3A5F' : 'transparent',
                    fontSize:'14px', fontWeight: isActive ? '600' : '400'
                  }}>
                    <Icon size={18} />
                    {label}
                  </Link>
                )
              })}
            </nav>
            <div style={{padding:'16px 20px', borderTop:'1px solid #1E3A5F'}}>
              <div style={{display:'flex', alignItems:'center', gap:'10px'}}>
                <div style={{width:'32px', height:'32px', backgroundColor:'#3B82F6', borderRadius:'50%', display:'flex', alignItems:'center', justifyContent:'center', fontSize:'12px', fontWeight:'bold', color:'white'}}>RT</div>
                <div>
                  <div style={{fontSize:'13px', fontWeight:'600', color:'white'}}>Raul T.</div>
                  <div style={{fontSize:'11px', color:'#64748B'}}>Head of Treasury</div>
                </div>
              </div>
            </div>
          </aside>
          <div style={{flex:1, display:'flex', flexDirection:'column'}}>
            <header style={{height:'64px', backgroundColor:'#111827', borderBottom:'1px solid #1E3A5F', display:'flex', alignItems:'center', justifyContent:'space-between', padding:'0 24px'}}>
              <div style={{fontSize:'14px', color:'#64748B'}}>
                {new Date().toLocaleDateString('en-US', {weekday:'long', year:'numeric', month:'long', day:'numeric'})}
              </div>
              <div style={{display:'flex', alignItems:'center', gap:'16px'}}>
                <div style={{display:'flex', alignItems:'center', gap:'6px', fontSize:'12px'}}>
                  <span style={{width:'8px', height:'8px', backgroundColor:'#10B981', borderRadius:'50%', display:'inline-block'}}></span>
                  <span style={{color:'#94A3B8'}}>All systems operational</span>
                </div>
                <Bell size={20} color="#64748B" />
              </div>
            </header>
            <main style={{flex:1, overflow:'auto', padding:'24px'}}>
              {children}
            </main>
          </div>
        </div>
      </body>
    </html>
  )
}
