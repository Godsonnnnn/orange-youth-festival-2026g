/**
 * Types and Interfaces for Orange Youth Festival (OYF) 2026 App
 */

export type UserType = 'Delegate' | 'Speaker' | 'Exhibitor' | 'Investor' | 'Volunteer' | 'Organizer' | 'Admin';

export interface UserProfile {
  id: string;
  email: string;
  fullName: string;
  phone?: string;
  country: string;
  city?: string;
  organization: string;
  position: string;
  profession: string;
  bio: string;
  skills: string[];
  interests: string[];
  linkedInUrl?: string; // Kept for backwards compatibility
  linkedIn?: string;    // Dedicated Profile settings LinkedIn handle/URL
  website?: string;
  profilePhoto?: string; // Kept for backwards compatibility
  photoURL?: string;     // Dedicated Firestore Profile photo URL
  thumbnailURL?: string; // Dedicated Firestore Thumbnail URL
  profileVisibility?: 'Public' | 'Delegates Only' | 'Connections Only';
  profileCompletion?: number;
  hideEmail?: boolean;
  hidePhone?: boolean;
  hideOrganization?: boolean;
  blockedUsers?: string[];
  qrCodeValue: string;
  connectionCount: number;
  networkingScore: number;
  badges: string[];
  userType: UserType;
  createdAt: string;
  updatedAt?: string;
  collaborationInterests: string[];
}

export interface Connection {
  id: string;
  senderId: string;
  receiverId: string;
  status: 'pending' | 'connected' | 'rejected';
  createdAt: string;
}

export interface Reaction {
  emoji: string;
  userId: string;
  userName: string;
}

export interface Message {
  id: string;
  chatType: 'private' | 'group';
  targetId: string; // userId for private, groupName/labId/countryName for group
  senderId: string;
  senderName: string;
  senderType: UserType;
  senderPhoto?: string;
  content: string;
  timestamp: string;
  mediaUrl?: string;
  reactions: Reaction[];
  readReceipts: string[]; // List of user IDs who read it
}

export interface Session {
  id: string;
  title: string;
  description: string;
  venue: string;
  speakerIds: string[]; // Links to Speaker profiles
  speakerNames: string[];
  category: string; // Track/Theme
  dayIndex: number; // 1 to 5 (Aug 19 to 23, 2026)
  time: string; // e.g. "09:00 AM"
  duration: string; // e.g. "1.5 hours"
  isNow?: boolean;
  isNext?: boolean;
}

export interface LabPoll {
  id: string;
  labId: string;
  question: string;
  options: string[];
  votes: Record<string, number>; // userId -> optionIndex
  active: boolean;
}

export interface LabDiscussion {
  id: string;
  labId: string;
  userId: string;
  userName: string;
  userType: UserType;
  userPhoto?: string;
  content: string;
  timestamp: string;
}

export interface PolicyLab {
  id: string; // "lab1" to "lab7" (Aspiration 1-7)
  title: string;
  aspiration: string;
  overview: string;
  resources: { name: string; url: string; type: string }[];
  summaryReport?: string;
}

export interface Review {
  userId: string;
  userName: string;
  rating: number;
  comment: string;
  timestamp: string;
}

export interface MeetingRequest {
  id: string;
  requesterId: string;
  targetId: string;
  slot: string; // e.g., "Aug 20, 10:00 AM"
  status: 'pending' | 'accepted' | 'rejected';
  title: string;
  createdAt: string;
}

export interface Exhibitor {
  id: string;
  startupName: string;
  country: string;
  founder: string;
  description: string;
  logo: string;
  photos: string[];
  demoVideo?: string;
  website?: string;
  pitchDeck?: string;
  reviews: Review[];
  meetingRequests: MeetingRequest[];
  rating: number; // calculated average
}

export interface Announcement {
  id: string;
  title: string;
  content: string;
  type: 'priority' | 'normal';
  pinned: boolean;
  timestamp: string;
  senderName: string;
  imageUrl?: string;
}

export interface GamificationBadge {
  id: string;
  name: string;
  description: string;
  icon: string;
  pointsRequired: number;
}
