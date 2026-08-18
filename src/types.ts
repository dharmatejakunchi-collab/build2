export type UserRole = 'student' | 'club' | 'admin';

export interface UserProfile {
  id: string;
  name: string;
  handle: string;
  role: UserRole;
  department: string;
  avatar: string;
  email: string;
  phone: string;
  dorm: string;
  clubAffiliation?: string;
  verified: boolean;
  isGoogleVerified?: boolean;
  gmailVerifiedAt?: number;
  studentIdNumber?: string;
  joinedDate?: string;
  isLoggedIn?: boolean;
  isOnline?: boolean;
  lastLoginAt?: number;
  lastActiveAt?: number;
}

export interface AuthUser extends UserProfile {
  passwordHash?: string;
}

export interface LoginCredentials {
  emailOrHandle: string;
  password?: string;
  rememberMe?: boolean;
}

export interface RegisterCredentials {
  name: string;
  handle: string;
  email: string;
  password: string;
  role: UserRole;
  department: string;
  phone: string;
  dorm: string;
  avatar?: string;
  clubAffiliation?: string;
  studentIdNumber?: string;
}

export interface AuthResponse {
  success: boolean;
  user?: UserProfile;
  token?: string;
  error?: string;
}

export type MainHashtag = '#foodsplit' | '#cabsplit' | '#resell' | '#lost' | '#found' | '#study' | '#general';

export interface FoodSplitMeta {
  restaurantName: string;
  orderLink?: string;
  targetAmount?: number;
  currentAmount?: number;
  minOrderTime?: string;
  deliveryLocation: string;
  splitItems: Array<{
    id: string;
    itemName: string;
    price: number;
    orderedBy: string;
    userAvatar: string;
  }>;
}

export interface CabSplitMeta {
  source: string;
  destination: string;
  departureTime: string;
  totalSeats: number;
  filledSeats: number;
  fareEstimate: number;
  passengers: Array<{
    id: string;
    name: string;
    avatar: string;
    seatNumber: number;
  }>;
}

export interface ResellMeta {
  price: number;
  originalPrice?: number;
  condition: 'Brand New' | 'Like New' | 'Good' | 'Fair';
  isSold: boolean;
  category: string;
  pickupLocation: string;
}

export interface LostFoundMeta {
  type: 'lost' | 'found';
  itemCategory: string;
  locationDetails: string;
  dateObserved: string;
  contactPhone: string;
  contactEmail: string;
  contactDorm: string;
  reward?: string;
}

export interface Post {
  id: string;
  title: string;
  description: string;
  imageUrl: string;
  hashtags: string[];
  primaryHashtag: string;
  author: {
    id: string;
    name: string;
    handle: string;
    role: UserRole;
    avatar: string;
    department: string;
    verified: boolean;
    phone?: string;
    email?: string;
    dorm?: string;
  };
  createdAt: number;
  expiresAt: number | null;
  durationMinutes: number | null;
  isClosed: boolean;
  likesCount: number;
  likedBy: string[];
  viewCount: number;
  foodMeta?: FoodSplitMeta;
  cabMeta?: CabSplitMeta;
  resellMeta?: ResellMeta;
  lostFoundMeta?: LostFoundMeta;
  chatRoomId?: string;
}

export interface ClubPost {
  id: string;
  title: string;
  content: string;
  clubName: string;
  clubCategory: string;
  clubLogo: string;
  authorId: string;
  authorName: string;
  createdAt: number;
  formUrl?: string;
  formTitle?: string;
  linkUrl?: string;
  imageUrl?: string;
  linkedEventId?: string;
  tags: string[];
  pinned: boolean;
  likesCount: number;
  likedBy: string[];
}

export interface CampusEvent {
  id: string;
  title: string;
  date: string; // YYYY-MM-DD
  time: string;
  venue: string;
  description: string;
  category: 'tech' | 'cultural' | 'sports' | 'academic' | 'workshop' | 'social';
  organizerName: string;
  organizerRole: 'club' | 'committee' | 'admin' | 'student_sponsored';
  organizerId: string;
  bannerUrl?: string;
  rsvps: string[]; // userIds
  maxCapacity?: number;
  registrationLink?: string;
  linkedClubPostId?: string;
}

export interface EventRequest {
  id: string;
  title: string;
  date: string;
  time: string;
  venue: string;
  description: string;
  category: string;
  requestedBy: {
    id: string;
    name: string;
    email: string;
    department: string;
  };
  status: 'pending' | 'approved' | 'rejected';
  adminFeedback?: string;
  createdAt: number;
  createdEventId?: string;
}

export interface Complaint {
  id: string;
  title: string;
  description: string;
  category: 'Infrastructure' | 'Hostel & Mess' | 'Academics & Exam' | 'Security & Transport' | 'Campus Life';
  location: string;
  imageUrl?: string;
  isResolved: boolean;
  resolvedAt?: number;
  upvotes: number;
  upvotedBy: string[];
  createdAt: number;
  // Private identity stored in backend
  realAuthorId?: string;
  realAuthorName?: string;
  realAuthorEmail?: string;
  realAuthorRole?: string;
  adminNotes?: string;
  officialResponse?: string;
}

export interface ChatMessage {
  id: string;
  roomId: string;
  senderId: string;
  senderName: string;
  senderAvatar: string;
  senderRole: UserRole;
  text: string;
  timestamp: number;
  messageType: 'text' | 'action_split' | 'action_seat' | 'action_sold' | 'system';
  actionPayload?: any;
}

export interface ChatRoom {
  id: string;
  postId: string;
  postTitle: string;
  postHashtag: string;
  hostId: string;
  hostName: string;
  isClosed: boolean;
  activeParticipants: Array<{
    id: string;
    name: string;
    avatar: string;
    role: UserRole;
  }>;
  createdAt: number;
}

export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  type: 'expiry' | 'chat' | 'rsvp' | 'complaint' | 'club_broadcast';
  timestamp: number;
  read: boolean;
  linkTab?: string;
  postId?: string;
}
