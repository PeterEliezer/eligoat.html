export type Faculty =
  | 'Applied Economics'
  | 'Civil Engineering'
  | 'Computer Science and Engineering'
  | 'Statistics and Data Science'
  | 'Biotechnology'
  | 'Land Surveying'
  | 'Other';

export interface UserProfile {
  uid: string;
  displayName: string;
  displayNameLowercase: string;
  photoURL?: string;
  faculty?: Faculty;
  yearOfStudy?: number;
  bio?: string;
  createdAt: number;
}

export type PostType = 'text' | 'image' | 'event';

export interface Post {
  id: string;
  authorId: string;
  content: string;
  imageURL?: string;
  type: PostType;
  likeCount: number;
  commentCount: number;
  createdAt: any; // Firestore Timestamp or number
  eventDate?: number;
  eventLocation?: string;
  eventTitle?: string;
}

export interface Comment {
  id: string;
  postId: string;
  authorId: string;
  content: string;
  parentId?: string; // for replies
  createdAt: any; // Firestore Timestamp or number
}

export interface Conversation {
  id: string;
  members: string[]; // [uid1, uid2]
  createdAt: number;
  lastMessageAt?: number;
}

export interface Message {
  id: string;
  conversationId: string;
  senderId: string;
  text?: string;
  imageURL?: string;
  createdAt: number;
}

export interface NotificationItem {
  id: string;
  userId: string; // receiver
  type: 'like' | 'comment' | 'message';
  refId: string; // postId or conversationId
  message: string;
  createdAt: number;
  read: boolean;
}
