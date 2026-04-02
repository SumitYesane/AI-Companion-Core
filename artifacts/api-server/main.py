"""
FastAPI backend for AI Chat application.
Proxies requests to local Ollama server running llama3.
"""

import json
import uuid
from datetime import datetime
from typing import Optional

import httpx
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

# ── App setup ────────────────────────────────────────────────────────────────

app = FastAPI(title="AI Chat API", version="0.1.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ── Ollama config ─────────────────────────────────────────────────────────────

OLLAMA_URL = "http://localhost:11434/api/generate"
OLLAMA_MODEL = "llama3"
OLLAMA_TIMEOUT = 120.0  # seconds

# ── In-memory session storage (replace with DB for production) ────────────────

sessions: dict[str, dict] = {}


# ── Request / response models ─────────────────────────────────────────────────

class ChatRequest(BaseModel):
    message: str
    sessionId: Optional[str] = None


class ChatResponse(BaseModel):
    response: str
    sessionId: str


class ChatSession(BaseModel):
    id: str
    title: str
    createdAt: str
    updatedAt: str
    messageCount: int


class ChatHistoryResponse(BaseModel):
    sessions: list[ChatSession]


class HealthStatus(BaseModel):
    status: str


class ErrorResponse(BaseModel):
    detail: str


# ── Helpers ───────────────────────────────────────────────────────────────────

async def call_ollama(prompt: str) -> str:
    """Call the Ollama API and return the full response text."""
    payload = {
        "model": OLLAMA_MODEL,
        "prompt": prompt,
        "stream": False,
    }

    async with httpx.AsyncClient(timeout=OLLAMA_TIMEOUT) as client:
        try:
            res = await client.post(OLLAMA_URL, json=payload)
            res.raise_for_status()
            data = res.json()
            return data.get("response", "")
        except httpx.ConnectError:
            raise HTTPException(
                status_code=500,
                detail="Cannot connect to Ollama. Make sure Ollama is running at http://localhost:11434 with the llama3 model pulled.",
            )
        except httpx.TimeoutException:
            raise HTTPException(
                status_code=500,
                detail="Request to Ollama timed out. The model may be loading — please try again.",
            )
        except Exception as e:
            raise HTTPException(status_code=500, detail=f"Ollama error: {str(e)}")


# ── Routes ────────────────────────────────────────────────────────────────────

@app.get("/api/healthz", response_model=HealthStatus)
async def health_check():
    return HealthStatus(status="ok")


@app.post("/api/chat", response_model=ChatResponse)
async def send_message(body: ChatRequest):
    """Send a user message and receive an AI response from llama3 via Ollama."""
    # Resolve or create session
    session_id = body.sessionId or str(uuid.uuid4())
    now = datetime.utcnow().isoformat() + "Z"

    if session_id not in sessions:
        sessions[session_id] = {
            "id": session_id,
            "title": body.message[:50] + ("..." if len(body.message) > 50 else ""),
            "createdAt": now,
            "updatedAt": now,
            "messages": [],
        }

    # Append user message
    sessions[session_id]["messages"].append({"role": "user", "content": body.message})

    # Build a simple conversational prompt including recent history
    history = sessions[session_id]["messages"][-10:]  # last 10 messages for context
    prompt_parts = []
    for msg in history[:-1]:  # exclude last (the new one we just added)
        role = "User" if msg["role"] == "user" else "Assistant"
        prompt_parts.append(f"{role}: {msg['content']}")
    prompt_parts.append(f"User: {body.message}")
    prompt_parts.append("Assistant:")
    full_prompt = "\n".join(prompt_parts)

    # Call Ollama
    ai_response = await call_ollama(full_prompt)

    # Store AI response and update session
    sessions[session_id]["messages"].append({"role": "assistant", "content": ai_response})
    sessions[session_id]["updatedAt"] = datetime.utcnow().isoformat() + "Z"
    sessions[session_id]["messageCount"] = len(
        [m for m in sessions[session_id]["messages"] if m["role"] == "user"]
    )

    return ChatResponse(response=ai_response, sessionId=session_id)


@app.get("/api/chat/history", response_model=ChatHistoryResponse)
async def get_chat_history():
    """Return all chat sessions sorted by most recently updated."""
    session_list = [
        ChatSession(
            id=s["id"],
            title=s["title"],
            createdAt=s["createdAt"],
            updatedAt=s["updatedAt"],
            messageCount=s.get("messageCount", 0),
        )
        for s in sessions.values()
    ]
    session_list.sort(key=lambda s: s.updatedAt, reverse=True)
    return ChatHistoryResponse(sessions=session_list)
