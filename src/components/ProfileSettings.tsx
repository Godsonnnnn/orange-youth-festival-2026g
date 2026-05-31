import React, { useState, useRef, useEffect } from "react";
import { useApp } from "../context/AppContext";
import { 
  User, 
  MapPin, 
  Briefcase, 
  Settings, 
  Shield, 
  Trash2, 
  Plus, 
  X, 
  Image as ImageIcon, 
  Check, 
  AlertTriangle, 
  Fingerprint, 
  Loader2,
  Lock,
  Mail,
  Phone,
  Link as LinkIcon
} from "lucide-react";

export default function ProfileSettings() {
  const { currentUser, updateProfile, deleteAccount, logout } = useApp();
  
  if (!currentUser) {
    return (
      <div className="flex items-center justify-center p-12 bg-white rounded-3xl border border-orange-100 text-center">
        <p className="text-sm font-bold text-slate-500">Please authenticate to manage coordinates.</p>
      </div>
    );
  }

  // Basic Form States
  const [fullName, setFullName] = useState(currentUser.fullName || "");
  const [phone, setPhone] = useState(currentUser.phone || "");
  const [country, setCountry] = useState(currentUser.country || "Ghana");
  const [city, setCity] = useState(currentUser.city || "");
  const [organization, setOrganization] = useState(currentUser.organization || "");
  const [position, setPosition] = useState(currentUser.position || "");
  const [profession, setProfession] = useState(currentUser.profession || "");
  const [bio, setBio] = useState(currentUser.bio || "");
  const [website, setWebsite] = useState(currentUser.website || "");
  const [linkedIn, setLinkedIn] = useState(currentUser.linkedIn || currentUser.linkedInUrl || "");
  const [userType, setUserType] = useState(currentUser.userType || "Delegate");
  const [password, setPassword] = useState(currentUser.password || "password");
  
  // Tag fields for dynamic skills / interests
  const [skills, setSkills] = useState<string[]>(currentUser.skills || []);
  const [skillInput, setSkillInput] = useState("");
  const [interests, setInterests] = useState<string[]>(currentUser.interests || []);
  const [interestInput, setInterestInput] = useState("");

  // Privacy parameters
  const [profileVisibility, setProfileVisibility] = useState<'Public' | 'Delegates Only' | 'Connections Only'>(
    (currentUser.profileVisibility as any) || "Public"
  );
  const [hideEmail, setHideEmail] = useState(!!currentUser.hideEmail);
  const [hidePhone, setHidePhone] = useState(!!currentUser.hidePhone);
  const [hideOrganization, setHideOrganization] = useState(!!currentUser.hideOrganization);

  // Avatar Management
  const [selectedPhoto, setSelectedPhoto] = useState(currentUser.profilePhoto || "");
  const [isUploading, setIsUploading] = useState(false);
  
  // Canvas Custom Cropping modal mechanics
  const [cropImageSrc, setCropImageSrc] = useState<string | null>(null);
  const [cropZoom, setCropZoom] = useState(1);
  const [cropOffset, setCropOffset] = useState({ x: 0, y: 0 });
  const [isDraggingCrop, setIsDraggingCrop] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const [cropModalOpen, setCropModalOpen] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const cropCanvasRef = useRef<HTMLCanvasElement>(null);
  const cropImgRef = useRef<HTMLImageElement | null>(null);

  // General Status Ticker / Toasts
  const [successMsg, setSuccessMsg] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [deleteConfModal, setDeleteConfModal] = useState(false);
  const [deleteConfirmText, setDeleteConfirmText] = useState("");

  // Target anchors for 'completeness click actions'
  const nameRef = useRef<HTMLInputElement>(null);
  const bioRef = useRef<HTMLTextAreaElement>(null);
  const phoneRef = useRef<HTMLInputElement>(null);
  const orgRef = useRef<HTMLInputElement>(null);
  const posRef = useRef<HTMLInputElement>(null);
  const skillRef = useRef<HTMLInputElement>(null);
  const interestRef = useRef<HTMLInputElement>(null);

  // Default avatars choices
  const avatarChoices = [
    "https://api.dicebear.com/7.x/bottts/svg?seed=Accra",
    "https://api.dicebear.com/7.x/identicon/svg?seed=Sovereign",
    "https://api.dicebear.com/7.x/jdenticon/svg?seed=Nigeria",
    "https://api.dicebear.com/7.x/rings/svg?seed=Pretoria",
    "https://api.dicebear.com/7.x/shapes/svg?seed=Kigali"
  ];

  const africanCountries = [
    "Ghana", "Nigeria", "South Africa", "Kenya", "Rwanda", "Uganda", "Egypt", 
    "Ethiopia", "Senegal", "Zambia", "Tanzania", "Morocco", "Zimbabwe", "Cameroon"
  ];

  // Auto disappear status messages
  useEffect(() => {
    if (successMsg) {
      const timer = setTimeout(() => setSuccessMsg(""), 4500);
      return () => clearTimeout(timer);
    }
  }, [successMsg]);

  useEffect(() => {
    if (errorMsg) {
      const timer = setTimeout(() => setErrorMsg(""), 4500);
      return () => clearTimeout(timer);
    }
  }, [errorMsg]);

  // Handle local file triggers
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      const file = files[0];
      const reader = new FileReader();
      reader.onload = (event) => {
        if (event.target?.result) {
          setCropImageSrc(event.target.result as string);
          setCropZoom(1);
          setCropOffset({ x: 0, y: 0 });
          setCropModalOpen(true);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  // Canvas drawing loop for cropper
  useEffect(() => {
    if (cropModalOpen && cropImageSrc && cropCanvasRef.current) {
      const canvas = cropCanvasRef.current;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      const img = new Image();
      img.src = cropImageSrc;
      img.onload = () => {
        cropImgRef.current = img;
        drawCropCanvas();
      };
    }
  }, [cropModalOpen, cropImageSrc, cropZoom, cropOffset]);

  const drawCropCanvas = () => {
    const canvas = cropCanvasRef.current;
    const img = cropImgRef.current;
    if (!canvas || !img) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Clear background
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = "#1e293b"; // dark background
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Save context state
    ctx.save();

    // Translate to center for scaled rotations or translates
    ctx.translate(canvas.width / 2 + cropOffset.x, canvas.height / 2 + cropOffset.y);
    
    // Scale image
    const baseScale = Math.min(canvas.width / img.width, canvas.height / img.height);
    const activeScale = baseScale * cropZoom;
    ctx.scale(activeScale, activeScale);

    // Draw centering image
    ctx.drawImage(img, -img.width / 2, -img.height / 2);

    ctx.restore();

    // Draw a circular cropping viewport mask
    ctx.beginPath();
    ctx.arc(canvas.width / 2, canvas.height / 2, 90, 0, Math.PI * 2);
    ctx.strokeStyle = "#F06D01"; // accent color ring overlay
    ctx.lineWidth = 3;
    ctx.stroke();

    // Draw dimming outer border mask
    ctx.beginPath();
    ctx.rect(0, 0, canvas.width, canvas.height);
    // Draw hole counter-clockwise to subtract cut
    ctx.arc(canvas.width / 2, canvas.height / 2, 90, 0, Math.PI * 2, true);
    ctx.fillStyle = "rgba(15, 23, 42, 0.6)"; // semi-transparent masking
    ctx.fill();
  };

  // Drag interaction inside Canvas Crop Area
  const handleCropMouseDown = (e: React.MouseEvent<HTMLCanvasElement>) => {
    setIsDraggingCrop(true);
    setDragStart({ x: e.clientX - cropOffset.x, y: e.clientY - cropOffset.y });
  };

  const handleCropMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (isDraggingCrop) {
      setCropOffset({
        x: e.clientX - dragStart.x,
        y: e.clientY - dragStart.y
      });
    }
  };

  const handleCropMouseUp = () => {
    setIsDraggingCrop(false);
  };

  // Perform surgical Crop extraction on confirm
  const performCropExtraction = () => {
    const img = cropImgRef.current;
    if (!img) {
      setCropModalOpen(false);
      return;
    }

    // Create sandbox canvas
    const extractCanvas = document.createElement("canvas");
    extractCanvas.width = 250;
    extractCanvas.height = 250;
    const extCtx = extractCanvas.getContext("2d");
    if (!extCtx) return;

    // Draw only inside circular crop
    extCtx.beginPath();
    extCtx.arc(125, 125, 125, 0, Math.PI * 2);
    extCtx.clip();

    // Draw image exactly reproducing original coordinates relative to source
    // Viewport width context is 300, circle center is (150, 150), extraction is 250, center is (125, 125)
    // Scale ratios: crop ring radius is 90 on 300 width canvas. Circle scale is 125 / 90.
    extCtx.save();
    extCtx.translate(125, 125);
    
    const baseScale = Math.min(300 / img.width, 300 / img.height);
    const scaleFactor = (125 / 90) * baseScale * cropZoom;
    extCtx.scale(scaleFactor, scaleFactor);
    
    // account for translations scaled to output aspect ratio
    const transOffsetX = cropOffset.x * (125 / 90);
    const transOffsetY = cropOffset.y * (125 / 90);
    extCtx.translate(transOffsetX / scaleFactor, transOffsetY / scaleFactor);

    extCtx.drawImage(img, -img.width / 2, -img.height / 2);
    extCtx.restore();

    const resultDataUrl = extractCanvas.toDataURL("image/jpeg", 0.85);
    setSelectedPhoto(resultDataUrl);
    setCropModalOpen(false);
    setSuccessMsg("Profile picture cropped and updated locally! Click Save below.");
  };

  // Skills input handlers
  const handleSkillKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" || e.key === ",") {
      e.preventDefault();
      const clean = skillInput.replace(/,/g, "").trim();
      if (clean && !skills.includes(clean)) {
        setSkills([...skills, clean]);
        setSkillInput("");
      }
    }
  };

  const removeSkill = (indexToRemove: number) => {
    setSkills(skills.filter((_, idx) => idx !== indexToRemove));
  };

  // Interests input handlers
  const handleInterestKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" || e.key === ",") {
      e.preventDefault();
      const clean = interestInput.replace(/,/g, "").trim();
      if (clean && !interests.includes(clean)) {
        setInterests([...interests, clean]);
        setInterestInput("");
      }
    }
  };

  const removeInterest = (indexToRemove: number) => {
    setInterests(interests.filter((_, idx) => idx !== indexToRemove));
  };

  // Calculate completeness progress metric
  const calculateCompleteness = () => {
    let score = 0;
    if (fullName) score += 10;
    if (selectedPhoto && !avatarChoices.includes(selectedPhoto)) score += 15; // custom upload is highly valued
    if (phone) score += 10;
    if (country) score += 5;
    if (city) score += 5;
    if (organization) score += 10;
    if (position && position !== "Delegate") score += 10;
    if (bio && bio.length > 20) score += 15;
    if (skills.length > 0) score += 10;
    if (interests.length > 0) score += 10;
    return Math.max(35, Math.min(100, score));
  };

  const completeness = calculateCompleteness();

  // Find missing segments with focus actions
  const getMissingFields = () => {
    const list = [];
    if (!phone) {
      list.push({ label: "Add phone connection coordinates", ref: phoneRef });
    }
    if (!city) {
      list.push({ label: "Assign current city", ref: nameRef }); // will snap near name or city select
    }
    if (!organization) {
      list.push({ label: "Fill current organization representation", ref: orgRef });
    }
    if (!position || position === "Delegate") {
      list.push({ label: "Update operational title", ref: posRef });
    }
    if (!bio || bio.length < 20) {
      list.push({ label: "Provide detailed professional bio summary", ref: bioRef });
    }
    if (skills.length === 0) {
      list.push({ label: "Setup key sector skills matrix", ref: skillRef });
    }
    if (interests.length === 0) {
      list.push({ label: "Populate AU Agenda 2063 aspirations", ref: interestRef });
    }
    return list;
  };

  const missingFields = getMissingFields();

  // Focus trigger action helper
  const snapToInput = (inputRef: React.RefObject<HTMLInputElement | HTMLTextAreaElement | null>) => {
    if (inputRef && inputRef.current) {
      inputRef.current.focus();
      inputRef.current.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  };

  // Handle master Form Submit save
  const handleSaveAll = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim()) {
      setErrorMsg("Full Name identifier is required.");
      return;
    }

    setIsSaving(true);
    setErrorMsg("");
    setSuccessMsg("");

    try {
      const response = await updateProfile({
        fullName: fullName.trim(),
        phone: phone.trim(),
        country,
        city: city.trim(),
        organization: organization.trim(),
        position: position.trim(),
        profession: position.trim() || profession || "Youth Activist",
        bio: bio.trim(),
        skills,
        interests,
        collaborationInterests: interests,
        linkedIn: linkedIn.trim(),
        linkedInUrl: linkedIn.trim(),
        website: website.trim(),
        profilePhoto: selectedPhoto,
        photoURL: selectedPhoto,
        profileVisibility,
        hideEmail,
        hidePhone,
        hideOrganization,
        password
      });

      if (response) {
        setSuccessMsg("Sovereign credentials synchronized with central server!");
      } else {
        setErrorMsg("Error negotiating updates with registry.");
      }
    } catch (err: any) {
      setErrorMsg(err.message || "Credential updates failed.");
    } finally {
      setIsSaving(false);
    }
  };

  // Handle direct Danger account deletion
  const handleDirectAccountPurge = async () => {
    if (deleteConfirmText.toLowerCase() !== "delete") {
      setErrorMsg("Deletion rejected. Type DELETE exactly to verify deletion authorization.");
      return;
    }

    try {
      const res = await deleteAccount();
      if (res) {
        setDeleteConfModal(false);
        // logout and clear UI triggered inside Context
      } else {
        setErrorMsg("Expulsion rejected. Secretariat access lockout.");
      }
    } catch {
      setErrorMsg("Failed to broadcast account deletion request.");
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6 px-1">
      
      {/* Alert ticks */}
      {successMsg && (
        <div className="bg-emerald-50 text-emerald-800 border-l-4 border-emerald-500 p-4 rounded-xl flex items-center justify-between text-xs font-bold shadow-sm animate-fade-in">
          <div className="flex items-center gap-2">
            <Check className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>🎉 {successMsg}</span>
          </div>
          <button onClick={() => setSuccessMsg("")} className="opacity-60 hover:opacity-100 font-extrabold text-[#7C3602]">✕</button>
        </div>
      )}

      {errorMsg && (
        <div className="bg-red-50 text-red-800 border-l-4 border-red-500 p-4 rounded-xl flex items-center justify-between text-xs font-bold shadow-sm animate-fade-in">
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-red-600 shrink-0" />
            <span>⚠️ {errorMsg}</span>
          </div>
          <button onClick={() => setErrorMsg("")} className="opacity-60 hover:opacity-100 font-extrabold text-[#7C3602]">✕</button>
        </div>
      )}

      {/* Header section with completion metric ring */}
      <div className="bg-white rounded-3xl p-6 shadow-sm border border-orange-100 grid grid-cols-1 md:grid-cols-3 gap-6 items-center">
        
        <div className="md:col-span-2 space-y-2">
          <span className="text-[10px] uppercase font-bold tracking-wider text-oyf-orange font-mono">
            Identity Control Room
          </span>
          <h2 className="font-display font-black text-xl md:text-2xl text-oyf-heritage uppercase">
            Delegation Coordinates Settings
          </h2>
          <p className="text-xs text-slate-500 leading-relaxed max-w-lg">
            Ensure your digital passport, visibility preferences, and collaboration credentials are kept up to date for smart matchmaking algorithms to synchronize appropriately.
          </p>
        </div>

        {/* Progress Ring Card */}
        <div className="bg-gradient-to-br from-orange-50 to-amber-50 rounded-2xl p-4 flex items-center justify-between gap-4 border border-orange-100">
          <div className="space-y-1">
            <p className="text-xs font-bold text-[#7C3602] uppercase font-display leading-tight">Completeness Index</p>
            <p className="text-[10px] text-slate-500">
              {completeness === 100 ? "Gold Badge Level ✨" : `${missingFields.length} actions remaining`}
            </p>
          </div>

          <div className="relative w-16 h-16 shrink-0 flex items-center justify-center">
            {/* SVG Progress Ring */}
            <svg className="w-full h-full -rotate-90">
              <circle
                cx="32"
                cy="32"
                r="26"
                stroke="rgba(240, 109, 1, 0.1)"
                strokeWidth="5"
                fill="transparent"
              />
              <circle
                cx="32"
                cy="32"
                r="26"
                stroke="#F06D01"
                strokeWidth="5"
                fill="transparent"
                strokeDasharray="163.36"
                strokeDashoffset={163.36 - (163.36 * completeness) / 100}
                className="transition-all duration-1000 ease-out"
              />
            </svg>
            <span className="absolute text-[12px] font-black text-[#7C3602] font-mono">
              {completeness}%
            </span>
          </div>
        </div>

      </div>

      {/* Completeness helper panel */}
      {missingFields.length > 0 && (
        <div className="bg-white rounded-3xl p-5 shadow-sm border border-orange-100 space-y-3">
          <p className="text-xs font-black uppercase text-[#7D2272] flex items-center gap-1.5 leading-none">
            🚀 Accelerate Profile Visibility
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {missingFields.map((field, index) => (
              <button
                key={index}
                onClick={() => snapToInput(field.ref)}
                className="bg-neutral-50 hover:bg-orange-50/50 p-2.5 rounded-xl text-left border border-neutral-150 transition-all flex items-center justify-between group cursor-pointer"
              >
                <div className="flex items-center gap-2 min-w-0">
                  <span className="w-1.5 h-1.5 rounded-full bg-oyf-orange shrink-0"></span>
                  <p className="text-[11px] font-semibold text-slate-600 truncate leading-none">{field.label}</p>
                </div>
                <span className="text-[10px] text-oyf-orange font-bold uppercase shrink-0 opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pl-1">
                  Fix ⚡
                </span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Master Form settings */}
      <form onSubmit={handleSaveAll} className="space-y-6">

        {/* SECTION 1: Bio / Avatar Details */}
        <div className="bg-white rounded-3xl p-6 shadow-sm border border-orange-100 space-y-6">
          <div className="border-b border-slate-100 pb-3 flex items-center gap-2">
            <User className="w-5 h-5 text-oyf-orange" />
            <h3 className="font-display font-bold text-sm uppercase text-oyf-heritage">Professional Details</h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            
            {/* Avatar block with active cropping triggers */}
            <div className="flex flex-col items-center space-y-4">
              <label className="text-[10px] uppercase text-oyf-text-dark/50 font-bold block text-center">
                Passport Photo
              </label>

              {/* Display frame */}
              <div className="relative group w-28 h-28 rounded-full border-4 border-orange-100 shadow-sm overflow-hidden bg-slate-100 flex items-center justify-center">
                <img 
                  src={selectedPhoto} 
                  alt="avatar preview" 
                  className="w-full h-full object-cover transition-transform group-hover:scale-105"
                  referrerPolicy="no-referrer"
                />
                
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="absolute inset-0 bg-black/40 text-white flex flex-col items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer text-center p-2"
                >
                  <ImageIcon className="w-5 h-5 mb-1" />
                  <span className="text-[9px] font-bold uppercase tracking-wider">Device Upload</span>
                </button>
              </div>

              {/* Action buttons */}
              <div className="flex items-center gap-2">
                <input 
                  type="file" 
                  ref={fileInputRef}
                  onChange={handleFileChange}
                  accept="image/*"
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="px-3 py-1.5 bg-neutral-100 hover:bg-neutral-200 text-[10px] font-bold uppercase rounded-lg cursor-pointer transition-colors"
                >
                  Replace Device File
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedPhoto("https://api.dicebear.com/7.x/shapes/svg?seed=Reset")}
                  className="px-3 py-1.5 bg-red-50 hover:bg-red-100 text-red-700 text-[10px] font-bold uppercase rounded-lg cursor-pointer transition-colors"
                >
                  Reset Avatar
                </button>
              </div>

              {/* Preset avatars choices */}
              <div className="text-center space-y-1.5 pt-2">
                <p className="text-[9px] uppercase text-slate-500 font-bold">Or select a pattern stamp</p>
                <div className="flex justify-center gap-1.5">
                  {avatarChoices.map(av => (
                    <button
                      key={av}
                      type="button"
                      onClick={() => {
                        setSelectedPhoto(av);
                        setSuccessMsg("Stamper selected! Save coordinates below.");
                      }}
                      className={`p-1 rounded-lg border-2 cursor-pointer transition-all ${selectedPhoto === av ? 'border-oyf-orange scale-108 bg-orange-50/40' : 'border-neutral-150'}`}
                    >
                      <img src={av} alt="option avatar" className="w-6 h-6 rounded-md" referrerPolicy="no-referrer" />
                    </button>
                  ))}
                </div>
              </div>

            </div>

            {/* Inputs block column */}
            <div className="md:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-4">
              
              <div className="space-y-1">
                <label className="text-[10px] uppercase text-[#7C3602] font-extrabold block pl-1">Full Delegate Name</label>
                <input 
                  type="text" 
                  ref={nameRef}
                  value={fullName}
                  required
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full bg-neutral-55 border border-neutral-200 text-xs p-3 rounded-xl focus:outline-none focus:border-oyf-orange/45 font-bold text-neutral-850"
                  placeholder="Aba Ama Tetteh"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] uppercase text-[#7C3602] font-extrabold block pl-1">Sovereign Email Contact (Immutable)</label>
                <input 
                  type="email" 
                  disabled
                  value={currentUser.email}
                  className="w-full bg-neutral-100 border border-neutral-150 text-slate-500 text-xs p-3 rounded-xl cursor-not-allowed font-medium"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] uppercase text-[#7C3602] font-extrabold block pl-1">Permanent Mobile Number</label>
                <input 
                  type="tel" 
                  ref={phoneRef}
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full bg-neutral-55 border border-neutral-200 text-xs p-3 rounded-xl focus:outline-none focus:border-oyf-orange/45 font-bold text-neutral-850"
                  placeholder="+233 24 123 4567"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] uppercase text-[#7C3602] font-extrabold block pl-1">Sovereign Flag Nation</label>
                <select 
                  value={country}
                  onChange={(e) => setCountry(e.target.value)}
                  className="w-full bg-neutral-55 border border-neutral-200 text-xs p-3 rounded-xl focus:outline-none font-bold text-neutral-800"
                >
                  {africanCountries.map(c => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>

              <div className="space-y-1 col-span-1 sm:col-span-2">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-[10px] uppercase text-[#7C3602] font-extrabold block pl-1">City Coordinates</label>
                    <input 
                      type="text" 
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      className="w-full bg-neutral-55 border border-neutral-200 text-xs p-3 rounded-xl focus:outline-none focus:border-oyf-orange/45 font-bold text-neutral-850"
                      placeholder="Accra / Kigali / Kumasi"
                    />
                  </div>
                  
                  <div className="space-y-1">
                    <label className="text-[10px] uppercase text-[#7C3602] font-extrabold block pl-1">Official User Stakeholder Sector</label>
                    <select 
                      value={userType}
                      onChange={(e) => setUserType(e.target.value)}
                      className="w-full bg-neutral-55 border border-neutral-200 text-xs p-3 rounded-xl focus:outline-none font-bold text-neutral-800"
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
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] uppercase text-[#7C3602] font-extrabold block pl-1">Primary Affiliation / Corporate entity</label>
                <input 
                  type="text" 
                  ref={orgRef}
                  value={organization}
                  onChange={(e) => setOrganization(e.target.value)}
                  className="w-full bg-neutral-55 border border-neutral-200 text-xs p-3 rounded-xl focus:outline-none focus:border-oyf-orange/45 font-bold text-neutral-850"
                  placeholder="Youth Arise Organisation"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] uppercase text-[#7C3602] font-extrabold block pl-1">Professional position / Role</label>
                <input 
                  type="text" 
                  ref={posRef}
                  value={position}
                  onChange={(e) => setPosition(e.target.value)}
                  className="w-full bg-neutral-55 border border-neutral-200 text-xs p-3 rounded-xl focus:outline-none focus:border-oyf-orange/45 font-bold text-neutral-850"
                  placeholder="Civic Innovation Director"
                />
              </div>

            </div>

          </div>

          {/* Biography details area */}
          <div className="space-y-1 pt-2">
            <label className="text-[10px] uppercase text-[#7C3602] font-extrabold block pl-1">Professional Biography</label>
            <textarea 
              ref={bioRef}
              rows={3}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              className="w-full bg-neutral-55 border border-neutral-200 text-xs p-3.5 rounded-xl focus:outline-none focus:border-oyf-orange/45 font-medium text-neutral-850"
              placeholder="Tell peers what drives you towards sovereign continental development goals..."
            />
          </div>

          {/* Composable matrix inputs */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            
            {/* Skills dynamic manager */}
            <div className="space-y-2">
              <label className="text-[10px] uppercase text-[#7C3602] font-extrabold block pl-1">Sector Skills (Separate, press enter / comma)</label>
              
              <div className="flex items-center gap-1.5 bg-neutral-55 border border-neutral-200 rounded-xl p-2.5">
                <input 
                  type="text"
                  ref={skillRef}
                  value={skillInput}
                  onChange={(e) => setSkillInput(e.target.value)}
                  onKeyDown={handleSkillKeyDown}
                  placeholder="Add skill..."
                  className="bg-transparent text-xs focus:outline-none w-full font-bold"
                />
                <button
                  type="button"
                  onClick={() => {
                    const clean = skillInput.trim();
                    if (clean && !skills.includes(clean)) {
                      setSkills([...skills, clean]);
                      setSkillInput("");
                    }
                  }}
                  className="bg-oyf-orange/15 text-oyf-orange p-1 rounded-md hover:bg-oyf-orange/25"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>

              {/* Tag rendering array */}
              <div className="flex flex-wrap gap-1.5 pt-1">
                {skills.map((sk, index) => (
                  <span 
                    key={index} 
                    className="inline-flex items-center gap-1.5 bg-neutral-100 hover:bg-neutral-200 text-slate-700 text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-lg border border-neutral-200 transition-colors"
                  >
                    {sk}
                    <button type="button" onClick={() => removeSkill(index)} className="hover:text-red-600 transition-colors">
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                ))}
                {skills.length === 0 && (
                  <p className="text-[10px] italic text-slate-400 pl-1">No skills configured yet.</p>
                )}
              </div>

            </div>

            {/* Agenda interests dynamic editor */}
            <div className="space-y-2">
              <label className="text-[10px] uppercase text-[#7C3602] font-extrabold block pl-1">Symposium Interests (separate and enter)</label>
              
              <div className="flex items-center gap-1.5 bg-neutral-55 border border-neutral-200 rounded-xl p-2.5">
                <input 
                  type="text"
                  ref={interestRef}
                  value={interestInput}
                  onChange={(e) => setInterestInput(e.target.value)}
                  onKeyDown={handleInterestKeyDown}
                  placeholder="Add interest..."
                  className="bg-transparent text-xs focus:outline-none w-full font-bold"
                />
                <button
                  type="button"
                  onClick={() => {
                    const clean = interestInput.trim();
                    if (clean && !interests.includes(clean)) {
                      setInterests([...interests, clean]);
                      setInterestInput("");
                    }
                  }}
                  className="bg-oyf-orange/15 text-oyf-orange p-1 rounded-md hover:bg-oyf-orange/25"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>

              {/* Tag array rendering */}
              <div className="flex flex-wrap gap-1.5 pt-1">
                {interests.map((it, index) => (
                  <span 
                    key={index} 
                    className="inline-flex items-center gap-1.5 bg-indigo-50/75 hover:bg-indigo-100 text-oyf-purple text-[10px] font-extrabold uppercase tracking-wider px-2.5 py-1 rounded-lg border border-[#7D2272]/15 transition-colors"
                    style={{ color: "#7D2272" }}
                  >
                    {it}
                    <button type="button" onClick={() => removeInterest(index)} className="hover:text-red-600 transition-colors">
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                ))}
                {interests.length === 0 && (
                  <p className="text-[10px] italic text-slate-400 pl-1">No aspirations listed yet.</p>
                )}
              </div>

            </div>

          </div>

          {/* Social fields URL details */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
            
            <div className="space-y-1">
              <label className="text-[10px] uppercase text-[#7C3602] font-extrabold block pl-1 flex items-center gap-1">
                <LinkIcon className="w-3.5 h-3.5 text-oyf-orange" /> Personal Website URL
              </label>
              <input 
                type="text" 
                value={website}
                onChange={(e) => setWebsite(e.target.value)}
                className="w-full bg-neutral-55 border border-neutral-200 text-xs p-3 rounded-xl focus:outline-none focus:border-oyf-orange/45 font-bold text-neutral-850"
                placeholder="https://aba-tetteh.space"
              />
            </div>

            <div className="space-y-1">
              <label className="text-[10px] uppercase text-[#7C3602] font-extrabold block pl-1 flex items-center gap-1">
                <Fingerprint className="w-3.5 h-3.5 text-[#7D2272]" /> LinkedIn Public handle
              </label>
              <input 
                type="text" 
                value={linkedIn}
                onChange={(e) => setLinkedIn(e.target.value)}
                className="w-full bg-neutral-55 border border-neutral-200 text-xs p-3 rounded-xl focus:outline-none focus:border-oyf-orange/45 font-bold text-neutral-850"
                placeholder="https://linkedin.com/in/aba-tetteh"
              />
            </div>

          </div>

        </div>

        {/* SECTION 2: Granular Privacy Controls */}
        <div className="bg-white rounded-3xl p-6 shadow-sm border border-orange-100 space-y-6">
          <div className="border-b border-slate-100 pb-3 flex items-center gap-2">
            <Shield className="w-5 h-5 text-emerald-600" />
            <h3 className="font-display font-bold text-sm uppercase text-oyf-heritage">Privacy & Exposure Gates</h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            
            <div className="space-y-1.5 md:border-r md:border-slate-100 md:pr-6">
              <label className="text-[10px] uppercase text-[#7C3602] font-extrabold block pl-1">
                Directory Profile Visibility Range
              </label>
              <p className="text-[11px] text-slate-500 leading-tight">
                Control who is allowed to inspect your Digital credentials, bio indices, and connection details.
              </p>
              
              <div className="pt-2">
                <select
                  value={profileVisibility}
                  onChange={(e) => setProfileVisibility(e.target.value as any)}
                  className="w-full bg-neutral-55 border border-neutral-200 text-xs p-3 rounded-xl focus:outline-none font-bold text-[#7C3602] uppercase tracking-wider"
                >
                  <option value="Public">Public (Global Assembly)</option>
                  <option value="Delegates Only">Attendees & Partners Only</option>
                  <option value="Connections Only">My Approved Connections Only</option>
                </select>
              </div>
            </div>

            <div className="md:col-span-2 space-y-4">
              <p className="text-[10px] uppercase text-slate-500 font-bold block">Individual Attribute Concealments</p>
              
              <div className="space-y-3">
                
                <label className="flex items-start gap-3 p-3 rounded-xl border border-neutral-150 bg-neutral-50/40 hover:bg-neutral-50 cursor-pointer transition-all">
                  <input 
                    type="checkbox" 
                    checked={hideEmail}
                    onChange={(e) => setHideEmail(e.target.checked)}
                    className="mt-0.5 accent-emerald-600 w-4.5 h-4.5 cursor-pointer rounded-md"
                  />
                  <div className="leading-tight">
                    <p className="text-xs font-bold text-slate-700">Hide Sovereign Email Address</p>
                    <span className="text-[10px] text-slate-500 font-medium">Keep email private. Connected delegates must use Chat consensual portals instead.</span>
                  </div>
                </label>

                <label className="flex items-start gap-3 p-3 rounded-xl border border-neutral-150 bg-neutral-50/40 hover:bg-neutral-50 cursor-pointer transition-all">
                  <input 
                    type="checkbox" 
                    checked={hidePhone}
                    onChange={(e) => setHidePhone(e.target.checked)}
                    className="mt-0.5 accent-emerald-600 w-4.5 h-4.5 cursor-pointer rounded-md"
                  />
                  <div className="leading-tight">
                    <p className="text-xs font-bold text-slate-700">Conceal Mobile Number Coordinates</p>
                    <span className="text-[10px] text-slate-500 font-medium">Conceal phone number from non-organizing peers entirely.</span>
                  </div>
                </label>

                <label className="flex items-start gap-3 p-3 rounded-xl border border-neutral-150 bg-neutral-50/40 hover:bg-neutral-50 cursor-pointer transition-all">
                  <input 
                    type="checkbox" 
                    checked={hideOrganization}
                    onChange={(e) => setHideOrganization(e.target.checked)}
                    className="mt-0.5 accent-emerald-600 w-4.5 h-4.5 cursor-pointer rounded-md"
                  />
                  <div className="leading-tight">
                    <p className="text-xs font-bold text-slate-700">Anonymize Corporate Affiliation</p>
                    <span className="text-[10px] text-slate-500 font-medium">Conceal your organization representation. Profile will indicate "Independent Activist".</span>
                  </div>
                </label>

              </div>
            </div>

          </div>

        </div>

        {/* SECTION 3: Account Pass-Access Key Security */}
        <div className="bg-white rounded-3xl p-6 shadow-sm border border-orange-100 space-y-6">
          <div className="border-b border-slate-100 pb-3 flex items-center gap-2">
            <Lock className="w-5 h-5 text-indigo-600" />
            <h3 className="font-display font-bold text-sm uppercase text-oyf-heritage">Security Credentials</h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
            <div className="space-y-1.5">
              <label className="text-[10px] uppercase text-[#7C3602] font-extrabold block pl-1">
                Change Sovereign Passkey
              </label>
              <p className="text-[11px] text-slate-500 leading-tight">
                Modify your security token for the registry badge scanner login sequence. Keep it robust.
              </p>
            </div>

            <div className="space-y-1">
              <label className="text-[10px] uppercase text-neutral-400 font-bold block pl-1">Set New Passkey (Password)</label>
              <input 
                type="password" 
                value={password}
                required
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-neutral-55 border border-neutral-200 text-xs p-3 rounded-xl focus:outline-none focus:border-oyf-orange/45 font-mono font-bold"
                placeholder="••••••••"
              />
            </div>
          </div>
        </div>

        {/* Action button submits */}
        <div className="flex justify-end pt-2">
          <button
            type="submit"
            disabled={isSaving}
            className="px-8 py-3.5 bg-oyf-orange hover:bg-neutral-900 text-white font-extrabold text-xs uppercase tracking-widest rounded-xl cursor-pointer shadow-md transition-colors flex items-center gap-2"
          >
            {isSaving ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin shrink-0" />
                <span>Negotiating Registry...</span>
              </>
            ) : (
              <span>Synchronize Coordinates ⚡</span>
            )}
          </button>
        </div>

      </form>

      {/* SECTION 4: Danger Zone account expulsion */}
      <div className="bg-white rounded-3xl p-6 shadow-sm border border-red-150 space-y-6">
        <div className="border-b border-red-100 pb-3 flex items-center gap-2">
          <Trash2 className="w-5 h-5 text-red-600" />
          <h3 className="font-display font-bold text-sm uppercase text-red-700">Registry Danger Zone</h3>
        </div>

        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6 bg-red-50/40 p-4.5 rounded-2xl border border-red-100">
          <div className="space-y-1.5 max-w-xl">
            <p className="text-xs font-bold text-red-800 uppercase flex items-center gap-1.5 leading-none">
              🚨 Permanent Expulsion of Delegate Badge
            </p>
            <p className="text-[11px] text-slate-500 leading-relaxed">
              Expunging your credentials will delete your Digital QR badge, connections matching cache, policy forum discussions logs, and private direct message channels index from the directory permanently. This action is irreversible.
            </p>
          </div>

          <button
            type="button"
            onClick={() => {
              setDeleteConfirmText("");
              setDeleteConfModal(true);
            }}
            className="px-5 py-2.5 bg-red-600 hover:bg-neutral-900 text-white text-[10px] font-black uppercase tracking-wider rounded-xl cursor-pointer shrink-0 transition-all border border-red-700"
          >
            Expunge Badge Profile
          </button>
        </div>
      </div>

      {/* Embedded Crop Sandbox Modal Overlay */}
      {cropModalOpen && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center p-4 z-50 animate-fade-in">
          <div className="bg-slate-900 text-white rounded-3xl max-w-md w-full overflow-hidden border border-white/10 shadow-2xl p-6 space-y-6">
            
            <div className="text-center space-y-1">
              <h3 className="font-display font-black text-sm uppercase text-oyf-orange tracking-wider">
                Sovereign Lens Coordinate
              </h3>
              <p className="text-[11px] text-slate-400">
                Drag to center inside circular lens, zoom, then lock in.
              </p>
            </div>

            {/* Sandbox Draw Screen */}
            <div className="flex justify-center">
              <canvas
                ref={cropCanvasRef}
                width={300}
                height={300}
                onMouseDown={handleCropMouseDown}
                onMouseMove={handleCropMouseMove}
                onMouseUp={handleCropMouseUp}
                onMouseLeave={handleCropMouseUp}
                className="rounded-2xl border border-white/10 cursor-move bg-slate-950 max-w-full"
              />
            </div>

            {/* Slider zoom scale handles */}
            <div className="space-y-2">
              <div className="flex justify-between items-center text-[10px] uppercase font-mono tracking-wider opacity-85">
                <span>Scale Lens</span>
                <span className="font-bold text-oyf-orange">{Math.round(cropZoom * 100)}%</span>
              </div>
              <input 
                type="range"
                min="0.8"
                max="3"
                step="0.05"
                value={cropZoom}
                onChange={(e) => setCropZoom(parseFloat(e.target.value))}
                className="w-full accent-oyf-orange bg-slate-700 h-1.5 rounded-lg appearance-none cursor-pointer"
              />
            </div>

            {/* Buttons trigger crops */}
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setCropModalOpen(false)}
                className="flex-1 py-3 bg-white/10 hover:bg-white/20 text-xs font-bold uppercase rounded-xl transition-colors cursor-pointer"
              >
                Retreat coordinates
              </button>
              
              <button
                type="button"
                onClick={performCropExtraction}
                className="flex-1 py-3 bg-oyf-orange hover:bg-[#F7B346] text-white text-xs font-black uppercase rounded-xl shadow-md transition-colors cursor-pointer"
              >
                Confirm crop ⚡
              </button>
            </div>

          </div>
        </div>
      )}

      {/* Delete Confirmation check modal */}
      {deleteConfModal && (
        <div className="fixed inset-0 bg-black/65 flex items-center justify-center p-4 z-50 animate-fade-in backdrop-blur-xs">
          <div className="bg-white text-oyf-text-dark rounded-3xl max-w-md w-full overflow-hidden shadow-2xl p-6.5 space-y-5 border border-red-150">
            
            <div className="flex items-center gap-3 text-red-700">
              <AlertTriangle className="w-6 h-6 shrink-0" />
              <h3 className="font-display font-black text-sm uppercase tracking-wider">
                Badge Registry Expulsion Warning!
              </h3>
            </div>

            <p className="text-xs text-slate-500 leading-relaxed">
              This will permanently expunge your credentials on the Orange Youth Festival registry. All connected peer histories, messaging streams, and metrics entries for <span className="font-bold text-[#7C3602]">{fullName}</span> will be deleted.
            </p>

            <div className="space-y-2 bg-red-50/50 p-4 rounded-xl border border-red-100">
              <label className="text-[10px] uppercase font-bold text-red-800 tracking-wider block">
                Type "DELETE" to authorize badge expunging
              </label>
              <input 
                type="text"
                placeholder="DELETE"
                value={deleteConfirmText}
                onChange={(e) => setDeleteConfirmText(e.target.value)}
                className="w-full bg-white border border-red-150 text-xs p-3 rounded-lg focus:outline-none focus:border-red-500 font-mono font-bold"
              />
            </div>

            <div className="flex items-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => setDeleteConfModal(false)}
                className="flex-1 py-3 bg-slate-100 hover:bg-slate-200 text-xs font-bold uppercase rounded-xl transition-colors cursor-pointer text-slate-700"
              >
                Retreat
              </button>
              
              <button
                type="button"
                onClick={handleDirectAccountPurge}
                disabled={deleteConfirmText.toLowerCase() !== "delete"}
                className={`flex-1 py-3 text-white text-xs font-black uppercase rounded-xl shadow-md transition-all ${
                  deleteConfirmText.toLowerCase() === "delete" 
                    ? 'bg-red-600 hover:bg-red-750 cursor-pointer' 
                    : 'bg-red-300 cursor-not-allowed opacity-70'
                }`}
              >
                Expunge Profile 💥
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}
