from datetime import date, timedelta
import random

def get_ap_aging():
    return {
        "current": 45.2,
        "1_30": 23.1,
        "31_60": 12.5,
        "61_90": 5.8,
        "over_90": 2.1,
        "total": 88.7,
        "currency": "USD",
        "as_of_date": str(date.today())
    }

def get_ar_aging():
    return {
        "current": 78.4,
        "1_30": 34.6,
        "31_60": 15.2,
        "61_90": 6.3,
        "over_90": 3.1,
        "total": 137.6,
        "currency": "USD",
        "as_of_date": str(date.today())
    }

def get_cashflow_forecast(days: int = 30):
    random.seed(42)
    result = []
    today = date.today()
    
    for i in range(days):
        d = today + timedelta(days=i)
        inflows = round(random.uniform(80, 180), 2)
        outflows = round(random.uniform(70, 160), 2)
        net = round(inflows - outflows, 2)
        result.append({
            "date": str(d),
            "inflows": inflows,
            "outflows": outflows,
            "net": net
        })
    
    return result

def get_intercompany_positions():
    return [
        {"from_entity": "Treasury Corp HQ", "to_entity": "US Subsidiary", "amount": 25.0, "currency": "USD"},
        {"from_entity": "Treasury Corp HQ", "to_entity": "EMEA Holdings", "amount": 15.0, "currency": "EUR"},
        {"from_entity": "EMEA Holdings", "to_entity": "France SAS", "amount": 8.5, "currency": "EUR"},
        {"from_entity": "Treasury Corp HQ", "to_entity": "APAC Operations", "amount": 12.0, "currency": "USD"},
        {"from_entity": "Singapore PTE", "to_entity": "APAC Operations", "amount": 5.0, "currency": "USD"},
    ]

def get_gl_entries(days: int = 30):
    random.seed(99)
    entries = []
    today = date.today()
    accounts = ["Cash-USD-001", "Cash-EUR-002", "AR-001", "AP-001", "FX-Gain-Loss"]
    descriptions = ["Wire transfer received", "Supplier payment", "FX conversion", "Intercompany transfer", "Bank fee"]
    
    for i in range(20):
        d = today - timedelta(days=random.randint(0, days))
        entries.append({
            "date": str(d),
            "account": random.choice(accounts),
            "description": random.choice(descriptions),
            "debit": round(random.uniform(0, 50), 2),
            "credit": round(random.uniform(0, 50), 2),
            "currency": "USD"
        })
    
    return entries
