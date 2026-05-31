import React, { useState, useEffect } from "react";
import { useApp } from "../context/AppContext";
import { motion, AnimatePresence } from "motion/react";
import { Scale, FileText, Vote, MessageSquare, ChevronRight, Send, HelpCircle, Gem, Handshake, Palette, Rocket, Globe, Shield } from "lucide-react";
import { PolicyLab } from "../types";

export default function PolicyLabs({ setActiveTab }: { setActiveTab: (tab: string) => void }) {
  const { activeLab, loadActiveLab, postLabDiscussion, voteInLabPoll, currentUser } = useApp();
  
  const [selectedLabId, setSelectedLabId] = useState("lab1");
  const [discussionTyped, setDiscussionTyped] = useState("");

  const labsSummary = [
    { id: "lab1", prefix: "Aspiration 1", title: "Wealth & Wealth Creation", bg: "bg-amber-500", icon: <Gem className="w-5 h-5 text-[#7C3602]" /> },
    { id: "lab2", prefix: "Aspiration 2", title: "Connected Continental Unity", bg: "bg-blue-500", icon: <Handshake className="w-5 h-5 text-[#7C3602]" /> },
    { id: "lab3", prefix: "Aspiration 3", title: "Governance, Law & Civic Tech", bg: "bg-emerald-500", icon: <Scale className="w-5 h-5 text-[#7C3602]" /> },
    { id: "lab4", prefix: "Aspiration 4", title: "Sovereign Peace & Security", bg: "bg-red-500", icon: <Shield className="w-5 h-5 text-[#7C3602]" /> },
    { id: "lab5", prefix: "Aspiration 5", title: "African Youth Community Cultural Heritage", bg: "bg-violet-500", icon: <Palette className="w-5 h-5 text-[#7C3602]" /> },
    { id: "lab6", prefix: "Aspiration 6", title: "Youth-Driven Incubation", bg: "bg-oyf-orange", icon: <Rocket className="w-5 h-5 text-[#F06D01]" /> },
    { id: "lab7", prefix: "Aspiration 7", title: "Africa on Global Frontlines", bg: "bg-indigo-500", icon: <Globe className="w-5 h-5 text-[#7C3602]" /> }
  ];

  // Refresh active lab context on click
  useEffect(() => {
    loadActiveLab(selectedLabId);
  }, [selectedLabId]);

  const handlePostForum = (e: React.FormEvent) => {
    e.preventDefault();
    if (!discussionTyped.trim()) return;
    postLabDiscussion(selectedLabId, discussionTyped.trim());
    setDiscussionTyped("");
  };

  const handleCastVote = (pollId: string, optIndex: number) => {
    voteInLabPoll(pollId, optIndex);
  };

  const currentLabMeta = labsSummary.find(l => l.id === selectedLabId);

  return (
    <div className="max-w-6xl mx-auto px-4 py-3 space-y-6">
      
      {/* Policy banner metadata */}
      <div className="bg-oyf-burgundy text-white p-7 rounded-3xl shadow-xl space-y-2 border border-red-800/10 relative overflow-hidden">
        <div className="absolute right-0 bottom-0 pointer-events-none opacity-5 pr-2 font-black text-9xl">2063</div>
        <span className="bg-white/20 text-oyf-cream px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider">
          AU Agenda 2063 Accord
        </span>
        <h2 className="font-display font-bold text-lg md:text-xl uppercase mt-1">Sovereignty Policy Labs</h2>
        <p className="text-xs text-white/80 leading-relaxed max-w-2xl">
          Deconstruct the 7 Aspirations of 'The Africa We Want'. Submit suggestions, vote on key resolution directives, and draft the official OYF Youth Declaration!
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        
        {/* Left Column: 7 Labs selection buttons */}
        <div className="space-y-2 lg:col-span-1">
          <span className="text-[9px] uppercase tracking-wider text-oyf-text-dark/40 font-bold block pl-1 font-mono">Select Active Lab</span>
          <div className="space-y-1.5">
            {labsSummary.map((lab) => (
              <button 
                key={lab.id}
                onClick={() => setSelectedLabId(lab.id)}
                className={`w-full p-3.5 rounded-2xl text-left border cursor-pointer hover:border-oyf-heritage/25 ${
                  selectedLabId === lab.id 
                  ? 'bg-white border-oyf-heritage/10 shadow-xs' 
                  : 'bg-white/40 border-transparent'
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className="shrink-0">{lab.icon}</div>
                  <div className="min-w-0">
                    <span className="text-[9px] font-bold text-oyf-burgundy uppercase block tracking-wide">{lab.prefix}</span>
                    <span className="font-display font-extrabold text-xs text-neutral-800 uppercase block truncate">{lab.title}</span>
                  </div>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Right Columns: Active policy lab details & comments */}
        <div className="lg:col-span-3 space-y-6">
          <AnimatePresence mode="wait">
            {activeLab && (
              <motion.div 
                key={selectedLabId}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="space-y-6"
              >
                {/* Overview Header detailing Aspiration */}
                <div className="bg-white rounded-3xl p-6.5 border border-oyf-heritage/5 shadow-sm space-y-4">
                  <div className="flex items-center gap-2.5">
                    <div className="p-2 bg-neutral-50 rounded-xl border border-neutral-100">{currentLabMeta?.icon}</div>
                    <div>
                      <span className="text-[10px] uppercase font-bold tracking-wide text-oyf-orange">{activeLab.aspiration}</span>
                      <h3 className="font-display font-black text-sm md:text-base text-oyf-heritage uppercase">{activeLab.title}</h3>
                    </div>
                  </div>

                  <p className="text-xs text-neutral-700 leading-relaxed leading-sans bg-oyf-cream/30 p-4.5 rounded-2xl border border-oyf-orange/5">
                    {activeLab.overview}
                  </p>

                  {/* Resource materials for download */}
                  {activeLab.resources && activeLab.resources.length > 0 && (
                    <div className="space-y-2 pt-2">
                      <span className="text-[10px] uppercase font-bold tracking-wider text-oyf-text-dark/40 font-mono block">Sync Directives Documents</span>
                      <div className="flex flex-wrap gap-2">
                        {activeLab.resources.map((res: any, idx: number) => (
                          <a 
                            key={idx}
                            href={res.url} 
                            target="_blank" 
                            rel="noreferrer"
                            className="bg-neutral-50 hover:bg-oyf-cream/20 p-2 px-3 rounded-xl border border-oyf-heritage/5 text-[10px] font-semibold text-oyf-heritage flex items-center gap-1.5 transition-colors"
                          >
                            <FileText className="w-3.5 h-3.5 text-oyf-burgundy" /> {res.name} ({res.type})
                          </a>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                {/* Sub split: Live polls consensus and Discussion forums */}
                <div className="grid grid-cols-1 md:grid-cols-5 gap-6">

                  {/* Polls container (col-span-2) */}
                  <div className="md:col-span-2 space-y-4">
                    <h4 className="font-display font-medium text-xs tracking-wider uppercase text-oyf-heritage flex items-center gap-1">
                      <Vote className="w-4 h-4 text-oyf-purple" /> Active Consensus voting
                    </h4>

                    {activeLab.polls && activeLab.polls.length > 0 ? (
                      activeLab.polls.map((poll: any) => {
                        // calculate votes ratio
                        const totalVotes = Object.keys(poll.votes).length;
                        const hasVoted = currentUser ? poll.votes[currentUser.id] !== undefined : false;
                        const userVoteIndex = currentUser ? poll.votes[currentUser.id] : null;

                        return (
                          <div key={poll.id} className="bg-white p-5 rounded-2xl border border-oyf-heritage/5 shadow-sm space-y-4.5">
                            <h5 className="font-sans font-bold text-xs text-neutral-800 leading-snug">{poll.question}</h5>
                            
                            <div className="space-y-2.5">
                              {poll.options.map((opt: string, optIdx: number) => {
                                const optionVotes = Object.values(poll.votes).filter(v => v === optIdx).length;
                                const ratio = totalVotes > 0 ? Math.round((optionVotes / totalVotes) * 100) : 0;
                                const isSelected = userVoteIndex === optIdx;

                                return (
                                  <button
                                    key={optIdx}
                                    disabled={!currentUser}
                                    onClick={() => handleCastVote(poll.id, optIdx)}
                                    className={`w-full p-3.5 rounded-xl text-left text-xs text-neutral-800 font-semibold relative overflow-hidden border cursor-pointer ${
                                      isSelected 
                                      ? 'bg-oyf-purple/5 border-oyf-purple/20' 
                                      : 'bg-neutral-50/50 hover:bg-neutral-50 border-neutral-100/70'
                                    }`}
                                  >
                                    <div className="relative z-10 flex justify-between items-center gap-4">
                                      <span className="truncate leading-tight">{opt}</span>
                                      <span className="font-mono text-[10px] text-oyf-purple font-bold">{ratio}%</span>
                                    </div>
                                    
                                    {/* Vote loading ribbon slider background bar */}
                                    <div 
                                      style={{ width: `${ratio}%` }}
                                      className={`absolute left-0 top-0 bottom-0 pointer-events-none transition-all duration-500 ${
                                        isSelected ? 'bg-oyf-purple/10' : 'bg-oyf-orange/5'
                                      }`}
                                    />
                                  </button>
                                );
                              })}
                            </div>

                            <div className="flex justify-between items-center text-[9px] font-semibold text-oyf-text-dark/45">
                              <span>Consensus Level: {totalVotes} voters</span>
                              <span className="uppercase text-oyf-purple">{hasVoted ? "Accord Voted" : "Requires Vote"}</span>
                            </div>
                          </div>
                        );
                      })
                    ) : (
                      <p className="text-xs text-oyf-text-dark/50 italic p-3">No active poll sessions currently designated for this policy lab track.</p>
                    )}
                  </div>

                  {/* Forum comments container (col-span-3) */}
                  <div className="md:col-span-3 space-y-4">
                    <h4 className="font-display font-medium text-xs tracking-wider uppercase text-oyf-heritage flex items-center gap-1.5">
                      <MessageSquare className="w-4 h-4 text-oyf-orange animate-pulse" /> Brainstorming comments forum
                    </h4>

                    {/* Chat contribution block */}
                    {currentUser && (
                      <form onSubmit={handlePostForum} className="flex gap-2 shrink-0">
                        <input 
                          type="text" 
                          placeholder="Contribute core resource suggestions..."
                          value={discussionTyped}
                          required
                          onChange={(e) => setDiscussionTyped(e.target.value)}
                          className="flex-1 bg-white border border-oyf-heritage/10 rounded-xl p-3 text-xs text-neutral-800 focus:outline-none focus:border-oyf-orange/45"
                        />
                        <button 
                          type="submit"
                          className="p-3 bg-oyf-orange hover:bg-neutral-850 text-white rounded-xl shadow-xs cursor-pointer inline-flex items-center"
                        >
                          <Send className="w-4 h-4" />
                        </button>
                      </form>
                    )}

                    {/* Comments list feed */}
                    <div className="space-y-3 max-h-96 overflow-y-auto pr-1">
                      {activeLab.discussions && activeLab.discussions.length > 0 ? (
                        activeLab.discussions.map((disc: any) => (
                          <div key={disc.id} className="bg-white p-4.5 rounded-2xl border border-oyf-heritage/5 shadow-xs space-y-2">
                            <div className="flex items-center gap-2.5 justify-between">
                              <div className="flex items-center gap-2 shrink-0">
                                <img 
                                  src={disc.userPhoto || "https://img.icons8.com/color/96/user.png"} 
                                  alt={disc.userName} 
                                  className="w-7.5 h-7.5 rounded-full object-cover border border-oyf-orange/20"
                                  referrerPolicy="no-referrer"
                                />
                                <div className="leading-none">
                                  <p className="text-xs font-bold text-neutral-800 truncate uppercase tracking-tight">{disc.userName}</p>
                                  <span className="text-[8px] uppercase tracking-wider text-oyf-orange font-bold font-mono inline-block">
                                    🌍 {disc.userType}
                                  </span>
                                </div>
                              </div>
                              <span className="text-[8px] text-oyf-text-dark/45 font-mono">
                                {new Date(disc.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                              </span>
                            </div>

                            <p className="text-xs text-neutral-700 leading-relaxed leading-sans font-medium bg-neutral-50 p-3 rounded-xl italic">
                              "{disc.content}"
                            </p>
                          </div>
                        ))
                      ) : (
                        <div className="text-center py-10 text-neutral-450 italic text-xs">No posts uploaded on this aspiration yet! Let yours be the first.</div>
                      )}
                    </div>
                  </div>

                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

      </div>
    </div>
  );
}
