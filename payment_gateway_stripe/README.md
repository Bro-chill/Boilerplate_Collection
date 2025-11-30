# Stripe Payment Gateway Boilerplate

Full-stack payment integration with Stripe Checkout and Payment Intents.

## Tech Stack

- **Backend**: FastAPI, Stripe SDK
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
STRIPE_SECRET_KEY=sk_test_xxx
STRIPE_PUBLISHABLE_KEY=pk_test_xxx
STRIPE_WEBHOOK_SECRET=whsec_xxx
FRONTEND_URL=http://localhost:5173
```

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/config` | Get Stripe publishable key |
| POST | `/api/create-checkout-session` | Create Stripe Checkout session |
| POST | `/api/create-payment-intent` | Create Payment Intent |
| GET | `/api/session-status` | Get checkout session status |
| POST | `/api/webhook` | Handle Stripe webhooks |
| GET | `/api/health` | Health check |

## Features

- Stripe Checkout integration
- Payment Intent for embedded forms
- Webhook handling
- Session status tracking
