export const USER_ROLES = {
  STUDENT: 'student',
  LANDLORD: 'landlord'
} as const;

export type UserRole = (typeof USER_ROLES)[keyof typeof USER_ROLES];

export const RADIUS_OPTIONS_KM = [5, 10, 25, 50] as const;
export type RadiusKm = (typeof RADIUS_OPTIONS_KM)[number];

export interface Coordinates {
  latitude: number;
  longitude: number;
}

export interface UserLocation {
  district: string;
  area: string;
  latitude?: number;
  longitude?: number;
}

export interface UserPreferences {
  readReceipts?: boolean;
  notificationsEnabled?: boolean;
  radiusKm?: RadiusKm;
  roommatePreferences?: RoommateProfile;
  roommateSettings?: Record<string, unknown>;
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  district: string;
  area: string;
  photoURL?: string;
  bio?: string;
  university?: string;
  course?: string;
  budget?: number;
  preferences?: UserPreferences;
  location?: UserLocation;
  roommateSettings?: Record<string, unknown>;
  lastSeen?: number;
  online?: boolean;
}

export interface Accommodation {
  id: string;
  title: string;
  description: string;
  price: number;
  district: string;
  area: string;
  latitude: number;
  longitude: number;
  amenities?: string[];
  images?: string[];
  availability?: boolean;
  status?: string;
  ownerId: string;
  contactPhone?: string;
  contactEmail?: string;
  roomType?: string;
  viewCount?: number;
  likeCount?: number;
  rating?: number;
  deleted?: boolean;
  createdAt?: number;
  updatedAt?: number;
  distanceKm?: number;
}

export interface RoommateProfile {
  id: string;
  userId: string;
  userName: string;
  photoURL?: string;
  bio?: string;
  budget: number;
  preferredDistrict: string;
  preferredArea?: string;
  genderPreference?: string;
  smokingPreference?: string;
  studyHabits?: string;
  lifestylePreferences?: string[];
  matchSettings?: Record<string, unknown>;
  matchScore?: number;
  sharedPreferences?: string[];
  createdAt?: number;
  updatedAt?: number;
}

export interface CommunityPost {
  id: string;
  authorId: string;
  authorName: string;
  body: string;
  district: string;
  area?: string;
  likeCount: number;
  commentCount: number;
  shareCount: number;
  likes: string[];
  comments: PostComment[];
  status?: string;
  createdAt?: number;
  updatedAt?: number;
}

export interface PostComment {
  id: string;
  authorId: string;
  authorName: string;
  body: string;
  createdAt: number;
}

export interface Message {
  id: string;
  threadId: string;
  senderId: string;
  senderName: string;
  recipientId: string;
  participants: string[];
  text: string;
  imageUrl?: string;
  status: 'sent' | 'delivered' | 'read';
  readBy: string[];
  readAt?: Record<string, number>;
  createdAt: number;
  updatedAt?: number;
}

export interface ConversationThread {
  threadId: string;
  recipientId: string;
  recipientName: string;
  recipientPhoto?: string;
  lastMessage: string;
  lastMessageAt: number;
  unreadCount: number;
  online: boolean;
}

export interface FavoriteItem {
  id: string;
  userId: string;
  targetId: string;
  type: 'accommodation' | 'roommate' | 'post';
  createdAt: number;
}

export interface Review {
  id: string;
  targetId: string;
  recipientId?: string;
  authorId: string;
  authorName: string;
  rating: number;
  body: string;
  createdAt?: number;
}

export interface SearchFilters {
  district?: string;
  area?: string;
  maxBudget?: number;
  radiusKm?: RadiusKm;
  term?: string;
}

export interface MatchFilters extends SearchFilters {
  gender?: string;
  smokingPreference?: string;
  studyHabits?: string;
  lifestylePreferences?: string[];
}
