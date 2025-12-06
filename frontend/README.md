WealthWise — Personal Finance Adviser AI Agent System
🧠 AI-Powered Personal Finance Guidance & Autonomous Financial Agents

Modern • Scalable • Secure • Multi-Agent • Fullstack AI System

🎯 Table of Contents

About

Project Badges

Architecture Diagram

Tech Stack

Project Structure

Features

Backend Setup

Frontend Setup

Docker Setup

API Documentation

Environment Variables

License

🚀 About

WealthWise is an advanced AI-driven personal finance advisor platform that helps users analyze spending, plan budgets, optimize savings, and run autonomous agents for financial tasks.

It includes:

✔ AI Agents (budgeting, investment insights, spending analysis)
✔ Vector Databases (Chroma, Pinecone, Milvus)
✔ Task automation using Celery
✔ User authentication
✔ Observability & Safety pipelines
✔ Secure payment integrations
✔ Full React + Vite frontend

🏷️ Project Badges
[![Python](https://img.shields.io/badge/Python-3.10+-blue)]()
[![Django](https://img.shields.io/badge/Django-4.x-green)]()
[![FastAPI-Style DRF](https://img.shields.io/badge/API-REST%20Framework-orange)]()
[![Docker](https://img.shields.io/badge/Docker-Ready-blue)]()
[![Celery](https://img.shields.io/badge/Celery-Workers-red)]()
[![AI-Agents](https://img.shields.io/badge/AI-Agents-purple)]()
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow)]()

🏗️ Architecture Diagram
┌──────────────────────────────┐
│ Frontend (Vite) │
│ React • Redux • Hooks │
└─────────────┬────────────────┘
│ REST API Calls
▼
┌──────────────────────────────────────────────────────────────┐
│ Django Backend │
│ ┌───────────────────────────┬──────────────────────────────┐ │
│ │ Authentication & Users │ AI Agents Engine │ │
│ │ (JWT, Permissions) │ (OpenAI, HF, LangChain) │ │
│ └───────────────────────────┴──────────────────────────────┘ │
│ ┌───────────────────────────┬──────────────────────────────┐ │
│ │ Payments │ Welcome Image Generator │ │
│ │ (Stripe/Gateway) │ (Cache + Static assets) │ │
│ └───────────────────────────┴──────────────────────────────┘ │
│ ┌───────────────────────────┬──────────────────────────────┐ │
│ │ Vector Stores │ Observability │ │
│ │ (Chroma • Pinecone • Milvus) │ (Logs • Metrics • Tracing) │ │
│ └───────────────────────────┴──────────────────────────────┘ │
└──────────────────────────────────────────────────────────────┘
│ Celery Tasks / Async Jobs
▼
Redis / Worker Cluster

🧰 Tech Stack
Backend (AI + API)

Python 3.10+

Django + Django REST Framework

Celery + Redis

Vector databases (Chroma, Pinecone, Milvus)

OpenAI, HuggingFace, LangChain integrations

Docker & Docker Compose

Observability (logging, metrics, tracing)

Frontend

React + Vite

Redux Toolkit

Axios

React Query

Tailwind-ready structure

📁 Project Structure (Simplified)

Your full structure was preserved but here is a readable version:

ai-agents-fullstack/
├── backend/ # Django + AI Agents
├── frontend/ # React + Vite UI
├── nginx/ # Reverse proxy
├── infra/ # Infra-as-code (IaC)
├── jenkins/ # CI/CD pipeline
├── docker-compose.yml
└── README.md

✨ Features

✔ Autonomous Financial Agents
✔ Spend Categorization
✔ Budget Planner
✔ AI-Powered Recommendations
✔ Secure Auth (tokens)
✔ Realtime Agent Runner
✔ Vector Search for financial documents
✔ Stripe / Payment Integration
✔ Image generation endpoint
✔ Monitoring + Safety + Moderation layer

⚙️ Backend Setup

1. Clone Repo
   git clone https://github.com/your/repo.git
   cd ai-agents-fullstack/backend

2. Create Virtual Environment
   python -m venv venv
   source venv/bin/activate # Linux/Mac
   venv\Scripts\activate # Windows

3. Install Dependencies
   pip install -r requirements.txt

4. Set Environment Variables

Copy .env.example → .env

5. Run Migrations
   python manage.py migrate

6. Start Local Server
   python manage.py runserver

7. Start Celery Worker & Beat
   celery -A project.settings.celery worker -l info
   celery -A project.settings.celery beat -l info

🎨 Frontend Setup

1. Install Packages
   cd ../frontend
   npm install

2. Start Dev Server
   npm run dev

3. Access Frontend
   http://localhost:5173

🐳 Docker Setup (Full Stack)
Start all services
docker-compose up -d --build

Services included:

Django backend

Celery worker

Celery beat

Redis

React frontend

Nginx gateway

📘 API Documentation (Markdown)

Below is a clean markdown-friendly API reference.

🔐 Auth API
POST /api/v1/users/auth/login/

Authenticate user
Body:

{
"email": "user@example.com",
"password": "password123"
}

POST /api/v1/users/auth/register/

Register new user
Body:

{
"email": "user@example.com",
"password": "password123",
"name": "John Doe"
}

🖼️ Welcome Image API
GET /api/v1/welcome/

Returns cached welcome image metadata
Response

{
"image_url": "/static/welcome/ai_agent_welcome.png",
"cached": true
}

🤖 AI Agents API
GET /api/v1/agents/

List all available AI agents
Response

[
{
"id": 1,
"name": "Budget Planner",
"description": "Helps you plan budgets."
}
]

POST /api/v1/agents/run/

Run a specific agent
Body:

{
"agent_id": 1,
"input": "Analyze my last 3 months spending"
}

Response

{
"task_id": "celery-task-id-123"
}

📊 Payments API
POST /api/v1/payments/charge/

Create a payment
Body:

{
"amount": 5000,
"currency": "USD"
}

🔍 Vectorstore API

All providers follow:

POST /api/v1/vector/search/
{
"query": "investment strategies for beginners"
}

🔧 Environment Variables

Backend .env

SECRET_KEY=yourkey
DEBUG=True
DB_URL=...
REDIS_URL=redis://localhost:6379
OPENAI_API_KEY=...
PINECONE_API_KEY=...
STRIPE_SECRET_KEY=...

Frontend .env

VITE_API_BASE_URL=http://localhost:8000/api/v1

📄 License

MIT License — free to use and modify.
