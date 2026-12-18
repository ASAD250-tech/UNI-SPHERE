export type UserRole = 'student' | 'teacher' | 'admin';

export type RoutePath =
  | '/'
  | '/login'
  | '/register'
  | '/dashboard/student'
  | '/dashboard/teacher'
  | '/dashboard/admin'
  | '/announcements'
  | '/resources'
  | '/marketplace'
  | '/lost-and-found'
  | '/events'
  | '/societies'
  | '/teammates'
  | '/messages'
  | '/complaints'
  | '/profile'
  | '/settings';

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  department: string;
  identifier: string; // Student ID / Faculty ID / Staff ID
  yearOrTitle: string;
  bio: string;
  skills: string[];
  officeHours?: string;
  phone?: string;
  accountStatus: 'active' | 'suspended';
  joinedAt: string;
}

export interface Announcement {
  id: string;
  title: string;
  body: string;
  category: 'Academic' | 'Campus' | 'Examination' | 'Administrative' | 'Scholarship';
  priority: 'Standard' | 'Important' | 'Urgent';
  authorId: string;
  authorName: string;
  authorRole: UserRole;
  department: string;
  pinned: boolean;
  createdAt: string;
}

export interface AcademicResource {
  id: string;
  title: string;
  courseCode: string;
  department: string;
  semester: string;
  type: 'Lecture Notes' | 'Past Paper' | 'Lab Manual' | 'Syllabus' | 'Research Guide';
  fileName: string;
  fileSize: string;
  description: string;
  uploadedById: string;
  uploadedByName: string;
  uploadedAt: string;
  downloads: number;
}

export interface MarketplaceListing {
  id: string;
  title: string;
  description: string;
  category: 'Textbooks' | 'Electronics' | 'Study Gear' | 'Dorm' | 'Lab Equipment';
  condition: 'New' | 'Like New' | 'Good' | 'Fair';
  price: number;
  sellerId: string;
  sellerName: string;
  sellerDepartment: string;
  location: string;
  status: 'Available' | 'Reserved' | 'Sold';
  imageUrl?: string;
  createdAt: string;
}

export interface LostFoundItem {
  id: string;
  type: 'Lost' | 'Found';
  title: string;
  description: string;
  category: 'ID Card' | 'Electronics' | 'Books' | 'Keys' | 'Apparel' | 'Other';
  location: string;
  dateOccurred: string;
  reporterId: string;
  reporterName: string;
  contactNote: string;
  status: 'Open' | 'Resolved';
  createdAt: string;
}

export interface CampusEvent {
  id: string;
  title: string;
  description: string;
  category: 'Symposium' | 'Workshop' | 'Career' | 'Cultural' | 'Sports';
  date: string;
  time: string;
  venue: string;
  organizer: string;
  capacity: number;
  rsvpUserIds: string[];
  imageUrl?: string;
  status: 'Upcoming' | 'Completed' | 'Cancelled';
}

export interface Society {
  id: string;
  name: string;
  category: 'Technology' | 'Academic' | 'Arts' | 'Service' | 'Sports';
  description: string;
  leadName: string;
  facultyAdvisor: string;
  meetingSchedule: string;
  location: string;
  memberIds: string[];
  baseMemberCount: number;
  nextActivity: string;
}

export interface TeammatePost {
  id: string;
  projectTitle: string;
  courseOrEvent: string;
  summary: string;
  rolesNeeded: string[];
  skills: string[];
  teamSize: string;
  deadline: string;
  authorId: string;
  authorName: string;
  department: string;
  status: 'Recruiting' | 'Full';
  applicantIds: string[];
  createdAt: string;
}

export interface MessageItem {
  id: string;
  senderId: string;
  senderName: string;
  senderRole: UserRole;
  body: string;
  sentAt: string;
}

export interface ConversationThread {
  id: string;
  subject: string;
  courseCode?: string;
  participantIds: string[];
  participantNames: Record<string, string>;
  participantRoles: Record<string, UserRole>;
  unreadFor: string[];
  messages: MessageItem[];
  updatedAt: string;
}

export interface ComplaintItem {
  id: string;
  title: string;
  category: 'Facilities' | 'Academic' | 'IT & Portal' | 'Hostel' | 'Library' | 'Other';
  description: string;
  location?: string;
  submittedById: string;
  submittedByName: string;
  anonymous: boolean;
  priority: 'Low' | 'Medium' | 'High';
  status: 'Submitted' | 'In Review' | 'Resolved';
  adminNote?: string;
  createdAt: string;
  updatedAt: string;
}

export interface ActivityEntry {
  id: string;
  actor: string;
  action: string;
  target: string;
  module: RoutePath;
  timestamp: string;
}

export interface NotificationItem {
  id: string;
  title: string;
  detail: string;
  route: RoutePath;
  read: boolean;
  createdAt: string;
}

export interface AppSettings {
  emailDigest: boolean;
  eventReminders: boolean;
  announcementAlerts: boolean;
  compactDensity: boolean;
  profileVisibility: 'campus' | 'department' | 'private';
}

export interface AppDatabase {
  users: UserProfile[];
  announcements: Announcement[];
  resources: AcademicResource[];
  marketplace: MarketplaceListing[];
  lostFound: LostFoundItem[];
  events: CampusEvent[];
  societies: Society[];
  teammates: TeammatePost[];
  conversations: ConversationThread[];
  complaints: ComplaintItem[];
  activities: ActivityEntry[];
  notifications: NotificationItem[];
  settingsByUser: Record<string, AppSettings>;
}
