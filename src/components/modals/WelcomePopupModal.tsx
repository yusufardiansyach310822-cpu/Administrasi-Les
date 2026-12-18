import { useMemo } from 'react';
import {
  Sparkles,
  CalendarClock,
  ClipboardList,
  Star,
  MessageSquareHeart,
  ArrowRight,
  X,
} from 'lucide-react';
import { StudentProfile, UserRole } from '../../types/tutoring';
import { calculateStudentStars, formatDateId } from '../../utils/helpers';

interface WelcomePopupModalProps {
  open: boolean;
  role: UserRole;
  displayName: string;
  brandName: string;
  activeStudent: StudentProfile | null;
  allStudents: StudentProfile[];
  onClose: () => void;
}

function getTimeGreeting(): string {
  const hour = new Date().getHours();
  if (hour >= 4 && hour < 11) return 'Selamat Pagi';
  if (hour >= 11 && hour < 15) return 'Selamat Siang';
  if (hour >= 15 && hour < 18) return 'Selamat Sore';
  return 'Selamat Malam';
}

export function WelcomePopupModal({
  open,
  role,
  displayName,
  brandName,
  activeStudent,
  allStudents,
  onClose,
}: WelcomePopupModalProps) {
  const isAdmin = role === 'admin';
  const greeting = getTimeGreeting();

  const summary = useMemo(() => {
    if (isAdmin) {
      let upcomingCount = 0;
      let unreadMsgs = 0;
      for (const st of allStudents) {
        upcomingCount += st.schedules.filter((s) => s.status === 'Terjadwal').length;
        unreadMsgs += (st.parentMessages || []).filter(
          (m) => m.senderRole === 'student' && !m.isRead
        ).length;
      }
      return { upcomingCount, unreadMsgs };
    }

    const nextSch = activeStudent?.schedules
      .filter((s) => s.status === 'Terjadwal')
      .slice()
      .sort((a, b) => a.date.localeCompare(b.date) || a.startTime.localeCompare(b.startTime))[0];

    const pendingHw = (activeStudent?.homeworks || []).filter((h) => !h.completed).length;
    const starInfo = activeStudent ? calculateStudentStars(activeStudent) : null;

    return { nextSch, pendingHw, starInfo };
  }, [isAdmin, allStudents, activeStudent]);

  if (!open) return null;

  const shortName = isAdmin
    ? displayName.split(' ').slice(0, 2).join(' ') || 'Guru'
    : activeStudent?.name || displayName;

  return (
    <div
      className="no-print fixed inset-0 z-[60] bg-slate-950/50 backdrop-blur-[2px] flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Sapaan Selamat Datang"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-3xl bg-white border border-emerald-200 shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Warm Emerald-Amber Welcome Header */}
        <div className="bg-gradient-to-br from-[#064E3B] via-[#0F766E] to-[#0D9488] text-white p-6 relative">
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup sapaan"
            className="absolute top-4 right-4 p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white transition-colors"
          >
            <X className="w-4 h-4" />
          </button>

          <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-300 mb-2">
            <Sparkles className="w-4 h-4 shrink-0" />
            <span>
              {greeting} · {brandName}
            </span>
          </div>

          <h2 className="text-2xl font-extrabold tracking-tight text-balance">
            Ahlan wa Sahlan, {shortName}!
          </h2>
          <p className="text-sm text-emerald-50/90 mt-1.5 leading-relaxed">
            {isAdmin
              ? 'Semoga hari mengajar Anda lancar, penuh kesabaran, dan membawa keberkahan ilmu.'
              : 'Selamat datang kembali di ruang belajar privatmu. Tetap semangat menuntut ilmu hari ini!'}
          </p>
        </div>

        {/* Concise Actionable Summary */}
        <div className="p-6 space-y-4">
          {isAdmin ? (
            <div className="space-y-2.5 text-sm text-slate-700">
              <div className="flex items-center gap-3 p-3 rounded-xl bg-emerald-50 border border-emerald-100">
                <CalendarClock className="w-5 h-5 text-[#0F766E] shrink-0" />
                <div>
                  <p className="font-semibold text-slate-900 tabular-nums">
                    {allStudents.length} Siswa Aktif · {summary.upcomingCount} Jadwal Mendatang
                  </p>
                  <p className="text-xs text-slate-600">
                    Cek kalender bulanan dan pengingat jadwal di beranda.
                  </p>
                </div>
              </div>

              {(summary.unreadMsgs ?? 0) > 0 && (
                <div className="flex items-center gap-3 p-3 rounded-xl bg-amber-50 border border-amber-200">
                  <MessageSquareHeart className="w-5 h-5 text-amber-600 shrink-0" />
                  <p className="text-xs sm:text-sm font-medium text-amber-950 tabular-nums">
                    Ada <span className="font-bold">{summary.unreadMsgs} titip pesan baru</span> dari orang tua/siswa yang menunggu dibaca.
                  </p>
                </div>
              )}
            </div>
          ) : (
            <div className="space-y-2.5 text-sm text-slate-700">
              {summary.starInfo && (
                <div className="flex items-center justify-between gap-3 p-3 rounded-xl bg-amber-50 border border-amber-200">
                  <div className="flex items-center gap-2.5">
                    <Star className="w-5 h-5 text-amber-500 fill-amber-400 shrink-0" />
                    <div>
                      <p className="text-xs text-amber-800 font-medium">Tabungan Bintangmu</p>
                      <p className="text-sm font-bold text-slate-900">
                        {summary.starInfo.levelTitle}
                      </p>
                    </div>
                  </div>
                  <span className="text-lg font-extrabold font-display text-amber-700 tabular-nums">
                    {summary.starInfo.totalStars} ⭐
                  </span>
                </div>
              )}

              <div className="flex items-start gap-3 p-3 rounded-xl bg-sky-50 border border-sky-100">
                <CalendarClock className="w-5 h-5 text-sky-600 shrink-0 mt-0.5" />
                <div>
                  <p className="text-xs font-semibold text-sky-900">Jadwal Terdekat</p>
                  {summary.nextSch ? (
                    <p className="text-xs sm:text-sm font-medium text-slate-800 mt-0.5">
                      {formatDateId(summary.nextSch.date, false)} · {summary.nextSch.startTime} WIB —{' '}
                      <span className="font-semibold">{summary.nextSch.topic}</span>
                    </p>
                  ) : (
                    <p className="text-xs text-slate-600 mt-0.5">
                      Belum ada jadwal mendatang yang tercatat.
                    </p>
                  )}
                </div>
              </div>

              {(summary.pendingHw ?? 0) > 0 && (
                <div className="flex items-center gap-3 p-3 rounded-xl bg-emerald-50 border border-emerald-100">
                  <ClipboardList className="w-5 h-5 text-[#0F766E] shrink-0" />
                  <p className="text-xs sm:text-sm font-medium text-emerald-950 tabular-nums">
                    Ada <span className="font-bold">{summary.pendingHw} tugas PR</span> yang bisa dikerjakan (+2 ⭐ per tugas selesai).
                  </p>
                </div>
              )}

              {allStudents.length > 1 && (
                <p className="text-xs text-slate-500 text-center pt-1">
                  Akun ini terhubung dengan <strong className="text-slate-700">{allStudents.length} mata pelajaran</strong> — gunakan pilihan di bagian atas untuk berganti mapel.
                </p>
              )}
            </div>
          )}

          <button
            type="button"
            onClick={onClose}
            className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-gradient-to-r from-[#0F766E] to-[#0D9488] hover:from-[#115E59] hover:to-[#0F766E] text-white text-sm font-bold shadow-sm transition-all"
          >
            <span>{isAdmin ? 'Buka Ruang Mengajar' : 'Mulai Belajar'}</span>
            <ArrowRight className="w-4 h-4 shrink-0" />
          </button>
        </div>
      </div>
    </div>
  );
}
