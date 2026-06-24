from pydantic import BaseModel
from typing import Optional, List
from datetime import date

class BankAccount(BaseModel):
    id: str
    name: str
    bank: str
    entity: str
    currency: str
    balance: float
    balance_usd: float
    account_number: str
    iban: Optional[str] = None

class CashPosition(BaseModel):
    total_cash_usd: float
    total_by_currency: dict
    total_by_entity: dict
    total_by_bank: dict
    accounts: List[BankAccount]
    as_of_date: str

class ForecastScenario(BaseModel):
    date: str
    base: float
    optimistic: float
    pessimistic: float

class LiquidityForecast(BaseModel):
    scenarios: List[ForecastScenario]
    days_cash_on_hand: int
    minimum_cash_requirement: float
    currency: str
    starting_balance: float

class ReconciliationItem(BaseModel):
    id: str
    date: str
    description: str
    bank_amount: float
    book_amount: float
    difference: float
    status: str
    source: str

class ReconciliationStatus(BaseModel):
    total_items: int
    matched: int
    unmatched: int
    exceptions: int
    auto_match_rate: str

class Investment(BaseModel):
    id: str
    type: str
    counterparty: str
    currency: str
    amount: float
    maturity: str
    yield_rate: str
    market_value: float

class InvestmentPortfolio(BaseModel):
    total_value: float
    weighted_yield: float
    investments: List[Investment]

class ChatMessage(BaseModel):
    role: str
    content: str

class ChatRequest(BaseModel):
    messages: List[ChatMessage]
    stream: bool = True

class PowerBIDataset(BaseModel):
    id: str
    name: str
    tables: list
    created_at: str
