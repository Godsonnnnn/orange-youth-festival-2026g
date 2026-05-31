import React, { useState } from "react";
import { AppProvider, useApp } from "./context/AppContext";
import { motion, AnimatePresence } from "motion/react";
import { 
  Home, 
  User, 
  Users, 
  MessageSquare, 
  Clock, 
  Compass, 
  Store, 
  BarChart3, 
  Sparkles, 
  LogOut, 
  LogIn, 
  Lock, 
  Mail, 
  Globe, 
  CheckCircle, 
  Award, 
  ChevronRight, 
  Menu, 
  X,
  Plus,
  Settings,
  Bell
} from "lucide-react";

import Dashboard from "./components/Dashboard";
import DelegateBadge from "./components/DelegateBadge";
import Directory from "./components/Directory";
import Chatroom from "./components/Chatroom";
import Schedule from "./components/Schedule";
import PolicyLabs from "./components/PolicyLabs";
import ExhibitorsExpo from "./components/ExhibitorsExpo";
import AdminAnalytics from "./components/AdminAnalytics";
import AIConcierge from "./components/AIConcierge";
import ProfileSettings from "./components/ProfileSettings";

function AppShell() {
  const { currentUser, login, register, logout, resetPassword } = useApp();
  const [activeTab, setActiveTab] = useState("dashboard");
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  // Authentication states
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');
  const [emailText, setEmailText] = useState("");
  const [passwordText, setPasswordText] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  // Registration profile details state
  const [regName, setRegName] = useState("");
  const [regCountry, setRegCountry] = useState("Ghana");
  const [regCity, setRegCity] = useState("Accra");
  const [regType, setRegType] = useState("Delegate");
  const [regOrg, setRegOrg] = useState("");
  const [regPos, setRegPos] = useState("");
  const [regBio, setRegBio] = useState("");
  const [regSkills, setRegSkills] = useState("");
  const [regInterests, setRegInterests] = useState("");
  const [regLinkedIn, setRegLinkedIn] = useState("");
  const [regWeb, setRegWeb] = useState("");
  
  // Custom elegant default African innovation avatar choice list
  const avatarChoices = [
    "https://api.dicebear.com/7.x/bottts/svg?seed=Accra",
    "https://api.dicebear.com/7.x/identicon/svg?seed=Sovereign",
    "https://api.dicebear.com/7.x/jdenticon/svg?seed=Nigeria",
    "https://api.dicebear.com/7.x/rings/svg?seed=Pretoria",
    "https://api.dicebear.com/7.x/shapes/svg?seed=Kigali"
  ];
  const [selectedAvatar, setSelectedAvatar] = useState(avatarChoices[0]);

  const africanCountries = [
    "Ghana", "Nigeria", "South Africa", "Kenya", "Rwanda", "Uganda", "Egypt", 
    "Ethiopia", "Senegal", "Zambia", "Tanzania", "Morocco", "Zimbabwe", "Cameroon"
  ];

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    try {
      const success = await login(emailText.trim(), passwordText);
      if (!success) {
        setErrorMsg("Authorized keys unmatched. Try standard demo parameters.");
      }
    } catch {
      setErrorMsg("Error negotiating credential token.");
    }
  };

  const handleResetPassword = async () => {
    if (!emailText.trim()) {
      setErrorMsg("Please type your email coordinates above first.");
      return;
    }
    setErrorMsg("");
    try {
      await resetPassword(emailText.trim());
      setErrorMsg("🔑 Verification email dispatched! Check your coordinates inbox.");
    } catch (err: any) {
      setErrorMsg(err.message || "Credential reset request failed.");
    }
  };

  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    if (!regName.trim() || !emailText.trim() || !passwordText || !regOrg.trim() || !regPos.trim()) {
      setErrorMsg("Please populate all credential markers securely.");
      return;
    }

    try {
      const parsedSkills = regSkills.split(",").map(sk => sk.trim()).filter(Boolean);
      const parsedInterests = regInterests.split(",").map(it => it.trim()).filter(Boolean);

      const success = await register({
        email: emailText.trim(),
        password: passwordText,
        fullName: regName.trim(),
        country: regCountry,
        city: regCity.trim(),
        userType: regType as any,
        organization: regOrg.trim(),
        position: regPos.trim(),
        bio: regBio.trim() || "Active African Youth Leaders catalyst advocating digital coordination.",
        skills: parsedSkills.length > 0 ? parsedSkills : ["Policy formulation", "Civic Tech", "African sovereignty"],
        interests: parsedInterests.length > 0 ? parsedInterests : ["AU Agenda 2063", "AgriTech", "Angel Funding"],
        linkedInUrl: regLinkedIn.trim(),
        website: regWeb.trim(),
        profilePhoto: selectedAvatar
      });

      if (!success) {
        setErrorMsg("Authority token conflict. Ensure email has not been registered.");
      }
    } catch {
      setErrorMsg("Error dispatching Registration record.");
    }
  };

  // Render components conditionally based on active Tab
  const renderTabContent = () => {
    switch (activeTab) {
      case "dashboard":
        return <Dashboard setActiveTab={(tab) => { setActiveTab(tab); window.scrollTo(0, 0); }} />;
      case "badge":
        return <DelegateBadge setActiveTab={(tab) => { setActiveTab(tab); window.scrollTo(0, 0); }} />;
      case "directory":
        return <Directory setActiveTab={(tab) => { setActiveTab(tab); window.scrollTo(0, 0); }} />;
      case "messaging":
        return <Chatroom setActiveTab={(tab) => { setActiveTab(tab); window.scrollTo(0, 0); }} />;
      case "schedule":
        return <Schedule setActiveTab={(tab) => { setActiveTab(tab); window.scrollTo(0, 0); }} />;
      case "labs":
        return <PolicyLabs setActiveTab={(tab) => { setActiveTab(tab); window.scrollTo(0, 0); }} />;
      case "exhibitors":
        return <ExhibitorsExpo setActiveTab={(tab) => { setActiveTab(tab); window.scrollTo(0, 0); }} />;
      case "settings":
        return <ProfileSettings />;
      case "admin":
        return <AdminAnalytics />;
      case "concierge":
        return <AIConcierge />;
      default:
        return <Dashboard setActiveTab={(tab) => { setActiveTab(tab); window.scrollTo(0, 0); }} />;
    }
  };

  const navItems = [
    { id: "dashboard", label: "Dashboard", icon: <Home className="w-4.5 h-4.5" /> },
    { id: "badge", label: "Digital Badge", icon: <Award className="w-4.5 h-4.5" /> },
    { id: "directory", label: "Peers directory", icon: <Users className="w-4.5 h-4.5" /> },
    { id: "messaging", label: "Consensus Chat Rooms", icon: <MessageSquare className="w-4.5 h-4.5" /> },
    { id: "schedule", label: "Symposium agenda", icon: <Clock className="w-4.5 h-4.5" /> },
    { id: "labs", label: "Policy Labs AU", icon: <Compass className="w-4.5 h-4.5" /> },
    { id: "exhibitors", label: "Innovation Expo", icon: <Store className="w-4.5 h-4.5" /> },
    { id: "settings", label: "Settings & Privacy", icon: <Settings className="w-4.5 h-4.5" /> },
    { id: "concierge", label: "Gemini Concierge", icon: <Sparkles className="w-4.5 h-4.5" /> },
  ];

  // If user is Admin, add Admin control page
  if (currentUser?.userType === "Admin" || currentUser?.userType === "Organizer") {
    // Insert before concierge
    const index = navItems.findIndex(i => i.id === "concierge");
    if (index !== -1 && !navItems.some(i => i.id === "admin")) {
      navItems.splice(index, 0, { id: "admin", label: "Secretariat center", icon: <BarChart3 className="w-4.5 h-4.5" /> });
    }
  }

  // Not logged in -> Show Authentication card
  if (!currentUser) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4 bg-oyf-cream relative overflow-hidden">
        {/* Abstract vector backgrounds representing African pattern details */}
        <div className="absolute top-0 right-0 w-96 h-96 pulsing-glow-orange bg-oyf-orange filter blur-[150px] opacity-10 -mr-28 -mt-28"></div>
        <div className="absolute bottom-0 left-0 w-80 h-80 bg-oyf-purple filter blur-[120px] opacity-10 -ml-24 -mb-24"></div>

        <motion.div 
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-3xl shadow-2xl p-6.5 max-w-xl w-full border border-oyf-heritage/5 space-y-6 relative z-10"
        >
          {/* Logo Brand Header */}
          <div className="text-center space-y-2">
            <span className="bg-oyf-orange/15 text-oyf-orange border border-oyf-orange/20 px-3.5 py-1 rounded-full text-[10px] font-black tracking-widest uppercase font-display inline-block">
              Youth Arise Organisation
            </span>
            <h1 className="font-display font-black text-2xl md:text-3xl tracking-tight uppercase text-oyf-heritage leading-none">
              Orange Youth <span className="text-oyf-orange">Festival</span> 2026
            </h1>
            <p className="text-xs text-oyf-text-dark/60 font-sans italic max-w-sm mx-auto leading-relaxed">
              Theme: Innovating for Sovereignty: African Youth as Architects of Agenda 2063
            </p>
          </div>

          {/* Mode selections */}
          <div className="flex border-b border-neutral-100 pb-1 shrink-0">
            <button 
              onClick={() => { setAuthMode('login'); setErrorMsg(""); }}
              className={`flex-1 py-2 text-xs font-black uppercase text-center cursor-pointer transition-colors ${authMode === 'login' ? 'text-oyf-orange border-b-2 border-oyf-orange' : 'text-neutral-400'}`}
            >
              Sign In Profile
            </button>
            <button 
              onClick={() => { setAuthMode('register'); setErrorMsg(""); }}
              className={`flex-1 py-2 text-xs font-black uppercase text-center cursor-pointer transition-colors ${authMode === 'register' ? 'text-oyf-orange border-b-2 border-oyf-orange' : 'text-neutral-400'}`}
            >
              Assemble Credentials
            </button>
          </div>

          {errorMsg && (
            <div className="bg-red-50 text-red-700 p-3 rounded-xl border border-red-150 text-[11px] font-semibold text-center">
              🚨 {errorMsg}
            </div>
          )}

          {authMode === 'login' ? (
            <form onSubmit={handleLoginSubmit} className="space-y-4">
              <div className="space-y-1">
                <label className="text-[10px] uppercase text-oyf-text-dark/45 font-bold block pl-1">Email Coordinates</label>
                <div className="flex items-center gap-2 bg-neutral-50 border border-neutral-200 rounded-xl p-3">
                  <Mail className="w-4 h-4 text-neutral-400 shrink-0" />
                  <input 
                    type="email" 
                    placeholder="amatetteh14@gmail.com"
                    value={emailText}
                    required
                    onChange={(e) => setEmailText(e.target.value)}
                    className="bg-transparent text-xs focus:outline-none w-full text-neutral-850 font-bold"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <div className="flex justify-between items-center pr-1">
                  <label className="text-[10px] uppercase text-oyf-text-dark/45 font-bold block pl-1">Pass-access Key</label>
                  <button 
                    type="button" 
                    onClick={handleResetPassword}
                    className="text-[9px] hover:text-oyf-orange text-oyf-text-dark/45 font-bold hover:underline cursor-pointer bg-transparent border-none"
                  >
                    Forgot Key?
                  </button>
                </div>
                <div className="flex items-center gap-2 bg-neutral-50 border border-neutral-200 rounded-xl p-3">
                  <Lock className="w-4 h-4 text-neutral-400 shrink-0" />
                  <input 
                    type="password" 
                    placeholder="••••••••"
                    value={passwordText}
                    required
                    onChange={(e) => setPasswordText(e.target.value)}
                    className="bg-transparent text-xs focus:outline-none w-full text-neutral-850 font-bold"
                  />
                </div>
              </div>

              <button 
                type="submit"
                className="w-full py-3 bg-oyf-orange hover:bg-neutral-900 text-white font-extrabold text-xs uppercase tracking-widest rounded-xl cursor-pointer shadow-md"
              >
                Let me in
              </button>

              <p className="text-[10px] text-center text-oyf-text-dark/50 pt-2 font-mono">
                💡 Demo quick keys: Use email <span className="font-bold text-oyf-purple">amatetteh14@gmail.com</span> with key <span className="font-bold text-oyf-purple font-mono">password</span> to experience initial setup.
              </p>
            </form>
          ) : (
            <form onSubmit={handleRegisterSubmit} className="space-y-4.5 max-h-[480px] overflow-y-auto pr-1">
              
              {/* Profile Avatar choose block */}
              <div className="space-y-1.5 text-center">
                <label className="text-[10px] uppercase text-oyf-text-dark/45 font-bold block">Assigned avatar block</label>
                <div className="flex justify-center gap-2">
                  {avatarChoices.map((avUrl) => (
                    <button 
                      key={avUrl}
                      type="button"
                      onClick={() => setSelectedAvatar(avUrl)}
                      className={`p-1.5 rounded-xl border-2 cursor-pointer transition-all ${selectedAvatar === avUrl ? 'border-oyf-orange bg-oyf-cream/35 scale-108' : 'border-neutral-150'}`}
                    >
                      <img src={avUrl} alt="avatar option" className="w-8 h-8 rounded-md" referrerPolicy="no-referrer" />
                    </button>
                  ))}
                </div>
              </div>

              {/* Step Grid fields */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                
                <div className="space-y-1">
                  <label className="text-[10px] uppercase text-oyf-text-dark/45 font-bold block pl-1">Full Name</label>
                  <input 
                    type="text" 
                    placeholder="Aba Ama Tetetteh" 
                    value={regName}
                    required
                    onChange={(e) => setRegName(e.target.value)}
                    className="w-full bg-neutral-50 border border-neutral-200 text-xs p-3.5 rounded-xl focus:outline-none focus:border-oyf-orange/40 font-bold"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] uppercase text-oyf-text-dark/45 font-bold block pl-1">Sovereign Email</label>
                  <input 
                    type="email" 
                    placeholder="aba@yao.org" 
                    value={emailText}
                    required
                    onChange={(e) => setEmailText(e.target.value)}
                    className="w-full bg-neutral-50 border border-neutral-200 text-xs p-3.5 rounded-xl focus:outline-none focus:border-oyf-orange/40 font-bold"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] uppercase text-oyf-text-dark/45 font-bold block pl-1">Set Password (Key)</label>
                  <input 
                    type="password" 
                    placeholder="Minimum 6 characters" 
                    value={passwordText}
                    required
                    onChange={(e) => setPasswordText(e.target.value)}
                    className="w-full bg-neutral-50 border border-neutral-200 text-xs p-3.5 rounded-xl focus:outline-none focus:border-oyf-orange/40 font-bold"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] uppercase text-oyf-text-dark/45 font-bold block pl-1">AU Country Representation</label>
                  <select 
                    value={regCountry}
                    onChange={(e) => setRegCountry(e.target.value)}
                    className="w-full bg-neutral-50 border border-neutral-200 text-xs p-3.5 rounded-xl focus:outline-none font-bold text-neutral-800"
                  >
                    {africanCountries.map(c => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] uppercase text-oyf-text-dark/45 font-bold block pl-1">City Headquarters</label>
                  <input 
                    type="text" 
                    placeholder="Accra / Kigali / Lagos" 
                    value={regCity}
                    required
                    onChange={(e) => setRegCity(e.target.value)}
                    className="w-full bg-neutral-50 border border-neutral-200 text-xs p-3.5 rounded-xl focus:outline-none focus:border-oyf-orange/40 font-bold"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] uppercase text-oyf-text-dark/45 font-bold block pl-1">Stakeholder Flag</label>
                  <select 
                    value={regType}
                    onChange={(e) => setRegType(e.target.value)}
                    className="w-full bg-neutral-50 border border-neutral-200 text-xs p-3.5 rounded-xl focus:outline-none font-bold text-neutral-800"
                  >
                    <option value="Delegate">Delegate</option>
                    <option value="Speaker">Speaker</option>
                    <option value="Exhibitor">Exhibitor</option>
                    <option value="Investor">Investor</option>
                    <option value="Volunteer">Volunteer</option>
                    <option value="Organizer">Organizer</option>
                    <option value="Admin">Admin (Secretariat)</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] uppercase text-oyf-text-dark/45 font-bold block pl-1">Affiliation / Organization</label>
                  <input 
                    type="text" 
                    placeholder="Youth Arise Organisation" 
                    value={regOrg}
                    required
                    onChange={(e) => setRegOrg(e.target.value)}
                    className="w-full bg-neutral-50 border border-neutral-200 text-xs p-3.5 rounded-xl focus:outline-none focus:border-oyf-orange/40 font-bold"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] uppercase text-oyf-text-dark/45 font-bold block pl-1">Your Position / Professional Title</label>
                  <input 
                    type="text" 
                    placeholder="Director of Operations / Civic Lead" 
                    value={regPos}
                    required
                    onChange={(e) => setRegPos(e.target.value)}
                    className="w-full bg-neutral-50 border border-neutral-200 text-xs p-3.5 rounded-xl focus:outline-none focus:border-oyf-orange/40 font-bold"
                  />
                </div>

              </div>

              {/* Biography block */}
              <div className="space-y-1">
                <label className="text-[10px] uppercase text-oyf-text-dark/45 font-bold block pl-1">Professional Biography</label>
                <textarea 
                  rows={2}
                  placeholder="Tell peers what drives you towards sovereign continental integration..."
                  value={regBio}
                  onChange={(e) => setRegBio(e.target.value)}
                  className="w-full bg-neutral-50 border border-neutral-200 text-xs p-3.5 rounded-xl focus:outline-none focus:border-oyf-orange/40 font-medium text-neutral-850"
                />
              </div>

              {/* Skills matrix comma inputs */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] uppercase text-oyf-text-dark/40 font-black block pl-1">Key Skills (separate by comma)</label>
                  <input 
                    type="text" 
                    placeholder="Policy drafts, Tech tools, Raising funds" 
                    value={regSkills}
                    onChange={(e) => setRegSkills(e.target.value)}
                    className="w-full bg-neutral-50 border border-neutral-200 text-xs p-3.5 rounded-xl focus:outline-none font-semibold"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] uppercase text-oyf-text-dark/40 font-black block pl-1">AU Aspiration Interests (comma list)</label>
                  <input 
                    type="text" 
                    placeholder="Civic tech, Seed round, Agriculture" 
                    value={regInterests}
                    onChange={(e) => setRegInterests(e.target.value)}
                    className="w-full bg-neutral-50 border border-neutral-200 text-xs p-3.5 rounded-xl focus:outline-none font-semibold"
                  />
                </div>
              </div>

              {/* Social URLs */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] uppercase text-oyf-text-dark/45 font-bold block pl-1">LinkedIn Profile Link</label>
                  <input 
                    type="text" 
                    placeholder="https://linkedin.com/in/username" 
                    value={regLinkedIn}
                    onChange={(e) => setRegLinkedIn(e.target.value)}
                    className="w-full bg-neutral-50 border border-neutral-200 text-xs p-3.5 rounded-xl focus:outline-none font-semibold"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] uppercase text-oyf-text-dark/45 font-bold block pl-1">Website URL (External)</label>
                  <input 
                    type="text" 
                    placeholder="https://myorganisation.org" 
                    value={regWeb}
                    onChange={(e) => setRegWeb(e.target.value)}
                    className="w-full bg-neutral-50 border border-neutral-200 text-xs p-3.5 rounded-xl focus:outline-none font-semibold"
                  />
                </div>
              </div>

              <button 
                type="submit"
                className="w-full py-3.5 bg-oyf-purple hover:bg-neutral-900 text-white font-extrabold text-xs uppercase tracking-widest rounded-xl cursor-pointer shadow-md mt-2"
              >
                Register & Initialize Badge Credentials
              </button>
            </form>
          )}

        </motion.div>
      </div>
    );
  }

  // Logged In -> Render Official Application Frame
  return (
    <div className="min-h-screen flex flex-col bg-oyf-cream text-oyf-text-dark font-sans select-none selection:bg-oyf-orange/30">
      
      {/* Dynamic unified header with Vibrant Palette styling */}
      <nav className="h-16 flex items-center justify-between px-5 md:px-8 shrink-0 bg-oyf-heritage text-oyf-cream sticky top-0 z-40 shadow-md">
        <div className="flex items-center gap-4">
          <div className="w-10 h-10 rounded-lg flex items-center justify-center font-bold text-xl text-white select-none pointer-events-none bg-[#F06D01]">O</div>
          <div className="leading-tight">
            <p className="font-bold text-sm md:text-lg tracking-tight uppercase text-[#FDECCE]">OYF 2026</p>
            <p className="text-[10px] uppercase tracking-[0.2em] opacity-80 hidden sm:block text-[#FDECCE]">Orange Youth Festival</p>
          </div>
        </div>

        {/* Search tool display */}
        <div className="flex-1 max-w-xs md:max-w-md mx-4 md:mx-12">
          <div className="relative flex items-center">
            <span className="absolute left-4 opacity-60 text-sm">🔍</span>
            <input 
              type="text" 
              placeholder="Search Delegates, Startups, Labs..." 
              className="w-full h-9 rounded-full px-10 text-xs md:text-sm outline-none border-none text-white focus:bg-white/10 transition-all placeholder-oyf-cream/70"
              style={{ backgroundColor: "rgba(253, 236, 206, 0.1)", border: "1px solid rgba(253, 236, 206, 0.2)" }}
            />
          </div>
        </div>

        {/* Quick status navigation buttons */}
        <div className="flex items-center gap-4 md:gap-6">
          <button 
            onClick={() => setActiveTab("messaging")} 
            className="relative p-1.5 hover:bg-white/10 rounded-xl transition-colors cursor-pointer text-base md:text-lg flex items-center justify-center"
            title="Consensus Rooms"
          >
            <MessageSquare className="w-5 h-5 text-[#FDECCE]" />
            <span className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 text-[9px] rounded-full flex items-center justify-center text-white border-2 border-[#7C3602]">4</span>
          </button>
          
          <button 
            onClick={() => setActiveTab("dashboard")} 
            className="relative p-1.5 hover:bg-white/10 rounded-xl transition-colors cursor-pointer text-base md:text-lg flex items-center justify-center"
            title="Notifications"
          >
            <Bell className="w-5 h-5 text-[#FDECCE]" />
            <span className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 text-[9px] rounded-full flex items-center justify-center text-white border-2 border-[#7C3602]">12</span>
          </button>

          {/* User profile photo button */}
          <button 
            onClick={() => setActiveTab("settings")}
            className="w-9 h-9 md:w-10 md:h-10 rounded-full border-2 border-[#F7B346] overflow-hidden cursor-pointer hover:scale-105 active:scale-95 transition-all"
            title="Profile Settings & Privacy"
          >
            <img src={currentUser.profilePhoto} alt={currentUser.fullName} className="w-full h-full object-cover" />
          </button>

          {/* Hamburger on mobile */}
          <button 
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="p-1 text-white hover:bg-white/10 rounded-lg md:hidden cursor-pointer"
          >
            {isMobileMenuOpen ? <X className="w-5.5 h-5.5" /> : <Menu className="w-5.5 h-5.5" />}
          </button>
        </div>
      </nav>

      {/* Main Content Layout with 6-px spaces */}
      <main className="flex-1 flex flex-col md:flex-row p-4 md:p-6 gap-6 min-h-0 max-w-7xl w-full mx-auto overflow-hidden pb-20 md:pb-6">
        
        {/* Left columns content */}
        <aside className="w-64 flex flex-col gap-6 shrink-0 hidden md:flex">
          
          {/* Profile overview card */}
          <div className="rounded-[24px] bg-white p-6 shadow-sm border border-orange-100">
            <div className="text-center mb-4">
              <div className="w-20 h-20 bg-slate-200 rounded-full mx-auto mb-3 border-4 border-[#FDECCE] overflow-hidden">
                <img src={currentUser.profilePhoto} alt={currentUser.fullName} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
              </div>
              <h2 className="font-display font-bold text-base lg:text-lg leading-tight truncate text-[#7C3602]">{currentUser.fullName}</h2>
              <p className="text-xs text-slate-500 mt-1 truncate">{currentUser.position || "Delegate"} • {currentUser.country}</p>
            </div>

            <div className="space-y-3 pt-4 border-t border-slate-100 font-sans">
              <div className="flex justify-between items-center">
                <span className="text-xs font-semibold uppercase opacity-60">Networking Score</span>
                <span className="text-xs font-bold font-mono" style={{ color: "#7D2272" }}>{currentUser.networkingScore || 100}</span>
              </div>
              
              {/* Dynamic progress bar */}
              <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                <div 
                  className="h-full transition-all duration-1000" 
                  style={{ 
                     backgroundColor: "#7D2272", 
                     width: `${Math.min(100, Math.round(((currentUser.networkingScore || 100) / 1000) * 100))}%` 
                  }}
                ></div>
              </div>
              
              <p className="text-[10px] text-center opacity-60">
                {currentUser.networkingScore >= 500 ? "Top 5% of Connectors" : "Active Catalyst"}
              </p>
            </div>

            <button 
              onClick={() => setActiveTab("badge")}
              className="w-full mt-6 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider text-white hover:opacity-95 active:scale-98 transition-all cursor-pointer font-sans" 
              style={{ backgroundColor: "#F06D01" }}
            >
              Digital Badge
            </button>
          </div>

          {/* Navigation Links card */}
          <nav className="flex-1 rounded-[24px] bg-white p-4 shadow-sm space-y-1 overflow-y-auto">
            {navItems.map((item) => {
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-colors cursor-pointer text-xs font-bold font-sans ${
                    isActive 
                      ? "bg-orange-50 text-[#F06D01]" 
                      : "text-[#7C3602] hover:bg-slate-50"
                  }`}
                >
                  <span className={`w-5 h-5 flex items-center justify-center ${isActive ? "text-[#F06D01]" : "text-[#7C3602]"}`}>
                    {item.id === "dashboard" ? <Home className="w-5 h-5 icon-nav" /> :
                     item.id === "badge" ? <Award className="w-5 h-5 icon-nav" /> :
                     item.id === "directory" ? <Users className="w-5 h-5 icon-nav" /> :
                     item.id === "messaging" ? <MessageSquare className="w-5 h-5 icon-nav" /> :
                     item.id === "schedule" ? <Clock className="w-5 h-5 icon-nav" /> :
                     item.id === "labs" ? <Compass className="w-5 h-5 icon-nav" /> :
                     item.id === "exhibitors" ? <Store className="w-5 h-5 icon-nav" /> :
                     item.id === "settings" ? <Settings className="w-5 h-5 icon-nav" /> :
                     item.id === "concierge" ? <Sparkles className="w-5 h-5 icon-nav" /> :
                     item.id === "admin" ? <BarChart3 className="w-5 h-5 icon-nav" /> :
                     item.icon}
                  </span>
                  {item.label}
                </button>
              );
            })}
          </nav>
        </aside>

        {/* Dynamic tabs rendering column */}
        <div className="flex-1 flex flex-col gap-6 overflow-y-auto pb-4 pr-1 min-w-0">
          {renderTabContent()}
        </div>

      </main>

      {/* Mobile Bottom Navigation Bar styled to perfect specifications */}
      <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-orange-100 z-40 md:hidden flex justify-around items-center h-16 pb-safe shadow-lg select-none">
        {[
          { id: "dashboard", label: "Home", icon: <Home className="w-6 h-6 icon-nav" /> },
          { id: "badge", label: "Badge", icon: <Award className="w-6 h-6 icon-nav" /> },
          { id: "directory", label: "Peers", icon: <Users className="w-6 h-6 icon-nav" /> },
          { id: "messaging", label: "Chat", icon: <MessageSquare className="w-6 h-6 icon-nav" /> },
          { id: "settings", label: "Settings", icon: <Settings className="w-6 h-6 icon-nav" /> },
        ].map((item) => {
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => {
                setActiveTab(item.id);
                window.scrollTo(0, 0);
              }}
              className={`flex-1 flex flex-col items-center justify-center h-full relative cursor-pointer pt-1 transition-all ${
                isActive ? "text-[#F06D01]" : "text-[#7C3602]"
              }`}
            >
              {/* Subtle top active bar indicator */}
              {isActive && (
                <div className="absolute top-0 left-4 right-4 h-[2px] bg-[#F06D01] rounded-full animate-fade-in" />
              )}
              
              <span className={`transition-colors ${isActive ? "text-[#F06D01]" : "text-[#7C3602]"}`}>
                {item.icon}
              </span>
              
              <span className={`text-[10px] font-medium mt-0.5 leading-none font-sans ${isActive ? "text-[#F06D01] font-bold" : "text-[#7C3602]"}`}>
                {item.label}
              </span>
              
              {/* Subtle active tiny circle indicator */}
              {isActive && (
                <span className="w-1.5 h-1.5 bg-[#F06D01] rounded-full mt-1" />
              )}
            </button>
          );
        })}
      </nav>

      {/* Mobile Drawer Navigation overlay */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <div className="fixed inset-0 top-16 bg-black/50 z-40 backdrop-blur-sm md:hidden" onClick={() => setIsMobileMenuOpen(false)}>
            <motion.div 
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ type: "spring", damping: 25 }}
              onClick={(e) => e.stopPropagation()}
              className="w-72 max-w-[80vw] h-full bg-white p-5 flex flex-col gap-5 shadow-2xl overflow-y-auto"
            >
              <div className="rounded-[20px] bg-[#FDECCE]/20 p-4 border border-orange-100 flex items-center gap-3">
                <img src={currentUser.profilePhoto} alt="av" className="w-10 h-10 rounded-full object-cover border border-oyf-orange/30" referrerPolicy="no-referrer" />
                <div className="min-w-0 font-sans">
                  <p className="font-display font-bold text-xs truncate leading-tight text-oyf-heritage uppercase">{currentUser.fullName}</p>
                  <span className="text-[10px] uppercase text-oyf-orange font-bold font-mono">{currentUser.userType}</span>
                </div>
              </div>

              <nav className="flex-1 space-y-1">
                {navItems.map((item) => (
                  <button
                    key={item.id}
                    onClick={() => {
                      setActiveTab(item.id);
                      setIsMobileMenuOpen(false);
                    }}
                    className={`w-full p-3 rounded-xl text-left text-xs font-bold leading-none flex items-center gap-3.5 transition-colors cursor-pointer ${
                      activeTab === item.id 
                        ? 'bg-orange-50 text-[#F06D01]' 
                        : 'text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    {item.icon}
                    {item.label}
                  </button>
                ))}
                
                <button 
                  onClick={logout} 
                  className="w-full p-3 rounded-xl text-left text-xs font-bold leading-none flex items-center gap-3.5 transition-colors cursor-pointer text-red-650 hover:bg-red-50 mt-4"
                >
                  <LogOut className="w-4 h-4 text-red-500" />
                  Sign Out
                </button>
              </nav>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Footer info branding block */}
      <footer className="py-5 bg-transparent text-center text-[10px] text-oyf-text-dark/45 font-mono border-t border-oyf-heritage/5 select-none shrink-0 mb-16 md:mb-0">
        © 2026 Orange Youth Festival (OYF) • Youth Arise Organisation (YAO) • Valley View University, Oyibi Accra Ghana
      </footer>

    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <AppShell />
    </AppProvider>
  );
}
