import React, { useEffect, useState } from 'react';
import {
  BookOpen,
  Calendar,
  CheckCircle2,
  ClipboardList,
  FileText,
  GraduationCap,
  LayoutDashboard,
  Megaphone,
  Plus,
  Printer,
  Search,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  UserCheck,
  Users,
  Award,
  Clock,
  X,
} from 'lucide-react';
import type { LmsData, Quiz, Role, User } from './types';

type Tab =
  | 'dashboard'
  | 'courses'
  | 'assignments'
  | 'quizzes'
  | 'attendance'
  | 'gradebook'
  | 'fees'
  | 'timetable'
  | 'announcements'
  | 'directory';

const COLOR_MAP: Record<string, string> = {
  indigo: 'from-indigo-600 to-blue-600',
  emerald: 'from-emerald-600 to-teal-600',
  violet: 'from-violet-600 to-purple-600',
  amber: 'from-amber-500 to-orange-600',
};

export default function App() {
  const [data, setData] = useState<LmsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<Tab>('dashboard');
  const [role, setRole] = useState<Role>('admin');
  const [searchQuery, setSearchQuery] = useState('');

  // Interactive states
  const [selectedCourseId, setSelectedCourseId] = useState<string | null>(null);
  const [activeQuiz, setActiveQuiz] = useState<Quiz | null>(null);
  const [quizAnswers, setQuizAnswers] = useState<Record<number, number>>({});
  const [quizResult, setQuizResult] = useState<{ score: number; total: number; percentage: number } | null>(null);

  // Forms / Modals
  const [showCourseModal, setShowCourseModal] = useState(false);
  const [newCourse, setNewCourse] = useState({ code: '', title: '', grade: 'Grade 10-A', description: '', color: 'indigo' });

  const [showAssignmentModal, setShowAssignmentModal] = useState(false);
  const [newAssignment, setNewAssignment] = useState({ courseId: '', title: '', description: '', dueDate: '2026-12-15', maxMarks: 50 });

  const [submitModalAssignmentId, setSubmitModalAssignmentId] = useState<string | null>(null);
  const [submissionText, setSubmissionText] = useState('');

  const [gradeModalSubId, setGradeModalSubId] = useState<string | null>(null);
  const [gradeMarks, setGradeMarks] = useState('');
  const [gradeFeedback, setGradeFeedback] = useState('');

  const [materialCourseId, setMaterialCourseId] = useState<string | null>(null);
  const [newMaterial, setNewMaterial] = useState({ title: '', type: 'PDF Notes', duration: '15 mins' });

  const [showAnnouncementModal, setShowAnnouncementModal] = useState(false);
  const [newAnnouncement, setNewAnnouncement] = useState({ title: '', body: '', audience: 'All School', priority: 'normal' as 'normal' | 'high' });

  const [showUserModal, setShowUserModal] = useState(false);
  const [newUser, setNewUser] = useState({ name: '', email: '', role: 'student' as Role, grade: 'Grade 10-A', subject: '' });

  const [attendanceDate, setAttendanceDate] = useState('2026-12-01');
  const [attendanceDraft, setAttendanceDraft] = useState<Record<string, 'Present' | 'Absent' | 'Late'>>({});
  const [toast, setToast] = useState<string | null>(null);

  const notify = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3200);
  };

  const fetchData = async () => {
    try {
      const res = await fetch('/api/bootstrap');
      const json: LmsData = await res.json();
      setData(json);
      if (json.courses.length > 0 && !newAssignment.courseId) {
        setNewAssignment((prev) => ({ ...prev, courseId: json.courses[0].id }));
      }
      // Initialize attendance draft for Grade 10-A students
      const students = json.users.filter((u) => u.role === 'student');
      const draft: Record<string, 'Present' | 'Absent' | 'Late'> = {};
      students.forEach((s) => {
        const existing = json.attendance.find((a) => a.date === attendanceDate && a.studentId === s.id);
        draft[s.id] = existing ? existing.status : 'Present';
      });
      setAttendanceDraft(draft);
    } catch (err) {
      console.error('Failed to load LMS data', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  if (loading || !data) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="text-center space-y-3">
          <div className="w-12 h-12 rounded-2xl bg-indigo-600 text-white flex items-center justify-center mx-auto animate-pulse">
            <GraduationCap className="w-7 h-7" />
          </div>
          <p className="text-slate-600 font-medium">Loading National High School LMS...</p>
        </div>
      </div>
    );
  }

  const currentUser: User =
    role === 'admin'
      ? data.users.find((u) => u.role === 'admin')!
      : role === 'teacher'
      ? data.users.find((u) => u.role === 'teacher')!
      : data.users.find((u) => u.role === 'student')!;

  const students = data.users.filter((u) => u.role === 'student');
  const teachers = data.users.filter((u) => u.role === 'teacher');

  const handleCreateCourse = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCourse.title.trim()) return;
    await fetch('/api/courses', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ...newCourse,
        teacherId: currentUser.id,
        teacherName: currentUser.name,
      }),
    });
    setShowCourseModal(false);
    setNewCourse({ code: '', title: '', grade: 'Grade 10-A', description: '', color: 'indigo' });
    await fetchData();
    notify('New course created successfully!');
  };

  const handleAddMaterial = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!materialCourseId || !newMaterial.title.trim()) return;
    await fetch(`/api/courses/${materialCourseId}/materials`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newMaterial),
    });
    setMaterialCourseId(null);
    setNewMaterial({ title: '', type: 'PDF Notes', duration: '15 mins' });
    await fetchData();
    notify('Study material added to course!');
  };

  const handleCreateAssignment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAssignment.title.trim()) return;
    await fetch('/api/assignments', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newAssignment),
    });
    setShowAssignmentModal(false);
    setNewAssignment({ courseId: data.courses[0]?.id || '', title: '', description: '', dueDate: '2026-12-15', maxMarks: 50 });
    await fetchData();
    notify('Assignment published!');
  };

  const handleSubmitAssignment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!submitModalAssignmentId || !submissionText.trim()) return;
    await fetch('/api/submissions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        assignmentId: submitModalAssignmentId,
        studentId: currentUser.id,
        studentName: currentUser.name,
        content: submissionText,
      }),
    });
    setSubmitModalAssignmentId(null);
    setSubmissionText('');
    await fetchData();
    notify('Assignment submitted!');
  };

  const handleGradeSubmission = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!gradeModalSubId) return;
    await fetch(`/api/submissions/${gradeModalSubId}/grade`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ marks: Number(gradeMarks), feedback: gradeFeedback }),
    });
    setGradeModalSubId(null);
    setGradeMarks('');
    setGradeFeedback('');
    await fetchData();
    notify('Submission graded!');
  };

  const handleSubmitQuiz = async () => {
    if (!activeQuiz) return;
    const answers = activeQuiz.questions.map((_, idx) => quizAnswers[idx] ?? -1);
    const res = await fetch(`/api/quizzes/${activeQuiz.id}/attempt`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        studentId: currentUser.id,
        studentName: currentUser.name,
        answers,
      }),
    });
    const result = await res.json();
    setQuizResult({ score: result.score, total: result.total, percentage: result.percentage });
    await fetchData();
    notify(`Quiz completed! Score: ${result.score}/${result.total}`);
  };

  const handleSaveAttendance = async () => {
    const records = students.map((s) => ({
      studentId: s.id,
      studentName: s.name,
      status: attendanceDraft[s.id] || 'Present',
    }));
    await fetch('/api/attendance', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ date: attendanceDate, grade: 'Grade 10-A', records }),
    });
    await fetchData();
    notify(`Attendance saved for ${attendanceDate}!`);
  };

  const handleCreateAnnouncement = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAnnouncement.title.trim()) return;
    await fetch('/api/announcements', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ...newAnnouncement,
        author: `${currentUser.name} (${currentUser.role.toUpperCase()})`,
      }),
    });
    setShowAnnouncementModal(false);
    setNewAnnouncement({ title: '', body: '', audience: 'All School', priority: 'normal' });
    await fetchData();
    notify('Announcement posted!');
  };

  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newUser.name.trim()) return;
    await fetch('/api/users', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newUser),
    });
    setShowUserModal(false);
    setNewUser({ name: '', email: '', role: 'student', grade: 'Grade 10-A', subject: '' });
    await fetchData();
    notify('User added to National High School!');
  };

  const handlePayFee = async (feeId: string) => {
    await fetch(`/api/fees/${feeId}/pay`, { method: 'PATCH' });
    await fetchData();
    notify('Fee voucher marked as Paid!');
  };

  const navItems: { id: Tab; label: string; icon: React.ReactNode }[] = [
    { id: 'dashboard', label: 'Dashboard', icon: <LayoutDashboard className="w-4 h-4" /> },
    { id: 'courses', label: 'Courses & Syllabus', icon: <BookOpen className="w-4 h-4" /> },
    { id: 'assignments', label: 'Assignments', icon: <ClipboardList className="w-4 h-4" /> },
    { id: 'quizzes', label: 'Quizzes & Exams', icon: <Sparkles className="w-4 h-4" /> },
    { id: 'attendance', label: 'Attendance', icon: <UserCheck className="w-4 h-4" /> },
    { id: 'gradebook', label: 'Gradebook & Report', icon: <Award className="w-4 h-4" /> },
    { id: 'fees', label: 'Fees & Vouchers', icon: <ShieldCheck className="w-4 h-4" /> },
    { id: 'timetable', label: 'Timetable', icon: <Calendar className="w-4 h-4" /> },
    { id: 'announcements', label: 'Notice Board', icon: <Megaphone className="w-4 h-4" /> },
    { id: 'directory', label: 'Directory', icon: <Users className="w-4 h-4" /> },
  ];

  const selectedCourse = data.courses.find((c) => c.id === selectedCourseId);

  return (
    <div className="min-h-screen flex bg-slate-50 text-slate-900">
      {/* Toast */}
      {toast && (
        <div className="fixed bottom-5 right-5 z-50 bg-slate-900 text-white px-4 py-3 rounded-xl shadow-xl flex items-center gap-2 text-sm font-medium">
          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          {toast}
        </div>
      )}

      {/* Sidebar */}
      <aside className="no-print w-64 bg-slate-900 text-slate-100 flex flex-col shrink-0">
        <div className="p-5 border-b border-slate-800 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 to-emerald-500 flex items-center justify-center shadow-lg">
            <GraduationCap className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="font-bold text-sm leading-tight tracking-tight">National High School</h1>
            <p className="text-[11px] text-slate-400">Learning Management System</p>
          </div>
        </div>

        <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => {
                setActiveTab(item.id);
                setSelectedCourseId(null);
                setActiveQuiz(null);
              }}
              className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all ${
                activeTab === item.id
                  ? 'bg-indigo-600 text-white shadow-md shadow-indigo-950/50'
                  : 'text-slate-300 hover:bg-slate-800 hover:text-white'
              }`}
            >
              {item.icon}
              {item.label}
            </button>
          ))}
        </nav>

        <div className="p-4 border-t border-slate-800">
          <div className="bg-slate-800/80 rounded-xl p-3 flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-indigo-500 flex items-center justify-center font-bold text-xs text-white">
              {currentUser.avatar}
            </div>
            <div className="min-w-0">
              <p className="text-xs font-semibold truncate">{currentUser.name}</p>
              <p className="text-[11px] text-slate-400 capitalize">{currentUser.role} · {currentUser.grade}</p>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Topbar */}
        <header className="no-print h-16 bg-white border-b border-slate-200 px-6 flex items-center justify-between gap-4 sticky top-0 z-20">
          <div className="relative w-80 max-w-full">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search courses, assignments, students..."
              className="w-full pl-9 pr-4 py-2 bg-slate-100 border border-transparent focus:border-indigo-300 focus:bg-white rounded-xl text-sm outline-none transition"
            />
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-500 font-medium hidden sm:inline">Portal View:</span>
            <div className="inline-flex bg-slate-100 p-1 rounded-xl">
              {(['admin', 'teacher', 'student'] as Role[]).map((r) => (
                <button
                  key={r}
                  onClick={() => setRole(r)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold capitalize transition ${
                    role === r ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {r}
                </button>
              ))}
            </div>
          </div>
        </header>

        {/* Page Body */}
        <main className="flex-1 p-6 max-w-7xl w-full mx-auto space-y-6">
          {/* DASHBOARD */}
          {activeTab === 'dashboard' && (
            <>
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h2 className="text-2xl font-bold tracking-tight">
                    Welcome back, {currentUser.name.split(' ')[0]} 👋
                  </h2>
                  <p className="text-sm text-slate-500">
                    National High School · Academic Session 2026–2027 · {role.toUpperCase()} Portal
                  </p>
                </div>
                {(role === 'admin' || role === 'teacher') && (
                  <div className="flex gap-2">
                    <button
                      onClick={() => setShowAssignmentModal(true)}
                      className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-sm font-semibold flex items-center gap-2 shadow-sm"
                    >
                      <Plus className="w-4 h-4" /> New Assignment
                    </button>
                    <button
                      onClick={() => setShowAnnouncementModal(true)}
                      className="px-4 py-2 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 rounded-xl text-sm font-semibold flex items-center gap-2"
                    >
                      <Megaphone className="w-4 h-4" /> Post Notice
                    </button>
                  </div>
                )}
              </div>

              {/* KPI Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-slate-500 uppercase">Active Courses</span>
                    <BookOpen className="w-5 h-5 text-indigo-600" />
                  </div>
                  <p className="text-3xl font-bold mt-2">{data.courses.length}</p>
                  <p className="text-xs text-emerald-600 mt-1 font-medium">Grade 9–12 Curriculum</p>
                </div>

                <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-slate-500 uppercase">Assignments</span>
                    <ClipboardList className="w-5 h-5 text-amber-500" />
                  </div>
                  <p className="text-3xl font-bold mt-2">{data.assignments.length}</p>
                  <p className="text-xs text-slate-500 mt-1">{data.submissions.length} submissions recorded</p>
                </div>

                <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-slate-500 uppercase">Enrolled Students</span>
                    <Users className="w-5 h-5 text-emerald-600" />
                  </div>
                  <p className="text-3xl font-bold mt-2">{students.length}</p>
                  <p className="text-xs text-slate-500 mt-1">{teachers.length} Faculty Members</p>
                </div>

                <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-slate-500 uppercase">Attendance Rate</span>
                    <TrendingUp className="w-5 h-5 text-violet-600" />
                  </div>
                  <p className="text-3xl font-bold mt-2">
                    {data.attendance.length
                      ? Math.round(
                          (data.attendance.filter((a) => a.status !== 'Absent').length / data.attendance.length) * 100
                        )
                      : 100}
                    %
                  </p>
                  <p className="text-xs text-emerald-600 mt-1 font-medium">On track this term</p>
                </div>
              </div>

              {/* Two-column overview */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="font-bold text-base">Active Courses</h3>
                    <button onClick={() => setActiveTab('courses')} className="text-xs font-semibold text-indigo-600 hover:underline">
                      View all
                    </button>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {data.courses.slice(0, 4).map((c) => (
                      <div
                        key={c.id}
                        onClick={() => {
                          setActiveTab('courses');
                          setSelectedCourseId(c.id);
                        }}
                        className="p-4 rounded-xl border border-slate-200 hover:border-indigo-300 hover:shadow-md transition cursor-pointer"
                      >
                        <span className="text-[11px] font-bold px-2 py-0.5 rounded-md bg-indigo-50 text-indigo-700">
                          {c.code}
                        </span>
                        <h4 className="font-bold text-sm mt-2 line-clamp-1">{c.title}</h4>
                        <p className="text-xs text-slate-500 mt-0.5">{c.teacherName}</p>
                        <div className="mt-3">
                          <div className="flex justify-between text-[11px] text-slate-500 mb-1">
                            <span>Syllabus Progress</span>
                            <span className="font-semibold text-slate-700">{c.progress}%</span>
                          </div>
                          <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
                            <div className="h-full bg-indigo-600 rounded-full" style={{ width: `${c.progress}%` }} />
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="font-bold text-base">Notice Board</h3>
                    <button onClick={() => setActiveTab('announcements')} className="text-xs font-semibold text-indigo-600 hover:underline">
                      All notices
                    </button>
                  </div>
                  <div className="space-y-3">
                    {data.announcements.slice(0, 3).map((ann) => (
                      <div key={ann.id} className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                        <div className="flex items-center justify-between gap-2">
                          <span
                            className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded ${
                              ann.priority === 'high' ? 'bg-rose-100 text-rose-700' : 'bg-slate-200 text-slate-700'
                            }`}
                          >
                            {ann.priority === 'high' ? 'Urgent' : ann.audience}
                          </span>
                          <span className="text-[11px] text-slate-400">{ann.date}</span>
                        </div>
                        <h4 className="font-semibold text-sm mt-1.5">{ann.title}</h4>
                        <p className="text-xs text-slate-600 mt-1 line-clamp-2">{ann.body}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </>
          )}

          {/* COURSES */}
          {activeTab === 'courses' && !selectedCourse && (
            <div className="space-y-5">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-2xl font-bold">Courses & Curriculum</h2>
                  <p className="text-sm text-slate-500">Manage subjects, study materials, and syllabus modules.</p>
                </div>
                {(role === 'admin' || role === 'teacher') && (
                  <button
                    onClick={() => setShowCourseModal(true)}
                    className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-sm font-semibold flex items-center gap-2"
                  >
                    <Plus className="w-4 h-4" /> Add Course
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {data.courses
                  .filter((c) => c.title.toLowerCase().includes(searchQuery.toLowerCase()))
                  .map((course) => (
                    <div
                      key={course.id}
                      onClick={() => setSelectedCourseId(course.id)}
                      className="bg-white rounded-2xl border border-slate-200 overflow-hidden hover:shadow-lg transition cursor-pointer flex flex-col"
                    >
                      <div className={`h-24 bg-gradient-to-r ${COLOR_MAP[course.color] || COLOR_MAP.indigo} p-4 flex flex-col justify-between text-white`}>
                        <span className="text-xs font-bold bg-white/20 w-fit px-2.5 py-0.5 rounded-full backdrop-blur-sm">
                          {course.code} · {course.grade}
                        </span>
                        <h3 className="font-bold text-base line-clamp-1">{course.title}</h3>
                      </div>
                      <div className="p-4 flex-1 flex flex-col justify-between space-y-4">
                        <p className="text-xs text-slate-600 line-clamp-2">{course.description}</p>
                        <div className="space-y-2">
                          <div className="flex items-center justify-between text-xs text-slate-500">
                            <span>{course.teacherName}</span>
                            <span>{course.materials.length} modules</span>
                          </div>
                          <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
                            <div className="h-full bg-indigo-600 rounded-full" style={{ width: `${course.progress}%` }} />
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
              </div>
            </div>
          )}

          {/* COURSE DETAIL */}
          {activeTab === 'courses' && selectedCourse && (
            <div className="space-y-5">
              <button onClick={() => setSelectedCourseId(null)} className="text-sm font-semibold text-indigo-600 hover:underline">
                ← Back to all courses
              </button>
              <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <span className="text-xs font-bold px-2.5 py-1 rounded-md bg-indigo-50 text-indigo-700">
                      {selectedCourse.code} · {selectedCourse.grade}
                    </span>
                    <h2 className="text-2xl font-bold mt-2">{selectedCourse.title}</h2>
                    <p className="text-sm text-slate-600 mt-1">{selectedCourse.description}</p>
                    <p className="text-xs text-slate-500 mt-2">Instructor: {selectedCourse.teacherName}</p>
                  </div>
                  {(role === 'admin' || role === 'teacher') && (
                    <button
                      onClick={() => setMaterialCourseId(selectedCourse.id)}
                      className="px-4 py-2 bg-indigo-600 text-white rounded-xl text-sm font-semibold flex items-center gap-2 shrink-0"
                    >
                      <Plus className="w-4 h-4" /> Add Study Material
                    </button>
                  )}
                </div>

                <div className="mt-6 space-y-3">
                  <h3 className="font-bold text-sm text-slate-700 uppercase tracking-wider">Course Modules & Resources</h3>
                  {selectedCourse.materials.length === 0 ? (
                    <p className="text-sm text-slate-500 py-4">No study materials uploaded yet.</p>
                  ) : (
                    selectedCourse.materials.map((m) => (
                      <div key={m.id} className="flex items-center justify-between p-4 rounded-xl border border-slate-200 bg-slate-50">
                        <div className="flex items-center gap-3">
                          <FileText className="w-5 h-5 text-indigo-600" />
                          <div>
                            <p className="font-semibold text-sm">{m.title}</p>
                            <p className="text-xs text-slate-500">{m.type} · {m.duration}</p>
                          </div>
                        </div>
                        <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-700">
                          Available
                        </span>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          )}

          {/* ASSIGNMENTS */}
          {activeTab === 'assignments' && (
            <div className="space-y-5">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-2xl font-bold">Assignments & Grading</h2>
                  <p className="text-sm text-slate-500">Track homework, student submissions, and teacher feedback.</p>
                </div>
                {(role === 'admin' || role === 'teacher') && (
                  <button
                    onClick={() => setShowAssignmentModal(true)}
                    className="px-4 py-2 bg-indigo-600 text-white rounded-xl text-sm font-semibold flex items-center gap-2"
                  >
                    <Plus className="w-4 h-4" /> Create Assignment
                  </button>
                )}
              </div>

              <div className="space-y-4">
                {data.assignments.map((a) => {
                  const subs = data.submissions.filter((s) => s.assignmentId === a.id);
                  const mySub = subs.find((s) => s.studentId === currentUser.id);
                  return (
                    <div key={a.id} className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4">
                      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                        <div>
                          <span className="text-xs font-semibold text-indigo-600">{a.courseTitle}</span>
                          <h3 className="font-bold text-lg mt-0.5">{a.title}</h3>
                          <p className="text-sm text-slate-600 mt-1">{a.description}</p>
                        </div>
                        <div className="text-right shrink-0">
                          <span className="inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-full bg-amber-50 text-amber-700">
                            <Clock className="w-3.5 h-3.5" /> Due {a.dueDate}
                          </span>
                          <p className="text-xs text-slate-500 mt-1">Max Marks: {a.maxMarks}</p>
                        </div>
                      </div>

                      {role === 'student' && (
                        <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                          {mySub ? (
                            <div className="text-sm">
                              <span className="font-semibold text-emerald-600">Submitted</span> on {mySub.submittedAt}
                              {mySub.status === 'graded' && (
                                <span className="ml-3 font-bold text-indigo-700">
                                  Score: {mySub.marks}/{mySub.maxMarks} — "{mySub.feedback}"
                                </span>
                              )}
                            </div>
                          ) : (
                            <button
                              onClick={() => setSubmitModalAssignmentId(a.id)}
                              className="px-4 py-2 bg-indigo-600 text-white rounded-xl text-xs font-semibold"
                            >
                              Submit Assignment
                            </button>
                          )}
                        </div>
                      )}

                      {(role === 'admin' || role === 'teacher') && (
                        <div className="pt-3 border-t border-slate-100 space-y-2">
                          <p className="text-xs font-bold text-slate-500 uppercase">Submissions ({subs.length})</p>
                          {subs.length === 0 ? (
                            <p className="text-xs text-slate-400">No submissions yet.</p>
                          ) : (
                            subs.map((s) => (
                              <div key={s.id} className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-3 rounded-xl bg-slate-50">
                                <div>
                                  <p className="text-sm font-semibold">{s.studentName}</p>
                                  <p className="text-xs text-slate-600">{s.content}</p>
                                </div>
                                <div className="flex items-center gap-3 shrink-0">
                                  {s.status === 'graded' ? (
                                    <span className="text-xs font-bold text-emerald-700 bg-emerald-100 px-2.5 py-1 rounded-lg">
                                      Graded: {s.marks}/{s.maxMarks}
                                    </span>
                                  ) : (
                                    <button
                                      onClick={() => {
                                        setGradeModalSubId(s.id);
                                        setGradeMarks(String(s.maxMarks));
                                      }}
                                      className="px-3 py-1.5 bg-indigo-600 text-white rounded-lg text-xs font-semibold"
                                    >
                                      Grade Now
                                    </button>
                                  )}
                                </div>
                              </div>
                            ))
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* QUIZZES */}
          {activeTab === 'quizzes' && !activeQuiz && (
            <div className="space-y-5">
              <div>
                <h2 className="text-2xl font-bold">Interactive Quizzes & Exams</h2>
                <p className="text-sm text-slate-500">Auto-graded assessments for National High School students.</p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {data.quizzes.map((q) => (
                  <div key={q.id} className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm flex flex-col justify-between space-y-4">
                    <div>
                      <span className="text-xs font-semibold text-indigo-600">{q.courseTitle}</span>
                      <h3 className="font-bold text-lg mt-1">{q.title}</h3>
                      <p className="text-xs text-slate-500 mt-1">
                        {q.questions.length} Questions · {q.durationMinutes} Minutes
                      </p>
                    </div>
                    <button
                      onClick={() => {
                        setActiveQuiz(q);
                        setQuizAnswers({});
                        setQuizResult(null);
                      }}
                      className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-sm font-semibold"
                    >
                      Start Quiz
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'quizzes' && activeQuiz && (
            <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-6 max-w-3xl">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-xl font-bold">{activeQuiz.title}</h2>
                  <p className="text-xs text-slate-500">{activeQuiz.courseTitle}</p>
                </div>
                <button onClick={() => setActiveQuiz(null)} className="text-xs font-semibold text-slate-500 hover:text-slate-900">
                  Exit Quiz
                </button>
              </div>

              {quizResult ? (
                <div className="p-6 rounded-2xl bg-emerald-50 border border-emerald-200 text-center space-y-2">
                  <Award className="w-10 h-10 text-emerald-600 mx-auto" />
                  <h3 className="text-xl font-bold text-emerald-900">Quiz Completed!</h3>
                  <p className="text-sm text-emerald-800">
                    You scored <strong>{quizResult.score}</strong> out of <strong>{quizResult.total}</strong> ({quizResult.percentage}%)
                  </p>
                  <button
                    onClick={() => setActiveQuiz(null)}
                    className="mt-3 px-5 py-2 bg-emerald-600 text-white rounded-xl text-sm font-semibold"
                  >
                    Back to Quizzes
                  </button>
                </div>
              ) : (
                <div className="space-y-6">
                  {activeQuiz.questions.map((q, idx) => (
                    <div key={q.id} className="space-y-2">
                      <p className="font-semibold text-sm">
                        {idx + 1}. {q.question}
                      </p>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {q.options.map((opt, oIdx) => (
                          <button
                            key={oIdx}
                            onClick={() => setQuizAnswers((prev) => ({ ...prev, [idx]: oIdx }))}
                            className={`text-left px-4 py-2.5 rounded-xl border text-sm transition ${
                              quizAnswers[idx] === oIdx
                                ? 'border-indigo-600 bg-indigo-50 text-indigo-700 font-semibold'
                                : 'border-slate-200 hover:bg-slate-50'
                            }`}
                          >
                            {opt}
                          </button>
                        ))}
                      </div>
                    </div>
                  ))}
                  <button
                    onClick={handleSubmitQuiz}
                    className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-sm font-semibold"
                  >
                    Submit Answers
                  </button>
                </div>
              )}
            </div>
          )}

          {/* ATTENDANCE */}
          {activeTab === 'attendance' && (
            <div className="space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h2 className="text-2xl font-bold">Daily Attendance Tracker</h2>
                  <p className="text-sm text-slate-500">Grade 10-A · Mark and review student attendance.</p>
                </div>
                <div className="flex items-center gap-3">
                  <input
                    type="date"
                    value={attendanceDate}
                    onChange={(e) => setAttendanceDate(e.target.value)}
                    className="px-3 py-2 bg-white border border-slate-200 rounded-xl text-sm"
                  />
                  {(role === 'admin' || role === 'teacher') && (
                    <button
                      onClick={handleSaveAttendance}
                      className="px-4 py-2 bg-indigo-600 text-white rounded-xl text-sm font-semibold"
                    >
                      Save Attendance
                    </button>
                  )}
                </div>
              </div>

              <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
                <table className="w-full text-left text-sm">
                  <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-500">
                    <tr>
                      <th className="px-5 py-3">Roll No</th>
                      <th className="px-5 py-3">Student Name</th>
                      <th className="px-5 py-3">Grade</th>
                      <th className="px-5 py-3">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {students.map((s) => (
                      <tr key={s.id}>
                        <td className="px-5 py-3.5 font-mono text-xs text-slate-500">{s.rollNo || 'NHS-100'}</td>
                        <td className="px-5 py-3.5 font-semibold">{s.name}</td>
                        <td className="px-5 py-3.5 text-slate-600">{s.grade}</td>
                        <td className="px-5 py-3.5">
                          <div className="inline-flex gap-1.5">
                            {(['Present', 'Late', 'Absent'] as const).map((st) => (
                              <button
                                key={st}
                                disabled={role === 'student'}
                                onClick={() => setAttendanceDraft((prev) => ({ ...prev, [s.id]: st }))}
                                className={`px-3 py-1 rounded-lg text-xs font-semibold transition ${
                                  attendanceDraft[s.id] === st
                                    ? st === 'Present'
                                      ? 'bg-emerald-600 text-white'
                                      : st === 'Late'
                                      ? 'bg-amber-500 text-white'
                                      : 'bg-rose-600 text-white'
                                    : 'bg-slate-100 text-slate-600'
                                }`}
                              >
                                {st}
                              </button>
                            ))}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* GRADEBOOK */}
          {activeTab === 'gradebook' && (
            <div className="space-y-5">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-2xl font-bold">Gradebook & Report Card</h2>
                  <p className="text-sm text-slate-500">Academic performance summary for National High School.</p>
                </div>
                <button
                  onClick={() => window.print()}
                  className="no-print px-4 py-2 bg-white border border-slate-200 rounded-xl text-sm font-semibold flex items-center gap-2 hover:bg-slate-50"
                >
                  <Printer className="w-4 h-4" /> Print Report Card
                </button>
              </div>

              <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-6">
                <div className="flex items-center justify-between border-b border-slate-200 pb-4">
                  <div>
                    <h3 className="text-lg font-bold">National High School — Official Transcript</h3>
                    <p className="text-xs text-slate-500">Term: Winter 2026 · Student: {students[0]?.name} ({students[0]?.rollNo})</p>
                  </div>
                  <span className="px-3 py-1 rounded-full bg-emerald-100 text-emerald-700 text-xs font-bold">
                    Standing: Honors
                  </span>
                </div>

                <table className="w-full text-left text-sm">
                  <thead className="text-xs uppercase text-slate-500 border-b border-slate-200">
                    <tr>
                      <th className="py-2.5">Subject</th>
                      <th className="py-2.5">Instructor</th>
                      <th className="py-2.5">Progress</th>
                      <th className="py-2.5">Grade</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {data.courses.map((c, idx) => (
                      <tr key={c.id}>
                        <td className="py-3 font-semibold">{c.title}</td>
                        <td className="py-3 text-slate-600">{c.teacherName}</td>
                        <td className="py-3">{c.progress}%</td>
                        <td className="py-3 font-bold text-indigo-700">{idx % 2 === 0 ? 'A+' : 'A'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* FEES & VOUCHERS */}
          {activeTab === 'fees' && (
            <div className="space-y-5">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-2xl font-bold">Fee & Voucher Management</h2>
                  <p className="text-sm text-slate-500">Monthly tuition fee status for National High School.</p>
                </div>
                <button
                  onClick={() => window.print()}
                  className="no-print px-4 py-2 bg-white border border-slate-200 rounded-xl text-sm font-semibold flex items-center gap-2 hover:bg-slate-50"
                >
                  <Printer className="w-4 h-4" /> Print Vouchers
                </button>
              </div>
              <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
                <table className="w-full text-left text-sm">
                  <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-500">
                    <tr>
                      <th className="px-5 py-3">Roll No</th>
                      <th className="px-5 py-3">Student</th>
                      <th className="px-5 py-3">Month</th>
                      <th className="px-5 py-3">Amount (PKR)</th>
                      <th className="px-5 py-3">Status</th>
                      <th className="px-5 py-3 no-print">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {(data.fees || []).map((f) => (
                      <tr key={f.id}>
                        <td className="px-5 py-3.5 font-mono text-xs text-slate-500">{f.rollNo}</td>
                        <td className="px-5 py-3.5 font-semibold">{f.studentName}</td>
                        <td className="px-5 py-3.5 text-slate-600">{f.month}</td>
                        <td className="px-5 py-3.5 font-semibold">Rs. {f.amount.toLocaleString()}</td>
                        <td className="px-5 py-3.5">
                          <span
                            className={`px-2.5 py-1 rounded-full text-xs font-bold ${
                              f.status === 'Paid' ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'
                            }`}
                          >
                            {f.status}
                          </span>
                        </td>
                        <td className="px-5 py-3.5 no-print">
                          {f.status === 'Pending' && role === 'admin' ? (
                            <button
                              onClick={() => handlePayFee(f.id)}
                              className="px-3 py-1.5 bg-indigo-600 text-white rounded-lg text-xs font-semibold"
                            >
                              Mark Paid
                            </button>
                          ) : (
                            <span className="text-xs text-slate-400">{f.paidAt ? `Paid ${f.paidAt}` : '—'}</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TIMETABLE */}
          {activeTab === 'timetable' && (
            <div className="space-y-5">
              <div>
                <h2 className="text-2xl font-bold">Weekly Class Timetable</h2>
                <p className="text-sm text-slate-500">Grade 10-A · Monday to Friday Schedule</p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
                {data.timetable.map((day) => (
                  <div key={day.day} className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm space-y-3">
                    <h3 className="font-bold text-indigo-700 border-b border-slate-100 pb-2">{day.day}</h3>
                    <div className="space-y-2">
                      {day.slots.map((slot, i) => (
                        <div key={i} className="p-2.5 rounded-xl bg-slate-50 text-xs font-medium text-slate-700">
                          {slot}
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ANNOUNCEMENTS */}
          {activeTab === 'announcements' && (
            <div className="space-y-5">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-2xl font-bold">School Notice Board</h2>
                  <p className="text-sm text-slate-500">Official circulars, exam schedules, and campus events.</p>
                </div>
                {(role === 'admin' || role === 'teacher') && (
                  <button
                    onClick={() => setShowAnnouncementModal(true)}
                    className="px-4 py-2 bg-indigo-600 text-white rounded-xl text-sm font-semibold flex items-center gap-2"
                  >
                    <Plus className="w-4 h-4" /> Post Notice
                  </button>
                )}
              </div>
              <div className="space-y-4">
                {data.announcements.map((ann) => (
                  <div key={ann.id} className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
                    <div className="flex items-center justify-between">
                      <span
                        className={`text-xs font-bold px-2.5 py-0.5 rounded-full ${
                          ann.priority === 'high' ? 'bg-rose-100 text-rose-700' : 'bg-indigo-50 text-indigo-700'
                        }`}
                      >
                        {ann.priority === 'high' ? 'Important Circular' : ann.audience}
                      </span>
                      <span className="text-xs text-slate-400">{ann.date}</span>
                    </div>
                    <h3 className="font-bold text-lg mt-2">{ann.title}</h3>
                    <p className="text-sm text-slate-600 mt-1">{ann.body}</p>
                    <p className="text-xs text-slate-400 mt-3">Posted by {ann.author}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* DIRECTORY */}
          {activeTab === 'directory' && (
            <div className="space-y-5">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-2xl font-bold">School Directory</h2>
                  <p className="text-sm text-slate-500">Students, Faculty, and Administration of National High School.</p>
                </div>
                {role === 'admin' && (
                  <button
                    onClick={() => setShowUserModal(true)}
                    className="px-4 py-2 bg-indigo-600 text-white rounded-xl text-sm font-semibold flex items-center gap-2"
                  >
                    <Plus className="w-4 h-4" /> Add Member
                  </button>
                )}
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {data.users
                  .filter((u) => u.name.toLowerCase().includes(searchQuery.toLowerCase()))
                  .map((u) => (
                    <div key={u.id} className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm flex items-center gap-3.5">
                      <div className="w-11 h-11 rounded-full bg-indigo-100 text-indigo-700 font-bold flex items-center justify-center shrink-0">
                        {u.avatar}
                      </div>
                      <div className="min-w-0">
                        <p className="font-bold text-sm truncate">{u.name}</p>
                        <p className="text-xs text-slate-500 truncate">{u.email}</p>
                        <span className="inline-block mt-1 text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-slate-100 text-slate-700">
                          {u.role} · {u.grade}
                        </span>
                      </div>
                    </div>
                  ))}
              </div>
            </div>
          )}
        </main>
      </div>

      {/* MODALS */}
      {showCourseModal && (
        <Modal title="Add New Course" onClose={() => setShowCourseModal(false)}>
          <form onSubmit={handleCreateCourse} className="space-y-3">
            <input required placeholder="Course Code (e.g. BIO-105)" value={newCourse.code} onChange={(e) => setNewCourse({ ...newCourse, code: e.target.value })} className="w-full px-3 py-2 border rounded-xl text-sm" />
            <input required placeholder="Course Title" value={newCourse.title} onChange={(e) => setNewCourse({ ...newCourse, title: e.target.value })} className="w-full px-3 py-2 border rounded-xl text-sm" />
            <input placeholder="Grade (e.g. Grade 10-A)" value={newCourse.grade} onChange={(e) => setNewCourse({ ...newCourse, grade: e.target.value })} className="w-full px-3 py-2 border rounded-xl text-sm" />
            <textarea placeholder="Description" value={newCourse.description} onChange={(e) => setNewCourse({ ...newCourse, description: e.target.value })} className="w-full px-3 py-2 border rounded-xl text-sm" />
            <button type="submit" className="w-full py-2.5 bg-indigo-600 text-white rounded-xl text-sm font-semibold">Create Course</button>
          </form>
        </Modal>
      )}

      {materialCourseId && (
        <Modal title="Add Study Material" onClose={() => setMaterialCourseId(null)}>
          <form onSubmit={handleAddMaterial} className="space-y-3">
            <input required placeholder="Module / Material Title" value={newMaterial.title} onChange={(e) => setNewMaterial({ ...newMaterial, title: e.target.value })} className="w-full px-3 py-2 border rounded-xl text-sm" />
            <select value={newMaterial.type} onChange={(e) => setNewMaterial({ ...newMaterial, type: e.target.value })} className="w-full px-3 py-2 border rounded-xl text-sm">
              <option>PDF Notes</option>
              <option>Video Lecture</option>
              <option>Worksheet</option>
              <option>Lab Guide</option>
            </select>
            <input placeholder="Duration / Length (e.g. 20 mins)" value={newMaterial.duration} onChange={(e) => setNewMaterial({ ...newMaterial, duration: e.target.value })} className="w-full px-3 py-2 border rounded-xl text-sm" />
            <button type="submit" className="w-full py-2.5 bg-indigo-600 text-white rounded-xl text-sm font-semibold">Add Material</button>
          </form>
        </Modal>
      )}

      {showAssignmentModal && (
        <Modal title="Create Assignment" onClose={() => setShowAssignmentModal(false)}>
          <form onSubmit={handleCreateAssignment} className="space-y-3">
            <select value={newAssignment.courseId} onChange={(e) => setNewAssignment({ ...newAssignment, courseId: e.target.value })} className="w-full px-3 py-2 border rounded-xl text-sm">
              {data.courses.map((c) => (
                <option key={c.id} value={c.id}>{c.title}</option>
              ))}
            </select>
            <input required placeholder="Assignment Title" value={newAssignment.title} onChange={(e) => setNewAssignment({ ...newAssignment, title: e.target.value })} className="w-full px-3 py-2 border rounded-xl text-sm" />
            <textarea placeholder="Instructions" value={newAssignment.description} onChange={(e) => setNewAssignment({ ...newAssignment, description: e.target.value })} className="w-full px-3 py-2 border rounded-xl text-sm" />
            <div className="grid grid-cols-2 gap-2">
              <input type="date" value={newAssignment.dueDate} onChange={(e) => setNewAssignment({ ...newAssignment, dueDate: e.target.value })} className="px-3 py-2 border rounded-xl text-sm" />
              <input type="number" placeholder="Max Marks" value={newAssignment.maxMarks} onChange={(e) => setNewAssignment({ ...newAssignment, maxMarks: Number(e.target.value) })} className="px-3 py-2 border rounded-xl text-sm" />
            </div>
            <button type="submit" className="w-full py-2.5 bg-indigo-600 text-white rounded-xl text-sm font-semibold">Publish Assignment</button>
          </form>
        </Modal>
      )}

      {submitModalAssignmentId && (
        <Modal title="Submit Assignment" onClose={() => setSubmitModalAssignmentId(null)}>
          <form onSubmit={handleSubmitAssignment} className="space-y-3">
            <textarea required rows={4} placeholder="Write your answer or paste link to your work..." value={submissionText} onChange={(e) => setSubmissionText(e.target.value)} className="w-full px-3 py-2 border rounded-xl text-sm" />
            <button type="submit" className="w-full py-2.5 bg-indigo-600 text-white rounded-xl text-sm font-semibold">Submit Work</button>
          </form>
        </Modal>
      )}

      {gradeModalSubId && (
        <Modal title="Grade Submission" onClose={() => setGradeModalSubId(null)}>
          <form onSubmit={handleGradeSubmission} className="space-y-3">
            <input required type="number" placeholder="Marks Awarded" value={gradeMarks} onChange={(e) => setGradeMarks(e.target.value)} className="w-full px-3 py-2 border rounded-xl text-sm" />
            <textarea placeholder="Teacher Feedback" value={gradeFeedback} onChange={(e) => setGradeFeedback(e.target.value)} className="w-full px-3 py-2 border rounded-xl text-sm" />
            <button type="submit" className="w-full py-2.5 bg-indigo-600 text-white rounded-xl text-sm font-semibold">Save Grade</button>
          </form>
        </Modal>
      )}

      {showAnnouncementModal && (
        <Modal title="Post School Notice" onClose={() => setShowAnnouncementModal(false)}>
          <form onSubmit={handleCreateAnnouncement} className="space-y-3">
            <input required placeholder="Notice Title" value={newAnnouncement.title} onChange={(e) => setNewAnnouncement({ ...newAnnouncement, title: e.target.value })} className="w-full px-3 py-2 border rounded-xl text-sm" />
            <textarea required rows={3} placeholder="Notice Details..." value={newAnnouncement.body} onChange={(e) => setNewAnnouncement({ ...newAnnouncement, body: e.target.value })} className="w-full px-3 py-2 border rounded-xl text-sm" />
            <select value={newAnnouncement.priority} onChange={(e) => setNewAnnouncement({ ...newAnnouncement, priority: e.target.value as 'normal' | 'high' })} className="w-full px-3 py-2 border rounded-xl text-sm">
              <option value="normal">Normal Priority</option>
              <option value="high">Urgent / High Priority</option>
            </select>
            <button type="submit" className="w-full py-2.5 bg-indigo-600 text-white rounded-xl text-sm font-semibold">Publish Notice</button>
          </form>
        </Modal>
      )}

      {showUserModal && (
        <Modal title="Add Student / Faculty" onClose={() => setShowUserModal(false)}>
          <form onSubmit={handleCreateUser} className="space-y-3">
            <input required placeholder="Full Name" value={newUser.name} onChange={(e) => setNewUser({ ...newUser, name: e.target.value })} className="w-full px-3 py-2 border rounded-xl text-sm" />
            <input placeholder="Email Address" value={newUser.email} onChange={(e) => setNewUser({ ...newUser, email: e.target.value })} className="w-full px-3 py-2 border rounded-xl text-sm" />
            <select value={newUser.role} onChange={(e) => setNewUser({ ...newUser, role: e.target.value as Role })} className="w-full px-3 py-2 border rounded-xl text-sm">
              <option value="student">Student</option>
              <option value="teacher">Teacher</option>
            </select>
            <input placeholder="Grade (e.g. Grade 10-A)" value={newUser.grade} onChange={(e) => setNewUser({ ...newUser, grade: e.target.value })} className="w-full px-3 py-2 border rounded-xl text-sm" />
            <button type="submit" className="w-full py-2.5 bg-indigo-600 text-white rounded-xl text-sm font-semibold">Add to Directory</button>
          </form>
        </Modal>
      )}
    </div>
  );
}

function Modal({ title, onClose, children }: { title: string; onClose: () => void; children: React.ReactNode }) {
  return (
    <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-md w-full p-5 shadow-2xl space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-bold text-base">{title}</h3>
          <button onClick={onClose} className="p-1 rounded-lg hover:bg-slate-100">
            <X className="w-4 h-4" />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}
