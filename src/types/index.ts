export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctAnswerIndex: number;
  imageUrl?: string; // Optional URL for a figure, diagram, or equation image
}

export interface Topic {
  id: string;
  title: string;
  videoUrl: string;
  pdfUrl?: string; // Optional PDF URL for supplementary materials
  pdfName?: string; // Optional PDF Name
  quiz: QuizQuestion[];
}

export interface Course {
  id: string;
  title: string;
  description: string;
  category: string;
  topics: Topic[];
}

export interface Student {
  id: string;
  name: string;
  email: string;
  password?: string;
  enrolledCourseIds: string[];
  lastActive?: string; // ISO string representing the last active heartbeat
}

export interface QuizAttempt {
  courseId: string;
  topicId: string;
  score: number; // percentage (0-100)
  passed: boolean;
}

export interface StudentProgress {
  studentId: string;
  attempts: QuizAttempt[];
}

export interface Comment {
  id: string;
  topicId: string;
  authorName: string;
  authorRole: "student" | "admin";
  content: string;
  timestamp: string;
}

export interface VedicTool {
  id: string;
  title: string;
  description: string;
  url: string;
}

export interface AdminTool {
  id: string;
  title: string;
  description: string;
  url: string;
}

export interface Testimonial {
  id: string;
  name: string;
  role: "Student" | "Teacher" | "Parent" | "Other";
  content: string;
  rating: number;
  timestamp: string;
}

export interface Certification {
  id: string;
  title: string;
  issuer: string;
  year: string;
  imageUrl?: string;
}

export interface AuthorProfile {
  name: string;
  title: string;
  bio: string;
  avatarUrl?: string;
  education: string[];
  experience: string[];
  certifications: Certification[];
}

export type AgeGroup = "Beginners" | "Primary" | "Juniors" | "Intermediate" | "Seniors" | "Open";

export const AGE_GROUPS: { id: AgeGroup; label: string; description: string; targetAge: string; badgeColor: string }[] = [
  { id: "Beginners", label: "Beginners", description: "Foundational mental math, fast single-digit addition & doubles", targetAge: "Ages 5 - 7", badgeColor: "bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300 border-emerald-200" },
  { id: "Primary", label: "Primary", description: "Core Vedic formulas: Ekadhikena, Nikhilam complements, quick tens", targetAge: "Ages 8 - 10", badgeColor: "bg-sky-100 text-sky-800 dark:bg-sky-950/60 dark:text-sky-300 border-sky-200" },
  { id: "Juniors", label: "Juniors", description: "Base 10/100 multiplication, Anurupyena, rapid subtraction", targetAge: "Ages 11 - 13", badgeColor: "bg-indigo-100 text-indigo-800 dark:bg-indigo-950/60 dark:text-indigo-300 border-indigo-200" },
  { id: "Intermediate", label: "Intermediate", description: "Urdhva Tiryakbhyam, squares ending in 5, duplex squaring", targetAge: "Ages 14 - 16", badgeColor: "bg-purple-100 text-purple-800 dark:bg-purple-950/60 dark:text-purple-300 border-purple-200" },
  { id: "Seniors", label: "Seniors", description: "Paravartya division, square roots, cube roots & algebraic factoring", targetAge: "Ages 17 - 19", badgeColor: "bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300 border-amber-200" },
  { id: "Open", label: "Open Category", description: "Open championship: high-speed multi-digit mental computation", targetAge: "All Ages / Advanced", badgeColor: "bg-rose-100 text-rose-800 dark:bg-rose-950/60 dark:text-rose-300 border-rose-200" },
];

export interface SpeedQuestion {
  id: string;
  ageGroup: AgeGroup;
  question: string;
  options: string[];
  correctAnswerIndex: number;
  explanation?: string;
  sourceCourseTitle?: string;
  sourceTopicTitle?: string;
}

export interface SpeedTestAttempt {
  id: string;
  studentId: string;
  studentName: string;
  studentEmail: string;
  ageGroup: AgeGroup;
  totalQuestions: number;
  attemptedCount: number;
  correctCount: number;
  wrongCount: number;
  skippedCount: number;
  score: number; // (correctCount * 1) - (wrongCount * 0.25)
  timeSpentSeconds: number; // max 1800s (30m)
  completedAt: string; // ISO date string
}
