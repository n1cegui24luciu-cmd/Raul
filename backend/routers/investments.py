from fastapi import APIRouter
from datetime import date, timedelta

router = APIRouter()

INVESTMENTS = [
    {"id": "MMF-001", "type": "Money Market Fund", "counterparty": "BlackRock MMF", "currency": "USD", "amount": 150.0, "maturity": "Daily", "yield_rate": "5.2%", "market_value": 150.3},
    {"id": "MMF-002", "type": "Money Market Fund", "counterparty": "Fidelity MMF", "currency": "USD", "amount": 120.0, "maturity": "Daily", "yield_rate": "5.1%", "market_value": 120.2},
    {"id": "MMF-003", "type": "Money Market Fund", "counterparty": "Vanguard MMF", "currency": "EUR", "amount": 100.0, "maturity": "Daily", "yield_rate": "5.2%", "market_value": 100.1},
    {"id": "MMF-004", "type": "Money Market Fund", "counterparty": "JPMorgan MMF", "currency": "GBP", "amount": 80.0, "maturity": "Daily", "yield_rate": "5.3%", "market_value": 80.1},
    {"id": "TBILL-001", "type": "T-Bills", "counterparty": "US Treasury", "currency": "USD", "amount": 100.0, "maturity": str(date.today() + timedelta(days=90)), "yield_rate": "5.4%", "market_value": 98.7},
    {"id": "TBILL-002", "type": "T-Bills", "counterparty": "US Treasury", "currency": "USD", "amount": 80.0, "maturity": str(date.today() + timedelta(days=60)), "yield_rate": "5.3%", "market_value": 79.2},
    {"id": "TBILL-003", "type": "T-Bills", "counterparty": "UK Gilts", "currency": "GBP", "amount": 75.0, "maturity": str(date.today() + timedelta(days=120)), "yield_rate": "5.2%", "market_value": 73.8},
    {"id": "TBILL-004", "type": "T-Bills", "counterparty": "German Bund", "currency": "EUR", "amount": 65.0, "maturity": str(date.today() + timedelta(days=90)), "yield_rate": "4.1%", "market_value": 64.2},
    {"id": "TD-001", "type": "Term Deposit", "counterparty": "HSBC", "currency": "USD", "amount": 80.0, "maturity": str(date.today() + timedelta(days=180)), "yield_rate": "5.6%", "market_value": 80.0},
    {"id": "TD-002", "type": "Term Deposit", "counterparty": "Citi", "currency": "EUR", "amount": 75.0, "maturity": str(date.today() + timedelta(days=90)), "yield_rate": "5.5%", "market_value": 75.0},
    {"id": "TD-003", "type": "Term Deposit", "counterparty": "BNP Paribas", "currency": "CHF", "amount": 40.0, "maturity": str(date.today() + timedelta(days=270)), "yield_rate": "5.7%", "market_value": 40.0},
    {"id": "TD-004", "type": "Term Deposit", "counterparty": "Barclays", "currency": "GBP", "amount": 35.0, "maturity": str(date.today() + timedelta(days=365)), "yield_rate": "5.8%", "market_value": 35.0},
]

@router.get("/portfolio")
def get_portfolio():
    total = sum(i["amount"] for i in INVESTMENTS)
    weighted_yield = sum(float(i["yield_rate"].strip("%")) * i["amount"] for i in INVESTMENTS) / total
    by_type = {}
    for i in INVESTMENTS:
        t = i["type"]
        by_type[t] = round(by_type.get(t, 0) + i["amount"], 2)
    
    return {
        "total_value": round(total, 2),
        "weighted_yield": round(weighted_yield, 2),
        "count": len(INVESTMENTS),
        "by_type": by_type,
        "currency": "USD equivalent"
    }

@router.get("/items")
def get_items():
    return INVESTMENTS
