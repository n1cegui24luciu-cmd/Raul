'use client'
import { useState, useRef, useEffect } from 'react'
import { Send } from 'lucide-react'

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000'

interface Message {
  role: 'user' | 'assistant'
  content: string
  sources?: string[]
}

const SUGGESTED_QUESTIONS = [
  "What's our total cash position?",
  "Do we have enough to cover next week's payables?",
  "What's our EUR exposure?",
  "Recommend investment options for $50M excess cash",
  "Show me the reconciliation exceptions",
  "What's our Days Cash on Hand?"
]

export default function AgentPage() {
  const [messages, setMessages] = useState<Message[]>([
    {
      role: 'assistant',
      content: "Hello! I'm your Treasury AI assistant powered by Claude. I have access to your Kyriba bank data and Oracle ERP. Ask me about cash positions, liquidity forecasts, FX exposure, or investment recommendations.",
      sources: ['Kyriba', 'Oracle']
    }
  ])
  const [input, setInput] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const messagesEndRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const sendMessage = async (content: string) => {
    if (!content.trim() || isLoading) return
    
    const userMessage: Message = { role: 'user', content }
    const newMessages = [...messages, userMessage]
    setMessages(newMessages)
    setInput('')
    setIsLoading(true)
    
    setMessages(prev => [...prev, { role: 'assistant', content: '', sources: ['Kyriba', 'Oracle'] }])
    
    try {
      const response = await fetch(`${API_URL}/api/agent/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: newMessages.map(m => ({ role: m.role, content: m.content })),
          stream: true
        })
      })
      
      const reader = response.body!.getReader()
      const decoder = new TextDecoder()
      let fullText = ''
      
      while (true) {
        const { done, value } = await reader.read()
        if (done) break
        
        const chunk = decoder.decode(value)
        const lines = chunk.split('\n')
        
        for (const line of lines) {
          if (line.startsWith('data: ')) {
            try {
              const data = JSON.parse(line.slice(6))
              if (!data.done) {
                fullText += data.text
                setMessages(prev => {
                  const updated = [...prev]
                  updated[updated.length - 1] = {
                    role: 'assistant',
                    content: fullText,
                    sources: ['Kyriba', 'Oracle']
                  }
                  return updated
                })
              }
            } catch {}
          }
        }
      }
    } catch (error) {
      setMessages(prev => {
        const updated = [...prev]
        updated[updated.length - 1] = {
          role: 'assistant',
          content: 'Sorry, I encountered an error. Please check that the backend is running on port 8000.',
          sources: []
        }
        return updated
      })
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div style={{display:'flex', flexDirection:'column', height:'calc(100vh - 112px)', maxWidth:'900px', margin:'0 auto'}}>
      <div style={{marginBottom:'20px'}}>
        <h1 style={{fontSize:'24px', fontWeight:'700', color:'white', margin:'0 0 4px 0'}}>Treasury AI</h1>
        <p style={{fontSize:'14px', color:'#64748B', margin:0}}>Powered by Claude claude-sonnet-4-6 · Connected to Kyriba + Oracle ERP</p>
      </div>
      
      <div style={{display:'flex', flexWrap:'wrap', gap:'8px', marginBottom:'16px'}}>
        {SUGGESTED_QUESTIONS.map((q, i) => (
          <button key={i} onClick={() => sendMessage(q)} style={{
            padding:'6px 12px', backgroundColor:'#1E2A45', border:'1px solid #1E3A5F',
            borderRadius:'20px', color:'#94A3B8', fontSize:'12px', cursor:'pointer'
          }}>
            {q}
          </button>
        ))}
      </div>
      
      <div style={{flex:1, overflow:'auto', backgroundColor:'#111827', borderRadius:'12px', padding:'20px', marginBottom:'16px', border:'1px solid #1E3A5F'}}>
        {messages.map((msg, i) => (
          <div key={i} style={{marginBottom:'20px', display:'flex', flexDirection:'column', alignItems: msg.role === 'user' ? 'flex-end' : 'flex-start'}}>
            <div style={{
              maxWidth:'80%', padding:'12px 16px', borderRadius:'12px',
              backgroundColor: msg.role === 'user' ? '#1E3A5F' : '#1A2235',
              border: `1px solid ${msg.role === 'user' ? '#3B82F6' : '#1E3A5F'}`,
              color:'#E2E8F0', fontSize:'14px', lineHeight:'1.6', whiteSpace:'pre-wrap'
            }}>
              {msg.content}
              {msg.role === 'assistant' && i === messages.length - 1 && isLoading && <span>▋</span>}
            </div>
            {msg.role === 'assistant' && msg.sources && msg.sources.length > 0 && (
              <div style={{display:'flex', gap:'6px', marginTop:'6px'}}>
                <span style={{fontSize:'11px', color:'#64748B'}}>Sources:</span>
                {msg.sources.map(s => (
                  <span key={s} style={{
                    fontSize:'11px', padding:'2px 8px', borderRadius:'4px',
                    backgroundColor: s === 'Kyriba' ? '#1E3A5F' : '#2D1B4E',
                    color: s === 'Kyriba' ? '#3B82F6' : '#A855F7',
                    border: `1px solid ${s === 'Kyriba' ? '#3B82F6' : '#A855F7'}`
                  }}>{s}</span>
                ))}
              </div>
            )}
          </div>
        ))}
        <div ref={messagesEndRef} />
      </div>
      
      <div style={{display:'flex', gap:'12px', backgroundColor:'#111827', borderRadius:'12px', padding:'12px', border:'1px solid #1E3A5F'}}>
        <input
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && !e.shiftKey && sendMessage(input)}
          placeholder="Ask about cash positions, liquidity, FX exposure, investments..."
          disabled={isLoading}
          style={{
            flex:1, backgroundColor:'transparent', border:'none', outline:'none',
            color:'white', fontSize:'14px', padding:'4px 8px'
          }}
        />
        <button
          onClick={() => sendMessage(input)}
          disabled={isLoading || !input.trim()}
          style={{
            padding:'8px 16px', backgroundColor: isLoading ? '#374151' : '#3B82F6',
            border:'none', borderRadius:'8px', color:'white', cursor: isLoading ? 'not-allowed' : 'pointer',
            display:'flex', alignItems:'center', gap:'8px', fontSize:'14px'
          }}>
          <Send size={16} />
          {isLoading ? 'Thinking...' : 'Send'}
        </button>
      </div>
    </div>
  )
}
