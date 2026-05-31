import React, { useState, useEffect } from "react";
import { useApp } from "../context/AppContext";
import { motion } from "motion/react";
import { 
  Search, 
  MapPin, 
  Briefcase, 
  Filter, 
  MessageSquare, 
  UserCheck, 
  Plus, 
  Check, 
  Loader2, 
  Sparkles, 
  Smile, 
  RefreshCw, 
  Star,
  ShieldAlert, 
  Mail, 
  Phone, 
  Linkedin, 
  ExternalLink, 
  LockKeyhole,
  Lock,
  Globe
} from "lucide-react";
import { UserProfile, Connection } from "../types";

export default function Directory({ setActiveTab }: { setActiveTab: (tab: string) => void }) {
  const { 
    currentUser, 
    profiles, 
    connections, 
    sendConnectionRequest, 
    respondConnectionRequest, 
    loadProfiles, 
    runSmartMatching, 
    matches, 
    isMatchingLoading,
    blockUser
  } = useApp();

  const [search, setSearch] = useState("");
  const [country, setCountry] = useState("");
  const [userType, setUserType] = useState("");
  const [skill, setSkill] = useState("");
  const [interest, setInterest] = useState("");
  
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [blockingTargetId, setBlockingTargetId] = useState<string | null>(null);
  const [isBlockingLoading, setIsBlockingLoading] = useState(false);

  // Search trigger on filters changes
  useEffect(() => {
    loadProfiles({ search, country, userType, skill, interest });
  }, [search, country, userType, skill, interest]);

  // Load smart matches automatically if not fetched yet
  useEffect(() => {
    if (currentUser && matches.length === 0) {
      runSmartMatching();
    }
  }, [currentUser]);

  // Match the status of a profile connection
  const getConnectionStatus = (profileId: string) => {
    const found = connections.find(c => 
      (c.senderId === currentUser?.id && c.receiverId === profileId) ||
      (c.senderId === profileId && c.receiverId === currentUser?.id)
    );
    if (!found) return { text: "Connect", status: "none", val: null };
    if (found.status === "connected") return { text: "Connected", status: "connected", val: found };
    if (found.status === "rejected") return { text: "Request Declined", status: "rejected", val: found };
    
    // pending status
    if (found.senderId === currentUser?.id) {
      return { text: "Requested", status: "pending_sent", val: found };
    } else {
      return { text: "Approve Request", status: "pending_received", val: found };
    }
  };

  const countriesList = Array.from(new Set(profiles.map(p => p.country))).filter(Boolean);

  // Filter incoming connection requests for display
  const incomingPending = connections.filter(c => c.receiverId === currentUser?.id && c.status === "pending");

  // Handle blocking dispatch
  const executeBlock = async (targetId: string) => {
    setIsBlockingLoading(true);
    await blockUser(targetId);
    setBlockingTargetId(null);
    setIsBlockingLoading(false);
  };

  return (
    <div className="max-w-5xl mx-auto px-4 py-3 space-y-6">
      
      {/* Pending Invitations Header Notification */}
      {incomingPending.length > 0 && (
        <div className="bg-oyf-purple rounded-3xl p-5 border border-purple-800/10 text-white shadow-md space-y-3.5 animate-fade-in">
          <div className="flex items-center gap-2">
            <span className="p-1 px-2.5 bg-white/20 text-[9px] font-black rounded-lg uppercase tracking-wider">Incoming Requests</span>
            <span className="text-[11px] text-white/80">{incomingPending.length} pending invites</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {incomingPending.map((conn) => {
              const sender = profiles.find(p => p.id === conn.senderId);
              if (!sender) return null;
              return (
                <div key={conn.id} className="bg-white/10 p-3 rounded-2xl flex items-center justify-between gap-4">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <img 
                      src={sender.profilePhoto} 
                      alt={sender.fullName} 
                      className="w-10 h-10 rounded-xl object-cover border border-white/20"
                      referrerPolicy="no-referrer"
                    />
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-oyf-cream leading-tight truncate">{sender.fullName}</p>
                      <p className="text-[10px] text-white/70 truncate">{sender.position} ({sender.country})</p>
                    </div>
                  </div>
                  <div className="flex gap-1.5 shrink-0">
                    <button 
                      onClick={() => respondConnectionRequest(conn.id, "connected")}
                      className="p-1.5 px-3 bg-oyf-golden hover:bg-neutral-850 text-oyf-heritage rounded-lg font-bold uppercase text-[9px] tracking-wide cursor-pointer flex items-center gap-1 transition-colors"
                    >
                      <Check className="w-3 h-3" /> Approve
                    </button>
                    <button 
                      onClick={() => respondConnectionRequest(conn.id, "rejected")}
                      className="p-1.5 bg-white/10 hover:bg-white/20 text-white/80 rounded-lg text-[9px] cursor-pointer transition-colors"
                    >
                      Skip
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Main split: Smart Matches and Delegate Directory */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        
        {/* Left Column: Filter Sidebar */}
        <div className="space-y-4">
          <button 
            onClick={() => setIsFilterOpen(!isFilterOpen)}
            className="w-full lg:hidden py-3 bg-oyf-heritage text-white text-xs font-bold uppercase rounded-xl flex items-center justify-center gap-2 cursor-pointer shadow"
          >
            <Filter className="w-4 h-4" /> Filters {isFilterOpen ? "Close" : "Open"}
          </button>

          <div className={`bg-white rounded-3xl p-5 border border-orange-100 shadow-sm space-y-4 ${isFilterOpen ? 'block' : 'hidden lg:block'}`}>
            <h3 className="font-display font-bold text-sm text-oyf-heritage uppercase flex items-center gap-2 border-b border-neutral-100 pb-2.5">
              <Filter className="w-4 h-4 text-oyf-orange animate-pulse" /> Filter Directory
            </h3>

            {/* Country Selector */}
            <div className="space-y-1">
              <label className="text-[10px] uppercase text-[#7C3602] font-extrabold block pl-1">Country</label>
              <select 
                value={country} 
                onChange={(e) => setCountry(e.target.value)}
                className="w-full p-2.5 text-xs bg-neutral-50 border border-neutral-150 rounded-xl focus:outline-none focus:border-oyf-orange/40 font-bold"
              >
                <option value="">All Countries</option>
                {countriesList.map(c => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>

            {/* Stakeholder Category */}
            <div className="space-y-1">
              <label className="text-[10px] uppercase text-[#7C3602] font-extrabold block pl-1">Role/Stakeholder</label>
              <select 
                value={userType} 
                onChange={(e) => setUserType(e.target.value)}
                className="w-full p-2.5 text-xs bg-neutral-50 border border-neutral-150 rounded-xl focus:outline-none focus:border-oyf-orange/40 font-bold"
              >
                <option value="">All Roles</option>
                <option value="Delegate">Delegate</option>
                <option value="Speaker">Speaker</option>
                <option value="Exhibitor">Exhibitor</option>
                <option value="Investor">Investor</option>
                <option value="Volunteer">Volunteer</option>
                <option value="Organizer">Organizer</option>
              </select>
            </div>

            {/* Specific Skill Filter */}
            <div className="space-y-1">
              <label className="text-[10px] uppercase text-[#7C3602] font-extrabold block pl-1">By Skill Keyword</label>
              <input 
                type="text" 
                placeholder="e.g. Policy, Tech, VC" 
                value={skill}
                onChange={(e) => setSkill(e.target.value)}
                className="w-full p-2.5 text-xs bg-neutral-50 border border-neutral-150 rounded-xl focus:outline-none focus:border-oyf-orange/40 font-semibold text-neutral-800"
              />
            </div>

            {/* Specific Interest Filter */}
            <div className="space-y-1">
              <label className="text-[10px] uppercase text-[#7C3602] font-extrabold block pl-1">By Interest Keyword</label>
              <input 
                type="text" 
                placeholder="e.g. AgriTech, Blue Economy" 
                value={interest}
                onChange={(e) => setInterest(e.target.value)}
                className="w-full p-2.5 text-xs bg-neutral-50 border border-neutral-150 rounded-xl focus:outline-none focus:border-oyf-orange/40 font-semibold text-neutral-800"
              />
            </div>

            <button 
              onClick={() => {
                setCountry("");
                setUserType("");
                setSkill("");
                setInterest("");
              }}
              className="w-full py-2.5 border border-neutral-150 hover:bg-neutral-50 text-[10px] font-black uppercase rounded-lg cursor-pointer transition-colors"
            >
              Reset Filters
            </button>
          </div>

          {/* AI Advisor Card under filters */}
          <div className="bg-gradient-to-br from-[#7D2272] to-[#7C3602] rounded-3xl p-5 text-white shadow-md space-y-4">
            <div className="space-y-1">
              <span className="text-[9px] tracking-wider uppercase bg-white/20 px-2 py-0.5 rounded font-black font-mono">
                Consult AI Assistant
              </span>
              <h4 className="font-display font-bold text-sm text-oyf-cream mt-1">Sovereign Matchmaking</h4>
              <p className="text-[11px] text-white/80 leading-relaxed font-sans">
                Looking for delegates active in specific sectors (AgriTech foundations, Agenda 2063 delegates)? Chat with Gemini Concierge directly.
              </p>
            </div>
            <button 
              onClick={() => setActiveTab("concierge")}
              className="w-full py-2.5 bg-oyf-golden hover:bg-neutral-850 text-oyf-heritage rounded-xl text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-1.5 cursor-pointer shadow-sm text-center transition-all"
            >
              Consult AI Concierge <Sparkles className="w-4 h-4 fill-oyf-golden animate-pulse" />
            </button>
          </div>
        </div>

        {/* Right Columns: Main Search and Discover Lists */}
        <div className="lg:col-span-3 space-y-6">
          
          {/* Top Search bar */}
          <div className="bg-white rounded-3xl p-4 border border-orange-100 shadow-sm flex items-center gap-3">
            <Search className="w-5 h-5 text-[#7C3602]/50 shrink-0" />
            <input 
              type="text" 
              placeholder="Search 1,000+ delegates by name, organization, position, skills, bio..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-transparent text-sm focus:outline-none text-neutral-800 font-medium"
            />
          </div>

          {/* Dynamic AI Gemini matches block */}
          {currentUser && (
            <div className="space-y-3">
              <div className="flex justify-between items-center px-1">
                <h3 className="font-display font-black text-xs tracking-wider uppercase text-oyf-heritage flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-oyf-purple fill-oyf-purple/10" />
                  Gemini-Engineered Smart Matches
                </h3>
                <button 
                  onClick={runSmartMatching} 
                  className="text-[10px] text-[#7D2272] font-black uppercase tracking-wider flex items-center gap-1 cursor-pointer hover:underline"
                >
                  <RefreshCw className="w-3 h-3 text-[#7D2272]" /> Recalculate Matches
                </button>
              </div>

              {isMatchingLoading ? (
                <div className="bg-white rounded-3xl p-6 border border-orange-100 text-center flex flex-col items-center justify-center space-y-2">
                  <Loader2 className="w-7 h-7 text-oyf-purple animate-spin" />
                  <p className="text-xs font-medium text-oyf-text-dark/55 italic animate-pulse">Running semantic evaluations against active profiles...</p>
                </div>
              ) : matches.length === 0 ? (
                <div className="bg-white rounded-3xl p-6 border border-dashed border-orange-205 text-center text-xs text-slate-400">
                  Fill missing skills or interests tags in Profile Settings to unlock semantic AI matching!
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  {matches.slice(0, 3).map((match) => (
                    <div key={match.profile.id} className="bg-gradient-to-tr from-white to-purple-50/20 rounded-2xl p-4 border border-[#7D2272]/20 shadow-xs flex flex-col justify-between space-y-3 relative overflow-hidden">
                      <div className="absolute top-0 right-0 p-2 opacity-5">
                        <Star className="w-10 h-10 fill-[#7D2272] text-[#7D2272]" />
                      </div>
                      <div className="space-y-2.5">
                        <div className="flex items-center gap-2.5">
                          <img 
                            src={match.profile.profilePhoto} 
                            alt={match.profile.fullName} 
                            className="w-10 h-10 rounded-xl object-cover border border-[#7D2272]/15"
                            referrerPolicy="no-referrer"
                          />
                          <div className="min-w-0">
                            <h4 className="font-display font-extrabold text-xs text-neutral-800 leading-tight uppercase truncate">{match.profile.fullName}</h4>
                            <span className="text-[8px] uppercase font-bold font-mono text-oyf-purple bg-purple-50 px-1 py-0.2 rounded mt-0.5 inline-block border border-purple-100">
                              {match.score}% Synergy Match
                            </span>
                          </div>
                        </div>
                        <p className="text-[10px] text-slate-600 italic leading-relaxed bg-[#FDECCE]/20 p-2 rounded-xl border border-orange-100/50 font-sans">
                          "{match.reason}"
                        </p>
                      </div>
                      <div className="pt-1.5 flex justify-between items-center gap-2 border-t border-neutral-105">
                        <div className="min-w-0">
                          <p className="text-[10px] font-bold text-oyf-heritage truncate">
                            {match.profile.hideOrganization ? "Independent Partner" : match.profile.organization}
                          </p>
                          <p className="text-[8px] text-slate-500 truncate font-mono">🌍 {match.profile.country}</p>
                        </div>
                        {(() => {
                          const state = getConnectionStatus(match.profile.id);
                          return (
                            <button 
                              disabled={state.status === "pending_sent"}
                              onClick={() => {
                                if (state.status === "none") {
                                  sendConnectionRequest(match.profile.id);
                                } else if (state.status === "pending_received") {
                                  respondConnectionRequest(state.val?.id, "connected");
                                }
                              }}
                              className={`px-3 py-1.5 text-[8.5px] font-black uppercase tracking-wider rounded-lg border cursor-pointer transition-colors ${
                                state.status === "connected" ? "bg-green-50 text-green-700 border-green-200" :
                                state.status === "pending_sent" ? "bg-gray-100 text-gray-400 border-gray-200 cursor-not-allowed" :
                                "bg-[#7D2272] border-[#7D2272] text-white hover:bg-neutral-850"
                              }`}
                            >
                              {state.text}
                            </button>
                          );
                        })()}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Complete Directory List */}
          <div className="space-y-4">
            <h3 className="font-display font-bold text-xs tracking-wider uppercase text-oyf-heritage px-1">
              General Symposium Roll-Call ({profiles.filter(p => !currentUser || p.id !== currentUser?.id).length} Active Delegates)
            </h3>

            {profiles.length === 0 ? (
              <div className="bg-white rounded-3xl p-12 text-center text-oyf-text-dark/45 space-y-2 border border-orange-100">
                <Smile className="w-10 h-10 text-neutral-300 mx-auto" />
                <p className="text-sm font-bold">No delegate coordinates matches filter state parameters.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {profiles.filter(p => !currentUser || p.id !== currentUser.id).map((prof) => {
                  const state = getConnectionStatus(prof.id);
                  const isConnected = state.status === "connected";

                  // Check individual confidentiality restrictions
                  const emailConcealed = prof.hideEmail && !isConnected;
                  const phoneConcealed = prof.hidePhone && !isConnected;
                  const organizationConcealed = prof.hideOrganization;

                  return (
                    <motion.div 
                      key={prof.id} 
                      className="bg-white rounded-3xl p-5 border border-orange-100 shadow-sm space-y-4 flex flex-col justify-between"
                    >
                      <div className="space-y-4">
                        
                        {/* Profile Header card info */}
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex items-center gap-3">
                            <img 
                              src={prof.profilePhoto} 
                              alt={prof.fullName} 
                              className="w-11 h-11 rounded-xl object-cover border border-[#F7B346]/20 bg-neutral-100"
                              referrerPolicy="no-referrer"
                            />
                            <div>
                              <h4 className="font-display font-extrabold text-sm text-neutral-800 uppercase tracking-tight">{prof.fullName}</h4>
                              <p className="text-[10px] text-slate-500 font-mono flex items-center gap-1">
                                <Globe className="w-3.5 h-3.5 text-oyf-orange shrink-0" /> {prof.country} {prof.city ? `• ${prof.city}` : ""}
                              </p>
                              <span className="text-[8px] uppercase tracking-wider font-extrabold font-sans text-[#7D2272] bg-[#7D2272]/5 px-2 py-0.5 rounded-md inline-block mt-1">
                                {prof.userType}
                              </span>
                            </div>
                          </div>

                          {/* Block Target Toggle Trigger */}
                          <button
                            type="button"
                            onClick={() => setBlockingTargetId(blockingTargetId === prof.id ? null : prof.id)}
                            className="text-neutral-300 hover:text-red-700 p-1.5 hover:bg-red-50 rounded-xl transition-all cursor-pointer"
                            title="Block user coordinates"
                          >
                            <ShieldAlert className="w-4 h-4" />
                          </button>
                        </div>

                        {/* Inline block confirming indicator */}
                        {blockingTargetId === prof.id && (
                          <div className="bg-red-50/80 text-red-950 p-3 rounded-2xl border border-red-150 animate-fade-in text-[11px] space-y-2">
                            <p className="font-bold flex items-center gap-2">
                              <ShieldAlert className="w-4 h-4 text-red-600 shrink-0" /> Are you sure you want to block {prof.fullName}?
                            </p>
                            <p className="opacity-80">This will immediately sever connection history and suppress direct communications.</p>
                            <div className="flex gap-2">
                              <button
                                onClick={() => executeBlock(prof.id)}
                                disabled={isBlockingLoading}
                                className="px-2.5 py-1 bg-red-600 hover:bg-red-700 text-white rounded-lg uppercase tracking-wider font-black text-[9px] cursor-pointer"
                              >
                                {isBlockingLoading ? "Blocking..." : "Confirm Block 🔒"}
                              </button>
                              <button
                                onClick={() => setBlockingTargetId(null)}
                                className="px-2.5 py-1 bg-neutral-200 text-slate-700 rounded-lg uppercase tracking-wider font-extrabold text-[9px] cursor-pointer"
                              >
                                Retreat
                              </button>
                            </div>
                          </div>
                        )}

                        {/* Occupation and Bio details */}
                        <div className="text-xs text-neutral-700 space-y-1.5">
                          <p className="font-bold flex items-center gap-1">
                            <Briefcase className="w-3.5 h-3.5 text-[#7C3602]/50 inline-block shrink-0" />
                            {organizationConcealed ? (
                              <span className="text-slate-400 italic font-medium">Independent Delegate / Activist</span>
                            ) : (
                              <span>{prof.position} led in <span className="text-oyf-orange">{prof.organization}</span></span>
                            )}
                          </p>
                          <p className="text-[11px] leading-relaxed opacity-85 line-clamp-3 italic pr-2 mt-1.5 font-sans bg-neutral-50/50 p-2.5 rounded-2xl border border-neutral-100">
                            "{prof.bio || "Active Global Youth Community connector."}"
                          </p>
                        </div>

                        {/* Extensive Details segment */}
                        <div className="space-y-3 border-t border-b border-neutral-100 py-3">
                          
                          {/* Contact coordinate toggles respects privacy */}
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[10px]">
                            
                            {/* Email */}
                            <div className="flex items-center gap-2 text-slate-600">
                              <Mail className="w-3.5 h-3.5 text-[#7C3602]/60 shrink-0" />
                              {emailConcealed ? (
                                <span className="text-slate-400 italic flex items-center gap-1 font-mono text-[9px]">
                                  <Lock className="w-2.5 h-2.5" /> Email (Connected Only)
                                </span>
                              ) : (
                                <span className="font-mono truncate">{prof.email}</span>
                              )}
                            </div>

                            {/* Phone */}
                            <div className="flex items-center gap-2 text-slate-600">
                              <Phone className="w-3.5 h-3.5 text-[#7C3602]/60 shrink-0" />
                              {phoneConcealed ? (
                                <span className="text-slate-400 italic flex items-center gap-1 font-mono text-[9px]">
                                  <Lock className="w-2.5 h-2.5" /> Phone (Connected Only)
                                </span>
                              ) : (
                                <span className="font-mono">{prof.phone || "No phone listed"}</span>
                              )}
                            </div>

                            {/* LinkedIn and Website triggers if visible and filled */}
                            {prof.website && (
                              <div className="flex items-center gap-2 text-slate-600">
                                <ExternalLink className="w-3.5 h-3.5 text-oyf-orange shrink-0" />
                                <a href={prof.website} target="_blank" rel="noopener noreferrer" className="hover:underline font-semibold text-oyf-orange truncate">
                                  {prof.website.replace(/https?:\/\//, "")}
                                </a>
                              </div>
                            )}

                            {prof.linkedIn && (
                              <div className="flex items-center gap-2 text-slate-600">
                                <Linkedin className="w-3.5 h-3.5 text-[#7D2272] shrink-0" />
                                <a href={prof.linkedIn} target="_blank" rel="noopener noreferrer" className="hover:underline font-semibold text-[#7D2272] truncate">
                                  LinkedIn Profile Link
                                </a>
                              </div>
                            )}

                          </div>

                          {/* Skills and interests tags list (Complete List) */}
                          <div className="space-y-2">
                            
                            {prof.skills.length > 0 && (
                              <div className="space-y-1">
                                <span className="text-[8.5px] uppercase font-bold text-slate-400 block font-mono">Expertise Sectors</span>
                                <div className="flex flex-wrap gap-1">
                                  {prof.skills.map((s, idx) => (
                                    <span key={idx} className="bg-neutral-100 text-slate-700 font-bold px-2 py-0.5 rounded-lg text-[8.5px] uppercase tracking-wider">
                                      {s}
                                    </span>
                                  ))}
                                </div>
                              </div>
                            )}

                            {prof.interests.length > 0 && (
                              <div className="space-y-1">
                                <span className="text-[8.5px] uppercase font-bold text-slate-400 block font-mono">Symposium Aspirations</span>
                                <div className="flex flex-wrap gap-1">
                                  {prof.interests.map((it, idx) => (
                                    <span key={idx} className="bg-[#FDECCE]/30 border border-orange-100 text-oyf-heritage font-semibold px-2 py-0.5 rounded-lg text-[8.5px] uppercase tracking-wider">
                                      {it}
                                    </span>
                                  ))}
                                </div>
                              </div>
                            )}

                          </div>

                        </div>

                      </div>

                      {/* Active Connection Request buttons */}
                      <div className="pt-1 flex items-center justify-between gap-4">
                        <div className="text-center font-mono shrink-0">
                          <span className="text-[8px] uppercase tracking-wider text-slate-400 block font-bold leading-none">Net Score</span>
                          <span className="text-xs font-black text-oyf-heritage leading-none">{prof.networkingScore || 100} pts</span>
                        </div>

                        <div className="flex gap-2 shrink-0">
                          {state.status === "connected" && (
                            <button 
                              onClick={() => {
                                // Open Consensus direct message tab
                                setActiveTab("messaging");
                              }}
                              className="p-2 px-3 border border-[#7D2272] hover:bg-[#7D2272] hover:text-white text-[#7D2272] text-[10px] font-black uppercase rounded-xl flex items-center gap-1.5 cursor-pointer shadow-xs transition-all"
                            >
                              <MessageSquare className="w-3.5 h-3.5" /> Connect Chat
                            </button>
                          )}
                          
                          {state.status === "none" && (
                            <button 
                              onClick={() => sendConnectionRequest(prof.id)}
                              className="p-2 px-3.5 border border-oyf-orange bg-oyf-orange text-white text-[10px] font-black uppercase rounded-xl flex items-center gap-1.5 cursor-pointer hover:bg-neutral-900 transition-colors"
                            >
                              <Plus className="w-3.5 h-3.5 text-white" /> Connect
                            </button>
                          )}

                          {state.status === "pending_sent" && (
                            <span className="bg-gray-50 border border-gray-150 text-gray-400 text-[9.5px] px-3.5 py-2 rounded-xl font-bold uppercase cursor-default select-none">
                              Request Pending...
                            </span>
                          )}

                          {state.status === "pending_received" && (
                            <button 
                              onClick={() => respondConnectionRequest(state.val?.id, "connected")}
                              className="p-2 px-3.5 bg-[#7D2272] border border-[#7D2272] text-white font-black uppercase rounded-xl text-[10px] flex items-center gap-1.5 hover:bg-neutral-850 cursor-pointer shadow-sm transition-colors"
                            >
                              <UserCheck className="w-3.5 h-3.5" /> Accept Request
                            </button>
                          )}
                        </div>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

      </div>
    </div>
  );
}
