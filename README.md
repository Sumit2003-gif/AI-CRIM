# Medical CRM AI Agent with Compliance Logic

An Intelligent CRM system for Medical Representatives to log doctor interactions with a built-in AI Compliance Officer.

## 🚀 Features
- **AI Agent:** Built using LangGraph and Llama-3.1 via Groq.
- **Compliance Tool:** Automatically detects unethical mentions (bribes, cash, illegal gifts).
- **Automated Logging:** Saves clean interactions to MySQL database.
- **History Retrieval:** Fetches past meetings using natural language.
- **Responsive UI:** Modern React frontend with color-coded alerts (Red/Green/Blue).

## 🛠️ Tech Stack
- **Frontend:** React, Tailwind CSS, Axios, Lucide/Fa Icons.
- **Backend:** FastAPI, SQLAlchemy, LangGraph, Groq API.
- **Database:** MySQL.

## ⚙️ Setup Instructions
1. **Backend:**
   - `pip install fastapi uvicorn sqlalchemy pymysql langchain-groq langgraph python-dotenv cryptography`
   - Add your `GROQ_API_KEY` in the `.env` file.
   - Run: `python -m uvicorn main:app --reload`

2. **Frontend:**
   - `npm install`
   - Run: `npm run dev`

3. **Database:**
   - Ensure XAMPP/MySQL is running.
   - Table name used: `interactions`.