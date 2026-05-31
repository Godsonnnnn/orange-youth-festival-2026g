import React, { useState } from "react";
import { useApp } from "../context/AppContext";
import { motion, AnimatePresence } from "motion/react";
import { QrCode, Clipboard, Check, Linkedin, Globe, MessageSquare, Award, ArrowRight, Scan, Sparkles, Handshake, Zap, Flame, Crown, Star, MapPin } from "lucide-react";

export default function DelegateBadge({ setActiveTab }: { setActiveTab: (tab: string) => void }) {
  const { currentUser, leaderboard } = useApp();
  const [copied, setCopied] = useState(false);
  const [showQRModal, setShowQRModal] = useState(false);

  if (!currentUser) {
    return (
      <div className="max-w-md mx-auto text-center py-12 px-4 space-y-4">
        <p className="text-sm text-oyf-text-dark/60">Ready to activate your digital OYF credentials?</p>
        <button onClick={() => setActiveTab("profile")} className="px-6 py-3 bg-oyf-orange text-white font-bold rounded-xl tracking-wider uppercase font-display text-xs">
          Register Delegate Profile
        </button>
      </div>
    );
  }

  const handleCopyQR = () => {
    navigator.clipboard.writeText(currentUser.qrCodeValue);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Badges metadata mapping
  const BADGE_DESCRIPTIONS: Record<string, { desc: string; icon: string; bg: string }> = {
    "Connector": { desc: "Joined networking by approving connection matches", icon: "Handshake", bg: "bg-blue-100 text-blue-750" },
    "Innovator": { desc: "Consulted Policy Labs and left expert suggestions", icon: "Zap", bg: "bg-oyf-purple/10 text-oyf-purple" },
    "Influencer": { desc: "Gained significant networks on the floor", icon: "Flame", bg: "bg-purple-100 text-purple-750" },
    "Collaborator": { desc: "Created 15+ solid organizational connections", icon: "Crown", bg: "bg-oyf-golden/10 text-oyf-heritage" },
    "Ambassador": { desc: "Initiated 30+ connection sync loops on the system", icon: "Star", bg: "bg-oyf-orange/10 text-oyf-orange" }
  };

  const renderBadgeIcon = (iconName: string) => {
    const cls = "w-5 h-5";
    switch (iconName) {
      case "Handshake": return <Handshake className={cls} />;
      case "Zap": return <Zap className={cls} />;
      case "Flame": return <Flame className={cls} />;
      case "Crown": return <Crown className={cls} />;
      case "Star": return <Star className={cls} />;
      default: return <Award className={cls} />;
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-3 space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-5 gap-6">
        
        {/* Left Side: Premium Digital Delegate Pass */}
        <div className="md:col-span-3 space-y-4">
          <h2 className="font-display font-bold text-lg text-oyf-heritage uppercase">Digital Delegate Pass</h2>

          <motion.div 
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-gradient-to-b from-oyf-heritage to-neutral-900 text-white rounded-3xl p-6.5 shadow-2xl relative overflow-hidden border border-white/10"
          >
            {/* Festival Background Details */}
            <div className="absolute right-0 bottom-0 pointer-events-none opacity-5 pr-2">
              <span className="text-[120px] font-sans font-black tracking-tighter">OYF</span>
            </div>
            <div className="absolute top-0 right-0 w-24 h-24 bg-oyf-orange filter blur-[60px] opacity-20 -mr-6 -mt-6"></div>

            {/* Header info */}
            <div className="flex justify-between items-start border-b border-white/10 pb-4 mb-4">
              <div className="space-y-0.5">
                <span className="text-[9px] uppercase tracking-wider text-oyf-orange font-bold font-display">Official Credential</span>
                <h3 className="text-sm font-bold font-display tracking-tight uppercase text-oyf-cream flex items-center gap-1">
                  OYF Symposium 2026
                </h3>
              </div>
              <span className="bg-oyf-orange text-white text-[9px] font-bold uppercase px-2.5 py-1 rounded-full font-sans tracking-wide">
                {currentUser.userType}
              </span>
            </div>

            {/* Profile Content block */}
            <div className="flex flex-col sm:flex-row items-center sm:items-start gap-5">
              <div className="relative">
                <img 
                  src={currentUser.profilePhoto} 
                  alt={currentUser.fullName} 
                  className="w-24 h-24 sm:w-28 sm:h-28 rounded-2xl object-cover border-2 border-oyf-orange/40 bg-neutral-850"
                  referrerPolicy="no-referrer"
                />
                <button 
                  onClick={() => setShowQRModal(true)}
                  className="absolute -bottom-2 -right-2 bg-oyf-orange text-white p-2 rounded-lg shadow-lg hover:bg-neutral-800 cursor-pointer"
                >
                  <QrCode className="w-4 h-4" />
                </button>
              </div>

              <div className="flex-1 min-w-0 text-center sm:text-left space-y-2">
                <div>
                  <h4 className="font-display font-extrabold text-lg sm:text-xl text-oyf-cream uppercase truncate leading-tight">
                    {currentUser.fullName}
                  </h4>
                  <p className="text-xs text-oyf-cream/70 font-mono flex items-center justify-center sm:justify-start gap-1">
                    <MapPin className="w-3.5 h-3.5 text-oyf-orange shrink-0" /> {currentUser.country} {currentUser.city ? `• ${currentUser.city}` : ""}
                  </p>
                </div>

                <div className="text-xs text-white/80 space-y-0.5">
                  <p className="font-medium truncate text-oyf-golden">{currentUser.position}</p>
                  <p className="opacity-60 truncate">{currentUser.organization}</p>
                </div>

                <div className="flex gap-2.5 justify-center sm:justify-start pt-1.5">
                  {currentUser.linkedInUrl && (
                    <a href={currentUser.linkedInUrl} target="_blank" rel="noreferrer" className="text-white/60 hover:text-oyf-orange transition-colors">
                      <Linkedin className="w-4 h-4" />
                    </a>
                  )}
                  {currentUser.website && (
                    <a href={currentUser.website} target="_blank" rel="noreferrer" className="text-white/60 hover:text-oyf-orange transition-colors">
                      <Globe className="w-4 h-4" />
                    </a>
                  )}
                </div>
              </div>
            </div>

            {/* Sub body: Bio & Skills brief */}
            <div className="mt-5 border-t border-white/10 pt-4 space-y-3 text-xs">
              <p className="text-white/70 italic leading-relaxed line-clamp-2">" {currentUser.bio} "</p>
              
              <div className="space-y-1">
                <span className="text-[10px] uppercase text-white/40 tracking-wider font-semibold block">Key Skills</span>
                <div className="flex flex-wrap gap-1.5">
                  {currentUser.skills.slice(0, 4).map((s, idx) => (
                    <span key={idx} className="bg-white/5 text-white/80 px-2 py-0.5 rounded text-[10px] font-mono">
                      {s}
                    </span>
                  ))}
                  {currentUser.skills.length > 4 && (
                    <span className="text-[9px] text-white/55 leading-normal pl-1 self-center">+{currentUser.skills.length - 4} more</span>
                  )}
                </div>
              </div>
            </div>

            {/* Card Footer detail */}
            <div className="mt-5 border-t border-white/10 pt-4 flex justify-between items-center text-[10px] font-mono text-white/45">
              <span>REF#: {currentUser.id.toUpperCase()}</span>
              <span className="text-oyf-orange uppercase font-semibold">Youth Arise Organisation (YAO)</span>
            </div>
          </motion.div>
        </div>

        {/* Right Side: Scoreboard & Badges List */}
        <div className="md:col-span-2 space-y-4">
          <h2 className="font-display font-bold text-lg text-oyf-heritage uppercase">Pass Credentials</h2>

          {/* Points Card */}
          <div className="bg-white rounded-2xl p-5 border border-oyf-heritage/5 shadow-sm space-y-4">
            <div className="flex justify-between items-center pb-3 border-b border-oyf-heritage/10">
              <div>
                <p className="text-xs text-oyf-text-dark/50 font-medium">Accumulated Score</p>
                <div className="flex items-baseline gap-1 mt-0.5">
                  <span className="text-2xl font-black text-oyf-heritage leading-none">{currentUser.networkingScore || 100}</span>
                  <span className="text-[11px] text-oyf-orange font-bold uppercase tracking-wider">Points</span>
                </div>
              </div>
              <div className="bg-oyf-golden/10 p-2.5 rounded-xl">
                <Award className="w-5.5 h-5.5 text-oyf-orange" />
              </div>
            </div>

            {/* Badges Earned Container */}
            <div className="space-y-3.5">
              <h4 className="text-[11px] font-bold text-oyf-heritage uppercase block">Earned Badges</h4>
              {currentUser.badges && currentUser.badges.length > 0 ? (
                <div className="grid grid-cols-2 gap-2">
                  {currentUser.badges.map((bName) => {
                    const meta = BADGE_DESCRIPTIONS[bName] || { desc: "Unlocked", icon: "Award", bg: "bg-gray-100 text-gray-700" };
                    return (
                      <div key={bName} className={`p-2.5 rounded-xl border border-oyf-heritage/5 flex flex-col items-center text-center ${meta.bg}`}>
                        <div className="mb-1 text-[#F06D01]">{renderBadgeIcon(meta.icon)}</div>
                        <span className="text-[10px] font-bold uppercase block">{bName}</span>
                        <span className="text-[8px] opacity-75 mt-0.5 leading-tight">{meta.desc}</span>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <p className="text-xs text-oyf-text-dark/50 italic">Start chatting, submitting reviews, or connecting to unlock achievement badges!</p>
              )}
            </div>
          </div>

          {/* Global Top Connectivity Leaders list */}
          <div className="bg-white rounded-2xl p-5 border border-oyf-heritage/5 shadow-sm space-y-3">
            <h4 className="text-xs font-bold text-oyf-heritage uppercase block">Platform Top Connectors</h4>
            <div className="space-y-2">
              {leaderboard.slice(0, 3).map((leader, index) => (
                <div key={leader.id} className="flex justify-between items-center text-xs p-2 rounded-lg hover:bg-oyf-cream/20 bg-neutral-50/50">
                  <div className="flex items-center gap-2.5">
                    <span className="font-mono font-bold text-oyf-orange w-3.5">#{index + 1}</span>
                    <img src={leader.profilePhoto} alt={leader.fullName} className="w-7 h-7 rounded-full object-cover border border-oyf-orange/20" referrerPolicy="no-referrer" />
                    <div>
                      <p className="font-bold text-neutral-800 line-clamp-1">{leader.fullName}</p>
                      <p className="text-[9px] text-oyf-text-dark/55">{leader.country}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold text-oyf-purple">{leader.networkingScore} pts</p>
                    <p className="text-[8px] text-oyf-text-dark/45">{leader.connectionCount} connections</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

      </div>

      {/* QR Code Presentation Modal */}
      <AnimatePresence>
        {showQRModal && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 z-50">
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 20 }}
              className="bg-white rounded-3xl p-6.5 max-w-sm w-full space-y-5 text-center shadow-2xl relative"
            >
              <h3 className="font-display font-bold text-base text-oyf-heritage uppercase">Digital Passport Code</h3>
              <p className="text-xs text-oyf-text-dark/60 leading-relaxed">
                Scan this card simulator with other delegates on location in Accra to instantly initiate a secure network alignment request!
              </p>

              {/* QR Code simulation box */}
              <div className="bg-oyf-cream/30 p-5 rounded-2xl border border-oyf-orange/10 inline-block">
                <div className="relative bg-white p-3.5 rounded-lg border border-oyf-heritage/5 shadow-xs flex flex-col items-center">
                  <Scan className="absolute -top-1 -left-1 w-6 h-6 text-oyf-orange" />
                  <Scan className="absolute -top-1 -right-1 w-6 h-6 text-oyf-orange rotate-90" />
                  <Scan className="absolute -bottom-1 -left-1 w-6 h-6 text-oyf-orange -rotate-90" />
                  <Scan className="absolute -bottom-1 -right-1 w-6 h-6 text-oyf-orange rotate-180" />
                  
                  {/* Visual simulated QR Grid Block instead of generic svg */}
                  <div className="w-36 h-36 bg-neutral-900 rounded-lg p-2 flex flex-col justify-between relative overflow-hidden">
                    <div className="absolute inset-0 bg-radial-gradient flex flex-wrap gap-1 p-2">
                      {Array.from({ length: 144 }).map((_, idx) => {
                        const isCorner = (idx < 5 || (idx > 7 && idx < 12) || (idx > 50 && idx < 55));
                        const isRandomOn = Math.random() > 0.45;
                        return (
                          <div 
                            key={idx} 
                            className={`w-2 h-2 rounded-xs ${isCorner || isRandomOn ? 'bg-white' : 'bg-transparent'}`}
                          />
                        );
                      })}
                    </div>
                    {/* Brand logo spacer in direct center */}
                    <div className="absolute inset-x-0 top-1/2 -translate-y-1/2 flex justify-center">
                      <div className="bg-oyf-orange text-white p-1 rounded-sm text-[8px] font-black tracking-tight font-display shadow">
                        YAO
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="text-xs font-mono bg-neutral-100 p-2.5 rounded-xl flex items-center justify-between">
                <span className="truncate max-w-[200px] text-neutral-600">{currentUser.qrCodeValue}</span>
                <button 
                  onClick={handleCopyQR}
                  className="p-1 px-2.5 bg-white border border-oyf-heritage/10 text-[10px] font-bold rounded-lg uppercase flex items-center gap-1 cursor-pointer"
                >
                  {copied ? <Check className="w-3.5 h-3.5 text-green-600" /> : <Clipboard className="w-3.5 h-3.5" />}
                  {copied ? "Copied" : "Copy"}
                </button>
              </div>

              <button 
                onClick={() => setShowQRModal(false)}
                className="w-full py-2.5 bg-oyf-heritage text-white text-xs font-bold uppercase rounded-xl hover:bg-neutral-800 transition-colors cursor-pointer"
              >
                Close Scanner
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
