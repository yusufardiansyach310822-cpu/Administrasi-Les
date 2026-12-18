import React, { useMemo, useState } from 'react';
import {
  CalendarPlus,
  CheckCircle2,
  Clock,
  CalendarX2,
  NotebookPen,
  Trash2,
  CalendarDays,
  BookOpenCheck,
  Award,
  TrendingUp,
  Wallet,
  CheckSquare,
  Square,
  ClipboardList,
  Plus,
  BellRing,
  Sparkles,
  Copy,
  ArrowRight,
  RefreshCw,
  Star,
  MessageSquareHeart,
  Send,
  CheckCheck,
} from 'lucide-react';
import {
  HomeworkItem,
  JournalPrefill,
  ScheduleItem,
  ScheduleStatus,
  StudentProfile,
  UserRole,
} from '../../types/tutoring';
import {
  calculateCurriculumProgress,
  calculateStudentStars,
  formatDateId,
  formatMonthYearId,
  formatRupiah,
  formatShortDateId,
  generateId,
  generateRecurringScheduleItems,
  getMonthKey,
  getTodayDateStr,
} from '../../utils/helpers';
import { Modal } from '../ui/Modal';
import { KalenderLesCard } from '../widgets/KalenderLesCard';

interface DashboardJadwalViewProps {
  role: UserRole;
  currentUid: string;
  student: StudentProfile;
  allStudents: StudentProfile[];
  selectedMonthKey: string;
  onChangeMonthKey: (monthKey: string) => void;
  onAddSchedule: (item: ScheduleItem) => void;
  onAddSchedulesBatch: (items: ScheduleItem[]) => void;
  onUpdateScheduleStatus: (scheduleId: string, status: ScheduleStatus) => void;
  onDeleteSchedule: (scheduleId: string) => void;
  onGoToJournalWithPrefill: (prefill: JournalPrefill) => void;
  onAddHomework: (hw: HomeworkItem) => void;
  onToggleHomework: (homeworkId: string) => void;
  onDeleteHomework: (homeworkId: string) => void;
  onToggleSticker: (stickerId: string) => void;
  onSendParentMessage: (messageText: string) => Promise<void>;
  onMarkParentMessageRead: (messageId: string) => Promise<void>;
  onDeleteParentMessage: (messageId: string) => Promise<void>;
  onNavigateTab: (tab: 'pembiayaan' | 'game-belajar' | 'papan-tulis') => void;
  onNotify: (message: string, type?: 'success' | 'error' | 'info') => void;
}

const MOTIVATIONAL_QUOTES = [
  'Ilmu itu cahaya, dan ketekunan hari ini adalah bekal kesuksesan masa depan.',
  'Sedikit demi sedikit yang rutin setiap pertemuan jauh lebih baik daripada belajar terburu-buru.',
  'Jangan takut salah saat berlatih soal—setiap kesalahan adalah petunjuk bagian mana yang perlu dikuatkan.',
  'Man jadda wajada: siapa yang bersungguh-sungguh dalam belajar, insyaAllah akan memetik hasilnya.',
];

const STICKER_CATALOG = [
  { id: 'bintang-fokus', emoji: '⭐', label: 'Bintang Fokus', color: 'bg-amber-100 text-amber-900 border-amber-300' },
  { id: 'progres-cepat', emoji: '🚀', label: 'Progres Cepat', color: 'bg-sky-100 text-sky-900 border-sky-300' },
  { id: 'rajin-murojaah', emoji: '📖', label: 'Rajin Mengulang', color: 'bg-emerald-100 text-emerald-900 border-emerald-300' },
  { id: 'catatan-rapi', emoji: '✨', label: 'Catatan Rapi', color: 'bg-teal-100 text-teal-900 border-teal-300' },
  { id: 'juara-latihan', emoji: '🏆', label: 'Juara Latihan', color: 'bg-amber-200 text-amber-950 border-amber-400' },
  { id: 'tepat-waktu', emoji: '⏰', label: 'Disiplin Waktu', color: 'bg-indigo-100 text-indigo-900 border-indigo-300' },
];

export function DashboardJadwalView({
  role,
  currentUid,
  student,
  allStudents,
  selectedMonthKey,
  onChangeMonthKey,
  onAddSchedule,
  onAddSchedulesBatch,
  onUpdateScheduleStatus,
  onDeleteSchedule,
  onGoToJournalWithPrefill,
  onAddHomework,
  onToggleHomework,
  onDeleteHomework,
  onToggleSticker,
  onSendParentMessage,
  onMarkParentMessageRead,
  onDeleteParentMessage,
  onNavigateTab,
  onNotify,
}: DashboardJadwalViewProps) {
  const isAdmin = role === 'admin';
  const showBillingOnDashboard = isAdmin || !student.hideBillingFromStudent;
  const [statusFilter, setStatusFilter] = useState<'Semua' | ScheduleStatus>('Semua');
  const [showAllStudentSchedules, setShowAllStudentSchedules] = useState(false);
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [addHwModalOpen, setAddHwModalOpen] = useState(false);
  const [quoteIdx, setQuoteIdx] = useState(0);
  const [messageDraft, setMessageDraft] = useState('');
  const [sendingMsg, setSendingMsg] = useState(false);

  const [date, setDate] = useState(() => getTodayDateStr());
  const [startTime, setStartTime] = useState('16:00');
  const [endTime, setEndTime] = useState('17:30');
  const [topic, setTopic] = useState('');
  const [status, setStatus] = useState<ScheduleStatus>('Terjadwal');
  const [scheduleMode, setScheduleMode] = useState<'single' | 'recurring'>('single');
  const [recurringDays, setRecurringDays] = useState<number[]>([5]);
  const [recurringWeeks, setRecurringWeeks] = useState<number>(4);

  const [hwTitle, setHwTitle] = useState('');
  const [hwDesc, setHwDesc] = useState('');
  const [hwDueDate, setHwDueDate] = useState(() => getTodayDateStr());

  const stats = useMemo(() => {
    const monthSchedules = student.schedules.filter(
      (s) => getMonthKey(s.date) === selectedMonthKey
    );
    const completedMonthSessions = monthSchedules.filter((s) => s.status === 'Selesai');
    const upcomingMonthSessions = monthSchedules.filter((s) => s.status === 'Terjadwal');

    const curriculum = calculateCurriculumProgress(student);

    const avgUnderstanding =
      student.journals.length === 0
        ? 0
        : Math.round(
            student.journals.reduce((acc, j) => acc + j.understandingScore, 0) /
              student.journals.length
          );

    const unpaidSessionsAll = student.schedules.filter(
      (s) => s.status === 'Selesai' && !s.paid
    );
    const unpaidCountMonth = completedMonthSessions.filter((s) => !s.paid).length;
    const totalMonthBill = completedMonthSessions.length * student.sessionRate;
    const unpaidAmountMonth = unpaidCountMonth * student.sessionRate;

    return {
      completedCount: completedMonthSessions.length,
      upcomingCount: upcomingMonthSessions.length,
      curriculumPercentage: curriculum.percentage,
      curriculumCompleted: curriculum.completed,
      curriculumTotal: curriculum.total,
      avgUnderstanding,
      totalMonthBill,
      unpaidAmount: unpaidAmountMonth,
      unpaidCount: unpaidCountMonth,
      allUnpaidTotalCount: unpaidSessionsAll.length,
      allUnpaidTotalAmount: unpaidSessionsAll.length * student.sessionRate,
      allPaid: completedMonthSessions.length > 0 && unpaidCountMonth === 0,
    };
  }, [student, selectedMonthKey]);

  // Admin Reminders: upcoming scheduled sessions across ALL students
  const adminUpcomingReminders = useMemo(() => {
    const items: { student: StudentProfile; schedule: ScheduleItem }[] = [];
    for (const st of allStudents) {
      for (const sch of st.schedules) {
        if (sch.status === 'Terjadwal') {
          items.push({ student: st, schedule: sch });
        }
      }
    }
    return items
      .sort(
        (a, b) =>
          a.schedule.date.localeCompare(b.schedule.date) ||
          a.schedule.startTime.localeCompare(b.schedule.startTime)
      )
      .slice(0, 4);
  }, [allStudents]);

  // Student Next Upcoming Lesson
  const studentNextSchedule = useMemo(() => {
    return student.schedules
      .filter((s) => s.status === 'Terjadwal')
      .slice()
      .sort((a, b) => a.date.localeCompare(b.date) || a.startTime.localeCompare(b.startTime))[0];
  }, [student.schedules]);

  const sortedSchedules = useMemo(() => {
    return student.schedules
      .filter((s) => (statusFilter === 'Semua' ? true : s.status === statusFilter))
      .slice()
      .sort((a, b) => b.date.localeCompare(a.date) || b.startTime.localeCompare(a.startTime));
  }, [student.schedules, statusFilter]);

  const displayedSchedules = useMemo(() => {
    if (isAdmin || statusFilter !== 'Semua' || showAllStudentSchedules || sortedSchedules.length <= 4) {
      return sortedSchedules;
    }
    const picked: ScheduleItem[] = [];
    const seen = new Set<string>();
    if (studentNextSchedule) {
      picked.push(studentNextSchedule);
      seen.add(studentNextSchedule.id);
    }
    for (const sch of sortedSchedules) {
      if (picked.length >= 4) break;
      if (!seen.has(sch.id)) {
        picked.push(sch);
        seen.add(sch.id);
      }
    }
    return picked;
  }, [isAdmin, statusFilter, showAllStudentSchedules, sortedSchedules, studentNextSchedule]);

  const journalByScheduleId = useMemo(() => {
    const map = new Map<string, boolean>();
    for (const j of student.journals) {
      if (j.scheduleId) map.set(j.scheduleId, true);
    }
    return map;
  }, [student.journals]);

  const recurringPreview = useMemo(() => {
    if (scheduleMode !== 'recurring' || recurringDays.length === 0) return [];
    return generateRecurringScheduleItems({
      daysOfWeek: recurringDays,
      startDate: date,
      weeksCount: recurringWeeks,
      startTime,
      endTime,
      topic: topic.trim() || `Pertemuan Rutin ${student.subjectLabel}`,
    });
  }, [scheduleMode, recurringDays, date, recurringWeeks, startTime, endTime, topic, student.subjectLabel]);

  const handleQuickAddOnDate = (dateStr: string) => {
    setDate(dateStr);
    setScheduleMode('single');
    setStatus('Terjadwal');
    setAddModalOpen(true);
  };

  const handleCreateSchedule = (e: React.FormEvent) => {
    e.preventDefault();
    if (scheduleMode === 'recurring') {
      if (recurringPreview.length === 0) return;
      onAddSchedulesBatch(recurringPreview);
      setTopic('');
      setScheduleMode('single');
      setAddModalOpen(false);
      return;
    }

    if (!date || !startTime || !endTime || !topic.trim()) return;

    onAddSchedule({
      id: generateId('sch'),
      date,
      startTime,
      endTime,
      topic: topic.trim(),
      status,
      paid: false,
    });

    setTopic('');
    setStatus('Terjadwal');
    setAddModalOpen(false);
  };

  const handleCreateHomework = (e: React.FormEvent) => {
    e.preventDefault();
    if (!hwTitle.trim()) return;

    onAddHomework({
      id: generateId('hw'),
      title: hwTitle.trim(),
      description: hwDesc.trim() || 'Kerjakan dengan teliti sebelum pertemuan berikutnya.',
      dueDate: hwDueDate,
      completed: false,
    });

    setHwTitle('');
    setHwDesc('');
    setAddHwModalOpen(false);
  };

  const handleCopyAdminReminderWA = async (st: StudentProfile, sch: ScheduleItem) => {
    const msg = [
      `Assalamu'alaikum / Selamat Bapak/Ibu ${st.parentName},`,
      `Mengingatkan jadwal les privat ananda *${st.name}* (${st.subjectLabel}):`,
      `Tanggal: ${formatDateId(sch.date)}`,
      `Jam: ${sch.startTime} - ${sch.endTime} WIB`,
      `Materi: ${sch.topic}`,
      ``,
      `Mohon kesiapannya ya. Terima kasih.`,
    ].join('\n');
    try {
      await navigator.clipboard.writeText(msg);
      onNotify(`Pengingat jadwal WA untuk ${st.name} disalin.`);
    } catch {
      onNotify('Gagal menyalin pesan pengingat.', 'error');
    }
  };

  const starStats = useMemo(() => calculateStudentStars(student), [student]);
  const parentMessages = student.parentMessages || [];
  const unreadParentMsgCount = useMemo(
    () => parentMessages.filter((m) => m.senderRole === 'student' && !m.isRead).length,
    [parentMessages]
  );

  const handleSubmitParentMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    const clean = messageDraft.trim();
    if (!clean || sendingMsg) return;
    setSendingMsg(true);
    try {
      await onSendParentMessage(clean);
      setMessageDraft('');
    } finally {
      setSendingMsg(false);
    }
  };

  const homeworks = student.homeworks || [];
  const activeStickers = student.stickers || [];
  const initials = student.name
    .split(' ')
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() ?? '')
    .join('');

  return (
    <div className="space-y-6">
      {/* Illustrated Hero Banner + Motivational Quote + Stickers */}
      <div className="no-print rounded-3xl bg-gradient-to-br from-[#064E3B] via-[#0F766E] to-[#0284C7] text-white p-6 sm:p-7 shadow-md relative overflow-hidden">
        {/* Decorative Warm EdTech SVG Backdrop */}
        <svg
          aria-hidden="true"
          viewBox="0 0 240 160"
          className="hidden sm:block absolute right-4 bottom-0 w-52 h-36 opacity-15 pointer-events-none"
          fill="none"
        >
          <circle cx="170" cy="70" r="55" stroke="#FCD34D" strokeWidth="3" strokeDasharray="6 6" />
          <path d="M120 120 L170 40 L220 120 Z" stroke="#FFFFFF" strokeWidth="3" />
          <circle cx="90" cy="45" r="14" fill="#FCD34D" />
        </svg>

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-5">
          <div className="flex items-start gap-4 min-w-0">
            <div className="w-14 h-14 rounded-2xl bg-amber-400 text-slate-950 font-display font-extrabold text-xl flex items-center justify-center shrink-0 shadow-md">
              {initials || 'LP'}
            </div>
            <div className="min-w-0 space-y-1">
              <p className="text-xs font-semibold text-amber-300">
                {isAdmin ? 'Ruang Kendali Tutor' : 'Selamat Datang di Ruang Belajar'}
              </p>
              <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white truncate">
                {student.name}
              </h1>
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs sm:text-sm text-emerald-50/90">
                <span className="font-semibold text-white">{student.subjectLabel}</span>
                <span aria-hidden="true" className="text-emerald-200/60">·</span>
                <span>{student.schoolOrLevel}</span>
                <span aria-hidden="true" className="text-emerald-200/60">·</span>
                <span>Wali: {student.parentName}</span>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {isAdmin && (
              <button
                type="button"
                onClick={() => setAddModalOpen(true)}
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-sm font-bold transition-colors whitespace-nowrap shadow-sm"
              >
                <CalendarPlus className="w-4 h-4 shrink-0" />
                <span>Tambah Jadwal Baru</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => onNavigateTab('papan-tulis')}
              className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-white/15 hover:bg-white/25 border border-white/20 text-white text-xs sm:text-sm font-semibold transition-colors"
            >
              <span>Buka Papan Tulis</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigateTab('game-belajar')}
              className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-white/15 hover:bg-white/25 border border-white/20 text-white text-xs sm:text-sm font-semibold transition-colors"
            >
              <span>Game Belajar</span>
            </button>
          </div>
        </div>

        {/* Motivational Quote & Sticker Bar */}
        <div className="relative z-10 mt-5 pt-4 border-t border-white/15 grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
          <div
            className={`${
              isAdmin || activeStickers.length > 0 ? 'lg:col-span-7' : 'lg:col-span-12'
            } flex items-start gap-2.5 bg-white/10 rounded-2xl p-3.5 border border-white/15`}
          >
            <Sparkles className="w-4 h-4 text-amber-300 shrink-0 mt-0.5" />
            <div className="flex-1 min-w-0">
              <p className="text-xs sm:text-sm text-emerald-50 italic leading-relaxed">
                &ldquo;{MOTIVATIONAL_QUOTES[quoteIdx]}&rdquo;
              </p>
            </div>
            <button
              type="button"
              onClick={() => setQuoteIdx((i) => (i + 1) % MOTIVATIONAL_QUOTES.length)}
              className="p-1.5 rounded-lg hover:bg-white/15 text-amber-200 shrink-0"
              title="Ganti kata motivasi"
              aria-label="Ganti kata motivasi"
            >
              <RefreshCw className="w-3.5 h-3.5" />
            </button>
          </div>

          {(isAdmin || activeStickers.length > 0) && (
            <div className="lg:col-span-5 flex flex-wrap items-center gap-1.5">
              <span className="text-xs font-semibold text-amber-200 mr-1">
                {isAdmin ? 'Stiker Apresiasi:' : 'Stiker Bintangmu:'}
              </span>
              {STICKER_CATALOG.map((st) => {
                const earned = activeStickers.includes(st.id);
                if (!isAdmin && !earned) return null;
                return (
                  <button
                    key={st.id}
                    type="button"
                    disabled={!isAdmin}
                    onClick={() => isAdmin && onToggleSticker(st.id)}
                    title={isAdmin ? `Klik untuk pasang/lepas stiker ${st.label}` : st.label}
                    className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-bold border transition-all ${
                      earned
                        ? `${st.color} shadow-xs`
                        : 'bg-white/10 text-emerald-100/60 border-white/15 hover:bg-white/20'
                    } ${!isAdmin ? 'cursor-default' : 'cursor-pointer'}`}
                  >
                    <span>{st.emoji}</span>
                    <span>{st.label}</span>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Tabungan Bintang & Level Anak */}
        <div className="relative z-10 mt-4 pt-3.5 border-t border-white/15 flex flex-col md:flex-row md:items-center md:justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-amber-400 text-slate-950 flex items-center justify-center shrink-0 shadow-xs">
              <Star className="w-5 h-5 fill-slate-950" />
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-sm font-extrabold text-white tabular-nums">
                  {starStats.totalStars} Bintang ⭐
                </span>
                <span aria-hidden="true" className="text-emerald-200/60">·</span>
                <span className="text-xs sm:text-sm font-bold text-amber-300">
                  Level: {starStats.levelTitle}
                </span>
              </div>
              <p className="text-[11px] sm:text-xs text-emerald-50/85 tabular-nums mt-0.5">
                {starStats.journalStars} fokus les + {starStats.homeworkBonus} bonus PR + {starStats.stickerBonus} stiker apresiasi
              </p>
            </div>
          </div>

          <div className="w-full md:w-64 shrink-0 space-y-1">
            <div className="flex items-center justify-between text-[11px] font-semibold text-emerald-50/90 tabular-nums">
              <span>
                {starStats.nextLevelTitle
                  ? `${starStats.starsToNext} ⭐ lagi ke ${starStats.nextLevelTitle}`
                  : 'Level Tertinggi Tercapai!'}
              </span>
              <span>{starStats.progressPercent}%</span>
            </div>
            <div
              className="h-2 w-full rounded-full bg-white/20 overflow-hidden"
              role="progressbar"
              aria-valuenow={starStats.progressPercent}
              aria-valuemin={0}
              aria-valuemax={100}
            >
              <div
                className="h-full rounded-full bg-amber-400 transition-all duration-300"
                style={{ width: `${starStats.progressPercent}%` }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Smart Reminder Section (Different for Admin vs Student!) */}
      {isAdmin ? (
        <section className="no-print rounded-2xl bg-gradient-to-r from-amber-50 via-white to-emerald-50/70 border border-amber-200 p-4 sm:p-5 shadow-sm">
          <div className="flex items-center gap-2 mb-3">
            <div className="w-8 h-8 rounded-lg bg-amber-400 text-slate-950 flex items-center justify-center shrink-0">
              <BellRing className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-sm sm:text-base font-bold text-slate-900">
                Pengingat Jadwal Mengajar Admin (Semua Siswa)
              </h2>
              <p className="text-xs text-slate-600">
                Agenda les terdekat berstatus &ldquo;Terjadwal&rdquo; lintas seluruh profil anak.
              </p>
            </div>
          </div>

          {adminUpcomingReminders.length === 0 ? (
            <p className="text-xs text-slate-500">
              Belum ada jadwal mendatang yang berstatus Terjadwal.
            </p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {adminUpcomingReminders.map(({ student: st, schedule: sch }) => (
                <div
                  key={sch.id}
                  className="p-3.5 rounded-xl bg-white border border-amber-200/80 shadow-xs flex flex-col justify-between gap-2"
                >
                  <div>
                    <p className="text-xs font-bold text-[#0F766E] truncate">{st.name}</p>
                    <p className="text-[11px] font-mono font-semibold text-amber-700 mt-0.5 tabular-nums">
                      {formatDateId(sch.date, false)} · {sch.startTime}
                    </p>
                    <p className="text-xs text-slate-700 mt-1 line-clamp-2 font-medium">
                      {sch.topic}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleCopyAdminReminderWA(st, sch)}
                    className="inline-flex items-center justify-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-amber-50 hover:bg-amber-100 text-amber-900 text-[11px] font-bold transition-colors"
                  >
                    <Copy className="w-3 h-3" />
                    <span>Salin Pengingat WA</span>
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>
      ) : (
        <div className={`no-print grid grid-cols-1 ${showBillingOnDashboard ? 'md:grid-cols-2' : ''} gap-4`}>
          {/* Student Upcoming Lesson Reminder */}
          <section className="rounded-2xl bg-gradient-to-br from-sky-50 to-white border border-sky-200 p-5 shadow-sm flex items-start gap-3.5">
            <div className="w-10 h-10 rounded-xl bg-sky-600 text-white flex items-center justify-center shrink-0">
              <BellRing className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h2 className="text-sm font-bold text-sky-950">Pengingat Jadwal Les Berikutnya</h2>
              {studentNextSchedule ? (
                <div className="mt-1 space-y-0.5">
                  <p className="text-sm font-bold text-slate-900">
                    {formatDateId(studentNextSchedule.date)} · {studentNextSchedule.startTime} –{' '}
                    {studentNextSchedule.endTime} WIB
                  </p>
                  <p className="text-xs text-slate-600">
                    Materi: <span className="font-semibold">{studentNextSchedule.topic}</span>
                  </p>
                </div>
              ) : (
                <p className="text-xs text-slate-600 mt-1">
                  Belum ada jadwal les baru yang ditetapkan guru.
                </p>
              )}
            </div>
          </section>

          {/* Student / Parent Unpaid Bill Reminder (Hidden if Admin opted out for student view) */}
          {showBillingOnDashboard && (
            <section
              className={`rounded-2xl border p-5 shadow-sm flex items-start justify-between gap-3 ${
                stats.allUnpaidTotalCount > 0
                  ? 'bg-gradient-to-br from-amber-50 to-white border-amber-300'
                  : 'bg-gradient-to-br from-emerald-50 to-white border-emerald-200'
              }`}
            >
              <div className="flex items-start gap-3.5">
                <div
                  className={`w-10 h-10 rounded-xl text-white flex items-center justify-center shrink-0 ${
                    stats.allUnpaidTotalCount > 0 ? 'bg-amber-500' : 'bg-[#0F766E]'
                  }`}
                >
                  <Wallet className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-sm font-bold text-slate-900">
                    {stats.allUnpaidTotalCount > 0
                      ? 'Pengingat Tagihan Les Belum Lunas'
                      : 'Status Tagihan Pembayaran'}
                  </h2>
                  {stats.allUnpaidTotalCount > 0 ? (
                    <p className="text-xs text-amber-900 mt-1 leading-relaxed tabular-nums">
                      Terdapat <span className="font-bold">{stats.allUnpaidTotalCount} sesi</span> selesai yang belum dilunasi sebesar{' '}
                      <span className="font-extrabold">{formatRupiah(stats.allUnpaidTotalAmount)}</span>.
                    </p>
                  ) : (
                    <p className="text-xs text-[#0F766E] font-medium mt-1">
                      Alhamdulillah, seluruh tagihan pertemuan selesai sudah lunas.
                    </p>
                  )}
                </div>
              </div>

              <button
                type="button"
                onClick={() => onNavigateTab('pembiayaan')}
                className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-white border border-slate-200 hover:bg-slate-50 text-xs font-bold text-slate-800 shrink-0"
              >
                <span>Rincian</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </section>
          )}
        </div>
      )}

      {/* KPI Cards (4 cards for Admin/default, 3 cards if billing hidden from student) */}
      <div
        className={`no-print grid grid-cols-1 sm:grid-cols-2 ${
          showBillingOnDashboard ? 'lg:grid-cols-4' : 'lg:grid-cols-3'
        } gap-4`}
      >
        <div className="rounded-2xl bg-gradient-to-br from-emerald-50 to-white border border-emerald-200 p-5 shadow-sm">
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-semibold text-emerald-800">
              Pertemuan ({formatMonthYearId(selectedMonthKey)})
            </p>
            <div className="w-8 h-8 rounded-lg bg-[#0F766E] text-white flex items-center justify-center shrink-0">
              <CalendarDays className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-3xl font-extrabold text-slate-900 font-display tabular-nums">
              {stats.completedCount}
            </span>
            <span className="text-sm font-medium text-slate-600">sesi selesai</span>
          </div>
          <p className="mt-2 text-xs text-emerald-700 font-medium tabular-nums">
            {stats.upcomingCount} jadwal mendatang tercatat
          </p>
        </div>

        <div className="rounded-2xl bg-gradient-to-br from-teal-50 to-white border border-teal-200 p-5 shadow-sm">
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-semibold text-teal-800">Capaian Kurikulum</p>
            <div className="w-8 h-8 rounded-lg bg-teal-600 text-white flex items-center justify-center shrink-0">
              <Award className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-3xl font-extrabold text-teal-800 font-display tabular-nums">
              {stats.curriculumPercentage}%
            </span>
            <span className="text-sm font-medium text-slate-600 tabular-nums">
              ({stats.curriculumCompleted}/{stats.curriculumTotal})
            </span>
          </div>
          <div className="mt-2.5 h-2 w-full rounded-full bg-teal-100 overflow-hidden">
            <div
              className="h-full rounded-full bg-teal-600 transition-all duration-300"
              style={{ width: `${stats.curriculumPercentage}%` }}
            />
          </div>
        </div>

        <div className="rounded-2xl bg-gradient-to-br from-sky-50 to-white border border-sky-200 p-5 shadow-sm">
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-semibold text-sky-800">Rata-rata Pemahaman</p>
            <div className="w-8 h-8 rounded-lg bg-sky-600 text-white flex items-center justify-center shrink-0">
              <TrendingUp className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-1.5">
            <span className="text-3xl font-extrabold text-slate-900 font-display tabular-nums">
              {stats.avgUnderstanding}
            </span>
            <span className="text-sm font-medium text-slate-500 tabular-nums">/ 100</span>
          </div>
          <p className="mt-2 text-xs text-sky-700 font-medium tabular-nums">
            Dari {student.journals.length} evaluasi jurnal les
          </p>
        </div>

        {showBillingOnDashboard && (
          <div className="rounded-2xl bg-gradient-to-br from-amber-50 to-white border border-amber-200 p-5 shadow-sm">
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-semibold text-amber-800">
                Status Tagihan ({formatMonthYearId(selectedMonthKey)})
              </p>
              <div className="w-8 h-8 rounded-lg bg-amber-500 text-white flex items-center justify-center shrink-0">
                <Wallet className="w-4 h-4" />
              </div>
            </div>
            <div className="mt-3">
              <span className="text-2xl font-extrabold text-slate-900 font-display tabular-nums block">
                {formatRupiah(stats.totalMonthBill)}
              </span>
            </div>
            <p className="mt-2 text-xs font-semibold tabular-nums">
              {stats.completedCount === 0 ? (
                <span className="text-slate-500">Belum ada tagihan bulan ini</span>
              ) : stats.allPaid ? (
                <span className="text-[#0F766E]">Semua sesi sudah lunas</span>
              ) : (
                <span className="text-amber-700">
                  Belum lunas: {formatRupiah(stats.unpaidAmount)} ({stats.unpaidCount} sesi)
                </span>
              )}
            </p>
          </div>
        )}
      </div>

      {/* Interactive Monthly Calendar 1-31 (Printable PDF) */}
      <KalenderLesCard
        role={role}
        studentName={student.name}
        subjectLabel={student.subjectLabel}
        schedules={student.schedules}
        selectedMonthKey={selectedMonthKey}
        onChangeMonthKey={onChangeMonthKey}
        onQuickAddOnDate={isAdmin ? handleQuickAddOnDate : undefined}
        onGoToJournalWithPrefill={isAdmin ? onGoToJournalWithPrefill : undefined}
      />

      {/* Schedule List + Homework Tracker */}
      <div className="no-print grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <section className="lg:col-span-8 rounded-2xl bg-white border border-emerald-100 shadow-sm overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                Daftar Jadwal &amp; Riwayat Sesi
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                {isAdmin
                  ? 'Ubah status menjadi "Selesai" untuk langsung mengisi jurnal sesi pembelajaran.'
                  : 'Agenda pertemuan les privat yang terjadwal dan sudah terlaksana.'}
              </p>
            </div>

            <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg self-start sm:self-auto overflow-x-auto max-w-full">
              {(['Semua', 'Terjadwal', 'Selesai', 'Izin'] as const).map((tab) => {
                const active = statusFilter === tab;
                return (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => setStatusFilter(tab)}
                    className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                      active
                        ? 'bg-white text-[#0F766E] font-semibold shadow-sm'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {tab}
                  </button>
                );
              })}
            </div>
          </div>

          {sortedSchedules.length === 0 ? (
            <div className="p-10 text-center">
              <div className="w-12 h-12 rounded-2xl bg-emerald-100 text-[#0F766E] flex items-center justify-center mx-auto mb-3">
                <CalendarDays className="w-6 h-6" />
              </div>
              <h3 className="text-base font-semibold text-slate-900">
                Belum ada jadwal {statusFilter !== 'Semua' ? `dengan status "${statusFilter}"` : ''}
              </h3>
            </div>
          ) : (
            <>
              <div className="divide-y divide-slate-100">
                {displayedSchedules.map((item) => {
                  const hasJournal = journalByScheduleId.has(item.id);
                  const statusStyle =
                    item.status === 'Selesai'
                      ? 'bg-emerald-50 text-[#0F766E] border-emerald-200'
                      : item.status === 'Izin'
                        ? 'bg-amber-50 text-amber-800 border-amber-200'
                        : 'bg-sky-50 text-sky-800 border-sky-200';

                  const StatusIcon =
                    item.status === 'Selesai'
                      ? CheckCircle2
                      : item.status === 'Izin'
                        ? CalendarX2
                        : Clock;

                  return (
                    <div
                      key={item.id}
                      className="px-5 py-4 hover:bg-emerald-50/30 transition-colors flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4"
                    >
                      <div className="space-y-1 min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-slate-500">
                          <span className="font-semibold text-slate-700 tabular-nums">
                            {formatDateId(item.date)}
                          </span>
                          <span aria-hidden="true" className="text-slate-300">·</span>
                          <span className="font-mono tabular-nums text-slate-600">
                            {item.startTime} – {item.endTime} WIB
                          </span>
                          <span aria-hidden="true" className="text-slate-300">·</span>
                          <span
                            className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md border text-xs font-semibold ${statusStyle}`}
                          >
                            <StatusIcon className="w-3.5 h-3.5 shrink-0" />
                            <span>{item.status}</span>
                          </span>
                        </div>

                        <h3 className="text-base font-semibold text-slate-900 leading-snug">
                          {item.topic}
                        </h3>
                      </div>

                      {isAdmin && (
                        <div className="flex flex-wrap items-center gap-2 shrink-0">
                          {item.status === 'Selesai' && (
                            <button
                              type="button"
                              onClick={() =>
                                onGoToJournalWithPrefill({
                                  scheduleId: item.id,
                                  date: item.date,
                                  time: `${item.startTime} - ${item.endTime}`,
                                  topic: item.topic,
                                })
                              }
                              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                                hasJournal
                                  ? 'bg-emerald-50 text-[#0F766E] border border-emerald-200 hover:bg-emerald-100'
                                  : 'bg-[#0F766E] text-white hover:bg-[#115E59]'
                              }`}
                            >
                              {hasJournal ? (
                                <>
                                  <BookOpenCheck className="w-3.5 h-3.5 shrink-0" />
                                  <span>Tambah Jurnal Sesi Ini</span>
                                </>
                              ) : (
                                <>
                                  <NotebookPen className="w-3.5 h-3.5 shrink-0" />
                                  <span>Isi Jurnal Sesi Ini</span>
                                </>
                              )}
                            </button>
                          )}

                          <select
                            aria-label="Ubah Status Jadwal"
                            value={item.status}
                            onChange={(e) =>
                              onUpdateScheduleStatus(item.id, e.target.value as ScheduleStatus)
                            }
                            className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 cursor-pointer"
                          >
                            <option value="Terjadwal">Terjadwal</option>
                            <option value="Selesai">Selesai</option>
                            <option value="Izin">Izin</option>
                          </select>

                          <button
                            type="button"
                            onClick={() => onDeleteSchedule(item.id)}
                            className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50"
                            aria-label={`Hapus jadwal ${item.topic}`}
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              {!isAdmin && statusFilter === 'Semua' && sortedSchedules.length > 4 && (
                <div className="px-5 py-3 border-t border-slate-100 bg-slate-50/60 flex justify-center">
                  <button
                    type="button"
                    onClick={() => setShowAllStudentSchedules((v) => !v)}
                    className="text-xs font-bold text-[#0F766E] hover:underline"
                  >
                    {showAllStudentSchedules
                      ? 'Ringkas Daftar Jadwal'
                      : `Lihat Semua Jadwal (${sortedSchedules.length} sesi)`}
                  </button>
                </div>
              )}
            </>
          )}
        </section>

        {/* Homework / Tugas Mandiri Tracker */}
        <section className="lg:col-span-4 rounded-2xl bg-white border border-amber-200/80 shadow-sm overflow-hidden">
          <div className="px-5 py-4 bg-gradient-to-r from-amber-50 to-white border-b border-amber-100 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <ClipboardList className="w-5 h-5 text-amber-600" />
              <div>
                <h2 className="text-base font-bold text-slate-900">
                  Tugas / PR Mandiri
                </h2>
                <p className="text-xs text-slate-500">
                  {isAdmin
                    ? 'Berikan latihan rumah untuk dikerjakan siswa'
                    : 'Centang tugas jika sudah selesai dikerjakan'}
                </p>
              </div>
            </div>

            {isAdmin && (
              <button
                type="button"
                onClick={() => setAddHwModalOpen(true)}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-600 text-white text-xs font-bold shrink-0"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>PR</span>
              </button>
            )}
          </div>

          <div className="p-4 space-y-3">
            {homeworks.length === 0 ? (
              <p className="text-sm text-slate-500 text-center py-6">
                Belum ada tugas PR saat ini.
              </p>
            ) : (
              homeworks.map((hw) => (
                <div
                  key={hw.id}
                  className={`p-3.5 rounded-xl border transition-colors ${
                    hw.completed
                      ? 'bg-emerald-50/40 border-emerald-200/70'
                      : 'bg-amber-50/40 border-amber-200/80'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => onToggleHomework(hw.id)}
                      className="flex items-start gap-2.5 text-left flex-1 min-w-0"
                    >
                      {hw.completed ? (
                        <CheckSquare className="w-4 h-4 text-[#0F766E] shrink-0 mt-0.5" />
                      ) : (
                        <Square className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                      )}
                      <div className="min-w-0">
                        <h3
                          className={`text-sm font-bold leading-snug ${
                            hw.completed ? 'text-slate-500 line-through' : 'text-slate-900'
                          }`}
                        >
                          {hw.title}
                        </h3>
                        <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                          {hw.description}
                        </p>
                        <p className="text-[11px] font-medium text-amber-700 mt-1.5 tabular-nums">
                          Tenggat: {formatDateId(hw.dueDate, false)}
                        </p>
                      </div>
                    </button>

                    {isAdmin && (
                      <button
                        type="button"
                        onClick={() => onDeleteHomework(hw.id)}
                        className="p-1 text-slate-400 hover:text-rose-600 rounded shrink-0"
                        aria-label="Hapus PR"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </section>
      </div>

      {/* Kotak Titip Pesan Orang Tua <-> Guru */}
      <section className="no-print rounded-2xl bg-white border border-emerald-100 shadow-sm overflow-hidden">
        <div className="px-5 py-4 bg-gradient-to-r from-emerald-50/70 via-white to-sky-50/50 border-b border-emerald-100 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-emerald-100 text-[#0F766E] flex items-center justify-center shrink-0">
              <MessageSquareHeart className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base font-bold text-slate-900">
                  Kotak Titip Pesan Orang Tua &amp; Guru
                </h2>
                {isAdmin && unreadParentMsgCount > 0 && (
                  <span className="px-2 py-0.5 rounded-md bg-amber-100 border border-amber-300 text-amber-900 text-[11px] font-bold tabular-nums">
                    {unreadParentMsgCount} baru
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-500">
                {isAdmin
                  ? `Catatan singkat dari wali ${student.name} (misal izin terlambat, titip PR sekolah, atau balasan guru).`
                  : 'Sampaikan catatan singkat ke guru (misal izin jadwal, fokus ujian sekolah, atau pertanyaan PR).'}
              </p>
            </div>
          </div>
        </div>

        <div className="p-5 space-y-4">
          <form onSubmit={handleSubmitParentMessage} className="flex flex-col sm:flex-row gap-2.5">
            <input
              type="text"
              maxLength={500}
              value={messageDraft}
              onChange={(e) => setMessageDraft(e.target.value)}
              placeholder={
                isAdmin
                  ? `Tulis balasan atau catatan singkat untuk orang tua ${student.name}...`
                  : 'Tulis titip pesan singkat untuk guru les...'
              }
              className="flex-1 min-w-0 rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400"
            />
            <button
              type="submit"
              disabled={!messageDraft.trim() || sendingMsg}
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#0F766E] hover:bg-[#115E59] disabled:opacity-50 text-white text-sm font-semibold transition-colors whitespace-nowrap shrink-0"
            >
              <Send className="w-4 h-4 shrink-0" />
              <span>{sendingMsg ? 'Mengirim...' : 'Kirim Pesan'}</span>
            </button>
          </form>

          {parentMessages.length === 0 ? (
            <p className="text-xs sm:text-sm text-slate-500 py-3 text-center">
              Belum ada titip pesan antara orang tua dan guru untuk siswa ini.
            </p>
          ) : (
            <div className="space-y-2.5 max-h-80 overflow-y-auto pr-1">
              {parentMessages.map((msg) => {
                const isFromAdmin = msg.senderRole === 'admin';
                const canDelete = isAdmin || msg.authorUid === currentUid;
                const formattedTime = msg.createdAt
                  ? new Date(msg.createdAt).toLocaleString('id-ID', {
                      day: 'numeric',
                      month: 'short',
                      hour: '2-digit',
                      minute: '2-digit',
                    })
                  : 'Baru saja';

                return (
                  <div
                    key={msg.id}
                    className={`p-3.5 rounded-xl border flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3 ${
                      isFromAdmin
                        ? 'bg-emerald-50/50 border-emerald-200/80'
                        : !msg.isRead
                          ? 'bg-amber-50/70 border-amber-300'
                          : 'bg-slate-50/70 border-slate-200'
                    }`}
                  >
                    <div className="min-w-0 space-y-1">
                      <div className="flex flex-wrap items-center gap-2 text-xs">
                        <span
                          className={`font-bold ${
                            isFromAdmin ? 'text-[#0F766E]' : 'text-slate-900'
                          }`}
                        >
                          {msg.senderName}
                        </span>
                        <span aria-hidden="true" className="text-slate-300">·</span>
                        <span className="text-slate-500 tabular-nums">{formattedTime}</span>
                        {!isFromAdmin && (
                          <>
                            <span aria-hidden="true" className="text-slate-300">·</span>
                            <span
                              className={`font-semibold ${
                                msg.isRead ? 'text-[#0F766E]' : 'text-amber-700'
                              }`}
                            >
                              {msg.isRead ? 'Sudah dibaca Guru' : 'Menunggu dibaca Guru'}
                            </span>
                          </>
                        )}
                      </div>
                      <p className="text-sm text-slate-800 leading-relaxed break-words">
                        {msg.message}
                      </p>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      {isAdmin && !isFromAdmin && !msg.isRead && (
                        <button
                          type="button"
                          onClick={() => onMarkParentMessageRead(msg.id)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white border border-emerald-200 hover:bg-emerald-50 text-[#0F766E] text-xs font-semibold whitespace-nowrap"
                        >
                          <CheckCheck className="w-3.5 h-3.5 shrink-0" />
                          <span>Tandai Dibaca</span>
                        </button>
                      )}
                      {canDelete && (
                        <button
                          type="button"
                          onClick={() => onDeleteParentMessage(msg.id)}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50"
                          aria-label="Hapus pesan"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* Modal Tambah Jadwal (Admin) */}
      {isAdmin && (
        <Modal
          open={addModalOpen}
          onClose={() => setAddModalOpen(false)}
          title="Tambah Jadwal Les Baru"
          subtitle={`Penjadwalan untuk ${student.name} (${student.subjectLabel})`}
        >
          <form onSubmit={handleCreateSchedule} className="space-y-4">
            <div className="grid grid-cols-2 gap-1 p-1 bg-slate-100 rounded-xl">
              <button
                type="button"
                onClick={() => setScheduleMode('single')}
                className={`py-2 px-3 rounded-lg text-xs font-bold transition-colors ${
                  scheduleMode === 'single'
                    ? 'bg-white text-[#0F766E] shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Jadwal Sekali
              </button>
              <button
                type="button"
                onClick={() => setScheduleMode('recurring')}
                className={`py-2 px-3 rounded-lg text-xs font-bold transition-colors ${
                  scheduleMode === 'recurring'
                    ? 'bg-white text-[#0F766E] shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Rutin Mingguan (Otomatis)
              </button>
            </div>

            {scheduleMode === 'recurring' && (
              <div className="p-3.5 rounded-xl bg-sky-50/70 border border-sky-200 space-y-3">
                <div>
                  <span className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Pilih Hari Rutin Setiap Pekan
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {[
                      { day: 1, short: 'Sen' },
                      { day: 2, short: 'Sel' },
                      { day: 3, short: 'Rab' },
                      { day: 4, short: 'Kam' },
                      { day: 5, short: 'Jum' },
                      { day: 6, short: 'Sab' },
                      { day: 0, short: 'Min' },
                    ].map((wb) => {
                      const active = recurringDays.includes(wb.day);
                      return (
                        <button
                          key={wb.day}
                          type="button"
                          onClick={() =>
                            setRecurringDays((prev) =>
                              prev.includes(wb.day)
                                ? prev.filter((d) => d !== wb.day)
                                : [...prev, wb.day]
                            )
                          }
                          className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition-colors ${
                            active
                              ? 'bg-[#0F766E] border-[#0F766E] text-white'
                              : 'bg-white border-slate-300 text-slate-700'
                          }`}
                        >
                          {wb.short}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Jumlah Pekan Otomatis
                  </label>
                  <select
                    value={recurringWeeks}
                    onChange={(e) => setRecurringWeeks(Number(e.target.value))}
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-900"
                  >
                    <option value={4}>4 Pekan (1 Bulan)</option>
                    <option value={8}>8 Pekan (2 Bulan)</option>
                    <option value={12}>12 Pekan (3 Bulan)</option>
                  </select>
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">
                  {scheduleMode === 'recurring' ? 'Mulai Tanggal' : 'Tanggal'}{' '}
                  <span className="text-rose-600">*</span>
                </label>
                <input
                  type="date"
                  required
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm font-mono tabular-nums text-slate-900"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">
                  Jam Mulai <span className="text-rose-600">*</span>
                </label>
                <input
                  type="time"
                  required
                  value={startTime}
                  onChange={(e) => setStartTime(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm font-mono tabular-nums text-slate-900"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">
                  Jam Selesai <span className="text-rose-600">*</span>
                </label>
                <input
                  type="time"
                  required
                  value={endTime}
                  onChange={(e) => setEndTime(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm font-mono tabular-nums text-slate-900"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">
                Topik / Materi Bahasan {scheduleMode === 'single' && <span className="text-rose-600">*</span>}
              </label>
              <input
                type="text"
                required={scheduleMode === 'single'}
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                placeholder={
                  scheduleMode === 'recurring'
                    ? `Opsional (default: Pertemuan Rutin ${student.subjectLabel})`
                    : 'Contoh: Teorema Pythagoras & Latihan Soal Segitiga'
                }
                className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900"
              />
            </div>

            {scheduleMode === 'single' ? (
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">
                  Status Sesi
                </label>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value as ScheduleStatus)}
                  className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900"
                >
                  <option value="Terjadwal">Terjadwal</option>
                  <option value="Selesai">Selesai</option>
                  <option value="Izin">Izin</option>
                </select>
              </div>
            ) : (
              <div className="rounded-xl bg-emerald-50 border border-emerald-200 px-3.5 py-2.5 text-xs text-[#064E3B]">
                {recurringPreview.length === 0 ? (
                  <span>Pilih minimal 1 hari di atas untuk membuat tanggal otomatis.</span>
                ) : (
                  <span>
                    Siap membuat <strong className="tabular-nums">{recurringPreview.length} tanggal</strong>:{' '}
                    {recurringPreview
                      .slice(0, 5)
                      .map((s) => formatShortDateId(s.date))
                      .join(', ')}
                    {recurringPreview.length > 5 ? `, +${recurringPreview.length - 5} lainnya` : ''}.
                  </span>
                )}
              </div>
            )}

            <div className="flex items-center justify-end gap-3 pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setAddModalOpen(false)}
                className="px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100 rounded-lg"
              >
                Batal
              </button>
              <button
                type="submit"
                disabled={scheduleMode === 'recurring' && recurringPreview.length === 0}
                className="px-5 py-2 text-sm font-semibold text-white bg-[#0F766E] hover:bg-[#115E59] disabled:opacity-50 rounded-lg"
              >
                {scheduleMode === 'recurring'
                  ? `Buat ${recurringPreview.length} Jadwal`
                  : 'Simpan Jadwal'}
              </button>
            </div>
          </form>
        </Modal>
      )}

      {/* Modal Tambah PR (Admin) */}
      {isAdmin && (
        <Modal
          open={addHwModalOpen}
          onClose={() => setAddHwModalOpen(false)}
          title="Tambah Tugas / PR Mandiri"
          subtitle={`Tugas untuk ${student.name} agar dapat dipantau siswa & orang tua`}
        >
          <form onSubmit={handleCreateHomework} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">
                Judul Tugas / PR <span className="text-rose-600">*</span>
              </label>
              <input
                type="text"
                required
                value={hwTitle}
                onChange={(e) => setHwTitle(e.target.value)}
                placeholder="Contoh: Latihan 5 Soal Pythagoras"
                className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">
                Instruksi / Halaman Buku
              </label>
              <textarea
                rows={3}
                value={hwDesc}
                onChange={(e) => setHwDesc(e.target.value)}
                placeholder="Tuliskan petunjuk pengerjaan untuk siswa..."
                className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">
                Tenggat Tanggal
              </label>
              <input
                type="date"
                value={hwDueDate}
                onChange={(e) => setHwDueDate(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm font-mono text-slate-900"
              />
            </div>

            <div className="flex items-center justify-end gap-3 pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setAddHwModalOpen(false)}
                className="px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100 rounded-lg"
              >
                Batal
              </button>
              <button
                type="submit"
                className="px-5 py-2 text-sm font-semibold text-white bg-amber-500 hover:bg-amber-600 rounded-lg"
              >
                Simpan Tugas PR
              </button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}
