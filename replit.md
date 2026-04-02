# Workspace

## Overview

pnpm workspace monorepo using TypeScript for the frontend, Python FastAPI for the backend.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **API framework**: Python FastAPI + Uvicorn (replaces Express)
- **AI backend**: Ollama (local llama3 model at http://localhost:11434)
- **Validation**: Zod (`zod/v4`) for frontend, Pydantic for backend
- **API codegen**: Orval (from OpenAPI spec)
- **Frontend build**: Vite + React

## Structure

```text
artifacts-monorepo/
├── artifacts/
│   ├── api-server/         # Python FastAPI server (main.py)
│   └── ai-chat/            # React + Vite frontend
├── lib/                    # Shared libraries
│   ├── api-spec/           # OpenAPI spec + Orval codegen config
│   ├── api-client-react/   # Generated React Query hooks
│   └── api-zod/            # Generated Zod schemas from OpenAPI
├── scripts/                # Utility scripts
├── pnpm-workspace.yaml
├── tsconfig.base.json
├── tsconfig.json
└── package.json
```

## AI Chat App

### Backend — Python FastAPI (`artifacts/api-server/main.py`)

- Runs via `uvicorn main:app --host 0.0.0.0 --port 8080 --reload` from `artifacts/api-server/`
- Routes mounted at `/api`:
  - `GET /api/healthz` — health check
  - `POST /api/chat` — send message to llama3 via Ollama, returns AI response
  - `GET /api/chat/history` — list all chat sessions (in-memory)
- Sessions stored in memory (dict); replace with DB for persistence
- Ollama config: `http://localhost:11434/api/generate`, model `llama3`
- Python deps: `fastapi`, `uvicorn[standard]`, `httpx`, `python-multipart`

### Frontend — React + Vite (`artifacts/ai-chat/`)

- Premium dark UI with purple/indigo gradient theme
- Sidebar: chat session history + New Chat button
- Chat area: markdown rendering with `react-markdown` + `remark-gfm`
- Code blocks with syntax highlighting and copy button
- Sticky bottom input with auto-grow textarea
- Typing indicator while waiting for response
- Welcome screen with suggested prompts
- Responsive (sidebar collapses on mobile)

### API Codegen

Run codegen after changing `lib/api-spec/openapi.yaml`:
```
pnpm --filter @workspace/api-spec run codegen
```

Generated hooks (from `@workspace/api-client-react`):
- `useSendMessage` — mutation to POST /api/chat
- `useGetChatHistory` — query GET /api/chat/history
- `useHealthCheck` — query GET /api/healthz

## Running

- API server: `cd artifacts/api-server && uvicorn main:app --host 0.0.0.0 --port 8080 --reload`
- Frontend: `pnpm --filter @workspace/ai-chat run dev`

## Prerequisites

- Ollama running locally: `ollama serve`
- llama3 model pulled: `ollama pull llama3`
