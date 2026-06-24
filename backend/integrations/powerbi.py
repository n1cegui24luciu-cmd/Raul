import uuid
from datetime import datetime

def generate_cash_dataset():
    return {
        "id": "cash-position-dataset",
        "name": "Treasury Cash Position",
        "tables": [
            {
                "name": "BankAccounts",
                "columns": [
                    {"name": "AccountId", "dataType": "String"},
                    {"name": "AccountName", "dataType": "String"},
                    {"name": "Bank", "dataType": "String"},
                    {"name": "Entity", "dataType": "String"},
                    {"name": "Currency", "dataType": "String"},
                    {"name": "BalanceUSD", "dataType": "Double"},
                    {"name": "AsOfDate", "dataType": "DateTime"},
                ]
            },
            {
                "name": "DailyBalances",
                "columns": [
                    {"name": "AccountId", "dataType": "String"},
                    {"name": "Date", "dataType": "DateTime"},
                    {"name": "Balance", "dataType": "Double"},
                ]
            }
        ],
        "created_at": datetime.now().isoformat()
    }

def get_embed_url():
    workspace_id = "treasury-workspace-001"
    report_id = "cash-position-report-001"
    return f"https://app.powerbi.com/reportEmbed?reportId={report_id}&groupId={workspace_id}&autoAuth=true"

def export_dataset(name: str):
    job_id = str(uuid.uuid4())[:8]
    return {
        "job_id": job_id,
        "dataset_name": name,
        "status": "queued",
        "estimated_time": "2 minutes",
        "created_at": datetime.now().isoformat()
    }
