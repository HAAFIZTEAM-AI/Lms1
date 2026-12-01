export type Role = 'admin' | 'teacher' | 'student';

export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
  grade: string;
  rollNo?: string;
  subject?: string;
  title?: string;
  avatar: string;
}

export interface Material {
  id: string;
  title: string;
  type: string;
  duration: string;
  completed: boolean;
}

export interface Course {
  id: string;
  code: string;
  title: string;
  grade: string;
  teacherId: string;
  teacherName: string;
  color: string;
  progress: number;
  studentsCount: number;
  description: string;
  materials: Material[];
}

export interface Assignment {
  id: string;
  courseId: string;
  courseTitle: string;
  title: string;
  description: string;
  dueDate: string;
  maxMarks: number;
  status: string;
}

export interface Submission {
  id: string;
  assignmentId: string;
  studentId: string;
  studentName: string;
  submittedAt: string;
  content: string;
  marks: number | null;
  maxMarks: number;
  feedback: string;
  status: 'pending' | 'graded';
}

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
}

export interface Quiz {
  id: string;
  courseId: string;
  courseTitle: string;
  title: string;
  durationMinutes: number;
  questions: QuizQuestion[];
}

export interface QuizAttempt {
  id: string;
  quizId: string;
  studentId: string;
  studentName: string;
  score: number;
  total: number;
  percentage: number;
  submittedAt: string;
}

export interface AttendanceRecord {
  id: string;
  date: string;
  grade: string;
  studentId: string;
  studentName: string;
  status: 'Present' | 'Absent' | 'Late';
}

export interface Announcement {
  id: string;
  title: string;
  body: string;
  author: string;
  audience: string;
  date: string;
  priority: 'high' | 'normal';
}

export interface TimetableDay {
  day: string;
  slots: string[];
}

export interface FeeRecord {
  id: string;
  studentId: string;
  studentName: string;
  rollNo: string;
  month: string;
  amount: number;
  status: 'Paid' | 'Pending';
  paidAt: string | null;
}

export interface LmsData {
  users: User[];
  courses: Course[];
  assignments: Assignment[];
  submissions: Submission[];
  quizzes: Quiz[];
  quizAttempts: QuizAttempt[];
  attendance: AttendanceRecord[];
  announcements: Announcement[];
  timetable: TimetableDay[];
  fees: FeeRecord[];
}
