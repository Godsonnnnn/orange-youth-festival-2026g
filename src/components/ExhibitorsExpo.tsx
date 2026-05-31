import React, { useState, useEffect } from "react";
import { useApp } from "../context/AppContext";
import { motion, AnimatePresence } from "motion/react";
import { Store, Globe, Presentation, FileText, Star, StarOff, Calendar, Send, Video, MessageSquare, CheckCircle, ChevronRight, User } from "lucide-react";
import { Exhibitor } from "../types";

export default function ExhibitorsExpo({ setActiveTab }: { setActiveTab: (tab: string) => void }) {
  const { exhibitors, submitExhibitorReview, requestExhibitorMeeting, currentUser } = useApp();
  
  const [activeExhibitorId, setActiveExhibitorId] = useState("");
  const [typedComment, setTypedComment] = useState("");
  const [typedRating, setTypedRating] = useState(5);
  
  const [selectedSlot, setSelectedSlot] = useState("Aug 20, 10:00 AM");
  const [typedMeetingTitle, setTypedMeetingTitle] = useState("");
  const [meetingSuccess, setMeetingSuccess] = useState(false);

  // Set default selection
  useEffect(() => {
    if (exhibitors.length > 0 && !activeExhibitorId) {
      setActiveExhibitorId(exhibitors[0].id);
    }
  }, [exhibitors]);

  const activeExhibitor = exhibitors.find(e => e.id === activeExhibitorId);

  const handleReviewSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!typedComment.trim() || !currentUser) return;
    submitExhibitorReview(activeExhibitorId, typedRating, typedComment.trim());
    setTypedComment("");
    setTypedRating(5);
  };

  const handleBookMeeting = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) return;
    requestExhibitorMeeting(activeExhibitorId, selectedSlot, typedMeetingTitle.trim());
    setTypedMeetingTitle("");
    setMeetingSuccess(true);
    setTimeout(() => setMeetingSuccess(false), 3500);
  };

  const slotsAvailable = [
    "Aug 20, 10:00 AM",
    "Aug 20, 11:30 AM",
    "Aug 20, 03:00 PM",
    "Aug 21, 09:30 AM",
    "Aug 21, 02:00 PM",
    "Aug 22, 11:00 AM"
  ];

  return (
    <div className="max-w-6xl mx-auto px-4 py-3 space-y-6">
      
      {/* Banner info */}
      <div className="bg-oyf-heritage text-oyf-cream p-7 rounded-3xl shadow-xl space-y-2 border border-oyf-orange/20 relative overflow-hidden">
        <div className="absolute right-0 bottom-0 pointer-events-none opacity-5 pr-2 font-black text-9xl">EXPO</div>
        <span className="bg-oyf-orange text-white px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider">
          Digital Exhibition Hall Corridor
        </span>
        <h2 className="font-display font-semibold text-lg md:text-xl uppercase mt-1">Sovereign Innovation Showcase</h2>
        <p className="text-xs text-oyf-cream/80 leading-relaxed max-w-2xl font-sans">
          Connect with elite, youth-led African Youth Community startups establishing self-reliance inside AgriTech, fintech barter ledgers, biochar waste recycling, and solar components.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">

        {/* Left Column: List of Booths */}
        <div className="space-y-2.5 lg:col-span-1">
          <span className="text-[9px] uppercase tracking-wider text-oyf-text-dark/40 font-bold block pl-1 font-mono">Booths Corridor</span>
          <div className="space-y-1.5">
            {exhibitors.map((exh) => {
              const isActive = exh.id === activeExhibitorId;
              return (
                <button
                  key={exh.id}
                  onClick={() => setActiveExhibitorId(exh.id)}
                  className={`w-full p-4 rounded-2xl text-left border flex items-center justify-between cursor-pointer transition-all ${
                    isActive 
                    ? 'bg-white border-oyf-heritage/10 shadow-xs scale-102 font-bold' 
                    : 'bg-white/40 border-transparent hover:bg-white/60'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <img src={exh.logo} alt={exh.startupName} className="w-10 h-10 rounded-xl object-cover border border-oyf-orange/15 shadow-sm" />
                    <div className="min-w-0">
                      <h4 className="font-display font-extrabold text-xs text-neutral-800 uppercase block truncate">{exh.startupName}</h4>
                      <div className="flex items-center gap-1 text-[9px] text-oyf-text-dark/45 font-mono mt-0.5">
                        <span>🌍 {exh.country}</span>
                        <span>•</span>
                        <span className="flex items-center gap-0.5 text-oyf-golden">★ {exh.rating || 5.0}</span>
                      </div>
                    </div>
                  </div>
                  <ChevronRight className={`w-4 h-4 text-oyf-heritage shrink-0 transition-transform ${isActive ? 'rotate-90' : ''}`} />
                </button>
              );
            })}
          </div>
        </div>

        {/* Right Columns: Booth detailed information */}
        <div className="lg:col-span-3 space-y-6">
          <AnimatePresence mode="wait">
            {activeExhibitor && (
              <motion.div 
                key={activeExhibitorId}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="grid grid-cols-1 md:grid-cols-3 gap-6"
              >
                {/* Booth Specs & description panel (col-span-2) */}
                <div className="md:col-span-2 space-y-6">
                  <div className="bg-white rounded-3xl p-6 md:p-7 border border-oyf-heritage/5 shadow-sm space-y-5">
                    
                    {/* Startup Header info */}
                    <div className="flex items-center gap-4.5 justify-between">
                      <div className="flex items-center gap-4.5 min-w-0">
                        <img src={activeExhibitor.logo} alt={activeExhibitor.startupName} className="w-14 h-14 rounded-2xl object-cover border border-oyf-orange/20 shadow-xs" />
                        <div className="min-w-0">
                          <h3 className="font-display font-black text-sm md:text-base text-oyf-heritage uppercase">{activeExhibitor.startupName}</h3>
                          <p className="text-[10px] text-oyf-text-dark/45 uppercase font-mono mt-0.5">🌍 {activeExhibitor.country} • Lead: {activeExhibitor.founder}</p>
                        </div>
                      </div>
                      
                      <div className="bg-oyf-golden/10 p-2 rounded-xl text-center shadow-2xs">
                        <span className="text-[10px] font-bold text-oyf-heritage block uppercase">Avg Rating</span>
                        <span className="text-sm font-black text-oyf-orange flex items-center justify-center gap-0.5">★ {activeExhibitor.rating}</span>
                      </div>
                    </div>

                    {/* Startup details description */}
                    <div className="space-y-2">
                      <span className="text-[10px] uppercase font-bold tracking-wider text-oyf-text-dark/40 font-mono block">Startup Synopsis</span>
                      <p className="text-xs text-neutral-800 leading-relaxed font-sans bg-oyf-cream/35 p-4 rounded-xl border border-oyf-orange/5 italic">
                        "{activeExhibitor.description}"
                      </p>
                    </div>

                    {/* Links to outside materials */}
                    <div className="flex flex-wrap gap-2 pt-1 border-t border-oyf-heritage/5">
                      {activeExhibitor.website && (
                        <a 
                          href={activeExhibitor.website} 
                          target="_blank" 
                          rel="noreferrer"
                          className="bg-neutral-50 hover:bg-neutral-100 p-2 px-3 rounded-xl border border-oyf-heritage/10 text-[10px] font-bold font-sans text-neutral-800 flex items-center gap-1.5 transition-colors"
                        >
                          <Globe className="w-3.5 h-3.5 text-oyf-orange" /> Visit Website
                        </a>
                      )}
                      
                      <a 
                        href="#pitchdeck" 
                        onClick={(e) => { e.preventDefault(); alert("Pitch Deck Download simulated securely for active delegator catalog."); }}
                        className="bg-neutral-50 hover:bg-neutral-100 p-2 px-3 rounded-xl border border-oyf-heritage/10 text-[10px] font-bold font-sans text-neutral-800 flex items-center gap-1.5 transition-colors"
                      >
                        <FileText className="w-3.5 h-3.5 text-oyf-burgundy" /> Pitch Deck PDF
                      </a>
                    </div>
                  </div>

                  {/* Surveys ratings list & comments reviews feed */}
                  <div className="space-y-4">
                    <h4 className="font-display font-medium text-xs tracking-wider uppercase text-oyf-heritage flex items-center gap-1.5">
                      <MessageSquare className="w-4 h-4 text-oyf-orange" /> Delegate reviews
                    </h4>

                    {/* Review submit forms */}
                    {currentUser && (
                      <form onSubmit={handleReviewSubmit} className="bg-white p-4.5 rounded-2xl border border-oyf-heritage/5 shadow-sm space-y-4">
                        <div className="flex items-center justify-between">
                          <label className="text-[10px] uppercase font-bold text-oyf-text-dark/50 p-1">Rate active prototype</label>
                          <div className="flex gap-1 border border-oyf-orange/15 rounded-lg p-1 bg-oyf-cream/20">
                            {[1, 2, 3, 4, 5].map((val) => (
                              <button 
                                key={val}
                                type="button"
                                onClick={() => setTypedRating(val)}
                                className="focus:outline-none transition-transform hover:scale-130 cursor-pointer"
                              >
                                <Star className={`w-4 h-4 ${val <= typedRating ? 'fill-oyf-golden text-oyf-golden' : 'text-neutral-300'}`} />
                              </button>
                            ))}
                          </div>
                        </div>

                        <div className="flex gap-2">
                          <input 
                            type="text" 
                            placeholder="Add evaluation comments, reviews or support suggestions..."
                            value={typedComment}
                            required
                            onChange={(e) => setTypedComment(e.target.value)}
                            className="flex-1 bg-neutral-50 border border-neutral-200 text-xs p-3.5 rounded-xl text-neutral-800 focus:outline-none focus:border-oyf-orange/45 font-medium"
                          />
                          <button 
                            type="submit"
                            className="p-3.5 bg-oyf-orange hover:bg-neutral-850 text-white font-bold rounded-xl shadow-xs cursor-pointer inline-flex items-center"
                          >
                            <Send className="w-4 h-4" />
                          </button>
                        </div>
                      </form>
                    )}

                    {/* Reviews List details */}
                    <div className="space-y-3">
                      {activeExhibitor.reviews && activeExhibitor.reviews.length > 0 ? (
                        activeExhibitor.reviews.map((rev: any, idx: number) => (
                          <div key={idx} className="bg-white p-4 rounded-2xl border border-oyf-heritage/5 shadow-xs space-y-2 flex flex-col justify-between">
                            <div className="flex items-center gap-2 justify-between">
                              <div className="flex items-center gap-1.5 min-w-0">
                                <div className="bg-oyf-cream text-oyf-heritage font-mono text-[9px] font-bold p-1 px-2 rounded-lg truncate uppercase">
                                  {rev.userName.slice(0, 1).toUpperCase()}
                                </div>
                                <div className="min-w-0">
                                  <p className="text-xs font-bold text-neutral-800 leading-none truncate uppercase tracking-tight">{rev.userName}</p>
                                </div>
                              </div>
                              <span className="text-[10px] text-oyf-golden font-bold shrink-0">{"★".repeat(rev.rating)}</span>
                            </div>
                            <p className="text-xs text-neutral-700 italic border-l-2 border-oyf-orange/20 pl-3 leading-relaxed mt-1 font-sans">
                              "{rev.comment}"
                            </p>
                          </div>
                        ))
                      ) : (
                        <p className="text-xs text-oyf-text-dark/50 italic py-6 text-center">No catalog evaluations posted yet.</p>
                      )}
                    </div>
                  </div>
                </div>

                {/* Left Side: Scheduled Meeting reservations (col-span-1) */}
                <div className="space-y-4 max-w-sm">
                  <h4 className="font-display font-medium text-xs tracking-wider uppercase text-oyf-heritage flex items-center gap-1.5">
                    <Calendar className="w-4 h-4 text-oyf-purple" /> Request secure slots
                  </h4>

                  <div className="bg-white p-5 rounded-3xl border border-oyf-heritage/5 shadow-sm space-y-4">
                    
                    {meetingSuccess ? (
                      <motion.div 
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="p-5 bg-green-50 rounded-2xl border border-green-150 text-center space-y-2"
                      >
                        <CheckCircle className="w-8 h-8 text-green-600 mx-auto" />
                        <h4 className="font-bold text-xs text-green-800 uppercase tracking-wide">Reservation Sent!</h4>
                        <p className="text-[10px] text-green-700">The startup founders can accept your request via the admin mixers panels.</p>
                      </motion.div>
                    ) : (
                      <form onSubmit={handleBookMeeting} className="space-y-4.5">
                        <p className="text-[11px] text-oyf-text-dark/50 leading-relaxed">
                          Request an on-site structural roundtable with startup leaders at the VVU Sports Complex.
                        </p>

                        <div className="space-y-1">
                          <label className="text-[9px] uppercase tracking-wider text-oyf-text-dark/40 font-bold block pl-1">Choose slot</label>
                          <select
                            value={selectedSlot}
                            onChange={(e) => setSelectedSlot(e.target.value)}
                            className="w-full p-2.5 bg-neutral-50 border border-neutral-200 text-xs text-neutral-850 font-bold rounded-xl focus:outline-none"
                          >
                            {slotsAvailable.map(s => (
                              <option key={s} value={s}>{s}</option>
                            ))}
                          </select>
                        </div>

                        <div className="space-y-1">
                          <label className="text-[9px] uppercase tracking-wider text-oyf-text-dark/40 font-bold block pl-1">Sync Subject</label>
                          <input 
                            type="text"
                            placeholder="e.g. Seed investment, Agritech expansion"
                            value={typedMeetingTitle}
                            required
                            onChange={(e) => setTypedMeetingTitle(e.target.value)}
                            className="w-full p-2.5 bg-neutral-50 border border-neutral-200 text-xs text-neutral-850 font-bold rounded-xl focus:outline-none"
                          />
                        </div>

                        <button 
                          type="submit"
                          className="w-full py-2.5 bg-oyf-purple hover:bg-neutral-850 text-white text-xs font-bold uppercase rounded-xl tracking-wider cursor-pointer"
                        >
                          Book Meeting
                        </button>
                      </form>
                    )}

                    {/* Show already Booked list */}
                    {activeExhibitor.meetingRequests && activeExhibitor.meetingRequests.length > 0 && (
                      <div className="space-y-2.5 pt-3 border-t border-oyf-heritage/5">
                        <span className="text-[9px] uppercase text-oyf-text-dark/40 font-bold block pl-1">Scheduled reservations</span>
                        <div className="space-y-1.5">
                          {activeExhibitor.meetingRequests.map((meet: any) => (
                            <div key={meet.id} className="p-2.5 bg-oyf-cream/35 rounded-xl border border-oyf-orange/10 space-y-1">
                              <p className="text-[10px] font-bold text-oyf-heritage leading-none truncate">{meet.title}</p>
                              <div className="flex items-center justify-between text-[8px] font-semibold text-oyf-text-dark/50">
                                <span>🕛 {meet.slot}</span>
                                <span className="uppercase text-oyf-orange">{meet.status}</span>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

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
