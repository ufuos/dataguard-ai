# DataGuard AI — Autonomous Data Incident & Lineage Healer 🛡️⚡

[![License: Apache 2.0](https://img.shields.io/badge/License-Apache_2.0-blue.svg)](LICENSE)
[![Track 1: Agents That Do Real Work](https://img.shields.io/badge/Hackathon-Track_1-violet.svg)](#challenge-alignment)
[![Stack: Django | LangGraph | DataHub | React](https://img.shields.io/badge/Backend-Django_6.0_--_DRF_--_PostgreSQL-cyan.svg)](#tech-stack)

> **DataGuard AI** is an autonomous AI agent system designed for **Track 1 (Agents That Do Real Work)** in *The Agent Hackathon*. It turns DataHub into an active operational hub by reading enterprise lineage, diagnosing schema drift and pipeline incidents, generating production SQL remediation scripts, and writing status back into DataHub with Human-in-the-Loop (HITL) governance.

---

## 📌 Problem & Solution

Modern data ecosystems break quietly. When an upstream schema changes (e.g., dropping or renaming a column), downstream dbt models, Airflow DAGs, and ML feature stores fail without context. Engineers spend hours figuring out *what* broke, *who* owns it, and *how* to fix it.

### The DataGuard AI Workflow (Read ➔ Act ➔ Write Back):
1. **Reads Context:** Queries DataHub via Python SDK to map upstream and downstream lineage, schema definitions, and dataset owners.
2. **Takes Action:** Generates production-ready SQL migrations / view updates to heal broken pipelines without guessing column names.
3. **Human-in-the-Loop Approval:** Pauses workflow and prompts Data Stewards for approval before altering production metadata.
4. **Writes Back:** Upserts tags (`incident_resolved`), logs audit records, and updates metadata directly back in DataHub so engineers and other agents inherit full operational context.

---

## 🏗️ Architecture & Database Setup

* **Database:** PostgreSQL (`database: dataguard`, `user: dataguardadmin`, `password: 000000`)
* **API Engine:** Django REST Framework + SimpleJWT Authentication + Server-Sent Events (SSE) Streaming.
* **Agent Engine:** LangGraph Multi-Node Execution Graph + DataHub Context SDK.
* **API Documentation:** Interactive Swagger UI rendered via`drf-spectacular`.                                            ┌───────────────────────────────────────┐
                   │        User / Alert Trigger           │
                   └──────────────────┬────────────────────┘
                                      │
                                      ▼
┌─────────────────────────────────────────────────────────────────────────────┐│                       Django REST API (PostgreSQL)                          ││            (JWT Auth, SSE Streamer, OpenAPI Docs & Audit Logs)               │└─────────────────────────────────┬───────────────────────────────────────────┘│▼┌─────────────────────────────────────────────────────────────────────────────┐│                          LangGraph Execution Engine                         ││  ┌────────────────────┐   ┌──────────────────────┐   ┌───────────────────┐  ││  │ Node 1: Read Context│──►│ Node 2: Generate Fix │──►│ Node 3: Write Back│  ││  └─────────┬──────────┘   └─────────┬────────────┘   └─────────┬─────────┘  │└────────────┼────────────────────────┼──────────────────────────┼────────────┘│                        │ HITL Steward Approval     │▼                        ▼                           ▼┌─────────────────────────────────────────────────────────────────────────────┐│                              DataHub Platform                               ││                         (MCP Server / Python SDK)                           │└─────────────────────────────────────────────────────────────────────────────┘
---

## 🚀 Quick Start Instructions

### Prerequisites
* Python 3.11+
* PostgreSQL running locally or in Docker.
* OpenAI API Key (`OPENAI_API_KEY`).

### Step 1: Database Setup (PostgreSQL)

Create the required database and user in PostgreSQL:
```sql
CREATE DATABASE dataguard;
CREATE USER dataguardadmin WITH PASSWORD '000000';
GRANT ALL PRIVILEGES ON DATABASE dataguard TO dataguardadmin;
Step 2: Backend SetupClone Repository & Set Environment Variables:Bashgit clone [https://github.com/your-username/dataguard-ai.git](https://github.com/your-username/dataguard-ai.git)
cd dataguard-ai
cp .env.example .env
Install Dependencies:Bashpython -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
pip install -r requirements.txt
Apply Database Migrations & Create Superuser:Bashpython manage.py migrate
python manage.py createsuperuser
Run Server:Bashpython manage.py runserver 0.0.0.0:8000
🌐 API Endpoints & Swagger DocumentationOnce the server is running, explore the interactive API endpoints at:Swagger UI: http://localhost:8000/api/docs/swagger/ReDoc UI: http://localhost:8000/api/docs/redoc/EndpointMethodPermissionDescription/api/auth/register/POSTAllowAnyRegister new Data Engineer or Steward/api/auth/login/POSTAllowAnyObtain JWT Access and Refresh tokens/api/agent/run/POSTIsAuthenticatedStream agent execution & lineage resolution/api/agent/approve/POSTIsAuthenticatedHuman-in-the-Loop Steward approval callback⚖️ LicenseDistributed under the Apache 2.0 License. See LICENSE for details.