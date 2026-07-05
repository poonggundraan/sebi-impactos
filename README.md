<div align="center">
  <img src="https://img.shields.io/badge/SEBI-ImpactOS-blue?style=for-the-badge&logo=polkadot" alt="Logo" />
  <h1>SEBI ImpactOS</h1>
  <p><strong>Enterprise Regulatory Intelligence & Compliance Twin</strong></p>
</div>

---

## 🏆 Hackathon Submission

**SEBI ImpactOS** is an advanced AI-powered platform designed for large-scale enterprises to navigate, simulate, and automate complex regulatory compliance workflows (e.g., SEBI Listing Obligations). 

It replaces static compliance spreadsheets with a dynamic, real-time **Digital Twin** of an organization's compliance state.

### ✨ Key Features

- 🧠 **AI Mission Control:** Autonomous AI agents that ingest 100+ page PDF regulatory documents, parse obligations, and generate operational execution plans.
- 🌐 **Enterprise Knowledge Graph:** A custom-built, physics-based visualization engine that maps the complex relationships between Regulations, Company Departments, Tasks, and Risks.
- ⚡ **Impact Simulator:** Predictive modeling to estimate the workforce effort, compliance costs, and risk vectors of new draft regulations *before* they take effect.
- 🏭 **Digital Compliance Twin:** A live dashboard reflecting the real-time compliance posture, audit readiness, and department performance across the entire enterprise.
- 🤖 **Regulatory AI Assistant:** Context-aware chat interface for compliance officers to query obligations, penalties, and required documents.

---

## 💻 Tech Stack

- **Frontend:** React 18, Vite, TailwindCSS (Glassmorphism UI), Framer Motion, Recharts, Custom Canvas API (for the Force Graph).
- **Backend:** Python, FastAPI, SQLAlchemy, SQLite (Development) / PostgreSQL (Production).
- **AI Integration:** Google Gemini Pro natively integrated for document parsing, intelligent entity extraction, and conversational workflows.

---

## 🚀 How to Run Locally

If you would like to run this platform locally to evaluate the submission:

### 1. Configure Environment Variables
```bash
cd backend
cp .env.example .env
```
Open the newly created `.env` file and add your Gemini API Key:
```
GEMINI_API_KEY=YOUR_API_KEY_HERE
```

### 2. Start the Backend (FastAPI)
```bash
# Ensure you are still in the backend folder
pip install -r requirements.txt
python -m uvicorn main:app --reload
```

### 2. Start the Frontend (Vite)
```bash
cd frontend
npm install
npm run dev
```

### 3. Open the App
Navigate to `http://localhost:5173/` in your browser.

---

## 📸 Platform Capabilities

*The platform utilizes a premium enterprise aesthetic (dark mode, glassmorphism, glowing accents) to present complex regulatory data cleanly.*

1. **Upload Regulations:** Instantly parse massive regulatory PDFs into structured JSON intelligence.
2. **Impact Simulation:** View heatmaps of which departments will be most burdened by upcoming laws.
3. **Knowledge Graph:** Click and drag entities to explore the 2nd and 3rd-degree impacts of non-compliance.
4. **SOP Generator:** Automatically draft Standard Operating Procedures tailored specifically to a department's obligations.

---

<div align="center">
  <p>Built with ❤️ for the Hackathon</p>
</div>
