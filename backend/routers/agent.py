from fastapi import APIRouter
from fastapi.responses import StreamingResponse
from models.treasury import ChatRequest
from agents.treasury_agent import stream_agent

router = APIRouter()

@router.post("/chat")
async def chat(request: ChatRequest):
    messages = [{"role": m.role, "content": m.content} for m in request.messages]
    
    return StreamingResponse(
        stream_agent(messages),
        media_type="text/event-stream",
        headers={
            "Cache-Control": "no-cache",
            "X-Accel-Buffering": "no"
        }
    )
