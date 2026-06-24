from fastapi import APIRouter
from integrations.powerbi import generate_cash_dataset, get_embed_url, export_dataset

router = APIRouter()

@router.get("/datasets")
def get_datasets():
    dataset = generate_cash_dataset()
    return {
        "workspace_id": "treasury-workspace-001",
        "workspace_name": "Treasury-Workspace-001",
        "datasets": [
            dataset,
            {"id": "forecast-dataset", "name": "Treasury Forecast", "tables": ["Scenarios", "Cashflows"], "created_at": dataset["created_at"]},
            {"id": "portfolio-dataset", "name": "Investment Portfolio", "tables": ["Investments", "Benchmarks"], "created_at": dataset["created_at"]}
        ]
    }

@router.get("/embed-url")
def get_embed():
    return {"embed_url": get_embed_url(), "token_type": "Embed", "expires_in": 3600}

@router.post("/export/{name}")
def export(name: str):
    return export_dataset(name)
