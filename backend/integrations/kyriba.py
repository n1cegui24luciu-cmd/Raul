import random
from datetime import date, timedelta

ACCOUNTS = [
    {"id": "HSBC-USD-001", "name": "HSBC USD Operating", "bank": "HSBC", "entity": "Treasury Corp HQ", "currency": "USD", "balance": 185.4, "account_number": "GB29HSBC12345601"},
    {"id": "HSBC-EUR-002", "name": "HSBC EUR European", "bank": "HSBC", "entity": "EMEA Holdings", "currency": "EUR", "balance": 142.7, "account_number": "GB29HSBC12345602"},
    {"id": "HSBC-GBP-003", "name": "HSBC GBP Sterling", "bank": "HSBC", "entity": "UK Entity", "currency": "GBP", "balance": 98.3, "account_number": "GB29HSBC12345603"},
    {"id": "CITI-USD-001", "name": "Citi USD Primary", "bank": "Citi", "entity": "US Subsidiary", "currency": "USD", "balance": 210.5, "account_number": "US29CITI22200001"},
    {"id": "CITI-EUR-002", "name": "Citi EUR Frankfurt", "bank": "Citi", "entity": "France SAS", "currency": "EUR", "balance": 87.2, "account_number": "DE29CITI22200002"},
    {"id": "CITI-JPY-003", "name": "Citi JPY Tokyo", "bank": "Citi", "entity": "APAC Operations", "currency": "JPY", "balance": 3250.0, "account_number": "JP29CITI22200003"},
    {"id": "BNP-EUR-001", "name": "BNP Paribas EUR Main", "bank": "BNP Paribas", "entity": "France SAS", "currency": "EUR", "balance": 165.8, "account_number": "FR29BNP00030001"},
    {"id": "BNP-CHF-002", "name": "BNP Paribas CHF Swiss", "bank": "BNP Paribas", "entity": "EMEA Holdings", "currency": "CHF", "balance": 75.4, "account_number": "CH29BNP00030002"},
    {"id": "BNP-USD-003", "name": "BNP Paribas USD NY", "bank": "BNP Paribas", "entity": "Treasury Corp HQ", "currency": "USD", "balance": 120.0, "account_number": "US29BNP00030003"},
    {"id": "JPM-USD-001", "name": "JPMorgan USD NY", "bank": "JPMorgan", "entity": "Treasury Corp HQ", "currency": "USD", "balance": 245.0, "account_number": "US29JPM33330001"},
    {"id": "JPM-SGD-002", "name": "JPMorgan SGD Singapore", "bank": "JPMorgan", "entity": "Singapore PTE", "currency": "USD", "balance": 58.3, "account_number": "SG29JPM33330002"},
    {"id": "JPM-AED-003", "name": "JPMorgan AED Dubai", "bank": "JPMorgan", "entity": "UAE FZCO", "currency": "AED", "balance": 425.0, "account_number": "AE29JPM33330003"},
    {"id": "BARC-GBP-001", "name": "Barclays GBP London", "bank": "Barclays", "entity": "UK Entity", "currency": "GBP", "balance": 145.2, "account_number": "GB29BARC20000001"},
    {"id": "BARC-EUR-002", "name": "Barclays EUR Dublin", "bank": "Barclays", "entity": "EMEA Holdings", "currency": "EUR", "balance": 62.1, "account_number": "IE29BARC20000002"},
    {"id": "BARC-USD-003", "name": "Barclays USD NY", "bank": "Barclays", "entity": "US Subsidiary", "currency": "USD", "balance": 78.9, "account_number": "US29BARC20000003"},
]

FX_RATES = {
    "USD": 1.0,
    "EUR": 1.085,
    "GBP": 1.265,
    "CHF": 1.12,
    "JPY": 0.0067,
    "AED": 0.272,
    "SGD": 0.745,
}

def get_bank_accounts():
    accounts = []
    for a in ACCOUNTS:
        rate = FX_RATES.get(a["currency"], 1.0)
        balance_usd = round(a["balance"] * rate, 2)
        accounts.append({
            "id": a["id"],
            "name": a["name"],
            "bank": a["bank"],
            "entity": a["entity"],
            "currency": a["currency"],
            "balance": a["balance"],
            "balance_usd": balance_usd,
            "account_number": a["account_number"],
        })
    return accounts

def get_daily_balances(account_id: str, days: int = 90):
    random.seed(hash(account_id) % 1000)
    account = next((a for a in ACCOUNTS if a["id"] == account_id), None)
    if not account:
        return []
    
    rate = FX_RATES.get(account["currency"], 1.0)
    base_balance = account["balance"] * rate
    
    result = []
    current = base_balance
    today = date.today()
    
    for i in range(days, 0, -1):
        d = today - timedelta(days=i)
        change = random.uniform(-5.0, 5.0)
        current = max(current + change, base_balance * 0.7)
        result.append({"date": str(d), "balance": round(current, 2)})
    
    return result

def get_fx_exposure():
    exposure = {}
    for a in ACCOUNTS:
        if a["currency"] != "USD":
            rate = FX_RATES.get(a["currency"], 1.0)
            usd_val = a["balance"] * rate
            exposure[a["currency"]] = round(exposure.get(a["currency"], 0) + usd_val, 2)
    return exposure

def get_fx_rates():
    return FX_RATES
