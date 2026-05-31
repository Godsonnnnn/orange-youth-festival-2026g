import React, { useState, useRef, useEffect } from "react";
import { useApp } from "../context/AppContext";
import { motion } from "motion/react";
import { Compass, Send, Sparkles, HelpCircle, User, Bot, Loader2 } from "lucide-react";

export default function AIConcierge() {
  const { chatHistory, askConcierge, isConciergeLoading, currentUser } = useApp();
  const [typedPrompt, setTypedPrompt] = useState("");
  const chatEndRef = useRef<HTMLDivElement>(null);

  // Scroll to bottom on updates
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chatHistory.length]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!typedPrompt.trim()) return;
    askConcierge(typedPrompt.trim());
    setTypedPrompt("");
  };

  const sampleQuestions = [
    "What are the scheduled events of Day 2 in VVU?",
    "Show me AgriTech startups listed in the booth catalog.",
    "Recommend peers with leadership in Policy Labs under Asp. 1.",
    "Draft an official resolution header on youth-led sovereignty."
  ];

  return (
    <div className="max-w-4xl mx-auto px-4 py-1 h-[calc(100vh-140px)] flex flex-col gap-4">
      
      {/* Header bar */}
      <div className="bg-gradient-to-r from-oyf-purple to-purple-800 text-white rounded-3xl p-6.5 shadow-xl flex items-center justify-between shrink-0 relative overflow-hidden border border-purple-900/15">
        <div className="absolute right-0 top-0 pointer-events-none opacity-5 pr-2 font-black text-8xl">AI</div>
        
        <div className="space-y-1 z-10 flex items-center gap-3">
          <div className="bg-white/10 p-2.5 rounded-xl border border-white/10 shadow-xs animate-pulse">
            <Sparkles className="w-5 h-5 text-oyf-golden fill-oyf-golden" />
          </div>
          <div>
            <span className="text-[10px] uppercase font-black bg-white/20 text-oyf-cream px-2 py-0.5 rounded-full font-mono">
              Interactions Live
            </span>
            <h3 className="font-display font-extrabold text-sm md:text-base text-oyf-cream uppercase tracking-tight">
              OYF Smart Concierge (GenAI Guidance)
            </h3>
            <p className="text-[10px] text-white/70 max-w-lg">
              Authorized assistant powered by Gemini. Query logistics, schedule lookups, startups synergy pitches, and resolution drafts immediately!
            </p>
          </div>
        </div>
      </div>

      {/* Main chat output logs */}
      <div className="flex-1 bg-white rounded-3xl border border-oyf-heritage/5 shadow-sm overflow-hidden flex flex-col min-h-0">
        
        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          
          {chatHistory.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center p-6 space-y-5 my-10">
              <Bot className="w-12 h-12 text-oyf-purple animate-bounce" />
              <div className="space-y-1.5 max-w-sm">
                <h4 className="font-display font-bold text-sm text-oyf-heritage">Welcome, {currentUser?.fullName || "Delegate"}</h4>
                <p className="text-xs text-oyf-text-dark/50 leading-relaxed">
                  I can review the entire database and find connections, check the August program, analyze Policy Labs, or fetch startup reviews instantly.
                </p>
              </div>

              {/* Sample inquiries list */}
              <div className="space-y-2 max-w-md w-full pt-2">
                <span className="text-[9px] uppercase tracking-wider text-oyf-text-dark/40 font-bold block font-mono text-left">Sample interactions</span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {sampleQuestions.map((q) => (
                    <button 
                      key={q}
                      onClick={() => setTypedPrompt(q)}
                      className="p-3 bg-neutral-50 hover:bg-oyf-cream/20 border border-neutral-150-10 text-left text-[11px] font-semibold text-neutral-850 rounded-xl leading-snug cursor-pointer transition-colors"
                    >
                      {q}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            chatHistory.map((msg, index) => {
              const isUser = msg.sender === "user";
              return (
                <div 
                  key={index} 
                  className={`flex gap-3 max-w-[85%] ${isUser ? 'ml-auto flex-row-reverse' : 'mr-auto'}`}
                >
                  <div className="shrink-0 mt-0.5">
                    {isUser ? (
                      <div className="w-8 h-8 rounded-lg bg-oyf-heritage text-oyf-cream font-bold flex items-center justify-center text-[10px]">
                        DE
                      </div>
                    ) : (
                      <div className="w-8 h-8 rounded-lg bg-oyf-purple text-white font-bold flex items-center justify-center text-xs">
                        🤖
                      </div>
                    )}
                  </div>

                  <div className="space-y-1 flex-1 min-w-0">
                    <span className="text-[9px] font-bold text-oyf-text-dark/35 uppercase tracking-wide block">
                      {isUser ? "You" : "Gemini Concierge"}
                    </span>
                    <div className={`p-4 rounded-2xl shadow-2xs text-xs md:text-sm border leading-relaxed ${
                      isUser 
                      ? 'bg-neutral-900 border-neutral-900 text-white rounded-tr-none' 
                      : 'bg-neutral-50 border-neutral-100 text-neutral-800 rounded-tl-none font-medium'
                    }`}>
                      <p className="whitespace-pre-line leading-relaxed font-sans">{msg.message}</p>
                    </div>
                  </div>
                </div>
              );
            })
          )}

          {isConciergeLoading && (
            <div className="flex gap-3 max-w-[80%] mr-auto items-center">
              <div className="w-8 h-8 rounded-lg bg-oyf-purple text-white font-bold flex items-center justify-center text-xs animate-spin">
                ⏳
              </div>
              <div className="bg-neutral-50 border border-neutral-100 p-3 rounded-2xl text-xs flex items-center gap-2">
                <Loader2 className="w-4 h-4 text-oyf-purple animate-spin" />
                <span className="italic text-oyf-text-dark/50">Gemini searching catalogs state...</span>
              </div>
            </div>
          )}

          <div ref={chatEndRef} />
        </div>

        {/* Action input block */}
        <form onSubmit={handleSubmit} className="p-4 bg-white border-t border-oyf-heritage/5 flex gap-2 md:gap-3 shrink-0">
          <input 
            type="text" 
            placeholder="Type your question (e.g. Schedule, startup bookings, matching...)"
            value={typedPrompt}
            onChange={(e) => setTypedPrompt(e.target.value)}
            disabled={isConciergeLoading}
            className="flex-1 bg-neutral-50 border border-neutral-200 text-xs md:text-sm p-4 rounded-2xl focus:outline-none text-neutral-800 focus:border-oyf-purple/45 font-medium"
          />
          <button 
            type="submit"
            disabled={isConciergeLoading || !typedPrompt.trim()}
            className="p-3.5 bg-oyf-purple hover:bg-neutral-850 text-white rounded-2xl cursor-pointer shadow-sm shrink-0 disabled:opacity-40"
          >
            <Send className="w-4.5 h-4.5" />
          </button>
        </form>

      </div>
    </div>
  );
}
