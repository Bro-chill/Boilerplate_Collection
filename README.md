# Boilerplate Collection

Production-ready full-stack boilerplates with FastAPI backend and React Router frontend.

## Boilerplates

| Name | Description |
|------|-------------|
| [auth_social](./auth_social) | OAuth authentication (Google, Facebook) |
| [auth_traditional](./auth_traditional) | Email/password authentication |
| [chatbot_rag](./chatbot_rag) | AI chatbot with LangChain & Gemini |
| [payment_gateway_stripe](./payment_gateway_stripe) | Stripe payment integration |
| [payment_gateway_ipay88](./payment_gateway_ipay88) | iPay88 payment integration (Malaysia) |

## Common Stack

- **Backend**: FastAPI, Pydantic, Uvicorn
- **Frontend**: React Router v7, TypeScript, TailwindCSS, Vite

## Getting Started

Each boilerplate contains:
- `backend/` - FastAPI application
- `frontend/` - React Router application

See individual README files for specific setup instructions.

## Docker Support

All frontends include Dockerfile for containerized deployment:

```bash
cd <boilerplate>/frontend
docker build -t my-app .
docker run -p 3000:3000 my-app
```