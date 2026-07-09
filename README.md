# OmniMemory-AI

[![Global Qwen Alibaba Cloud Hackathon](https://img.shields.io/badge/Hackathon-Alibaba%20Cloud%20Global%20Qwen-orange?style=for-the-badge)](https://www.alibabacloud.com/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg?style=for-the-badge)](LICENSE)

OmniMemory-AI is an advanced, context-aware AI agent designed to act as a seamless external brain. Powered by **Alibaba Cloud's Qwen models** and built with a robust multi-agent architecture via **LanGraph**, it captures, categorizes, and retrieves cross-application knowledge in real time. The project features a high-performance **Django** backend, a sleek **React** frontend, and streaming capabilities driven by the **Vercel AI SDK**.

Submitted for the **Global Qwen Alibaba Cloud Hackathon**.

---

## 🚀 Key Features

* **Long-Term Memory Consolidation:** Uses LanGraph to autonomously summarize, categorize, and store user interactions into semantic and relational databases.
* **Dynamic Multi-Agent Workflows:** Implements a Router-Refiner-Executor pattern where specialized sub-agents handle specific cognitive tasks.
* **Real-Time Streaming UI:** Powered by the Vercel AI SDK to deliver ultra-low latency, token-by-token rendering for complex reasoning chains.
* **Hybrid Vector Search:** Combines keyword search with Qwen-driven text embeddings via Django-pgvector for hyper-accurate memory retrieval.
* **Alibaba Cloud Ecosystem Native:** Optimized to run on Alibaba Cloud infrastructure utilizing Qwen LLM APIs for high-throughput inference.

---

## 🏗️ Architecture Overview

OmniMemory-AI splits cognitive processing and memory indexing across a decoupled infrastructure:

[ React Frontend (Vercel AI SDK Client) ]
│ ▲
│ │ SSE / REST
▼ │
[ Django Backend (API Gateway & Core Orchestration) ]
│
▼
[ LanGraph Multi-Agent System ] ───► [ Qwen LLM via Alibaba Cloud ]
│
▼
[ PostgreSQL + pgvector ]

1.  **Frontend:** React UI captures user inputs and renders agent reasoning graphs and memories. It leverages Vercel AI SDK for managing chat states and streaming text hooks.
2.  **Backend:** Django handles user authentication, session persistence, and acts as the secure wrapper around the LanGraph execution environment.
3.  **Agent Core:** LanGraph manages stateful, multi-turn conversations and decides when to *write* to memory or *read* from past context using Qwen.

---

## 🛠️ Tech Stack

* **LLM Core:** Alibaba Cloud Qwen Series (Qwen-Max / Qwen-Plus)
* **Agent Framework:** LanGraph (LangChain ecosystem)
* **Frontend:** React.js, Tailwind CSS, Vercel AI SDK
* **Backend:** Django, Django REST Framework (DRF)
* **Database:** PostgreSQL (with `pgvector` for memory embeddings)
* **Deployment Target:** Alibaba Cloud ECS / Container Service for Kubernetes (ACK)

---

## ⚙️ Getting Started

### Prerequisites

* Python 3.11+
* Node.js 18+
* PostgreSQL with `pgvector` extension installed
* Alibaba Cloud Account & Qwen API Key

### Backend Setup (Django)

1. Clone the repository and navigate to the backend directory:
   ```bash
   git clone [https://github.com/your-username/omnimemory-ai.git](https://github.com/your-username/omnimemory-ai.git)
   cd omnimemory-ai/backend
Create and activate a virtual environment:

Bash
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
Install dependencies:

Bash
pip install -r prerequisites.txt
Configure your .env file:

Code snippet
DEBUG=True
SECRET_KEY=your_django_secret_key
DATABASE_URL=postgres://user:password@localhost:5432/omnimemory
DASHSCOPE_API_KEY=your_alibaba_qwen_api_key
Run migrations and start the server:

Bash
python manage.py migrate
python manage.py runserver
Frontend Setup (React)
Navigate to the frontend directory:

Bash
cd ../frontend
Install packages:

Bash
npm install
Configure your .env.local file:

Code snippet
NEXT_PUBLIC_API_URL=http://localhost:8000/api
Launch the development server:

Bash
npm run dev
🧠 LanGraph & Qwen Integration
OmniMemory-AI uses LanGraph to structure the agent's memory loop. When a query is received:

Recall Phase: The agent queries pgvector using Qwen embeddings to fetch relevant historical context.

Evaluation Phase: Qwen assesses if the current input contains new knowledge worth committing to long-term memory.

Execution Phase: The Vercel AI SDK streams the generated response back to the client while background threads update the memory graph.

Python
# Example snippet of the LanGraph State Definition
class AgentState(TypedDict):
    messages: Annotated[Sequence[BaseMessage], operator.add]
    memory_context: str
    needs_update: bool
🌍 Alibaba Cloud Hackathon Alignment
This project is built explicitly to showcase the capabilities of the Qwen model family on Alibaba Cloud:

Context Efficiency: Leverages Qwen’s expansive token context window to parse long-form multi-turn dialogues for memory extraction.

Cost-Performance Optimization: Routes simpler memory classification tasks to Qwen-Plus while reserving complex logical synthesis for Qwen-Max.

📄 License
This project is licensed under the MIT License - see the LICENSE file for details.

👥 Acknowledgments
Alibaba Cloud & the Qwen team for providing next-generation LLM infrastructure.

The LangChain community for the powerful LanGraph primitives.

Vercel for pushing the boundaries of AI UX with the AI SDK.


***

### 💡 Tips for Customization before you commit:
1. **Prerequisites File:** Update `prerequisites.txt` to `requirements.txt` if that's what you named your Python dependencies file.
2. **Next.js vs Plain React:** The config snippet uses `NEXT_PUBLIC_API_URL`. If you are using standard Vite/React instead of Next.js, change that environment variable to `VITE_API_URL`.
3. **Add Screenshots:** Once your UI is polished, drop a couple of GIFs or screenshots under the **Key Features** or **Architecture Overview** section to instantly grab the judges' attention!