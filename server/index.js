import express from 'express';
import cors from 'cors';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DB_PATH = path.join(__dirname, 'db.json');
const DIST_PATH = path.join(__dirname, '..', 'dist');

const app = express();
app.use(cors());
app.use(express.json());

function getSeedData() {
  return {
    users: [
      { id: 'u-admin-1', name: 'Dr. Tariq Mahmood', email: 'principal@nationalhigh.edu.pk', role: 'admin', grade: 'All', avatar: 'TM', title: 'Principal' },
      { id: 'u-teacher-1', name: 'Prof. Ayesha Siddiqui', email: 'ayesha.s@nationalhigh.edu.pk', role: 'teacher', grade: 'Grade 10', subject: 'Mathematics', avatar: 'AS', title: 'Senior Math Faculty' },
      { id: 'u-teacher-2', name: 'Mr. Kamran Raza', email: 'kamran.r@nationalhigh.edu.pk', role: 'teacher', grade: 'Grade 10', subject: 'Physics', avatar: 'KR', title: 'Physics Lab Head' },
      { id: 'u-teacher-3', name: 'Ms. Hira Fatima', email: 'hira.f@nationalhigh.edu.pk', role: 'teacher', grade: 'Grade 10', subject: 'Computer Science', avatar: 'HF', title: 'CS Instructor' },
      { id: 'u-student-1', name: 'Zainab Ali', email: 'zainab.10a@nationalhigh.edu.pk', role: 'student', grade: 'Grade 10-A', rollNo: 'NHS-1001', avatar: 'ZA' },
      { id: 'u-student-2', name: 'Hamza Khan', email: 'hamza.10a@nationalhigh.edu.pk', role: 'student', grade: 'Grade 10-A', rollNo: 'NHS-1002', avatar: 'HK' },
      { id: 'u-student-3', name: 'Fatima Noor', email: 'fatima.10a@nationalhigh.edu.pk', role: 'student', grade: 'Grade 10-A', rollNo: 'NHS-1003', avatar: 'FN' },
      { id: 'u-student-4', name: 'Bilal Ahmed', email: 'bilal.10a@nationalhigh.edu.pk', role: 'student', grade: 'Grade 10-A', rollNo: 'NHS-1004', avatar: 'BA' },
      { id: 'u-student-5', name: 'Sara Malik', email: 'sara.9a@nationalhigh.edu.pk', role: 'student', grade: 'Grade 9-A', rollNo: 'NHS-0901', avatar: 'SM' },
    ],
    courses: [
      {
        id: 'c-math-10',
        code: 'MATH-101',
        title: 'Mathematics — Algebra & Trigonometry',
        grade: 'Grade 10-A',
        teacherId: 'u-teacher-1',
        teacherName: 'Prof. Ayesha Siddiqui',
        color: 'indigo',
        progress: 72,
        studentsCount: 34,
        description: 'Quadratic equations, polynomials, trigonometric identities, and coordinate geometry.',
        materials: [
          { id: 'm-1', title: 'Chapter 1: Quadratic Equations & Factorization', type: 'PDF Notes', duration: '18 pages', completed: true },
          { id: 'm-2', title: 'Chapter 2: Trigonometric Ratios & Identities', type: 'Video Lecture', duration: '42 mins', completed: true },
          { id: 'm-3', title: 'Chapter 3: Coordinate Geometry Practice Sheet', type: 'Worksheet', duration: '25 problems', completed: false },
        ],
      },
      {
        id: 'c-phys-10',
        code: 'PHYS-102',
        title: 'Physics — Mechanics & Optics',
        grade: 'Grade 10-A',
        teacherId: 'u-teacher-2',
        teacherName: 'Mr. Kamran Raza',
        color: 'emerald',
        progress: 65,
        studentsCount: 34,
        description: 'Newtonian mechanics, waves, geometrical optics, and foundational electromagnetism.',
        materials: [
          { id: 'm-4', title: 'Lab Manual: Simple Pendulum & Gravity', type: 'Lab Guide', duration: '12 pages', completed: true },
          { id: 'm-5', title: 'Refraction & Lenses Visual Slides', type: 'Slides', duration: '30 slides', completed: false },
        ],
      },
      {
        id: 'c-cs-10',
        code: 'CS-103',
        title: 'Computer Science — Python & Algorithms',
        grade: 'Grade 10-A',
        teacherId: 'u-teacher-3',
        teacherName: 'Ms. Hira Fatima',
        color: 'violet',
        progress: 84,
        studentsCount: 34,
        description: 'Problem solving, flowcharts, Python programming, data structures, and web basics.',
        materials: [
          { id: 'm-6', title: 'Intro to Python Loops & Functions', type: 'Interactive Lab', duration: '45 mins', completed: true },
          { id: 'm-7', title: 'Sorting Algorithms Explained', type: 'PDF Notes', duration: '14 pages', completed: true },
        ],
      },
      {
        id: 'c-eng-10',
        code: 'ENG-104',
        title: 'English Literature & Composition',
        grade: 'Grade 10-A',
        teacherId: 'u-teacher-1',
        teacherName: 'Prof. Ayesha Siddiqui',
        color: 'amber',
        progress: 58,
        studentsCount: 34,
        description: 'Critical reading, essay writing, grammar mastery, and classic literature analysis.',
        materials: [
          { id: 'm-8', title: 'Persuasive Essay Structure Guide', type: 'PDF Notes', duration: '10 pages', completed: true },
        ],
      },
    ],
    assignments: [
      {
        id: 'a-1',
        courseId: 'c-math-10',
        courseTitle: 'Mathematics — Algebra & Trigonometry',
        title: 'Quadratic Formula & Discriminant Problem Set',
        description: 'Solve all 15 problems from Exercise 2.4 and show complete step-by-step working.',
        dueDate: '2026-12-08',
        maxMarks: 50,
        status: 'active',
      },
      {
        id: 'a-2',
        courseId: 'c-phys-10',
        courseTitle: 'Physics — Mechanics & Optics',
        title: 'Refraction of Light Lab Report',
        description: 'Submit your observations, ray diagrams, and refractive index calculations from Lab #4.',
        dueDate: '2026-12-10',
        maxMarks: 30,
        status: 'active',
      },
      {
        id: 'a-3',
        courseId: 'c-cs-10',
        courseTitle: 'Computer Science — Python & Algorithms',
        title: 'Build a Student Grade Calculator in Python',
        description: 'Write a Python script using functions and dictionaries to compute GPA and letter grades.',
        dueDate: '2026-12-05',
        maxMarks: 40,
        status: 'active',
      },
    ],
    submissions: [
      {
        id: 'sub-1',
        assignmentId: 'a-3',
        studentId: 'u-student-1',
        studentName: 'Zainab Ali',
        submittedAt: '2026-12-01 09:15',
        content: 'Submitted Python script grade_calc.py with unit tests and edge-case handling.',
        marks: 38,
        maxMarks: 40,
        feedback: 'Excellent clean code and great edge-case handling!',
        status: 'graded',
      },
      {
        id: 'sub-2',
        assignmentId: 'a-1',
        studentId: 'u-student-2',
        studentName: 'Hamza Khan',
        submittedAt: '2026-12-01 10:30',
        content: 'Completed Exercise 2.4 questions 1 to 15. Attached scanned workings.',
        marks: null,
        maxMarks: 50,
        feedback: '',
        status: 'pending',
      },
    ],
    quizzes: [
      {
        id: 'q-1',
        courseId: 'c-cs-10',
        courseTitle: 'Computer Science — Python & Algorithms',
        title: 'Python Fundamentals Quick Quiz',
        durationMinutes: 15,
        questions: [
          { id: 'qq-1', question: 'Which keyword is used to define a function in Python?', options: ['func', 'define', 'def', 'function'], correctIndex: 2 },
          { id: 'qq-2', question: 'What is the output of len([10, 20, 30, 40])?', options: ['3', '4', '5', 'Error'], correctIndex: 1 },
          { id: 'qq-3', question: 'Which data structure stores key-value pairs in Python?', options: ['List', 'Tuple', 'Dictionary', 'Set'], correctIndex: 2 },
          { id: 'qq-4', question: 'What is the time complexity of binary search on a sorted array?', options: ['O(n)', 'O(log n)', 'O(n^2)', 'O(1)'], correctIndex: 1 },
        ],
      },
      {
        id: 'q-2',
        courseId: 'c-math-10',
        courseTitle: 'Mathematics — Algebra & Trigonometry',
        title: 'Trigonometry & Quadratics Checkpoint',
        durationMinutes: 20,
        questions: [
          { id: 'qq-5', question: 'What is sin^2(θ) + cos^2(θ) equal to?', options: ['0', '1', '2', 'tan(θ)'], correctIndex: 1 },
          { id: 'qq-6', question: 'If the discriminant b^2 - 4ac > 0, the quadratic equation has:', options: ['No real roots', 'One repeated root', 'Two distinct real roots', 'Infinite roots'], correctIndex: 2 },
          { id: 'qq-7', question: 'What is the value of tan(45°)?', options: ['0', '0.5', '1', '√3'], correctIndex: 2 },
        ],
      },
    ],
    quizAttempts: [
      { id: 'qa-1', quizId: 'q-1', studentId: 'u-student-1', studentName: 'Zainab Ali', score: 4, total: 4, percentage: 100, submittedAt: '2026-11-30 14:20' },
    ],
    attendance: [
      { id: 'att-1', date: '2026-12-01', grade: 'Grade 10-A', studentId: 'u-student-1', studentName: 'Zainab Ali', status: 'Present' },
      { id: 'att-2', date: '2026-12-01', grade: 'Grade 10-A', studentId: 'u-student-2', studentName: 'Hamza Khan', status: 'Present' },
      { id: 'att-3', date: '2026-12-01', grade: 'Grade 10-A', studentId: 'u-student-3', studentName: 'Fatima Noor', status: 'Late' },
      { id: 'att-4', date: '2026-12-01', grade: 'Grade 10-A', studentId: 'u-student-4', studentName: 'Bilal Ahmed', status: 'Absent' },
    ],
    announcements: [
      {
        id: 'ann-1',
        title: 'Winter Term Mid-Term Examination Schedule Released',
        body: 'Mid-term exams for Grades 9 to 12 will commence from December 18, 2026. Students are advised to clear all pending lab submissions by December 12.',
        author: 'Dr. Tariq Mahmood (Principal)',
        audience: 'All School',
        date: '2026-12-01',
        priority: 'high',
      },
      {
        id: 'ann-2',
        title: 'National High School Science & Robotics Fair 2026',
        body: 'Registrations are open for team projects in Physics, AI, and Renewable Energy. Submit team names to Mr. Kamran Raza.',
        author: 'Mr. Kamran Raza',
        audience: 'Grade 9-12',
        date: '2026-11-29',
        priority: 'normal',
      },
    ],
    timetable: [
      { day: 'Monday', slots: ['08:00 Mathematics', '09:00 Physics', '10:15 Computer Science', '11:15 English'] },
      { day: 'Tuesday', slots: ['08:00 Physics Lab', '09:00 Mathematics', '10:15 English', '11:15 Chemistry'] },
      { day: 'Wednesday', slots: ['08:00 Computer Science', '09:00 Mathematics', '10:15 Physics', '11:15 Islamiyat'] },
      { day: 'Thursday', slots: ['08:00 English', '09:00 Computer Lab', '10:15 Mathematics', '11:15 Pakistan Studies'] },
      { day: 'Friday', slots: ['08:00 Physics', '09:00 Mathematics', '10:15 Assembly & Clubs', '11:15 Mentoring'] },
    ],
    fees: [
      { id: 'fee-1', studentId: 'u-student-1', studentName: 'Zainab Ali', rollNo: 'NHS-1001', month: 'December 2026', amount: 12500, status: 'Paid', paidAt: '2026-12-01' },
      { id: 'fee-2', studentId: 'u-student-2', studentName: 'Hamza Khan', rollNo: 'NHS-1002', month: 'December 2026', amount: 12500, status: 'Pending', paidAt: null },
      { id: 'fee-3', studentId: 'u-student-3', studentName: 'Fatima Noor', rollNo: 'NHS-1003', month: 'December 2026', amount: 12500, status: 'Paid', paidAt: '2026-11-30' },
      { id: 'fee-4', studentId: 'u-student-4', studentName: 'Bilal Ahmed', rollNo: 'NHS-1004', month: 'December 2026', amount: 12500, status: 'Pending', paidAt: null },
    ],
  };
}

function readDb() {
  if (!fs.existsSync(DB_PATH)) {
    const seed = getSeedData();
    fs.writeFileSync(DB_PATH, JSON.stringify(seed, null, 2));
    return seed;
  }
  const data = JSON.parse(fs.readFileSync(DB_PATH, 'utf-8'));
  if (!data.fees) {
    data.fees = getSeedData().fees;
    fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2));
  }
  return data;
}

function writeDb(data) {
  fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2));
}

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, school: 'National High School LMS' });
});

app.get('/api/bootstrap', (_req, res) => {
  res.json(readDb());
});

app.post('/api/courses', (req, res) => {
  const db = readDb();
  const newCourse = {
    id: `c-${Date.now()}`,
    code: req.body.code || 'SUB-101',
    title: req.body.title,
    grade: req.body.grade || 'Grade 10-A',
    teacherId: req.body.teacherId || 'u-teacher-1',
    teacherName: req.body.teacherName || 'Prof. Ayesha Siddiqui',
    color: req.body.color || 'indigo',
    progress: 0,
    studentsCount: 34,
    description: req.body.description || 'Course curriculum and study modules.',
    materials: [],
  };
  db.courses.unshift(newCourse);
  writeDb(db);
  res.status(201).json(newCourse);
});

app.post('/api/courses/:id/materials', (req, res) => {
  const db = readDb();
  const course = db.courses.find((c) => c.id === req.params.id);
  if (!course) return res.status(404).json({ error: 'Course not found' });
  const material = {
    id: `m-${Date.now()}`,
    title: req.body.title,
    type: req.body.type || 'PDF Notes',
    duration: req.body.duration || '15 mins',
    completed: false,
  };
  course.materials.push(material);
  writeDb(db);
  res.status(201).json(material);
});

app.post('/api/assignments', (req, res) => {
  const db = readDb();
  const course = db.courses.find((c) => c.id === req.body.courseId);
  const newAssignment = {
    id: `a-${Date.now()}`,
    courseId: req.body.courseId,
    courseTitle: course ? course.title : 'General',
    title: req.body.title,
    description: req.body.description || '',
    dueDate: req.body.dueDate || '2026-12-15',
    maxMarks: Number(req.body.maxMarks) || 50,
    status: 'active',
  };
  db.assignments.unshift(newAssignment);
  writeDb(db);
  res.status(201).json(newAssignment);
});

app.post('/api/submissions', (req, res) => {
  const db = readDb();
  const assignment = db.assignments.find((a) => a.id === req.body.assignmentId);
  const newSub = {
    id: `sub-${Date.now()}`,
    assignmentId: req.body.assignmentId,
    studentId: req.body.studentId,
    studentName: req.body.studentName,
    submittedAt: new Date().toISOString().slice(0, 16).replace('T', ' '),
    content: req.body.content,
    marks: null,
    maxMarks: assignment ? assignment.maxMarks : 50,
    feedback: '',
    status: 'pending',
  };
  db.submissions.unshift(newSub);
  writeDb(db);
  res.status(201).json(newSub);
});

app.patch('/api/submissions/:id/grade', (req, res) => {
  const db = readDb();
  const sub = db.submissions.find((s) => s.id === req.params.id);
  if (!sub) return res.status(404).json({ error: 'Submission not found' });
  sub.marks = Number(req.body.marks);
  sub.feedback = req.body.feedback || '';
  sub.status = 'graded';
  writeDb(db);
  res.json(sub);
});

app.post('/api/quizzes', (req, res) => {
  const db = readDb();
  const course = db.courses.find((c) => c.id === req.body.courseId);
  const quiz = {
    id: `q-${Date.now()}`,
    courseId: req.body.courseId,
    courseTitle: course ? course.title : 'General',
    title: req.body.title,
    durationMinutes: Number(req.body.durationMinutes) || 15,
    questions: req.body.questions || [],
  };
  db.quizzes.unshift(quiz);
  writeDb(db);
  res.status(201).json(quiz);
});

app.post('/api/quizzes/:id/attempt', (req, res) => {
  const db = readDb();
  const quiz = db.quizzes.find((q) => q.id === req.params.id);
  if (!quiz) return res.status(404).json({ error: 'Quiz not found' });
  const answers = req.body.answers || [];
  let score = 0;
  quiz.questions.forEach((q, idx) => {
    if (answers[idx] === q.correctIndex) score += 1;
  });
  const total = quiz.questions.length;
  const attempt = {
    id: `qa-${Date.now()}`,
    quizId: quiz.id,
    studentId: req.body.studentId,
    studentName: req.body.studentName,
    score,
    total,
    percentage: Math.round((score / total) * 100),
    submittedAt: new Date().toISOString().slice(0, 16).replace('T', ' '),
  };
  db.quizAttempts.unshift(attempt);
  writeDb(db);
  res.status(201).json(attempt);
});

app.post('/api/attendance', (req, res) => {
  const db = readDb();
  const { date, grade, records } = req.body;
  db.attendance = db.attendance.filter((r) => !(r.date === date && r.grade === grade));
  const created = records.map((r) => ({
    id: `att-${Date.now()}-${r.studentId}`,
    date,
    grade,
    studentId: r.studentId,
    studentName: r.studentName,
    status: r.status,
  }));
  db.attendance.unshift(...created);
  writeDb(db);
  res.status(201).json(created);
});

app.post('/api/announcements', (req, res) => {
  const db = readDb();
  const ann = {
    id: `ann-${Date.now()}`,
    title: req.body.title,
    body: req.body.body,
    author: req.body.author || 'Administration',
    audience: req.body.audience || 'All School',
    date: new Date().toISOString().slice(0, 10),
    priority: req.body.priority || 'normal',
  };
  db.announcements.unshift(ann);
  writeDb(db);
  res.status(201).json(ann);
});

app.post('/api/users', (req, res) => {
  const db = readDb();
  const name = req.body.name || 'New User';
  const initials = name.split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2);
  const user = {
    id: `u-${Date.now()}`,
    name,
    email: req.body.email || `${name.toLowerCase().replace(/\s+/g, '.')}@nationalhigh.edu.pk`,
    role: req.body.role || 'student',
    grade: req.body.grade || 'Grade 10-A',
    rollNo: req.body.role === 'student' ? `NHS-${Math.floor(1000 + Math.random() * 9000)}` : undefined,
    subject: req.body.subject,
    avatar: initials,
  };
  db.users.push(user);
  writeDb(db);
  res.status(201).json(user);
});

app.patch('/api/fees/:id/pay', (req, res) => {
  const db = readDb();
  const fee = db.fees.find((f) => f.id === req.params.id);
  if (!fee) return res.status(404).json({ error: 'Fee record not found' });
  fee.status = 'Paid';
  fee.paidAt = new Date().toISOString().slice(0, 10);
  writeDb(db);
  res.json(fee);
});

// Serve built frontend in production
if (fs.existsSync(DIST_PATH)) {
  app.use(express.static(DIST_PATH));
  app.get('*', (_req, res) => {
    res.sendFile(path.join(DIST_PATH, 'index.html'));
  });
}

const PORT = process.env.PORT || 3001;
app.listen(PORT, '0.0.0.0', () => {
  console.log(`National High School LMS running on http://0.0.0.0:${PORT}`);
});
