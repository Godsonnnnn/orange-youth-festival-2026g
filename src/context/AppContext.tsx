import React, { createContext, useContext, useState, useEffect, ReactNode } from "react";
import { UserProfile, Connection, Message, Session, PolicyLab, Exhibitor, Announcement } from "../types";
import { GoogleGenAI } from "@google/genai";
import { 
  createUserWithEmailAndPassword, 
  signInWithEmailAndPassword, 
  signOut, 
  sendPasswordResetEmail,
  onAuthStateChanged 
} from "firebase/auth";
import { 
  doc, 
  getDoc, 
  setDoc, 
  deleteDoc, 
  collection, 
  getDocs 
} from "firebase/firestore";
import { db, auth } from "../firebase";

interface ChatPartner {
  id: string;
  fullName: string;
  userType: string;
  profilePhoto?: string;
  country: string;
  organization: string;
}

interface AppContextType {
  currentUser: UserProfile | null;
  profiles: UserProfile[];
  connections: Connection[];
  activeMessages: Message[];
  announcements: Announcement[];
  sessions: Session[];
  exhibitors: Exhibitor[];
  leaderboard: UserProfile[];
  matches: { profile: UserProfile; score: number; reason: string }[];
  isMatchingLoading: boolean;
  activeLab: any | null; // Detailed Policy Lab layout

  // Authentication
  login: (email: string, password?: string) => Promise<boolean>;
  register: (form: any) => Promise<boolean>;
  logout: () => void;
  updateProfile: (data: any) => Promise<boolean>;
  deleteAccount: () => Promise<boolean>;
  blockUser: (targetId: string) => Promise<boolean>;
  unblockUser: (targetId: string) => Promise<boolean>;
  resetPassword: (email: string) => Promise<void>;

  // Loaders
  loadProfiles: (filters?: any) => Promise<void>;
  loadConnections: () => Promise<void>;
  loadAnnouncements: () => Promise<void>;
  loadSessions: (dayIndex?: number, category?: string) => Promise<void>;
  loadExhibitors: () => Promise<void>;
  loadLeaderboard: () => Promise<void>;
  loadActiveLab: (labId: string) => Promise<void>;

  // Networking
  sendConnectionRequest: (receiverId: string) => Promise<void>;
  respondConnectionRequest: (connectionId: string, status: 'connected' | 'rejected') => Promise<void>;

  // Discussions & Forums
  postLabDiscussion: (labId: string, content: string) => Promise<void>;
  voteInLabPoll: (pollId: string, optionIndex: number) => Promise<void>;

  // Messaging
  loadChatMessages: (chatType: 'private' | 'group', targetId: string) => Promise<void>;
  sendChatMessage: (chatType: 'private' | 'group', targetId: string, content: string) => Promise<void>;
  addMessageReaction: (messageId: string, emoji: string) => Promise<void>;

  // Exhibitor Engagement
  submitExhibitorReview: (exhibitorId: string, rating: number, comment: string) => Promise<void>;
  requestExhibitorMeeting: (exhibitorId: string, slot: string, title?: string) => Promise<void>;

  // AI Helpers
  runSmartMatching: () => Promise<void>;
  askAIConcierge: (text: string) => Promise<string>;
  conciergeChatHistory: { role: 'user' | 'model'; text: string }[];
  clearConciergeChat: () => void;
  isConciergeLoading: boolean;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

// Core Seed Data (Pre-configured Fallbacks)
const DEFAULT_PROFILES = [
  {
    id: "spk-1",
    email: "aya@yaouth.org",
    fullName: "Aya Chebbi",
    country: "Tunisia",
    organization: "African Union",
    position: "Former AU Envoy on Youth",
    profession: "Diplomat & African Youth Leaders Activist",
    bio: "Aya Chebbi is a multi-award-winning African Youth Leaders strategist and diplomat. She served as the first Envoy on Youth at the African Union, introducing innovative youth engagements across the continent.",
    skills: ["Diplomacy", "Policy Advocacy", "Governance", "Agenda 2063"],
    interests: ["Youth Empowerment", "Youth Network", "Inclusive Development"],
    linkedInUrl: "https://linkedin.com/in/ayachebbi",
    website: "https://ayachebbi.com",
    profilePhoto: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&q=80&w=250",
    qrCodeValue: "OYF2026-SPK1-AYACHEBBI",
    connectionCount: 142,
    networkingScore: 920,
    badges: ["Connector", "Influencer", "Ambassador"],
    userType: "Speaker",
    collaborationInterests: ["Policy Mentorship", "Youth Coalition Building"],
    createdAt: new Date().toISOString()
  },
  {
    id: "spk-2",
    email: "kwame.a@techghana.com",
    fullName: "Dr. Kwame Anani",
    country: "Ghana",
    organization: "Accra Digital Ventures",
    position: "Managing Partner",
    profession: "Venture Capitalist & Tech Investor",
    bio: "KWAME is a pioneering high-tech venture capital expert looking to back youth-led initiatives solving local challenges using tech in Africa. Active speaker and mentor in West Africa.",
    skills: ["Venture Capital", "Business Strategy", "Scaleups", "Tech Advisory"],
    interests: ["Fintech", "AgriTech", "Investment Strategy", "Youth Startups"],
    linkedInUrl: "https://linkedin.com/in/kwame-anani",
    website: "https://accradigital.vc",
    profilePhoto: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=250",
    qrCodeValue: "OYF2026-SPK2-KWAMEANANI",
    connectionCount: 310,
    networkingScore: 1250,
    badges: ["Connector", "Innovator", "Collaborator", "Influencer"],
    userType: "Investor",
    collaborationInterests: ["Pitch Mentoring", "Startup Seed Funding"],
    createdAt: new Date().toISOString()
  },
  {
    id: "del-1",
    email: "fatou.faye@gambiafinance.org",
    fullName: "Fatou Faye",
    country: "Gambia",
    organization: "Youth for Sustainable Africa",
    position: "Regional Coordinator",
    profession: "Development practitioner",
    bio: "Passionate about regional integration and economic growth. Advocating for Aspiration 1 (A Prosperous Africa) by deploying vocational training hubs for young entrepreneurs in West Africa.",
    skills: ["Project Management", "Vocational Education", "Public Speaking"],
    interests: ["Regional Integration", "Unemployment Alleviation", "Social Impact"],
    linkedInUrl: "https://linkedin.com/in/fatou-faye",
    profilePhoto: "https://images.unsplash.com/photo-1531123897727-8f129e1688ce?auto=format&fit=crop&q=80&w=250",
    qrCodeValue: "OYF2026-DEL1-FATOUFAYE",
    connectionCount: 12,
    networkingScore: 210,
    badges: ["Connector"],
    userType: "Delegate",
    collaborationInterests: ["International Youth Network Partnerships", "Skill Sharing Systems"],
    createdAt: new Date().toISOString()
  },
  {
    id: "del-2",
    email: "chidi.okafor@nigeriatech.io",
    fullName: "Chidi Okafor",
    country: "Nigeria",
    organization: "Naija Harvest Labs",
    position: "Founder & CTO",
    profession: "AgriTech Developer",
    bio: "Developing low-cost IoT soil monitors for smallholder maize farmers in Enugu. Participating in the Innovation Expo to connect with OYF Community partners and sub-saharan seed investors.",
    skills: ["Embedded Systems", "React Native", "Agronomy AI", "TypeScript"],
    interests: ["AgriTech", "Renewable Energy", "Hardware Prototyping"],
    linkedInUrl: "https://linkedin.com/in/chidi-okafor",
    website: "https://naijaharvest.io",
    profilePhoto: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&q=80&w=250",
    qrCodeValue: "OYF2026-DEL2-CHIDIOKAFOR",
    connectionCount: 45,
    networkingScore: 350,
    badges: ["Innovator", "Collaborator"],
    userType: "Exhibitor",
    collaborationInterests: ["West-African Expansion", "Agritech Trials"],
    createdAt: new Date().toISOString()
  },
  {
    id: "del-3",
    email: "fiona.m@kenyapolicylab.go.ke",
    fullName: "Fiona Mwangi",
    country: "Kenya",
    organization: "Council of Youth Leaders",
    position: "Policy Analyst",
    profession: "Public Policy Specialist",
    bio: "Fiona is a public policy designer representing Kenya. She is highly passionate about Policy Lab 3 (Good Governance & Rule of Law) and building robust digital civic technologies for youth parliament processes.",
    skills: ["Policy Design", "Civic Tech", "Constitutional Law", "Governance"],
    interests: ["Governance", "Civic Engagement", "Human Rights", "Policy Labs"],
    linkedInUrl: "https://linkedin.com/in/fiona-mwangi",
    profilePhoto: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&q=80&w=250",
    qrCodeValue: "OYF2026-DEL3-FIONAMWANGI",
    connectionCount: 52,
    networkingScore: 480,
    badges: ["Collaborator", "Influencer"],
    userType: "Delegate",
    collaborationInterests: ["Comparative Constitution Reviews", "Youth Parliaments"],
    createdAt: new Date().toISOString()
  }
];

const DEFAULT_SCHEDULE = [
  {
    id: "sess-1",
    title: "OYF 2026 Opening Ceremony & Accreditation",
    description: "Welcome address by YAO officials, accreditation and badge pickup at the Valley View University Grand Auditorium, alongside cultural performances and delegate orientations.",
    venue: "Main Hall, VVU Grand Auditorium",
    speakerIds: ["spk-1"],
    speakerNames: ["Aya Chebbi", "Youth Arise Executive Committee"],
    category: "Accreditation & Welcome",
    dayIndex: 1,
    time: "09:00 AM",
    duration: "4 hours"
  },
  {
    id: "sess-2",
    title: "Opening Plenary - Youth Sovereignty & Agenda 2063",
    description: "Setting the scene for our general symposium theme 'Innovating for Sovereignty: African Youth as Architects of Agenda 2063'. Contextualizing African Youth Community resource self-reliance.",
    venue: "Main Hall, VVU Grand Auditorium",
    speakerIds: ["spk-1"],
    speakerNames: ["Aya Chebbi"],
    category: "Plenary Forum",
    dayIndex: 1,
    time: "02:00 PM",
    duration: "2 hours"
  },
  {
    id: "sess-3",
    title: "Co-Designing Policy Labs Unboxing",
    description: "The official launch of 7 critical Aspiration Labs where delegates are assigned to aspiration groups to debate, craft, and codify formal resolutions for the African Union Youth Division.",
    venue: "Policy Complex, Pavilion A",
    speakerIds: ["spk-1"],
    speakerNames: ["Aya Chebbi"],
    category: "Policy Labs",
    dayIndex: 2,
    time: "09:00 AM",
    duration: "3 hours"
  },
  {
    id: "sess-4",
    title: "Venture Financing and African Growth Seeds",
    description: "Interactive session examining venture capital flow in sub-Saharan ecosystems. Learn how seed programs connect active investors with tech innovators directly.",
    venue: "Expo Room B",
    speakerIds: ["spk-2"],
    speakerNames: ["Dr. Kwame Anani"],
    category: "Investor Roundtable",
    dayIndex: 2,
    time: "02:00 PM",
    duration: "1.5 hours"
  },
  {
    id: "sess-5",
    title: "Grand Innovation Expo Opening Night",
    description: "Official walkthrough of the interactive exhibition hall featuring 100+ youth-led startups showcasing prototypes in AgriTech, Clean Energy, Web3, and Health.",
    venue: "Multi-Purpose Sports Complex",
    speakerIds: ["spk-2", "del-2"],
    speakerNames: ["Dr. Kwame Anani", "Chidi Okafor"],
    category: "Innovation Showcase",
    dayIndex: 2,
    time: "04:30 PM",
    duration: "2.5 hours"
  },
  {
    id: "sess-6",
    title: "Decentralized AgriTech for Food Sovereignty",
    description: "Chidi Okafor shares insights about developing local hardware soil trackers, and how internet connectivity constraints shape hardware optimization across remote regions.",
    venue: "Workshop Lab C",
    speakerIds: ["del-2"],
    speakerNames: ["Chidi Okafor"],
    category: "Innovation Talk",
    dayIndex: 3,
    time: "10:30 AM",
    duration: "1 hour"
  },
  {
    id: "sess-7",
    title: "Democracy, Civic-Tech, and African Union Initiatives",
    description: "Exploring state-of-the-art technological infrastructures enabling continuous civic consulting with African youth on policy reforms.",
    venue: "Policy Pavilion Room 4",
    speakerIds: ["spk-1", "del-3"],
    speakerNames: ["Aya Chebbi", "Fiona Mwangi"],
    category: "Policy Labs",
    dayIndex: 3,
    time: "02:00 PM",
    duration: "2 hours"
  },
  {
    id: "sess-8",
    title: "Drafting the Accra Youth Accord for Agenda 2063",
    description: "Aggregation of policy resolutions from all 7 aspiration labs. Group leaders present drafts for final voting. Unifying the voice of African youth delegates.",
    venue: "Grand Convention Foyer",
    speakerIds: ["spk-1", "del-3"],
    speakerNames: ["Aya Chebbi", "Fiona Mwangi"],
    category: "Policy Labs",
    dayIndex: 4,
    time: "09:30 AM",
    duration: "4 hours"
  },
  {
    id: "sess-9",
    title: "OYF gala Dinner, Talent Showcase & Tech Awards",
    description: "A glamorous celebration of youth creativity, artistic presentations, award presentations for top innovators, most active connectors, and culminating with African music performances.",
    venue: "VVU Grand Gardens",
    speakerIds: [],
    speakerNames: ["Youth Arise Performing Artists"],
    category: "Gala & Culture",
    dayIndex: 4,
    time: "07:00 PM",
    duration: "4 hours"
  },
  {
    id: "sess-10",
    title: "OYF Alumni Network Induction & Closing Council",
    description: "Transitioning the physical orange youth momentum into a permanent ecosystem. Induction into the YAO Youth Accelerator and final departure protocols.",
    venue: "Main Hall, VVU Grand Auditorium",
    speakerIds: ["spk-1", "spk-2"],
    speakerNames: ["Aya Chebbi", "Dr. Kwame Anani"],
    category: "Closing Ceremony",
    dayIndex: 5,
    time: "09:30 AM",
    duration: "3 hours"
  }
];

const DEFAULT_EXHIBITORS = [
  {
    id: "exh-1",
    startupName: "Naija Harvest Labs",
    country: "Nigeria",
    founder: "Chidi Okafor",
    description: "Building solar-powered, automated soil analytical trackers helping small farm cooperatives maximize crop yields by 60% with edge sensor diagnostics.",
    logo: "https://images.unsplash.com/photo-1444653303784-d954a82d7107?auto=format&fit=crop&q=80&w=150",
    photos: [
      "https://images.unsplash.com/photo-1593113598332-cd288d649433?auto=format&fit=crop&q=80&w=600",
      "https://images.unsplash.com/photo-1628352081506-83c43123ed6d?auto=format&fit=crop&q=80&w=600"
    ],
    demoVideo: "https://www.w3schools.com/html/mov_bbb.mp4",
    website: "https://naijaharvest.io",
    pitchDeck: "https://link-to-accra-pitch-deck.pdf",
    reviews: [
      { userId: "spk-2", userName: "Dr. Kwame Anani", rating: 5, comment: "Incredible hardware engineering. One of the few companies actually focusing on off-grid African agricultural sovereignty in concrete fields.", timestamp: new Date().toISOString() },
      { userId: "del-1", userName: "Fatou Faye", rating: 4, comment: "I saw their hardware demonstration in the Expo Hall. Highly applicable for local farmers.", timestamp: new Date().toISOString() }
    ],
    meetingRequests: [
      { id: "mr-1", requesterId: "spk-2", targetId: "exh-1", slot: "Aug 20, 03:00 PM", status: "accepted", title: "Dr. Kwame Anani & Naija Harvest Labs Seed Review", createdAt: new Date().toISOString() }
    ],
    rating: 4.5
  },
  {
    id: "exh-2",
    startupName: "Kigali Clean Grid",
    country: "Rwanda",
    founder: "Jean-Paul Habimana",
    description: "Providing localized solid-waste mini pyrolysis systems converting organic waste directly into dry biofuels and biochar fertilizers for urban housing developments.",
    logo: "https://images.unsplash.com/photo-1461749280684-dccba630e2f6?auto=format&fit=crop&q=80&w=150",
    photos: [
      "https://images.unsplash.com/photo-1509391366360-2e959784a276?auto=format&fit=crop&q=80&w=600"
    ],
    demoVideo: "https://www.w3schools.com/html/mov_bbb.mp4",
    website: "https://kigalicleangrid.rw",
    reviews: [
      { userId: "spk-1", userName: "Aya Chebbi", rating: 5, comment: "Exceptional concept aligned directly with AU Agenda 2063 carbon indicators. Demonstrates localized sovereignty perfectly.", timestamp: new Date().toISOString() }
    ],
    meetingRequests: [],
    rating: 5.0
  },
  {
    id: "exh-3",
    startupName: "Sika Wallet",
    country: "Ghana",
    founder: "Elorm Kofia",
    description: "Developing cross-border decentralized barter finance ledger facilitating direct product barter rates without systemic dollar dependencies for West African cooperatives.",
    logo: "https://images.unsplash.com/photo-1621416894569-0f39ed31d247?auto=format&fit=crop&q=80&w=150",
    photos: [
      "https://images.unsplash.com/photo-1559526324-4b87b5e36e44?auto=format&fit=crop&q=80&w=600"
    ],
    reviews: [],
    meetingRequests: [],
    rating: 4.0
  }
];

const DEFAULT_ANNOUNCEMENTS = [
  {
    id: "ann-1",
    title: "General OYF 2026 Platform Live!",
    content: "We welcome all 1,000+ Global Youth Community delegates, ministers, sponsors, innovative tech founders and YAO community leaders. Create your profile fully to enable the AI Smart Match engine to recommend your connections today!",
    type: "priority",
    pinned: true,
    timestamp: new Date().toISOString(),
    senderName: "YAO Secretariat"
  },
  {
    id: "ann-2",
    title: "Accreditation and Room Allocation",
    content: "Registration and badge print queues are actively processing delegates at the VVU Student Foyer. Please make sure to download your Digital QR Badge on your mobile device for rapid verification.",
    type: "normal",
    pinned: false,
    timestamp: new Date().toISOString(),
    senderName: "Logistics Team"
  }
];

const DEFAULT_POLLS = [
  {
    id: "poll-1",
    labId: "lab1",
    question: "Which sovereign resource should Africa optimize first of all for industrial funding?",
    options: ["Agricultural Produce", "Rare Earth Minerals", "Blue Ocean Economies", "Renewable Energy grids"],
    votes: {
      "spk-1": 1,
      "del-1": 1,
      "del-2": 0
    },
    active: true
  },
  {
    id: "poll-2",
    labId: "lab3",
    question: "Do you believe civic tech can successfully decentralize national policy drafting processes?",
    options: ["Absolutely, civic tech is key", "Yes, but with hybrid physical oversight", "No, state policy requires traditional assemblies"],
    votes: {
      "del-3": 0,
      "spk-1": 1
    },
    active: true
  }
];

const DEFAULT_LABS = [
  { id: "lab1", title: "Lab 1: Wealth & Progress", aspiration: "Aspiration 1", overview: "Focusing on a prosperous Africa based on inclusive growth. Exploring youth-led strategies on agricultural industrialization and vocational economies.", resources: [{ name: "AU Agenda 2063 Framework Paper", url: "https://au.int/agenda2063", type: "PDF" }] },
  { id: "lab2", title: "Lab 2: Continental Unity", aspiration: "Aspiration 2", overview: "An integrated continent, politically united and based on ideals of youth unity and the Vision of Africa's Renaissance.", resources: [{ name: "ACFTA Implementation Guidelines", url: "https://au-afcfta.org", type: "Docs" }] },
  { id: "lab3", title: "Lab 3: Civic Tech & Law", aspiration: "Aspiration 3", overview: "An Africa of good governance, democracy, respect for human rights, justice, and the rule of law. Designing mobile digital citizen modules.", resources: [] },
  { id: "lab4", title: "Lab 4: Sovereign Peace", aspiration: "Aspiration 4", overview: "A peaceful and secure Africa. Harnessing dialogue tools and community intervention strategies to address regional insecurity.", resources: [] },
  { id: "lab5", title: "Lab 5: Cultural Identity", aspiration: "Aspiration 5", overview: "An Africa with a strong cultural identity, common heritage, shared values and ethics. Boosting indigenous knowledge and media exports globally.", resources: [] },
  { id: "lab6", title: "Lab 6: People-Driven Development", aspiration: "Aspiration 6", overview: "Development relying on the full potential of African youth and women. Building mentorship academies, business incubation networks, and direct micro-grants.", resources: [] },
  { id: "lab7", title: "Lab 7: Global Leadership", aspiration: "Aspiration 7", overview: "Africa as a strong, united, and influential global partner. Challenging multilateral structures and reforming sovereign credit metrics.", resources: [] }
];

export const AppProvider = ({ children }: { children: ReactNode }) => {
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(() => {
    const saved = localStorage.getItem("oyf_user");
    return saved ? JSON.parse(saved) : null;
  });

  const [profiles, setProfiles] = useState<UserProfile[]>([]);
  const [connections, setConnections] = useState<Connection[]>([]);
  const [activeMessages, setActiveMessages] = useState<Message[]>([]);
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [sessions, setSessions] = useState<Session[]>([]);
  const [exhibitors, setExhibitors] = useState<Exhibitor[]>([]);
  const [leaderboard, setLeaderboard] = useState<UserProfile[]>([]);
  const [matches, setMatches] = useState<{ profile: UserProfile; score: number; reason: string }[]>([]);
  const [activeLab, setActiveLab] = useState<any | null>(null);

  const [isMatchingLoading, setIsMatchingLoading] = useState(false);
  const [isConciergeLoading, setIsConciergeLoading] = useState(false);
  const [conciergeChatHistory, setConciergeChatHistory] = useState<{ role: 'user' | 'model'; text: string }[]>([]);

  // Monitor Authentication State change from Firebase in real-time
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        try {
          const userDoc = await getDoc(doc(db, "users", user.uid));
          if (userDoc.exists()) {
            const profile = userDoc.data() as UserProfile;
            setCurrentUser(profile);
            localStorage.setItem("oyf_user", JSON.stringify(profile));
          } else {
            console.warn("User authenticated but no profile doc exists yet.");
          }
        } catch (err) {
          console.error("Error loading user profile on auth state change:", err);
        }
      }
    });
    return () => unsubscribe();
  }, []);

  // Periodic seeding check on boot (ensures Firestore is ready and populated with initial seed cards)
  useEffect(() => {
    const seedSystemData = async () => {
      try {
        // 1. Seed Fallback profiles if users collection is empty
        const usersSnap = await getDocs(collection(db, "users"));
        if (usersSnap.empty) {
          for (const prof of DEFAULT_PROFILES) {
            await setDoc(doc(db, "users", prof.id), prof);
          }
        }

        // 2. Seed Sessions
        const sSnap = await getDocs(collection(db, "sessions"));
        if (sSnap.empty) {
          for (const s of DEFAULT_SCHEDULE) {
            await setDoc(doc(db, "sessions", s.id), s);
          }
        }

        // 3. Seed Exhibitors
        const eSnap = await getDocs(collection(db, "exhibitors"));
        if (eSnap.empty) {
          for (const e of DEFAULT_EXHIBITORS) {
            await setDoc(doc(db, "exhibitors", e.id), e);
          }
        }

        // 4. Seed Announcements
        const aSnap = await getDocs(collection(db, "announcements"));
        if (aSnap.empty) {
          for (const a of DEFAULT_ANNOUNCEMENTS) {
            await setDoc(doc(db, "announcements", a.id), a);
          }
        }

        // 5. Seed Polls
        const pSnap = await getDocs(collection(db, "labPolls"));
        if (pSnap.empty) {
          for (const p of DEFAULT_POLLS) {
            await setDoc(doc(db, "labPolls", p.id), p);
          }
        }

        // 6. Seed Discussions
        const dSnap = await getDocs(collection(db, "labDiscussions"));
        if (dSnap.empty) {
          const defaultDiscussions = [
            { id: "disc-1", labId: "lab1", userId: "del-1", userName: "Fatou Faye", userType: "Delegate", content: "To achieve food sovereignty we must eliminate agricultural import dependence. In Gambia we are testing local solar dry structures to preserve products.", timestamp: new Date().toISOString() },
            { id: "disc-2", labId: "lab3", userId: "del-3", userName: "Fiona Mwangi", userType: "Delegate", content: "I am hosting a roundtable draft session in space Pavilion Room 4 to collect inputs on youth digital feedback systems. Join me!", timestamp: new Date().toISOString() }
          ];
          for (const d of defaultDiscussions) {
            await setDoc(doc(db, "labDiscussions", d.id), d);
          }
        }

        // 7. Seed Messages
        const mSnap = await getDocs(collection(db, "messages"));
        if (mSnap.empty) {
          const defaultMessages = [
            { id: "msg-g1", chatType: "group", targetId: "Ghana", senderId: "spk-2", senderName: "Dr. Kwame Anani", senderType: "Investor", content: "Welcome Ghanaian delegates! Looking forward to reviewing Accra investments during the networking mixer tonight.", timestamp: new Date().toISOString(), reactions: [], readReceipts: [] },
            { id: "msg-p1", chatType: "group", targetId: "Delegates", senderId: "spk-1", senderName: "Aya Chebbi", senderType: "Speaker", content: "Greetings team. All delegates please make sure to assign yourselves to at least one Policy Lab (Aspiration 1 - 7).", timestamp: new Date().toISOString(), reactions: [], readReceipts: [] }
          ];
          for (const m of defaultMessages) {
            await setDoc(doc(db, "messages", m.id), m);
          }
        }

        // Perform initial loads once seeded
        if (currentUser) {
          loadConnections();
          loadAnnouncements();
          loadProfiles();
          loadSessions();
          loadExhibitors();
          loadLeaderboard();
        }
      } catch (err) {
        console.warn("Firestore seeding failed/skipped (probably using local mock fallbacks):", err);
      }
    };

    seedSystemData();
  }, [currentUser?.id]);

  // Fallback to fetch default mock lists when database load falls back
  const triggerStartupLocalFallbacks = () => {
    setProfiles(DEFAULT_PROFILES);
    setSessions(DEFAULT_SCHEDULE);
    setExhibitors(DEFAULT_EXHIBITORS);
    setAnnouncements(DEFAULT_ANNOUNCEMENTS);
    setLeaderboard(DEFAULT_PROFILES.slice(0, 10));
  };

  useEffect(() => {
    if (!currentUser) {
      triggerStartupLocalFallbacks();
    }
  }, [currentUser]);

  // Secure API key resolver for client-side Gemini use
  const getAIClient = (): GoogleGenAI | null => {
    const key = import.meta.env.VITE_GEMINI_API_KEY || "";
    if (!key || key === "MY_GEMINI_API_KEY") {
      return null;
    }
    try {
      return new GoogleGenAI({ apiKey: key });
    } catch (err) {
      console.error("GoogleGenAI client init error: ", err);
      return null;
    }
  };

  // --- METHODS IMPLEMENTATION ---

  const login = async (email: string, password?: string): Promise<boolean> => {
    const cleanEmail = email.trim();
    const cleanPass = password || "";
    try {
      // 1. Authenticate with Firebase Authentication
      const res = await signInWithEmailAndPassword(auth, cleanEmail, cleanPass);
      const uid = res.user.uid;

      // 2. Fetch User Profile Doc from Firestore
      const userDoc = await getDoc(doc(db, "users", uid));
      if (userDoc.exists()) {
        const profile = userDoc.data() as UserProfile;
        setCurrentUser(profile);
        localStorage.setItem("oyf_user", JSON.stringify(profile));
        return true;
      } else {
        throw new Error("Your email holds authentication credentials, but no profile details are registered in Firestore. Please register with this email to establish a profile.");
      }
    } catch (error: any) {
      console.error("Firebase Login hit error: ", error.message);
      throw new Error(error.message || "Invalid email or verification key.");
    }
  };

  const register = async (form: any): Promise<boolean> => {
    const { email, password, fullName, country, organization, bio, profilePhoto } = form;
    try {
      // 1. Create auth user with Firebase Auth SDK
      const authResult = await createUserWithEmailAndPassword(auth, email, password);
      const uid = authResult.user.uid;

      // 2. Hydrate & Build clean profile
      const startingPhoto = profilePhoto || `https://images.unsplash.com/photo-${1500000000000 + Math.floor(Math.random() * 1000000)}?auto=format&fit=crop&q=80&w=250`;
      const cleanSkills = Array.isArray(form.skills) ? form.skills : (form.skills ? form.skills.split(",").map((s: string) => s.trim()) : []);
      const cleanInterests = Array.isArray(form.interests) ? form.interests : (form.interests ? form.interests.split(",").map((i: string) => i.trim()) : []);
      const cleanCollaborations = Array.isArray(form.collaborationInterests) ? form.collaborationInterests : (form.collaborationInterests ? form.collaborationInterests.split(",").map((c: string) => c.trim()) : []);

      const newProfile: UserProfile = {
        id: uid,
        email,
        fullName,
        phone: form.phone || "",
        country: country || "Ghana",
        city: form.city || "",
        organization: organization || "",
        position: form.position || "Delegate",
        profession: form.profession || "Youth Activist",
        bio: bio || "Passionate about direct change in Africa.",
        skills: cleanSkills,
        interests: cleanInterests,
        linkedIn: form.linkedIn || form.linkedInUrl || "",
        linkedInUrl: form.linkedIn || form.linkedInUrl || "",
        website: form.website || "",
        profilePhoto: startingPhoto,
        photoURL: startingPhoto,
        thumbnailURL: startingPhoto,
        profileVisibility: "Public",
        profileCompletion: 45,
        hideEmail: false,
        hidePhone: false,
        hideOrganization: false,
        blockedUsers: [],
        qrCodeValue: `OYF2026-USER-${fullName.toUpperCase().replace(/\s+/g, "")}`,
        connectionCount: 0,
        networkingScore: 100,
        badges: ["Connector"],
        userType: form.userType || "Delegate",
        collaborationInterests: cleanCollaborations,
        createdAt: new Date().toISOString()
      };

      // 3. Persist profile document to Firestore
      await setDoc(doc(db, "users", uid), newProfile);

      // 4. Load & Set state
      setCurrentUser(newProfile);
      localStorage.setItem("oyf_user", JSON.stringify(newProfile));
      await loadProfiles();
      return true;
    } catch (err: any) {
      console.error("Firebase Registration Error: ", err);
      throw err;
    }
  };

  const logout = async () => {
    try {
      await signOut(auth);
    } catch (err) {
      console.error("Sign-out error:", err);
    }
    setCurrentUser(null);
    localStorage.removeItem("oyf_user");
    setMatches([]);
    setConciergeChatHistory([]);
  };

  const resetPassword = async (email: string): Promise<void> => {
    try {
      await sendPasswordResetEmail(auth, email);
    } catch (err: any) {
      console.error("Password reset error: ", err);
      throw err;
    }
  };

  const updateProfile = async (data: any): Promise<boolean> => {
    if (!currentUser) return false;
    try {
      const resolvedPhoto = data.photoURL || data.profilePhoto || currentUser.profilePhoto;
      const resolvedLinkedIn = data.linkedIn !== undefined ? data.linkedIn : (data.linkedInUrl !== undefined ? data.linkedInUrl : currentUser.linkedIn);

      const cleanSkills = Array.isArray(data.skills) ? data.skills : (data.skills ? data.skills.split(",").map((s: string) => s.trim()).filter(Boolean) : currentUser.skills);
      const cleanInterests = Array.isArray(data.interests) ? data.interests : (data.interests ? data.interests.split(",").map((i: string) => i.trim()).filter(Boolean) : currentUser.interests);
      const cleanCollab = Array.isArray(data.collaborationInterests) ? data.collaborationInterests : (data.collaborationInterests ? data.collaborationInterests.split(",").map((c: string) => c.trim()).filter(Boolean) : currentUser.collaborationInterests);

      // Dynamically calculate completeness profile score
      let score = 0;
      if (data.fullName || currentUser.fullName) score += 10;
      if (resolvedPhoto && !resolvedPhoto.includes("bottts") && !resolvedPhoto.includes("identicon")) score += 15;
      if (data.phone || currentUser.phone) score += 10;
      if (data.country || currentUser.country) score += 5;
      if (data.city || currentUser.city) score += 5;
      if (data.organization || currentUser.organization) score += 10;
      if ((data.position || currentUser.position) && (data.position || currentUser.position) !== "Delegate") score += 10;
      if (data.bio && data.bio.length > 15) score += 15;
      if (cleanSkills && cleanSkills.length > 0) score += 10;
      if (cleanInterests && cleanInterests.length > 0) score += 10;

      const completionPercentage = Math.max(35, Math.min(100, score));

      const updatedProfile = {
        ...currentUser,
        ...data,
        skills: cleanSkills,
        interests: cleanInterests,
        collaborationInterests: cleanCollab,
        linkedIn: resolvedLinkedIn,
        linkedInUrl: resolvedLinkedIn,
        profilePhoto: resolvedPhoto,
        photoURL: resolvedPhoto,
        thumbnailURL: resolvedPhoto,
        profileCompletion: completionPercentage,
        updatedAt: new Date().toISOString()
      };

      await setDoc(doc(db, "users", currentUser.id), updatedProfile);
      setCurrentUser(updatedProfile);
      localStorage.setItem("oyf_user", JSON.stringify(updatedProfile));
      await loadProfiles();
      return true;
    } catch (err) {
      console.error("Update profile fails: ", err);
      // Client mode fallback
      const fallbackProfile = { ...currentUser, ...data };
      setCurrentUser(fallbackProfile);
      localStorage.setItem("oyf_user", JSON.stringify(fallbackProfile));
      return true;
    }
  };

  const deleteAccount = async (): Promise<boolean> => {
    if (!currentUser) return false;
    try {
      await deleteDoc(doc(db, "users", currentUser.id));
      const activeUser = auth.currentUser;
      if (activeUser && activeUser.uid === currentUser.id) {
        await activeUser.delete();
      }
      logout();
      return true;
    } catch (err) {
      console.error("Delete account error fallback: ", err);
      logout();
      return true;
    }
  };

  const blockUser = async (targetId: string): Promise<boolean> => {
    if (!currentUser) return false;
    try {
      const blocked = [...(currentUser.blockedUsers || [])];
      if (!blocked.includes(targetId)) {
        blocked.push(targetId);
      }
      const updated = { ...currentUser, blockedUsers: blocked };
      await setDoc(doc(db, "users", currentUser.id), updated);

      // Force break active connection in database
      const connSnap = await getDocs(collection(db, "connections"));
      connSnap.forEach(async (d) => {
        const conn = d.data() as Connection;
        if ((conn.senderId === currentUser.id && conn.receiverId === targetId) ||
            (conn.senderId === targetId && conn.receiverId === currentUser.id)) {
          await deleteDoc(doc(db, "connections", conn.id));
        }
      });

      setCurrentUser(updated);
      localStorage.setItem("oyf_user", JSON.stringify(updated));
      await loadProfiles();
      await loadConnections();
      return true;
    } catch (err) {
      console.error(err);
      return false;
    }
  };

  const unblockUser = async (targetId: string): Promise<boolean> => {
    if (!currentUser) return false;
    try {
      const blocked = (currentUser.blockedUsers || []).filter((uid: string) => uid !== targetId);
      const updated = { ...currentUser, blockedUsers: blocked };
      await setDoc(doc(db, "users", currentUser.id), updated);

      setCurrentUser(updated);
      localStorage.setItem("oyf_user", JSON.stringify(updated));
      await loadProfiles();
      return true;
    } catch (err) {
      console.error(err);
      return false;
    }
  };

  const loadProfiles = async (filters: any = {}) => {
    try {
      const listSnapshot = await getDocs(collection(db, "users"));
      let userList: UserProfile[] = [];
      listSnapshot.forEach((docSnap) => {
        userList.push(docSnap.data() as UserProfile);
      });

      let filtered = [...userList];
      const viewerId = currentUser?.id;
      let viewerProfile = viewerId ? userList.find(p => p.id === viewerId) : null;

      if (viewerId) {
        filtered = filtered.filter(p => {
          const isBlockedByMe = viewerProfile?.blockedUsers?.includes(p.id);
          const amIBlockedByThem = p.blockedUsers?.includes(viewerId);
          return !isBlockedByMe && !amIBlockedByThem;
        });
      }

      // Filter privacy / visibility
      filtered = filtered.filter(p => {
        if (viewerId && p.id === viewerId) return true;
        const visibility = p.profileVisibility || "Public";
        if (visibility === "Public") return true;
        if (visibility === "Delegates Only") return !!viewerId;
        if (visibility === "Connections Only") {
          if (!viewerId) return false;
          return connections.some(c => 
            c.status === "connected" && 
            ((c.senderId === viewerId && c.receiverId === p.id) || (c.senderId === p.id && c.receiverId === viewerId))
          );
        }
        return true;
      });

      // Filter fields
      if (filters.search) {
        const q = filters.search.toLowerCase();
        filtered = filtered.filter(p =>
          (p.fullName || "").toLowerCase().includes(q) ||
          (p.organization || "").toLowerCase().includes(q) ||
          (p.profession || "").toLowerCase().includes(q) ||
          (p.bio || "").toLowerCase().includes(q)
        );
      }
      if (filters.country) {
        filtered = filtered.filter(p => (p.country || "").toLowerCase() === filters.country.toLowerCase());
      }
      if (filters.userType) {
        filtered = filtered.filter(p => p.userType === filters.userType);
      }
      if (filters.skill) {
        filtered = filtered.filter(p => (p.skills || []).some((s: string) => s.toLowerCase().includes(filters.skill.toLowerCase())));
      }
      if (filters.interest) {
        filtered = filtered.filter(p => (p.interests || []).some((i: string) => i.toLowerCase().includes(filters.interest.toLowerCase())));
      }

      setProfiles(filtered);
    } catch (err) {
      console.warn("Fails loading profiles on database, using fallback context: ", err);
      // Fallback
      setProfiles(DEFAULT_PROFILES);
    }
  };

  const loadConnections = async () => {
    if (!currentUser) return;
    try {
      const connSnapshot = await getDocs(collection(db, "connections"));
      const list: Connection[] = [];
      connSnapshot.forEach((docSnap) => {
        const conn = docSnap.data() as Connection;
        if (conn.senderId === currentUser.id || conn.receiverId === currentUser.id) {
          list.push(conn);
        }
      });
      setConnections(list);
    } catch (err) {
      console.warn("Fails to load connections: ", err);
      setConnections([]);
    }
  };

  const loadAnnouncements = async () => {
    try {
      const snap = await getDocs(collection(db, "announcements"));
      const list: Announcement[] = [];
      snap.forEach((docSnap) => {
        list.push(docSnap.data() as Announcement);
      });
      setAnnouncements(list.sort((a,b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()));
    } catch (err) {
      console.warn(err);
      setAnnouncements(DEFAULT_ANNOUNCEMENTS);
    }
  };

  const loadSessions = async (dayIndex?: number, category?: string) => {
    try {
      const snap = await getDocs(collection(db, "sessions"));
      let list: Session[] = [];
      snap.forEach((docSnap) => {
        list.push(docSnap.data() as Session);
      });
      if (dayIndex) {
        list = list.filter(items => items.dayIndex === Number(dayIndex));
      }
      if (category) {
        list = list.filter(items => (items.category || "").toLowerCase().includes(category.toLowerCase()));
      }
      list = list.map((s, idx) => ({
        ...s,
        isNow: idx === 0,
        isNext: idx === 1
      }));
      setSessions(list);
    } catch (err) {
      console.warn(err);
      setSessions(DEFAULT_SCHEDULE);
    }
  };

  const loadExhibitors = async () => {
    try {
      const snap = await getDocs(collection(db, "exhibitors"));
      const list: Exhibitor[] = [];
      snap.forEach((docSnap) => {
        list.push(docSnap.data() as Exhibitor);
      });
      setExhibitors(list);
    } catch (err) {
      console.warn(err);
      setExhibitors(DEFAULT_EXHIBITORS);
    }
  };

  const loadLeaderboard = async () => {
    try {
      const listSnapshot = await getDocs(collection(db, "users"));
      let userList: UserProfile[] = [];
      listSnapshot.forEach((docSnap) => {
        userList.push(docSnap.data() as UserProfile);
      });
      const sorted = [...userList].sort((a, b) => (b.networkingScore || 0) - (a.networkingScore || 0)).slice(0, 10);
      setLeaderboard(sorted);
    } catch (err) {
      console.warn(err);
      setLeaderboard(DEFAULT_PROFILES.slice(0, 10));
    }
  };

  const loadActiveLab = async (labId: string) => {
    try {
      const lab = DEFAULT_LABS.find(l => l.id === labId);
      if (!lab) return;

      const pSnap = await getDocs(collection(db, "labPolls"));
      const polls: any[] = [];
      pSnap.forEach((docSnap) => {
        const data = docSnap.data();
        if (data.labId === labId) polls.push(data);
      });

      const dSnap = await getDocs(collection(db, "labDiscussions"));
      const discussions: any[] = [];
      dSnap.forEach((docSnap) => {
        const data = docSnap.data();
        if (data.labId === labId) discussions.push(data);
      });
      discussions.sort((a,b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());

      setActiveLab({
        ...lab,
        polls,
        discussions
      });
    } catch (err) {
      console.warn(err);
      const defaultLab = DEFAULT_LABS.find(l => l.id === labId);
      setActiveLab({
        ...defaultLab,
        polls: DEFAULT_POLLS.filter(p => p.labId === labId),
        discussions: [
          { id: "disc-1", labId: "lab1", userId: "del-1", userName: "Fatou Faye", userType: "Delegate", content: "To achieve food sovereignty we must eliminate agricultural import dependence. In Gambia we are testing local solar dry structures to preserve products.", timestamp: new Date().toISOString() }
        ]
      });
    }
  };

  const sendConnectionRequest = async (receiverId: string) => {
    if (!currentUser) return;
    try {
      const newConnId = "conn-" + Math.random().toString(36).substr(2, 9);
      const newConn = {
        id: newConnId,
        senderId: currentUser.id,
        receiverId,
        status: "pending",
        createdAt: new Date().toISOString()
      };
      await setDoc(doc(db, "connections", newConnId), newConn);

      // Award points for networking attempt
      const updatedScore = (currentUser.networkingScore || 100) + 15;
      const passesBadges = [...(currentUser.badges || [])];
      if (updatedScore >= 500 && !passesBadges.includes("Ambassador")) {
        passesBadges.push("Ambassador");
      }
      const updatedProfile = {
        ...currentUser,
        networkingScore: updatedScore,
        badges: passesBadges
      };
      await setDoc(doc(db, "users", currentUser.id), updatedProfile);
      setCurrentUser(updatedProfile);
      localStorage.setItem("oyf_user", JSON.stringify(updatedProfile));

      await loadConnections();
    } catch (err) {
      console.error(err);
    }
  };

  const respondConnectionRequest = async (connectionId: string, status: 'connected' | 'rejected') => {
    if (!currentUser) return;
    try {
      const connRef = doc(db, "connections", connectionId);
      const connDoc = await getDoc(connRef);
      if (!connDoc.exists()) return;

      const connectionData = connDoc.data() as Connection;
      await setDoc(connRef, { ...connectionData, status });

      if (status === 'connected') {
        // Update sender score
        const senderRef = doc(db, "users", connectionData.senderId);
        const senderDoc = await getDoc(senderRef);
        if (senderDoc.exists()) {
          const senderProfile = senderDoc.data() as UserProfile;
          const senderScore = (senderProfile.networkingScore || 100) + 50;
          const senderConns = (senderProfile.connectionCount || 0) + 1;
          const senderBadges = [...(senderProfile.badges || [])];
          if (senderConns >= 5 && !senderBadges.includes("Connector")) {
            senderBadges.push("Connector");
          }
          if (senderConns >= 15 && !senderBadges.includes("Collaborator")) {
            senderBadges.push("Collaborator");
          }
          await setDoc(senderRef, {
            ...senderProfile,
            networkingScore: senderScore,
            connectionCount: senderConns,
            badges: senderBadges
          });
        }

        // Update receiver score
        const receiverScore = (currentUser.networkingScore || 100) + 50;
        const receiverConns = (currentUser.connectionCount || 0) + 1;
        const receiverBadges = [...(currentUser.badges || [])];
        if (receiverConns >= 5 && !receiverBadges.includes("Connector")) {
          receiverBadges.push("Connector");
        }
        if (receiverConns >= 15 && !receiverBadges.includes("Collaborator")) {
          receiverBadges.push("Collaborator");
        }
        const updatedProfile = {
          ...currentUser,
          networkingScore: receiverScore,
          connectionCount: receiverConns,
          badges: receiverBadges
        };
        await setDoc(doc(db, "users", currentUser.id), updatedProfile);
        setCurrentUser(updatedProfile);
        localStorage.setItem("oyf_user", JSON.stringify(updatedProfile));
      }

      await loadConnections();
      await loadProfiles();
    } catch (err) {
      console.error(err);
    }
  };

  const postLabDiscussion = async (labId: string, content: string) => {
    if (!currentUser) return;
    try {
      const discId = "disc-" + Math.random().toString(36).substr(2, 9);
      const newPost = {
        id: discId,
        labId,
        userId: currentUser.id,
        userName: currentUser.fullName,
        userType: currentUser.userType,
        userPhoto: currentUser.profilePhoto || "",
        content,
        timestamp: new Date().toISOString()
      };
      await setDoc(doc(db, "labDiscussions", discId), newPost);

      // Bump points
      const updatedScore = (currentUser.networkingScore || 100) + 20;
      const passesBadges = [...(currentUser.badges || [])];
      if (updatedScore >= 300 && !passesBadges.includes("Innovator")) {
        passesBadges.push("Innovator");
      }
      const updatedProfile = {
        ...currentUser,
        networkingScore: updatedScore,
        badges: passesBadges
      };
      await setDoc(doc(db, "users", currentUser.id), updatedProfile);
      setCurrentUser(updatedProfile);
      localStorage.setItem("oyf_user", JSON.stringify(updatedProfile));

      await loadActiveLab(labId);
    } catch (err) {
      console.error(err);
    }
  };

  const voteInLabPoll = async (pollId: string, optionIndex: number) => {
    if (!currentUser) return;
    try {
      const pollRef = doc(db, "labPolls", pollId);
      const pollDoc = await getDoc(pollRef);
      if (!pollDoc.exists()) return;

      const pollData = pollDoc.data();
      const votes = { ...(pollData.votes || {}) };
      votes[currentUser.id] = optionIndex;

      await setDoc(pollRef, { ...pollData, votes });

      // Bump points
      const updatedProfile = {
        ...currentUser,
        networkingScore: (currentUser.networkingScore || 100) + 10
      };
      await setDoc(doc(db, "users", currentUser.id), updatedProfile);
      setCurrentUser(updatedProfile);
      localStorage.setItem("oyf_user", JSON.stringify(updatedProfile));

      if (activeLab) {
        await loadActiveLab(activeLab.id);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const loadChatMessages = async (chatType: 'private' | 'group', targetId: string) => {
    if (!currentUser) return;
    try {
      const snap = await getDocs(collection(db, "messages"));
      const list: Message[] = [];
      snap.forEach((docSnap) => {
        const m = docSnap.data() as Message;
        if (m.chatType === chatType) {
          if (chatType === "group") {
            if (m.targetId === targetId) list.push(m);
          } else {
            if ((m.senderId === currentUser.id && m.targetId === targetId) ||
                (m.senderId === targetId && m.targetId === currentUser.id)) {
              list.push(m);
            }
          }
        }
      });
      setActiveMessages(list.sort((a,b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime()));
    } catch (err) {
      console.error(err);
    }
  };

  const sendChatMessage = async (chatType: 'private' | 'group', targetId: string, content: string) => {
    if (!currentUser) return;
    try {
      const msgId = "msg-" + Math.random().toString(36).substr(2, 9);
      const newMsg = {
        id: msgId,
        chatType,
        targetId,
        senderId: currentUser.id,
        senderName: currentUser.fullName,
        senderType: currentUser.userType,
        senderPhoto: currentUser.profilePhoto || "",
        content,
        timestamp: new Date().toISOString(),
        reactions: [],
        readReceipts: [currentUser.id]
      };
      await setDoc(doc(db, "messages", msgId), newMsg);

      // Award points for chat
      const updatedProfile = {
        ...currentUser,
        networkingScore: (currentUser.networkingScore || 100) + 5
      };
      await setDoc(doc(db, "users", currentUser.id), updatedProfile);
      setCurrentUser(updatedProfile);
      localStorage.setItem("oyf_user", JSON.stringify(updatedProfile));

      await loadChatMessages(chatType, targetId);
    } catch (err) {
      console.error(err);
    }
  };

  const addMessageReaction = async (messageId: string, emoji: string) => {
    if (!currentUser) return;
    try {
      const msgRef = doc(db, "messages", messageId);
      const msgDoc = await getDoc(msgRef);
      if (!msgDoc.exists()) return;

      const m = msgDoc.data() as Message;
      const reactions = [...(m.reactions || [])];
      const rIdx = reactions.findIndex((r: any) => r.userId === currentUser.id && r.emoji === emoji);

      if (rIdx !== -1) {
        reactions.splice(rIdx, 1);
      } else {
        reactions.push({ emoji, userId: currentUser.id, userName: currentUser.fullName });
      }

      await setDoc(msgRef, { ...m, reactions });
      setActiveMessages(prev => prev.map(msg => msg.id === messageId ? ({ ...msg, reactions }) : msg));
    } catch (err) {
      console.error(err);
    }
  };

  const submitExhibitorReview = async (exhibitorId: string, rating: number, comment: string) => {
    if (!currentUser) return;
    try {
      const exhRef = doc(db, "exhibitors", exhibitorId);
      const exhDoc = await getDoc(exhRef);
      if (!exhDoc.exists()) return;

      const exhData = exhDoc.data() as Exhibitor;
      const newRev = {
        userId: currentUser.id,
        userName: currentUser.fullName,
        rating: Number(rating),
        comment,
        timestamp: new Date().toISOString()
      };
      const reviews = [...(exhData.reviews || []), newRev];
      const total = reviews.reduce((sum: number, r: any) => sum + r.rating, 0);
      const newRating = parseFloat((total / reviews.length).toFixed(1));

      await setDoc(exhRef, { ...exhData, reviews, rating: newRating });

      // Bump points
      const updatedProfile = {
        ...currentUser,
        networkingScore: (currentUser.networkingScore || 100) + 15
      };
      await setDoc(doc(db, "users", currentUser.id), updatedProfile);
      setCurrentUser(updatedProfile);
      localStorage.setItem("oyf_user", JSON.stringify(updatedProfile));

      await loadExhibitors();
    } catch (err) {
      console.error(err);
    }
  };

  const requestExhibitorMeeting = async (exhibitorId: string, slot: string, title?: string) => {
    if (!currentUser) return;
    try {
      const exhRef = doc(db, "exhibitors", exhibitorId);
      const exhDoc = await getDoc(exhRef);
      if (!exhDoc.exists()) return;

      const exhData = exhDoc.data() as Exhibitor;
      const newMeeting = {
        id: "mr-" + Math.random().toString(36).substr(2, 9),
        requesterId: currentUser.id,
        targetId: exhibitorId,
        slot,
        status: "pending",
        title: title || `Meeting with ${exhData.startupName}`,
        createdAt: new Date().toISOString()
      };
      const meetingRequests = [...(exhData.meetingRequests || []), newMeeting];

      await setDoc(exhRef, { ...exhData, meetingRequests });
      await loadExhibitors();
    } catch (err) {
      console.error(err);
    }
  };

  const runSmartMatching = async () => {
    if (!currentUser) return;
    setIsMatchingLoading(true);
    try {
      const alternates = profiles.filter(p => p.id !== currentUser.id);
      if (alternates.length === 0) {
        setMatches([]);
        return;
      }

      // Local matching fallback generator
      const getLocalMatches = () => {
        return alternates.map(p => {
          const mutualSkills = (p.skills || []).filter((s: string) => (currentUser.skills || []).includes(s));
          const mutualInterests = (p.interests || []).filter((i: string) => (currentUser.interests || []).includes(i));
          let score = 50 + (mutualSkills.length * 15) + (mutualInterests.length * 10);
          if (p.userType === "Speaker" || p.userType === "Investor") score += 20;

          return {
            profile: p,
            score: Math.min(score, 100),
            reason: `Overlapping interests in ${mutualInterests.join(", ") || "continental development"} and high mutual commitment to the Youth Network ecosystem.`
          };
        }).sort((a,b) => b.score - a.score).slice(0, 3);
      };

      const ai = getAIClient();
      if (!ai) {
        setMatches(getLocalMatches());
        return;
      }

      const promptContext = `
        You are the official AI Smart Match Engine for the Orange Youth Festival (OYF) 2026.
        
        Target User:
        - Name: ${currentUser.fullName}
        - Position: ${currentUser.position}, Org: ${currentUser.organization}
        - Bio: ${currentUser.bio}
        - Skills: ${(currentUser.skills || []).join(", ")}
        - Interests: ${(currentUser.interests || []).join(", ")}
        - Collaboration Needs: ${(currentUser.collaborationInterests || []).join(", ")}
        
        Candidates Pool:
        ${alternates.map((p, idx) => `
          Candidate ${idx}:
          - ID: ${p.id}
          - Name: ${p.fullName}
          - UserType: ${p.userType}
          - Skills: ${(p.skills || []).join(", ")}
          - Interests: ${(p.interests || []).join(", ")}
          - Collaboration: ${(p.collaborationInterests || []).join(", ")}
          - Position: ${p.position} at ${p.organization}
          - Bio: ${p.bio}
        `).join("\n")}
        
        Analyze this match request and pick the top 3 candidates that provide maximum synergistic networking value for ${currentUser.fullName}.
        Return a response strictly conforming to the following JSON array structure:
        [
          {
            "candidateId": "Candidate ID from candidates pool",
            "matchScore": 85, // integer score out of 100 matching their synergy
            "matchReason": "A detailed 2-sentence rationale stating specifically why they should meet at OYF 2026, highlighting overlapping skills, collaborative potentials, or AU 2063 aspirations."
          }
        ]
      `;

      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: promptContext,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: "ARRAY",
            items: {
              type: "OBJECT",
              properties: {
                candidateId: { type: "STRING" },
                matchScore: { type: "INTEGER" },
                matchReason: { type: "STRING" }
              },
              required: ["candidateId", "matchScore", "matchReason"]
            }
          }
        }
      });

      const jsonText = response.text || "[]";
      const matchesArray = JSON.parse(jsonText.trim());

      const enriched = matchesArray.map((m: any) => {
        const matchProfile = alternates.find(a => a.id === m.candidateId);
        return {
          profile: matchProfile || alternates[0],
          score: m.matchScore || 80,
          reason: m.matchReason || "Aligned with your developmental skills."
        };
      }).filter((m: any) => m.profile);

      setMatches(enriched.length ? enriched : getLocalMatches());
    } catch (err) {
      console.warn("AI matching error, triggering graceful local fallback:", err);
      const alternates = profiles.filter(p => p.id !== currentUser.id);
      const fallback = alternates.map(p => ({
        profile: p,
        score: 75,
        reason: "Matched based on shared synergy and commitment to the Youth Network ecosystem."
      })).slice(0, 3);
      setMatches(fallback);
    } finally {
      setIsMatchingLoading(false);
    }
  };

  const askAIConcierge = async (text: string): Promise<string> => {
    setIsConciergeLoading(true);
    const updatedHistory = [...conciergeChatHistory, { role: 'user' as const, text }];
    setConciergeChatHistory(updatedHistory);

    const dbContext = `
      Orange Youth Festival (OYF) 2026 Details:
      - Theme: 'Innovating for Sovereignty: African Youth as Architects of Agenda 2063'
      - Dates: 19th - 23rd August 2026
      - Venue: Valley View University, Oyibi, Accra, Ghana
      - Organizer: Youth Arise Organisation (YAO)
      - Attendees count: 1,000+ delegates comprising youth leaders, investors, public stakeholders, exhibitors, volunteers.
      
      Exhibitors Hall Highlights:
      - Naija Harvest Labs (AgriTech edge trackers by founder Chidi Okafor)
      - Kigali Clean Grid (Mini biofuels recycling pyrolyzer by founder Jean-Paul Habimana)
      - Sika Wallet (Cross-border direct barter system ledger by founder Elorm Kofia)
      
      Interactive Policy Labs:
      - 7 Labs covering the 7 official aspirations of African Union Agenda 2063 ( inclusive wealth, continental integration, democractic governance, sovereign peace, cultural common heritage, youth-driven development, global partnership).
      
      Symposium Agenda Outline:
      - Day 1 (Aug 19): Accreditation at VVU Grand Auditorium, welcome placements, and Orientation address by Aya Chebbi.
      - Day 2 (Aug 20): Co-Designing Policy Labs kickoff (Pavilion A) and Kwame Anani's Venture Capital roundtable. Exhibition inauguration.
      - Day 3 (Aug 21): Hackathon project test beds, AgriTech decentralized talk (Work Lab C), and Policy Lab Room 4 consensus.
      - Day 4 (Aug 22): Accord drafting presentations at Grand Convention Foyer, followed by the OYF Gala Dinner, Performance Awards in VVU Gardens.
      - Day 5 (Aug 23): General Assembly Alumni Launch and post-festival integration.
    `;

    const getLocalFallback = (msg: string) => {
      const q = msg.toLowerCase();
      if (q.includes("when") || q.includes("date")) {
        return "The Orange Youth Festival (OYF 2026) starts on **19th August** and runs until **23rd August 2026** at Valley View University in Accra, Ghana.";
      }
      if (q.includes("where") || q.includes("venue")) {
        return "The entire OYF 2026 symposium is hosted at the **Valley View University, Oyibi, Accra, Ghana**.";
      }
      if (q.includes("who") || q.includes("speaker") || q.includes("kwame") || q.includes("aya")) {
        return "Our key continental speakers include **Aya Chebbi** (Former AU Envoy on Youth) speaking on Policy Labs advocacy, and **Dr. Kwame Anani** representing ACCRA Digital Ventures, discussing venture ecosystems across West Africa.";
      }
      if (q.includes("startup") || q.includes("exhibit") || q.includes("expo") || q.includes("harvest") || q.includes("agriculture")) {
        return "You must definitely check out **Naija Harvest Labs** at Booth 4 in the Multi-Purpose Sports Complex. Founded by Chidi Okafor, they develop amazing low-cost solar-powered agricultural trackers!";
      }
      if (q.includes("lab") || q.includes("policy") || q.includes("aspiration")) {
        return "There are **7 Agenda 2063 Policy Labs** active in the Policy Complex (Pavilion A). They represent the seven aspirations of the AU Agenda 2063. Tap on the Policy Labs section in your app to engage in live polls and debate reports!";
      }
      return "Welcome! I am your YAO AI Concierge. Ask me anything about OYF 2026 - schedule lookups, venue directories, speaker details, or startup recommendations!";
    };

    try {
      const ai = getAIClient();
      if (!ai) {
        const fallbackText = getLocalFallback(text);
        setConciergeChatHistory(prev => [...prev, { role: 'model' as const, text: fallbackText }]);
        return fallbackText;
      }

      const systemIns = `
        You are the official, highly professional, warm, and inspiring YAO AI Concierge for the Orange Youth Festival (OYF) 2026.
        Your goal is to guide delegates, innovators, and policy actors at the symposium.
        Use the provided contextual database of events, startups, speakers, and venues to answer user queries accurately.
        
        User Profile Context:
        ${currentUser ? `Name: ${currentUser.fullName}, Country: ${currentUser.country}, Bio: ${currentUser.bio}, Profession/Interests: ${currentUser.profession} - ${(currentUser.interests || []).join(", ")}` : "Unregistered Visitor"}

        Festival Database Scope:
        ${dbContext}
        
        Always speak confidently, warmly, and concisely. Emphasize African Youth Community sovereignty as architects of Agenda 2063. Always refer to our network as the OYF Community, the African Youth Community, or the Youth Network, completely avoiding any usage of 'Pan-African', 'Pan African', or 'Pan-Africanism' throughout your responses.
        Do not hallucinate schedule dates outside Aug 19-23. Format helpful responses in smooth clean Markdown (using bullet points and bolding).
      `;

      const contents = updatedHistory.map((h: any) => ({
        role: h.role === "model" ? "model" as const : "user" as const,
        parts: [{ text: h.text }]
      }));

      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: contents,
        config: {
          systemInstruction: systemIns,
          temperature: 0.7
        }
      });

      const rt = response.text || getLocalFallback(text);
      setConciergeChatHistory(prev => [...prev, { role: 'model' as const, text: rt }]);
      return rt;
    } catch (err) {
      console.warn("AI Concierge helper fails: ", err);
      const fallbackText = getLocalFallback(text);
      setConciergeChatHistory(prev => [...prev, { role: 'model' as const, text: fallbackText }]);
      return fallbackText;
    } finally {
      setIsConciergeLoading(false);
    }
  };

  const clearConciergeChat = () => {
    setConciergeChatHistory([]);
  };

  return (
    <AppContext.Provider value={{
      currentUser,
      profiles,
      connections,
      activeMessages,
      announcements,
      sessions,
      exhibitors,
      leaderboard,
      matches,
      isMatchingLoading,
      activeLab,
      login,
      register,
      logout,
      updateProfile,
      deleteAccount,
      blockUser,
      unblockUser,
      resetPassword,
      loadProfiles,
      loadConnections,
      loadAnnouncements,
      loadSessions,
      loadExhibitors,
      loadLeaderboard,
      loadActiveLab,
      sendConnectionRequest,
      respondConnectionRequest,
      postLabDiscussion,
      voteInLabPoll,
      loadChatMessages,
      sendChatMessage,
      addMessageReaction,
      submitExhibitorReview,
      requestExhibitorMeeting,
      runSmartMatching,
      askAIConcierge,
      conciergeChatHistory,
      clearConciergeChat,
      isConciergeLoading
    }}>
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error("useApp must be used inside an AppProvider");
  }
  return context;
};
