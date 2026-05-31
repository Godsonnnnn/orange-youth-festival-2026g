import React, { useState, useEffect, useRef } from "react";
import { useApp } from "../context/AppContext";
import { motion, AnimatePresence } from "motion/react";
import { Send, Map, Globe, Shield, Smile, Phone, PlusCircle, Paperclip, ChevronRight, Pin, User, Image, Hash } from "lucide-react";
import { UserProfile, Message } from "../types";

export default function Chatroom({ setActiveTab }: { setActiveTab: (tab: string) => void }) {
  const { currentUser, profiles, connections, activeMessages, sendChatMessage, addMessageReaction, loadChatMessages } = useApp();
  
  // Selection keys
  const [selectedCategory, setSelectedCategory] = useState<'group' | 'dm'>('group');
  const [selectedTarget, setSelectedTarget] = useState<string>("Delegates"); // fallback channel
  
  const [typedText, setTypedText] = useState("");
  const chatEndRef = useRef<HTMLDivElement>(null);

  // Group listings
  const countryChannels = ["Ghana", "Nigeria", "Kenya", "South Africa", "Rwanda", "General OYF"];
  const subCategoryChannels = ["Delegates", "Speakers", "Volunteers", "Exhibitors", "Organizers"];

  // DMs unlocked key
  const connectedPartners = profiles.filter(p => {
    const conn = connections.find(c => 
      c.status === "connected" && 
      ((c.senderId === currentUser?.id && c.receiverId === p.id) ||
       (c.senderId === p.id && c.receiverId === currentUser?.id))
    );
    return !!conn;
  });

  // Pull message loops
  useEffect(() => {
    if (!currentUser) return;
    
    // Load once
    loadChatMessages(selectedCategory === 'dm' ? 'private' : 'group', selectedTarget);

    // Fast polling for fast interaction response
    const interval = setInterval(() => {
      loadChatMessages(selectedCategory === 'dm' ? 'private' : 'group', selectedTarget);
    }, 3000);

    return () => clearInterval(interval);
  }, [selectedCategory, selectedTarget, currentUser?.id]);

  // Scroll to bottom on message updates
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [activeMessages.length]);

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!typedText.trim() || !currentUser) return;
    
    sendChatMessage(
      selectedCategory === 'dm' ? 'private' : 'group',
      selectedTarget,
      typedText.trim()
    );
    setTypedText("");
  };

  const handleAddReaction = (msgId: string, emoji: string) => {
    addMessageReaction(msgId, emoji);
  };

  if (!currentUser) {
    return (
      <div className="max-w-md mx-auto text-center py-12 px-4">
        <p className="text-sm text-oyf-text-dark/60">Log in to unlock group channels and secure connection messaging feeds.</p>
        <button onClick={() => setActiveTab("profile")} className="mt-3 px-6 py-2.5 bg-oyf-orange text-white font-bold rounded-xl text-xs uppercase tracking-wider">
          Complete Profile
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 py-1 h-[calc(100vh-140px)] flex flex-col md:flex-row gap-5">
      
      {/* Left Column: Group Categories and Contacts List */}
      <div className="w-full md:w-80 bg-white rounded-3xl border border-oyf-heritage/5 shadow-sm p-5 flex flex-col h-full overflow-hidden shrink-0">
        
        {/* Toggle Categories Tabs */}
        <div className="flex bg-oyf-cream/35 p-1 rounded-2xl mb-4.5 border border-oyf-orange/15 shrink-0">
          <button 
            onClick={() => {
              setSelectedCategory('group');
              setSelectedTarget("Delegates");
            }}
            className={`flex-1 py-2 text-xs font-bold uppercase rounded-xl tracking-wider cursor-pointer ${selectedCategory === 'group' ? 'bg-oyf-heritage text-white shadow-xs' : 'text-oyf-heritage/80'}`}
          >
            Community Rooms
          </button>
          <button 
            onClick={() => {
              setSelectedCategory('dm');
              if (connectedPartners.length > 0) {
                setSelectedTarget(connectedPartners[0].id);
              } else {
                setSelectedTarget("");
              }
            }}
            className={`flex-1 py-2 text-xs font-bold uppercase rounded-xl tracking-wider cursor-pointer ${selectedCategory === 'dm' ? 'bg-oyf-heritage text-white shadow-xs' : 'text-oyf-heritage/80'}`}
          >
            Sovereign DMs
          </button>
        </div>

        {/* Scrollable Channels/Direct partners list */}
        <div className="flex-1 overflow-y-auto space-y-4 pr-1">
          {selectedCategory === 'group' ? (
            <div className="space-y-4.5">
              
              {/* Participant Groups */}
              <div className="space-y-2">
                <span className="text-[9px] uppercase tracking-wider text-oyf-text-dark/40 font-bold block pl-1 font-mono">My Cohorts Channels</span>
                <div className="space-y-1">
                  {subCategoryChannels.map((chan) => (
                    <button 
                      key={chan}
                      onClick={() => setSelectedTarget(chan)}
                      className={`w-full p-2.5 rounded-xl text-left text-xs font-semibold flex items-center justify-between border cursor-pointer ${selectedTarget === chan ? 'bg-oyf-purple/5 border-oyf-purple/20 text-oyf-purple' : 'bg-transparent border-transparent text-neutral-800'}`}
                    >
                      <span className="flex items-center gap-2">
                        <Hash className="w-3.5 h-3.5 text-oyf-text-dark/40 inline-block" /> {chan}
                      </span>
                      {selectedTarget === chan && <ChevronRight className="w-3.5 h-3.5 text-oyf-purple shrink-0 animate-pulse" />}
                    </button>
                  ))}
                </div>
              </div>

              {/* Country Groups */}
              <div className="space-y-2">
                <span className="text-[9px] uppercase tracking-wider text-oyf-text-dark/40 font-bold block pl-1 font-mono">Country Group chats</span>
                <div className="space-y-1">
                  {countryChannels.map((countryName) => (
                    <button 
                      key={countryName}
                      onClick={() => setSelectedTarget(countryName)}
                      className={`w-full p-2.5 rounded-xl text-left text-xs font-semibold flex items-center justify-between border cursor-pointer ${selectedTarget === countryName ? 'bg-oyf-orange/5 border-oyf-orange/20 text-oyf-orange' : 'bg-transparent border-transparent text-neutral-800'}`}
                    >
                      <span className="flex items-center gap-2">
                        <Globe className="w-3.5 h-3.5 text-oyf-text-dark/40 inline-block" /> {countryName}
                      </span>
                      {selectedTarget === countryName && <ChevronRight className="w-3.5 h-3.5 text-oyf-orange shrink-0 animate-pulse" />}
                    </button>
                  ))}
                </div>
              </div>

            </div>
          ) : (
            <div className="space-y-2">
              <span className="text-[9px] uppercase tracking-wider text-oyf-text-dark/40 font-bold block pl-1 font-mono">Approved Connected DMs</span>
              {connectedPartners.length === 0 ? (
                <div className="text-center py-10 border border-dashed border-oyf-heritage/10 rounded-2xl p-4 space-y-2.5">
                  <p className="text-[11px] text-oyf-text-dark/50">You haven't approved any connection loops yet. DMs unlock immediately upon mutual connection approval!</p>
                  <button onClick={() => setActiveTab("directory")} className="px-3.5 py-1.5 bg-oyf-purple text-white text-[10px] font-bold rounded-lg uppercase cursor-pointer">Find Connected peers</button>
                </div>
              ) : (
                <div className="space-y-1">
                  {connectedPartners.map((partner) => (
                    <button 
                      key={partner.id}
                      onClick={() => setSelectedTarget(partner.id)}
                      className={`w-full p-2.5 rounded-xl text-left text-xs font-semibold flex items-center gap-2.5 border cursor-pointer ${selectedTarget === partner.id ? 'bg-oyf-purple/5 border-oyf-purple/20 text-oyf-purple' : 'bg-transparent border-transparent text-neutral-800'}`}
                    >
                      <img 
                        src={partner.profilePhoto} 
                        alt={partner.fullName} 
                        className="w-8 h-8 rounded-lg object-cover border border-oyf-orange/20 shrink-0"
                        referrerPolicy="no-referrer"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="font-bold truncate leading-tight uppercase font-display text-[11px]">{partner.fullName}</p>
                        <p className="text-[9px] text-oyf-text-dark/50 truncate mt-0.5">🌍 {partner.country} • {partner.userType}</p>
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Right Column: Active Conversation Feed Window */}
      <div className="flex-1 bg-white rounded-3xl border border-oyf-heritage/5 shadow-sm overflow-hidden flex flex-col h-full">
        {selectedTarget ? (
          <>
            {/* Header conversation bar */}
            <div className="px-5 py-4.5 bg-gradient-to-r from-white to-oyf-cream/35 border-b border-oyf-heritage/5 flex justify-between items-center shrink-0">
              <div className="min-w-0 flex items-center gap-3">
                {selectedCategory === 'group' ? (
                  <div className="bg-oyf-heritage text-oyf-cream p-2.5 rounded-xl border border-oyf-orange/15 shadow-sm">
                    <Globe className="w-5 h-5 text-oyf-orange" />
                  </div>
                ) : (
                  <img 
                    src={profiles.find(p => p.id === selectedTarget)?.profilePhoto} 
                    alt="user" 
                    className="w-10 h-10 rounded-xl object-cover border border-oyf-orange/25 shadow-sm"
                    referrerPolicy="no-referrer"
                  />
                )}
                <div className="min-w-0">
                  <h3 className="font-display font-extrabold text-sm md:text-base text-neutral-800 uppercase tracking-tight leading-tight">
                    {selectedCategory === 'group' ? `# Room: ${selectedTarget}` : profiles.find(p => p.id === selectedTarget)?.fullName}
                  </h3>
                  <p className="text-[10px] text-oyf-text-dark/50 truncate font-mono">
                    {selectedCategory === 'group' ? 'Open floor consensus channel' : `${profiles.find(p => p.id === selectedTarget)?.position} • ${profiles.find(p => p.id === selectedTarget)?.organization}`}
                  </p>
                </div>
              </div>

              {/* Status details */}
              <div className="flex items-center gap-1 bg-green-50 px-2.5 py-1 border border-green-150/10 rounded-full shrink-0 animate-pulse">
                <span className="w-2 h-2 rounded-full bg-green-500 block"></span>
                <span className="text-[9px] font-black uppercase text-green-700 tracking-wider">SECURE UPDATES</span>
              </div>
            </div>

            {/* Conversation Core Flow Area */}
            <div className="flex-1 overflow-y-auto p-5 space-y-4">
              
              {/* Pinned / Secretariat Broadcast Sticky Info inside the active channel */}
              {selectedCategory === 'group' && selectedTarget === "Delegates" && (
                <div className="bg-oyf-burgundy/10 border-l-4 border-oyf-burgundy/60 p-3 rounded-r-xl space-y-1 mb-4 flex gap-2.5">
                  <Pin className="w-4 h-4 text-oyf-burgundy mt-0.5" />
                  <div className="text-xs">
                    <p className="font-bold text-oyf-burgundy">Secretariat Pin Reminder</p>
                    <p className="text-oyf-text-dark/80 italic mt-0.5 leading-relaxed">Safety briefings and Accra transport maps are actively synced. Consult Policy Labs on Aspiration resolutions.</p>
                  </div>
                </div>
              )}

              {activeMessages.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center text-oyf-text-dark/45 space-y-2 py-12">
                  <Smile className="w-8 h-8 text-neutral-300 animate-pulse" />
                  <p className="text-xs">Ready to innovate for sovereignty? Leave the very first message here!</p>
                </div>
              ) : (
                activeMessages.map((msg) => {
                  const isOwn = msg.senderId === currentUser.id;
                  return (
                    <div 
                      key={msg.id} 
                      className={`flex gap-3 max-w-[85%] ${isOwn ? 'ml-auto flex-row-reverse' : 'mr-auto'}`}
                    >
                      {!isOwn && (
                        <div className="shrink-0 mt-0.5">
                          {msg.senderPhoto ? (
                            <img src={msg.senderPhoto} alt="photo" className="w-8 h-8 rounded-lg object-cover border border-oyf-orange/10" referrerPolicy="no-referrer" />
                          ) : (
                            <div className="w-8 h-8 rounded-lg bg-oyf-cream text-oyf-heritage font-bold flex items-center justify-center text-[10px]">
                              {msg.senderName.slice(0, 2).toUpperCase()}
                            </div>
                          )}
                        </div>
                      )}

                      <div className="space-y-1 flex-1 min-w-0">
                        {/* Meta sender name */}
                        <div className={`flex items-baseline gap-1.5 ${isOwn ? 'justify-end' : 'justify-start'}`}>
                          <span className="text-[10px] font-bold text-oyf-heritage uppercase tracking-tight">{msg.senderName}</span>
                          <span className="text-[8px] text-oyf-text-dark/45">
                            {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </span>
                        </div>

                        {/* Content text box */}
                        <div className={`p-3.5 rounded-2xl shadow-xs text-xs relative group border ${
                          isOwn 
                          ? 'bg-neutral-900 border-neutral-900 text-white rounded-tr-none' 
                          : 'bg-oyf-cream/30 border-oyf-orange/10 text-neutral-800 rounded-tl-none'
                        }`}>
                          <p className="leading-relaxed leading-sans break-words">{msg.content}</p>

                          {/* Built-in reactions display bubble */}
                          {msg.reactions && msg.reactions.length > 0 && (
                            <div className="flex gap-1 mt-1.5 flex-wrap">
                              {Array.from(new Set(msg.reactions.map(r => r.emoji as string))).map((emoji, eIdx) => {
                                const emojiStr = emoji as string;
                                const count = msg.reactions.filter(r => r.emoji === emojiStr).length;
                                return (
                                  <button 
                                    key={eIdx}
                                    onClick={() => handleAddReaction(msg.id, emojiStr)}
                                    className="px-1.5 py-0.5 bg-white/20 hover:bg-white/35 rounded-md text-[9px] font-sans flex items-center gap-1 border border-white/10"
                                  >
                                    <span>{emojiStr}</span>
                                    <span>{count}</span>
                                  </button>
                                );
                              })}
                            </div>
                          )}

                          {/* Hover micro emoji board */}
                          <div className={`hidden group-hover:flex gap-1.5 absolute -bottom-5.5 bg-white border border-oyf-heritage/10 p-1.5 rounded-xl shadow-md z-10 ${isOwn ? 'right-0' : 'left-0'}`}>
                            {["👍", "❤️", "🔥", "🙌"].map((emoji) => (
                              <button 
                                key={emoji}
                                onClick={() => handleAddReaction(msg.id, emoji)}
                                className="hover:scale-135 text-xs transition-transform cursor-pointer"
                              >
                                {emoji}
                              </button>
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
              <div ref={chatEndRef} />
            </div>

            {/* Message input bar */}
            <form onSubmit={handleSendMessage} className="p-4 bg-white border-t border-oyf-heritage/5 flex items-center gap-2 md:gap-3 shrink-0">
              <input 
                type="text" 
                placeholder="Secure message..."
                value={typedText}
                onChange={(e) => setTypedText(e.target.value)}
                className="flex-1 bg-oyf-cream/30 border border-oyf-heritage/10 text-xs md:text-sm p-3.5 rounded-2xl focus:outline-none text-neutral-800 focus:border-oyf-orange/40"
              />
              <button 
                type="submit"
                className="p-3 bg-oyf-orange hover:bg-neutral-850 text-white rounded-2xl cursor-pointer shadow-sm shrink-0"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </>
        ) : (
          <div className="h-full flex flex-col items-center justify-center text-center p-6 space-y-2">
            <User className="w-10 h-10 text-neutral-300" />
            <p className="text-sm font-semibold">Select a community room or Direct message path.</p>
          </div>
        )}
      </div>

    </div>
  );
}
