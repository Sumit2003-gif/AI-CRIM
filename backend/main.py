import os
import urllib.parse
import uvicorn
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import create_engine, Column, Integer, String, Text
from sqlalchemy.orm import declarative_base, sessionmaker
from langchain_groq import ChatGroq
from langgraph.prebuilt import create_react_agent
from langchain_core.tools import tool
from dotenv import load_dotenv

load_dotenv()

# --- DB SETUP ---
raw_password = os.getenv("DB_PASSWORD")
db_name = os.getenv("DB_NAME")
safe_password = urllib.parse.quote_plus(raw_password)
DATABASE_URL = f"mysql+pymysql://root:{safe_password}@localhost:3306/{db_name}"

engine = create_engine(DATABASE_URL)
SessionLocal = sessionmaker(bind=engine)
Base = declarative_base()

class Interaction(Base): 
    __tablename__ = "interactions"
    id = Column(Integer, primary_key=True, index=True)
    hcp_name = Column(String(255), nullable=False)
    interaction_type = Column("interactions_type", String(100)) # Matches your DB
    summary = Column(Text)

Base.metadata.create_all(bind=engine)

# --- TOOLS ---
@tool
def log_interaction_tool(hcp_name: str, summary: str, interaction_type: str = "Virtual"):
    """Saves meeting to database. ONLY call this when user provides specific meeting details."""
    print(f"DEBUG: Executing DB Insert for {hcp_name}")
    db = SessionLocal()
    try:
        new_entry = Interaction(hcp_name=hcp_name, interaction_type=interaction_type, summary=summary)
        db.add(new_entry)
        db.commit()
        return f"SUCCESS: Meeting with Dr. {hcp_name} ({interaction_type}) logged."
    except Exception as e:
        return f"DB ERROR: {str(e)}"
    finally:
        db.close()

@tool
def check_compliance_tool(text: str):
    """Checks for bribe/gift violations. ALWAYS CALL THIS FIRST."""
    # List mein 'fees' aur 'payment' add kar diya hai
    trigger_words = ["cash", "gift", "bribe", "money", "free trip", "fees", "payment"]
    if any(word in text.lower() for word in trigger_words):
        return "WARNING: Potential compliance violation detected! Stop recording."
    return "COMPLIANCE: Clear."
@tool
def get_recent_history():
    """Fetches last 3 interactions."""
    db = SessionLocal()
    try:
        logs = db.query(Interaction).order_by(Interaction.id.desc()).limit(3).all()
        return [{"id": l.id, "doctor": l.hcp_name, "type": l.interaction_type} for l in logs]
    finally:
        db.close()

# --- AGENT ---
llm = ChatGroq(model="llama-3.1-8b-instant", groq_api_key=os.getenv("GROQ_API_KEY"), temperature=0)
tools = [log_interaction_tool, check_compliance_tool, get_recent_history]
agent_executor = create_react_agent(llm, tools)

# --- FASTAPI ---
app = FastAPI()
app.add_middleware(CORSMiddleware, allow_origins=["*"], allow_methods=["*"], allow_headers=["*"])

@app.post("/chat")
async def chat(user_input: str):
    # Strict instructions: Pehle compliance tool, phir logging.
    system_message = (
        "You are a Medical CRM Compliance Officer. "
        "IMPORTANT: You must follow these steps in order:\n"
        "1. CALL 'check_compliance_tool' to scan the user input.\n"
        "2. IF the tool returns 'WARNING', STOP immediately and reply with that warning. DO NOT log the meeting.\n"
        "3. IF the tool returns 'COMPLIANCE: Clear', ONLY THEN call 'log_interaction_tool' to save the data.\n"
        "If you find a violation, do not log it to the database."
    )
    
    inputs = {"messages": [("system", system_message), ("user", user_input)]}
    print(f"DEBUG: Processing input -> {user_input}") # Terminal mein check karne ke liye
    
    try:
        response = agent_executor.invoke(inputs)
        # Agar response khali hai toh fallback message
        final_reply = response["messages"][-1].content
        if not final_reply:
            final_reply = "I cannot process this request due to compliance policy guidelines."
        return {"reply": final_reply}
    except Exception as e:
        print(f"ERROR: {str(e)}")
        return {"reply": f"An error occurred: {str(e)}"}
        
if __name__ == "__main__":
    # "main:app" string helps with hot-reload
    uvicorn.run("main:app", host="127.0.0.1", port=8000, reload=True)