export type ProgramCategory =
  | 'competitive-girls'
  | 'recreational'
  | 'preschool'
  | 'tumbling-clinics'
  | 'gymnastics-clinics'
  | 'private-clinics';

export interface UserAccount {
  id: string;
  name: string;
  email: string;
  phone: string;
  avatarInitials: string;
  membershipStatus: 'Active' | 'Expiring Soon' | 'Non-Member';
  membershipSeason: string;
  membershipExpires: string;
  isGuest?: boolean;
}

export interface EmergencyContact {
  name: string;
  relationship: string;
  phone: string;
}

export interface SkillItem {
  id: string;
  apparatus: 'Vault' | 'Bars' | 'Beam' | 'Floor' | 'Tumbling';
  name: string;
  status: 'Mastered' | 'In Progress' | 'Not Started';
  coachNote?: string;
}

export interface AttendanceRecord {
  id: string;
  date: string;
  classTitle: string;
  status: 'Present' | 'Absent' | 'Excused' | 'Makeup';
}

export interface Achievement {
  id: string;
  title: string;
  date: string;
  type: 'Medal' | 'Certificate' | 'Level Up' | 'Competition';
  detail: string;
}

export interface Gymnast {
  id: string;
  firstName: string;
  lastName: string;
  dob: string;
  age: number;
  gender: 'Female' | 'Male';
  photo: string;
  programId: ProgramCategory;
  programName: string;
  level: string;
  coachName: string;
  membershipActive: boolean;
  medicalNotes: string;
  emergencyContact: EmergencyContact;
  skills: SkillItem[];
  attendance: AttendanceRecord[];
  achievements: Achievement[];
  coachFeedback: string;
}

export interface Program {
  id: ProgramCategory;
  title: string;
  shortTitle: string;
  tagline: string;
  image: string;
  ageRange: string;
  ageGroupFilter: 'preschool' | '5-7' | '8+' | 'tumbling-8-14' | 'all';
  levels: string[];
  coach: string;
  duration: string;
  monthlyFee: number;
  requiresCoachApproval: boolean;
  dressCode: string;
  safetyInstructions: string;
  description: string;
  scheduleSummary: string;
}

export interface ScheduleSlot {
  id: string;
  programId: ProgramCategory;
  title: string;
  day: 'Monday' | 'Tuesday' | 'Wednesday' | 'Thursday' | 'Friday' | 'Saturday';
  startTime: string; // e.g. "15:30"
  endTime: string;   // e.g. "16:30"
  displayTime: string;
  ageGroup: string;
  levels: string[];
  coach: string;
  groupLabel: string;
}

export type EnrollmentStatus =
  | 'Draft'
  | 'Pending Club Approval'
  | 'Approved — Payment Due'
  | 'Active'
  | 'Waitlisted'
  | 'Cancelled';

export interface EnrollmentRequest {
  id: string;
  gymnastId: string;
  gymnastName: string;
  programId: ProgramCategory;
  programName: string;
  level: string;
  slotId: string;
  scheduleLabel: string;
  requestType: 'Enrollment' | 'Gym Tour' | 'Skill Evaluation' | 'Competitive Assessment';
  status: EnrollmentStatus;
  monthlyFee: number;
  registrationFee: number;
  consentSigned: boolean;
  submittedAt: string;
  notes?: string;
}

export type EventCategory =
  | 'Summer Camp'
  | 'Clinic'
  | 'Competition'
  | 'Showcase'
  | 'Open Gym'
  | 'Seasonal';

export interface EventItem {
  id: string;
  title: string;
  category: EventCategory;
  image: string;
  dateLabel: string;
  startDate: string;
  timeLabel: string;
  venue: string;
  eligibility: string;
  track?: 'Recreational' | 'Competitive' | 'Tumbling' | 'All';
  description: string;
  instructions: string;
  memberFee: number;
  nonMemberFee: number;
  hasCampPackages?: boolean;
  earlyBirdDeadline?: string;
  isHistorical2026Rate?: boolean;
}

export interface EventRegistration {
  id: string;
  eventId: string;
  eventTitle: string;
  gymnastId: string;
  gymnastName: string;
  packageLabel: string;
  dateSelected: string;
  fee: number;
  status: 'Pending Approval' | 'Confirmed' | 'Payment Due';
  consentSigned: boolean;
  createdAt: string;
}

export interface PrivateTrainingRequest {
  id: string;
  gymnastId: string;
  gymnastName: string;
  goal: string;
  coachPreference: string;
  preferredDate: string;
  preferredTime: string;
  durationMinutes: 30 | 60;
  fee: number;
  status: 'Pending Club Approval' | 'Approved' | 'Completed' | 'Cancelled';
  createdAt: string;
}

export interface CompetitionItem {
  id: string;
  name: string;
  date: string;
  venue: string;
  eligibleLevels: string[];
  reportingTime: string;
  fee: number;
  checklist: string[];
  confirmedGymnastIds: string[];
  resultSummary?: string;
}

export interface Invoice {
  id: string;
  title: string;
  category: 'Tuition' | 'Registration' | 'Camp' | 'Clinic' | 'Private Training' | 'Competition' | 'Membership';
  gymnastName: string;
  dueDate: string;
  amount: number;
  status: 'Due' | 'Paid' | 'Failed';
  paidAt?: string;
  method?: string;
  items: { label: string; amount: number }[];
}

export interface DocumentRecord {
  id: string;
  title: string;
  category: 'Enrollment' | 'Waiver' | 'Medical' | 'Media' | 'Camp/Comp' | 'Financial';
  gymnastName: string;
  status: 'Signed' | 'Pending' | 'Draft';
  signedBy?: string;
  signedAt?: string;
  isSampleForm: boolean;
  summary: string;
}

export interface Coach {
  id: string;
  name: string;
  role: string;
  photo?: string;
  initials: string;
  qualifications: string;
  programs: string[];
  bio: string;
}

export interface GalleryItem {
  id: string;
  title: string;
  category: 'Competitive Girls' | 'Recreational' | 'Preschool' | 'Facilities' | 'Showcase';
  image: string;
  caption: string;
}

export interface ResourceArticle {
  id: string;
  title: string;
  category: 'Education' | 'Beginner Guide' | 'Safety' | 'Dress Code' | 'Competition Prep';
  readTime: string;
  summary: string;
  content: string;
}

export interface NotificationItem {
  id: string;
  title: string;
  body: string;
  category: 'Class' | 'Closure' | 'Enrollment' | 'Payment' | 'Progress' | 'Event';
  timestamp: string;
  read: boolean;
  targetPath: string;
}

export interface AbsenceReport {
  id: string;
  gymnastId: string;
  gymnastName: string;
  date: string;
  reason: string;
  requestMakeup: boolean;
  makeupStatus: 'Pending' | 'Approved' | 'N/A';
}
