# iPay88 Payment Gateway Boilerplate

Full-stack payment integration with iPay88 (Malaysia payment gateway).

## Tech Stack

- **Backend**: FastAPI, HTTPX
- **Frontend**: React Router, TypeScript, TailwindCSS

## Quick Start

### Backend

```bash
cd backend
python -m venv venv
venv\Scripts\activate  # Linux/Mac: source venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --reload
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
IPAY88_MERCHANT_CODE=your_merchant_code
IPAY88_MERCHANT_KEY=your_merchant_key
FRONTEND_URL=http://localhost:5173
BACKEND_URL=http://localhost:8000
```

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/create-payment` | Initiate iPay88 payment |
| POST | `/api/payment-response` | Handle user redirect |
| POST | `/api/payment-backend` | Handle backend callback |
| GET | `/api/payment-status/{ref_no}` | Get payment status |
| POST | `/api/requery` | Requery payment status |
| GET | `/api/payment-methods` | List payment methods |
| GET | `/api/health` | Health check |

## Features

- iPay88 form generation with signature
- Multiple payment methods (FPX, cards, e-wallets)
- Backend callback handling
- Payment requery support
