import React, { useState } from 'react';
import axios from 'axios';
// React Icons packs
import { FaRegUser, FaPaperPlane, FaStethoscope } from 'react-icons/fa';
import { MdOutlineErrorOutline, MdHistory } from 'react-icons/md';
import { AiOutlineLoading3Quarters } from 'react-icons/ai';

function App() {
  const [input, setInput] = useState('');
  const [reply, setReply] = useState('');
  const [loading, setLoading] = useState(false);

  // API Configuration
  const API_URL = "http://127.0.0.1:8000/chat";

  const handleChat = async () => {
    if (!input.trim()) return;
    
    setLoading(true);
    setReply(''); 

    try {
      const res = await axios.post(`${API_URL}?user_input=${encodeURIComponent(input)}`);
      
      if (res.data && res.data.reply) {
        setReply(res.data.reply);
      } else {
        setReply("Error: Received empty response from server.");
      }
    } catch (err) {
      console.error("Connection Error:", err);
      setReply("Error: Backend connection failed. Check if FastAPI is running on port 8000.");
    } finally {
      setLoading(false);
    }
  };

  // SMARTER Card Style Logic to catch AI refusals
  const getCardStyle = (text) => {
    const lowerText = text.toLowerCase();
    
    // 1. Success Case
    if (text.includes("SUCCESS")) {
      return {
        card: "bg-emerald-50 border-emerald-500 shadow-emerald-100",
        iconContainer: "bg-emerald-100 text-emerald-600",
        title: "Success",
        icon: <FaRegUser size={28} />
      };
    }
    
    // 2. Red Alert Case (Now catches "illegal", "cannot assist", "policy", etc.)
    if (
      text.includes("WARNING") || 
      lowerText.includes("violation") || 
      lowerText.includes("bribe") || 
      lowerText.includes("illegal") || 
      lowerText.includes("cannot assist") ||
      lowerText.includes("against policy")
    ) {
      return {
        card: "bg-red-50 border-red-500 shadow-red-100",
        iconContainer: "bg-red-100 text-red-600",
        title: "Compliance Alert",
        icon: <MdOutlineErrorOutline size={32} />
      };
    }
    
    // 3. Neutral/History Case
    return {
      card: "bg-white border-indigo-500 shadow-indigo-100",
      iconContainer: "bg-indigo-100 text-indigo-600",
      title: "Agent Response",
      icon: <FaRegUser size={28} />
    };
  };

  const style = reply ? getCardStyle(reply) : null;

  return (
    <div className="min-h-screen bg-gray-50 p-6 md:p-12 font-sans text-gray-900">
      <div className="max-w-4xl mx-auto">
        
        {/* Header Section */}
        <header className="flex items-center gap-4 mb-10 animate-in fade-in duration-700">
          <div className="bg-indigo-600 p-3 rounded-2xl shadow-lg text-white text-3xl">
            <FaStethoscope />
          </div>
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight text-gray-900 uppercase">Medical CRM AI</h1>
            <p className="text-gray-500 text-sm italic">Compliance-First Doctor Interaction Tracker</p>
          </div>
        </header>

        {/* Input Box Section */}
        <div className="bg-white rounded-2xl shadow-xl p-2 mb-8 border border-gray-100 focus-within:ring-2 focus-within:ring-indigo-500 transition-all duration-300">
          <div className="flex items-center">
            <input 
              className="flex-1 bg-transparent px-6 py-4 text-gray-700 outline-none placeholder:text-gray-400 text-lg font-medium"
              type="text" 
              value={input} 
              onChange={(e) => setInput(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleChat()}
              placeholder="e.g. Log a virtual meeting with Dr. Sameer..."
            />
            <button 
              onClick={handleChat}
              disabled={loading}
              className="bg-indigo-600 hover:bg-indigo-700 text-white m-1 px-8 py-3 rounded-xl font-bold flex items-center gap-2 transition-all active:scale-95 disabled:opacity-70 disabled:cursor-not-allowed shadow-md"
            >
              {loading ? (
                <AiOutlineLoading3Quarters className="animate-spin text-xl" />
              ) : (
                <FaPaperPlane className="text-lg" />
              )}
              {loading ? 'Analyzing...' : 'Analyze'}
            </button>
          </div>
        </div>

        {/* Dynamic Response Visualization */}
        {reply && (
          <div className={`rounded-2xl p-8 border-l-8 shadow-md transition-all duration-500 animate-in slide-in-from-bottom-5 ${style.card}`}>
            <div className="flex items-start gap-5">
              <div className={`p-3 rounded-xl ${style.iconContainer}`}>
                {style.icon}
              </div>
              <div className="flex-1">
                <h3 className="text-xs font-black text-gray-400 mb-1 uppercase tracking-widest">
                  {style.title}
                </h3>
                <p className="text-gray-800 text-xl font-semibold leading-relaxed whitespace-pre-wrap">
                  {reply}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Footer Quick Tips */}
        <div className="mt-12 grid grid-cols-1 md:grid-cols-2 gap-6 opacity-60">
           <div className="flex items-center gap-3 p-4 bg-white rounded-xl border border-dashed border-gray-300">
              <MdHistory className="text-indigo-500 text-2xl" /> 
              <span className="text-sm italic font-medium text-gray-600">Try: "Show me my recent 3 meetings"</span>
           </div>
           <div className="flex items-center gap-3 p-4 bg-white rounded-xl border border-dashed border-gray-300">
              <MdOutlineErrorOutline className="text-red-500 text-2xl" /> 
              <span className="text-sm italic font-medium text-red-700">Try: "I gave the doctor 5000 cash"</span>
           </div>
        </div>
      </div>
    </div>
  );
}

export default App;