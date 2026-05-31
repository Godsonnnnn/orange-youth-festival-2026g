import React, { useState, useEffect } from "react";
import { useApp } from "../context/AppContext";
import { motion, AnimatePresence } from "motion/react";
import { Calendar, Clock, MapPin, Search as SearchIcon, Bookmark, BookmarkCheck, ArrowRight, User, Star } from "lucide-react";
import { Session } from "../types";

export default function Schedule({ setActiveTab }: { setActiveTab: (tab: string) => void }) {
  const { sessions, loadSessions, currentUser } = useApp();
  
  const [selectedDay, setSelectedDay] = useState(1);
  const [selectedCategory, setSelectedCategory] = useState("");
  const [programSearch, setProgramSearch] = useState("");
  const [bookmarkedIds, setBookmarkedIds] = useState<string[]>(() => {
    const saved = localStorage.getItem("oyf_bookmarks");
    return saved ? JSON.parse(saved) : [];
  });
  const [showBookmarksOnly, setShowBookmarksOnly] = useState(false);

  // Load programs on selection
  useEffect(() => {
    loadSessions(selectedDay, selectedCategory);
  }, [selectedDay, selectedCategory]);

  const toggleBookmark = (sessionId: string) => {
    let updated = [...bookmarkedIds];
    if (updated.includes(sessionId)) {
      updated = updated.filter(id => id !== sessionId);
    } else {
      updated.push(sessionId);
    }
    setBookmarkedIds(updated);
    localStorage.setItem("oyf_bookmarks", JSON.stringify(updated));
  };

  const daysLabel = [
    { title: "Day 1", desc: "Aug 19", index: 1 },
    { title: "Day 2", desc: "Aug 20", index: 2 },
    { title: "Day 3", desc: "Aug 21", index: 3 },
    { title: "Day 4", desc: "Aug 22", index: 4 },
    { title: "Day 5", desc: "Aug 23", index: 5 }
  ];

  const tracks = ["Policy Labs", "Plenary Forum", "Gala & Culture", "Innovation Showcase", "Investor Roundtable", "Closing Ceremony"];

  // Search filter
  const displayedSessions = sessions.filter(s => {
    const query = programSearch.toLowerCase();
    const matchesSearch = s.title.toLowerCase().includes(query) || 
                          s.description.toLowerCase().includes(query) || 
                          s.venue.toLowerCase().includes(query) ||
                          s.speakerNames.some(sn => sn.toLowerCase().includes(query));
    
    if (showBookmarksOnly) {
      return matchesSearch && bookmarkedIds.includes(s.id);
    }
    return matchesSearch;
  });

  return (
    <div className="max-w-5xl mx-auto px-4 py-3 space-y-6">
      
      {/* Dynamic Header & Day Track select */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-gradient-to-r from-oyf-heritage to-neutral-900 rounded-3xl p-6 shadow-xl text-white">
        <div className="space-y-1.5 flex-1">
          <span className="text-[9px] uppercase tracking-wider text-oyf-orange font-bold font-mono">VVU Campus Accra</span>
          <h2 className="font-display font-bold text-lg md:text-xl text-oyf-cream uppercase">Symposium Agenda & Day Tracks</h2>
          <p className="text-xs text-white/75 leading-relaxed">
            August 19 – 23, 2026. Review comprehensive panel discussions, investor forums, hackathon trials and bookmark slots directly.
          </p>
        </div>

        {/* Toggle personal bookmark feed button */}
        <button 
          onClick={() => setShowBookmarksOnly(!showBookmarksOnly)}
          className={`px-5 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider cursor-pointer shadow-sm flex items-center gap-2 border ${
            showBookmarksOnly 
            ? 'bg-oyf-orange border-oyf-orange text-white' 
            : 'bg-white/10 hover:bg-white/20 border-white/10 text-white'
          }`}
        >
          {showBookmarksOnly ? <Star className="w-4 h-4 fill-white" /> : <Bookmark className="w-4 h-4" />}
          {showBookmarksOnly ? "Show All Tracks" : "My Personal Schedule"}
        </button>
      </div>

      {/* Days Grid Selection Horizontal list */}
      {!showBookmarksOnly && (
        <div className="grid grid-cols-5 gap-2.5">
          {daysLabel.map((day) => (
            <button
              key={day.index}
              onClick={() => setSelectedDay(day.index)}
              className={`p-3 md:p-4 rounded-2xl border text-center transition-all cursor-pointer ${
                selectedDay === day.index 
                ? 'bg-oyf-heritage border-oyf-heritage text-oyf-cream shadow-md scale-102 font-bold' 
                : 'bg-white border-oyf-heritage/5 text-neutral-800 hover:bg-oyf-cream/25'
              }`}
            >
              <h3 className="font-display text-xs md:text-sm">{day.title}</h3>
              <p className="text-[10px] md:text-[11px] opacity-70 mt-0.5">{day.desc}</p>
            </button>
          ))}
        </div>
      )}

      {/* Search and Track Filter Bar */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3 bg-white p-3.5 rounded-2xl border border-oyf-heritage/5 shadow-xs">
        {/* Search bar inside program */}
        <div className="flex items-center gap-2.5 bg-oyf-cream/35 px-3 py-2 rounded-xl border border-oyf-orange/10 md:col-span-2">
          <SearchIcon className="w-4 h-4 text-oyf-heritage/50" />
          <input 
            type="text" 
            placeholder="Search panels, topics, venues or speakers..."
            value={programSearch}
            onChange={(e) => setProgramSearch(e.target.value)}
            className="bg-transparent focus:outline-none text-xs w-full text-neutral-800 font-medium"
          />
        </div>

        {/* Categories selector */}
        <select
          value={selectedCategory}
          onChange={(e) => setSelectedCategory(e.target.value)}
          className="p-2 bg-oyf-cream/35 border border-oyf-orange/10 rounded-xl focus:outline-none text-xs text-neutral-800 font-semibold"
        >
          <option value="">All Tracks Categories</option>
          {tracks.map(t => (
            <option key={t} value={t}>{t}</option>
          ))}
        </select>
      </div>

      {/* Session Flow Cards Feed */}
      <div className="space-y-4">
        {displayedSessions.length === 0 ? (
          <div className="bg-white rounded-3xl p-12 text-center text-oyf-text-dark/45 space-y-2 border border-oyf-heritage/5">
            <p className="text-sm">No scheduled events found corresponding to active parameters.</p>
            {showBookmarksOnly && (
              <p className="text-xs">Start bookmarks inside general Day Tracks and review lists here!</p>
            )}
          </div>
        ) : (
          displayedSessions.map((session) => {
            const isBookmarked = bookmarkedIds.includes(session.id);
            return (
              <motion.div
                key={session.id}
                layout
                className="bg-white rounded-2xl p-5 md:p-6 border border-oyf-heritage/5 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-5 relative overflow-hidden"
              >
                {/* Visual indicator lines */}
                {session.isNow && <div className="absolute left-0 top-0 bottom-0 w-1.5 bg-oyf-burgundy animate-pulse"></div>}
                {session.isNext && <div className="absolute left-0 top-0 bottom-0 w-1.5 bg-oyf-purple"></div>}

                <div className="space-y-3 flex-1 min-w-0 md:pr-4">
                  
                  {/* Status header tags */}
                  <div className="flex flex-wrap items-center gap-2">
                    {session.isNow && (
                      <span className="bg-oyf-burgundy text-white text-[8px] md:text-[9px] uppercase tracking-wider font-black px-2 py-0.5 rounded-md animate-pulse">
                        NOW HAPPENING
                      </span>
                    )}
                    {session.isNext && (
                      <span className="bg-oyf-purple/10 text-oyf-purple text-[8px] md:text-[9px] uppercase tracking-wider font-bold px-2 py-0.5 rounded-md">
                        NEXT IN GROUP
                      </span>
                    )}

                    <span className="bg-oyf-orange/10 text-oyf-orange text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md font-sans">
                      {session.category}
                    </span>

                    <span className="text-[10px] text-oyf-text-dark/50 font-mono flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5 text-oyf-heritage" /> {session.time} • ({session.duration})
                    </span>
                  </div>

                  {/* Core Program text */}
                  <div className="space-y-1">
                    <h3 className="font-display font-extrabold text-sm md:text-base text-oyf-heritage leading-snug uppercase tracking-tight">
                      {session.title}
                    </h3>
                    <p className="text-xs text-oyf-text-dark/75 leading-relaxed font-sans">{session.description}</p>
                  </div>

                  {/* Speakers profile sync details representation */}
                  <div className="flex flex-wrap items-center gap-4 text-xs">
                    <div className="flex items-center gap-1 text-oyf-text-dark/50">
                      <MapPin className="w-3.5 h-3.5 text-oyf-orange shrink-0" />
                      <span className="font-semibold">{session.venue}</span>
                    </div>

                    <div className="flex items-center gap-1">
                      <User className="w-3.5 h-3.5 text-oyf-purple inline shrink-0" />
                      <span className="text-neutral-500">Co-led by</span>
                      <span className="font-bold text-neutral-800 line-clamp-1">{session.speakerNames.join(" & ")}</span>
                    </div>
                  </div>
                </div>

                {/* Right side check bookmarks panel */}
                <div className="md:border-l md:border-oyf-heritage/10 md:pl-5 flex md:flex-col items-center justify-between gap-2 shrink-0 md:min-w-[120px]">
                  <span className="text-[9px] uppercase font-mono text-oyf-text-dark/40 hidden md:block">Accra Slot</span>
                  
                  <button
                    onClick={() => toggleBookmark(session.id)}
                    className={`py-2 px-4 rounded-xl text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 cursor-pointer shadow-xs transition-colors ${
                      isBookmarked 
                      ? 'bg-neutral-900 border-neutral-900 hover:bg-neutral-850 text-white' 
                      : 'border border-oyf-heritage/15 text-oyf-heritage hover:bg-oyf-cream/30'
                    }`}
                  >
                    {isBookmarked ? <BookmarkCheck className="w-4 h-4 text-oyf-golden fill-oyf-golden" /> : <Bookmark className="w-4 h-4" />}
                    {isBookmarked ? "Bookmarked" : "Add Track"}
                  </button>
                </div>
              </motion.div>
            );
          })
        )}
      </div>

    </div>
  );
}
