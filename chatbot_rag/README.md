# Chatbot Agent Boilerplate

Full-stack AI chatbot using LangChain and Google Gemini.

## Tech Stack

- **Backend**: FastAPI, LangChain, Google Gemini
- **Frontend**: React Router, TypeScript, TailwindCSS

## Quick Start

### Backend

```bash
cd backend
python -m venv venv
venv\Scripts\activate  # Linux/Mac: source venv/bin/activate
pip install -r requirements.txt
uvicorn app.api.main:app --reload
```

### Frontend

```bash
cd frontend
npm install
npm run dev
```

## Environment Variables

Create `.env` in `backend/`:

```env
GOOGLE_API_KEY=your_google_api_key
GEMINI_MODEL=gemini-1.5-flash
```

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/chat` | Send message and get response |
| GET | `/api/health` | Health check |

## Features

- Conversational AI with Google Gemini
- Tool calling support
- Customizable system prompts
