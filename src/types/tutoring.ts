export type ScheduleStatus = 'Terjadwal' | 'Selesai' | 'Izin';

export type UserRole = 'admin' | 'student';

export type NavTab =
  | 'dashboard'
  | 'lesson-plan'
  | 'jurnal'
  | 'papan-tulis'
  | 'game-belajar'
  | 'raport'
  | 'pembiayaan'
  | 'pengaturan';

export interface ScheduleItem {
  id: string;
  date: string; // YYYY-MM-DD
  startTime: string; // HH:mm
  endTime: string; // HH:mm
  topic: string;
  status: ScheduleStatus;
  notes?: string;
  paid: boolean;
}

export interface LessonIndicator {
  id: string;
  text: string;
  completed: boolean;
}

export interface LessonPlanTopic {
  id: string;
  title: string;
  targetSessions: number;
  method: string;
  indicators: LessonIndicator[];
}

export interface PracticeExercise {
  id: string;
  question: string;
  answerKey: string;
}

export interface JournalEntry {
  id: string;
  scheduleId?: string;
  date: string; // YYYY-MM-DD
  time: string;
  topic: string;
  teacherNotes: string;
  understandingScore: number; // 1 - 100
  focusRating: number; // 1 - 5
  photoDataUrl?: string;
  materialSummary: string;
  exercises: PracticeExercise[];
}

export interface HomeworkItem {
  id: string;
  title: string;
  description: string;
  dueDate: string; // YYYY-MM-DD
  completed: boolean;
}

export type AspectRating = 'Sangat Baik' | 'Baik' | 'Cukup' | 'Perlu Pendampingan';

export interface MonthlyEvaluation {
  monthKey: string; // YYYY-MM e.g. '2026-12'
  discipline: AspectRating;
  comprehension: AspectRating;
  activeness: AspectRating;
  strengths: string;
  improvements: string;
  nextMonthFocus: string;
}

export interface ParentMessage {
  id: string;
  senderName: string;
  senderRole: UserRole;
  authorUid: string;
  message: string;
  isRead: boolean;
  createdAt?: string;
}

export interface StudentProfile {
  id: string;
  name: string;
  parentEmail: string;
  username?: string;
  subjectLabel: string;
  parentName: string;
  schoolOrLevel: string;
  sessionRate: number;
  hideBillingFromStudent?: boolean;
  stickers?: string[];
  schedules: ScheduleItem[];
  lessonPlans: LessonPlanTopic[];
  journals: JournalEntry[];
  homeworks: HomeworkItem[];
  evaluations: Record<string, MonthlyEvaluation>;
  parentMessages?: ParentMessage[];
}

export interface TutorPaymentInfo {
  tutorName: string;
  bankName: string;
  accountNumber: string;
  accountHolder: string;
}

export interface BrandProfile {
  brandName: string;
  tagline: string;
  city: string;
  whatsappNumber: string;
  highlights: string[];
}

export interface TutoringAppData {
  version: number;
  activeStudentId: string;
  adminEmail?: string;
  brandProfile?: BrandProfile;
  tutorPayment: TutorPaymentInfo;
  students: StudentProfile[];
}

export interface JournalPrefill {
  scheduleId?: string;
  date: string;
  time: string;
  topic: string;
  photoDataUrl?: string;
}

export interface AuthSession {
  uid: string;
  email: string;
  role: UserRole;
  username: string;
  displayName: string;
  studentId?: string;
}
