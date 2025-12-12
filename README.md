WealthWise — Personal Finance Adviser AI Agent System

🧠 AI-Powered Personal Finance Guidance & Autonomous Multi-Agents
Modern • Scalable • Secure • Dockerized • Fullstack AI Platform

🔥 Project - Deployment & Infra

This repository contains a full-stack project (Django backend + Vite React frontend) with dockerized services and an Nginx reverse proxy for production-grade deployment.

⚡ Quickstart (Local using Docker Compose)
# 1. Copy environment file
cp .env.example .env

# 2. Make scripts executable
chmod +x scripts/*.sh

# 3. Build and start everything
docker-compose up -d --build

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

WealthWise is an AI-driven personal finance advisor designed to help users:

✔ Analyze spending
✔ Plan budgets
✔ Optimize savings
✔ Execute autonomous financial agents
✔ Use vector search for insights
✔ Automate tasks with Celery
✔ View analytics via the React/Vite dashboard

🏷️ Project Badges
















🏗️ Architecture Diagram
flowchart TD
    A[Frontend - React + Vite] -->|REST API| B[Django Backend]
    B --> C[(PostgreSQL DB)]
    B --> D[AI Agents Engine - LangChain/OpenAI/HF]
    B --> E[Vector DB: Pinecone/Chroma/Milvus]
    B --> F[Static File Service]
    B --> G[Payments - Stripe]
    B -->|Tasks| H[Celery Worker]
    H --> I[(Redis - Task Queue)]
    A <-->|Proxy| J[Nginx Reverse Proxy]
    J --> B

🧰 Tech Stack
Backend

Python 3.10+

Django + DRF

Celery + Redis

Vector Databases: Chroma, Pinecone, Milvus

LangChain, OpenAI, HuggingFace

Docker & Compose

Logging + Metrics + Observability

Frontend

React 18

Vite

Redux Toolkit

React Query

Tailwind-ready structure

📁 Project Structure
ai-agents-fullstack/
├── backend/       # Django + Agents + Vector DB + Payments
├── frontend/      # React + Vite + Redux
├── nginx/         # Reverse Proxy
├── infra/         # Terraform / IaC
├── jenkins/       # CI/CD
├── docker-compose.yml
├── scripts/
└── README.md

✨ Features

✔ Autonomous AI Financial Agents
✔ Spending Categorization
✔ Budget Planner
✔ Investment Insight Engine
✔ Vector Search & Embeddings
✔ Stripe Payment Integration
✔ Welcome Image Generator API
✔ Secure Authentication
✔ Logging + Metrics + Tracing
✔ Dockerized Deployment

⚙️ Backend Setup
git clone https://github.com/your/repo.git
cd ai-agents-fullstack/backend

python -m venv venv
source venv/bin/activate

pip install -r requirements.txt

cp .env.example .env

python manage.py migrate
python manage.py runserver

Start Celery
celery -A project.settings.celery worker -l info
celery -A project.settings.celery beat -l info

🎨 Frontend Setup
cd frontend
npm install
npm run dev


➡ http://localhost:5173

🐳 Docker Setup (Full Stack)
docker-compose up -d --build


Services included:

Django API

Celery Worker

Celery Beat

Redis

React/Vite Frontend

Nginx Reverse Proxy

📘 API Documentation
🔐 Auth API
Method	Endpoint	Description
POST	/api/v1/users/auth/login/	Login user
POST	/api/v1/users/auth/register/	Register a new user
Login Body
{
  "email": "user@example.com",
  "password": "password123"
}

🖼️ Welcome Image API
Method	Endpoint	Description
GET	/api/v1/welcome/	Returns cached welcome image metadata
🤖 AI Agents API
Method	Endpoint	Description
GET	/api/v1/agents/	List all agents
POST	/api/v1/agents/run/	Execute an AI agent
📊 Payments API
Method	Endpoint	Description
POST	/api/v1/payments/charge/	Create a Stripe payment
🔍 Vectorstore Search API
{
  "query": "investment strategies for beginners"
}

🔧 Environment Variables
Backend .env
SECRET_KEY=yourkey
DEBUG=True
DB_URL=postgres://...
REDIS_URL=redis://localhost:6379
OPENAI_API_KEY=...
PINECONE_API_KEY=...
STRIPE_SECRET_KEY=...

Frontend .env
VITE_API_BASE_URL=http://localhost:8000/api/v1

📄 License

MIT License — Free to use, modify, and distribute.