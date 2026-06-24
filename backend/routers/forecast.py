from fastapi import APIRouter
from integrations.oracle import get_cashflow_forecast
from integrations.kyriba import get_bank_accounts

router = APIRouter()

@router.get("/liquidity")
def get_liquidity_forecast():
    forecast_data = get_cashflow_forecast(30)
    accounts = get_bank_accounts()
    starting_balance = sum(a["balance_usd"] for a in accounts)
    
    scenarios = []
    running_base = starting_balance
    running_opt = starting_balance
    running_pess = starting_balance
    
    for i, day in enumerate(forecast_data):
        running_base += day["net"]
        running_opt += day["net"] * 1.1
        running_pess += day["net"] * 0.9
        scenarios.append({
            "date": day["date"],
            "base": round(running_base, 2),
            "optimistic": round(running_opt, 2),
            "pessimistic": round(running_pess, 2)
        })
    
    return {
        "scenarios": scenarios,
        "days_cash_on_hand": 127,
        "minimum_cash_requirement": 500.0,
        "currency": "USD",
        "starting_balance": round(starting_balance, 2)
    }

@router.get("/cashflow")
def get_cashflow():
    return get_cashflow_forecast(30)
