from fastapi import APIRouter
from datetime import date, timedelta
import random

router = APIRouter()

random.seed(77)

RECON_ITEMS = []
descriptions = [
    "Wire transfer from HSBC", "Supplier payment Acme Corp", "FX conversion EUR/USD",
    "Intercompany transfer", "Bank fee deduction", "Interest income", "Payroll payment",
    "Tax payment", "Vendor refund", "Customer payment received", "Loan repayment",
    "Dividend payment", "Trade settlement", "Insurance premium", "Rent payment",
    "Utility payment", "Software license fee", "Consulting fee", "Travel expense",
    "Marketing payment"
]

today = date.today()
for i in range(50):
    random.seed(i + 77)
    bank_amt = round(random.uniform(10, 500), 2)
    if i < 47:
        status = "matched"
        book_amt = bank_amt
    elif i < 49:
        status = "unmatched"
        book_amt = round(bank_amt * random.uniform(0.95, 1.05), 2)
    else:
        status = "exception"
        book_amt = round(bank_amt * random.uniform(0.5, 0.8), 2)
    
    diff = round(bank_amt - book_amt, 2)
    d = str(today - timedelta(days=random.randint(0, 7)))
    
    RECON_ITEMS.append({
        "id": f"RECON-{i+1:03d}",
        "date": d,
        "description": descriptions[i % len(descriptions)],
        "bank_amount": bank_amt,
        "book_amount": book_amt,
        "difference": diff,
        "status": status,
        "source": "Kyriba + Oracle"
    })

@router.get("/items")
def get_items():
    return RECON_ITEMS

@router.get("/summary")
def get_summary():
    matched = sum(1 for i in RECON_ITEMS if i["status"] == "matched")
    unmatched = sum(1 for i in RECON_ITEMS if i["status"] == "unmatched")
    exceptions = sum(1 for i in RECON_ITEMS if i["status"] == "exception")
    return {
        "total_items": len(RECON_ITEMS),
        "matched": matched,
        "unmatched": unmatched,
        "exceptions": exceptions,
        "auto_match_rate": f"{round(matched/len(RECON_ITEMS)*100, 1)}%",
        "source": "Kyriba + Oracle"
    }
