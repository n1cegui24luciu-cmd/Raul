# Treasury AI 💰

> Your company's money, managed by AI.

This app connects to your bank accounts and finance systems. It shows you exactly where all your cash is, in real time. It predicts how much money you'll have in 30 days. It automatically matches bank transactions against your accounting records. It tells you the best place to invest your spare cash to earn more yield. And if you have a question, you just ask it — like texting a friend who happens to know everything about your company's finances.

**It plugs directly into Kyriba, Oracle ERP, and Power BI.** No manual exports. No spreadsheets. No waiting.

---

## What it does

- **Shows your cash** — every bank account, every currency, every entity. One screen.
- **Predicts the future** — 30-day liquidity forecast with best, base, and worst case.
- **Auto-reconciles** — matches bank statements against Oracle automatically. Flags the exceptions.
- **Manages investments** — tracks your T-bills, money market funds, and term deposits. Shows your yield.
- **Answers questions** — ask "do we have enough to pay suppliers next week?" and get a real answer.
- **Exports to Power BI** — one click and your CFO has a live dashboard.

---

## How to run it

```bash
# 1. Add your Anthropic API key
cp backend/.env.example backend/.env

# 2. Start the backend
cd backend && pip install -r requirements.txt && uvicorn main:app --reload

# 3. Start the frontend (new terminal)
cd frontend && npm install && npm run dev

# 4. Open http://localhost:3000
```

Or just run everything with Docker:
```bash
ANTHROPIC_API_KEY=your_key docker compose up
```

---

## Tech

- **AI** — Claude (claude-sonnet-4-6) answers treasury questions using live data
- **Backend** — Python + FastAPI
- **Frontend** — Next.js + Recharts
- **Integrations** — Kyriba · Oracle ERP · Power BI
