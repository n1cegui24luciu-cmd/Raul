from fastapi import APIRouter
from integrations.kyriba import get_bank_accounts, get_daily_balances, get_fx_rates
from datetime import date

router = APIRouter()

@router.get("/position")
def get_cash_position():
    accounts = get_bank_accounts()
    fx_rates = get_fx_rates()
    
    total_usd = sum(a["balance_usd"] for a in accounts)
    by_currency = {}
    by_entity = {}
    by_bank = {}
    
    for a in accounts:
        c = a["currency"]
        e = a["entity"]
        b = a["bank"]
        by_currency[c] = round(by_currency.get(c, 0) + a["balance_usd"], 2)
        by_entity[e] = round(by_entity.get(e, 0) + a["balance_usd"], 2)
        by_bank[b] = round(by_bank.get(b, 0) + a["balance_usd"], 2)
    
    return {
        "total_cash_usd": round(total_usd, 2),
        "total_by_currency": by_currency,
        "total_by_entity": by_entity,
        "total_by_bank": by_bank,
        "accounts": accounts,
        "as_of_date": str(date.today())
    }

@router.get("/position/history")
def get_history():
    accounts = get_bank_accounts()
    result = []
    for account in accounts[:5]:
        history = get_daily_balances(account["id"], 90)
        result.append({"account_id": account["id"], "account_name": account["name"], "history": history})
    return result

@router.get("/waterfall")
def get_waterfall():
    from integrations.oracle import get_cashflow_forecast
    forecast = get_cashflow_forecast(1)
    accounts = get_bank_accounts()
    opening = sum(a["balance_usd"] for a in accounts) - (forecast[0]["inflows"] - forecast[0]["outflows"]) if forecast else 2350.0
    
    return {
        "opening_balance": round(opening, 2),
        "inflows": round(forecast[0]["inflows"] if forecast else 125.4, 2),
        "outflows": round(forecast[0]["outflows"] if forecast else 98.2, 2),
        "closing_balance": round(sum(a["balance_usd"] for a in accounts), 2),
        "as_of_date": str(date.today())
    }
