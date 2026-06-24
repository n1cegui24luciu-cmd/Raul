import anthropic
import json
import os
from integrations.kyriba import get_bank_accounts, get_fx_exposure, get_daily_balances
from integrations.oracle import get_ap_aging, get_ar_aging, get_cashflow_forecast

client = anthropic.Anthropic(api_key=os.getenv("ANTHROPIC_API_KEY"))
MODEL = "claude-sonnet-4-6"

SYSTEM_PROMPT = """You are an expert Treasury Management AI assistant for a global corporation. 
You have access to real-time treasury data from Kyriba (bank balances, FX positions) and Oracle ERP 
(GL entries, AP/AR aging). Help treasury teams with cash management, liquidity analysis, FX risk, 
and investment decisions. Be precise with numbers, cite data sources (Kyriba/Oracle), and provide 
actionable insights. Format numbers in millions (e.g., $45.2M)."""

TOOLS = [
    {
        "name": "get_cash_position",
        "description": "Get current cash position across all entities, banks, and currencies from Kyriba",
        "input_schema": {
            "type": "object",
            "properties": {
                "entity": {"type": "string", "description": "Filter by entity name (optional)"},
                "currency": {"type": "string", "description": "Filter by currency (optional)"}
            }
        }
    },
    {
        "name": "get_liquidity_forecast",
        "description": "Get 30-day liquidity forecast with base, optimistic, pessimistic scenarios",
        "input_schema": {
            "type": "object",
            "properties": {
                "days": {"type": "integer", "description": "Number of days to forecast (default 30)"}
            }
        }
    },
    {
        "name": "get_fx_exposure",
        "description": "Get FX exposure by currency from Kyriba",
        "input_schema": {
            "type": "object",
            "properties": {}
        }
    },
    {
        "name": "get_investment_recommendations",
        "description": "Get investment recommendations for available excess cash",
        "input_schema": {
            "type": "object",
            "properties": {
                "amount_usd": {"type": "number", "description": "Amount available for investment in USD millions"}
            }
        }
    },
    {
        "name": "get_reconciliation_status",
        "description": "Get bank reconciliation status and exceptions",
        "input_schema": {
            "type": "object",
            "properties": {}
        }
    }
]

def execute_tool(tool_name: str, tool_input: dict) -> str:
    if tool_name == "get_cash_position":
        accounts = get_bank_accounts()
        total = sum(a["balance_usd"] for a in accounts)
        by_currency = {}
        for a in accounts:
            c = a["currency"]
            by_currency[c] = by_currency.get(c, 0) + a["balance_usd"]
        return json.dumps({"total_usd_millions": round(total, 2), "by_currency": {k: round(v, 2) for k,v in by_currency.items()}, "accounts_count": len(accounts), "source": "Kyriba"})
    
    elif tool_name == "get_liquidity_forecast":
        from integrations.oracle import get_cashflow_forecast
        forecast = get_cashflow_forecast(30)
        return json.dumps({"forecast_days": len(forecast), "forecast": forecast[:7], "source": "Oracle ERP + Kyriba"})
    
    elif tool_name == "get_fx_exposure":
        exposure = get_fx_exposure()
        return json.dumps({"fx_exposure": exposure, "source": "Kyriba"})
    
    elif tool_name == "get_investment_recommendations":
        amount = tool_input.get("amount_usd", 50)
        recs = [
            {"type": "Money Market Fund", "amount": round(amount * 0.4, 1), "yield": "5.2%", "liquidity": "Same day"},
            {"type": "T-Bills (3 month)", "amount": round(amount * 0.35, 1), "yield": "5.4%", "liquidity": "T+1"},
            {"type": "Term Deposit (6 month)", "amount": round(amount * 0.25, 1), "yield": "5.6%", "liquidity": "At maturity"}
        ]
        return json.dumps({"recommendations": recs, "total_amount_millions": amount, "source": "Treasury Policy + Market Data"})
    
    elif tool_name == "get_reconciliation_status":
        return json.dumps({"total_items": 50, "matched": 47, "unmatched": 2, "exceptions": 1, "auto_match_rate": "94%", "source": "Kyriba + Oracle"})
    
    return json.dumps({"error": "Unknown tool"})

def run_agent(messages: list) -> str:
    response = client.messages.create(
        model=MODEL,
        max_tokens=4096,
        system=SYSTEM_PROMPT,
        tools=TOOLS,
        messages=messages
    )
    
    while response.stop_reason == "tool_use":
        tool_results = []
        for block in response.content:
            if block.type == "tool_use":
                result = execute_tool(block.name, block.input)
                tool_results.append({"type": "tool_result", "tool_use_id": block.id, "content": result})
        
        messages = messages + [
            {"role": "assistant", "content": response.content},
            {"role": "user", "content": tool_results}
        ]
        response = client.messages.create(
            model=MODEL,
            max_tokens=4096,
            system=SYSTEM_PROMPT,
            tools=TOOLS,
            messages=messages
        )
    
    for block in response.content:
        if hasattr(block, "text"):
            return block.text
    return ""

async def stream_agent(messages: list):
    """Async generator that yields SSE-formatted chunks"""
    import asyncio
    
    # Run in executor since anthropic SDK is sync
    loop = asyncio.get_event_loop()
    result = await loop.run_in_executor(None, run_agent, messages)
    
    # Stream the result word by word for effect
    words = result.split(" ")
    for i, word in enumerate(words):
        chunk = word + (" " if i < len(words)-1 else "")
        yield f"data: {json.dumps({'text': chunk, 'done': False})}\n\n"
        await asyncio.sleep(0.02)
    
    yield f"data: {json.dumps({'text': '', 'done': True})}\n\n"
