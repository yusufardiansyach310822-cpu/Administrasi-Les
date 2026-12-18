import React, { useRef, useState } from 'react';
import {
  LayoutDashboard,
  BookCheck,
  NotebookPen,
  FileBarChart2,
  Wallet,
  Settings,
  UserPlus,
  Download,
  Upload,
  RotateCcw,
  GraduationCap,
  ChevronDown,
  Database,
  LogOut,
  ShieldCheck,
  UserCheck,
  PenTool,
  Gamepad2,
  Menu,
  X,
} from 'lucide-react';
import { AuthSession, NavTab, StudentProfile } from '../../types/tutoring';
import { Modal } from '../ui/Modal';

interface AppShellProps {
  session: AuthSession;
  brandName?: string;
  activeTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
  students: StudentProfile[];
  activeStudent?: StudentProfile | null;
  onSelectStudent: (studentId: string) => void;
  onOpenAddStudent: () => void;
  onBackupJson: () => void;
  onRestoreJson: (file: File) => void;
  onOpenResetConfirm: () => void;
  onLogout: () => void;
  children: React.ReactNode;
}

interface NavDef {
  id: NavTab;
  label: string;
  shortLabel: string;
  icon: React.ComponentType<{ className?: string }>;
}

const ADMIN_NAV_ITEMS: NavDef[] = [
  { id: 'dashboard', label: 'Beranda & Kalender', shortLabel: 'Beranda', icon: LayoutDashboard },
  { id: 'lesson-plan', label: 'Lesson Plan & Silabus', shortLabel: 'Silabus', icon: BookCheck },
  { id: 'jurnal', label: 'Jurnal & Latihan Soal', shortLabel: 'Jurnal', icon: NotebookPen },
  { id: 'papan-tulis', label: 'Papan Tulis & PDF', shortLabel: 'Papan', icon: PenTool },
  { id: 'game-belajar', label: 'Game Belajar', shortLabel: 'Game', icon: Gamepad2 },
  { id: 'raport', label: 'Raport & Evaluasi', shortLabel: 'Raport', icon: FileBarChart2 },
  { id: 'pembiayaan', label: 'Pembiayaan & Rekap', shortLabel: 'Biaya', icon: Wallet },
  { id: 'pengaturan', label: 'Pengaturan & Akun', shortLabel: 'Admin', icon: Settings },
];

const STUDENT_NAV_ITEMS: NavDef[] = [
  { id: 'dashboard', label: 'Beranda & Kalender', shortLabel: 'Beranda', icon: LayoutDashboard },
  { id: 'lesson-plan', label: 'Target Silabus', shortLabel: 'Silabus', icon: BookCheck },
  { id: 'jurnal', label: 'Materi & Latihan Soal', shortLabel: 'Materi', icon: NotebookPen },
  { id: 'papan-tulis', label: 'Papan Tulis', shortLabel: 'Papan', icon: PenTool },
  { id: 'game-belajar', label: 'Game Belajar', shortLabel: 'Game', icon: Gamepad2 },
  { id: 'raport', label: 'Raport Bulanan', shortLabel: 'Raport', icon: FileBarChart2 },
  { id: 'pembiayaan', label: 'Info Pembayaran', shortLabel: 'Tagihan', icon: Wallet },
];

export function AppShell({
  session,
  brandName = 'Lentera Privat',
  activeTab,
  onSelectTab,
  students,
  activeStudent,
  onSelectStudent,
  onOpenAddStudent,
  onBackupJson,
  onRestoreJson,
  onOpenResetConfirm,
  onLogout,
  children,
}: AppShellProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [dataMenuOpen, setDataMenuOpen] = useState(false);
  const [mobileMoreOpen, setMobileMoreOpen] = useState(false);

  const isAdmin = session.role === 'admin';
  const hideStudentBilling = !isAdmin && Boolean(activeStudent?.hideBillingFromStudent);
  const navItems = isAdmin
    ? ADMIN_NAV_ITEMS
    : hideStudentBilling
      ? STUDENT_NAV_ITEMS.filter((item) => item.id !== 'pembiayaan')
      : STUDENT_NAV_ITEMS;

  // Primary 4 tabs on mobile bottom bar + "Lainnya" drawer button
  const mobilePrimaryIds: NavTab[] = ['dashboard', 'jurnal', 'papan-tulis', 'game-belajar'];
  const mobilePrimaryItems = navItems.filter((item) => mobilePrimaryIds.includes(item.id));
  const mobileDrawerItems = navItems.filter((item) => !mobilePrimaryIds.includes(item.id));
  const isDrawerTabActive = mobileDrawerItems.some((item) => item.id === activeTab);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      onRestoreJson(file);
      e.target.value = '';
      setDataMenuOpen(false);
    }
  };

  return (
    <div className="min-h-screen text-slate-900 flex flex-col md:flex-row">
      {isAdmin && (
        <input
          ref={fileInputRef}
          type="file"
          accept="application/json,.json"
          className="hidden"
          onChange={handleFileChange}
        />
      )}

      {/* Rich Deep Emerald-Teal Desktop Sidebar */}
      <aside className="no-print hidden md:flex md:w-[268px] md:flex-col md:fixed md:inset-y-0 bg-gradient-to-b from-[#064E3B] via-[#0F766E] to-[#115E59] text-white z-30 shadow-lg">
        <div className="px-5 py-5 border-b border-white/15 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-amber-400 text-slate-950 flex items-center justify-center shrink-0 shadow-sm">
            <GraduationCap className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <span className="block font-display font-bold text-base tracking-tight text-white truncate">
              {brandName}
            </span>
            <span className="block text-xs text-emerald-100/90 truncate">
              {isAdmin ? 'Panel Admin Guru' : 'Portal Siswa & Wali'}
            </span>
          </div>
        </div>

        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto" aria-label="Menu Utama">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTab(item.id)}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all text-left whitespace-nowrap ${
                  isActive
                    ? 'bg-white text-[#064E3B] font-bold shadow-sm'
                    : 'text-emerald-50/90 hover:text-white hover:bg-white/10'
                }`}
              >
                <Icon
                  className={`w-4 h-4 shrink-0 ${
                    isActive ? 'text-amber-500' : 'text-emerald-200'
                  }`}
                />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-white/15 space-y-3 bg-black/10">
          {isAdmin && (
            <div className="space-y-2">
              <p className="text-[11px] font-semibold text-emerald-100/80 px-1">
                Cadangan Data Cloud
              </p>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={onBackupJson}
                  className="flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-lg bg-white/10 hover:bg-white/20 border border-white/15 text-xs font-medium text-white transition-colors whitespace-nowrap"
                >
                  <Download className="w-3.5 h-3.5 text-amber-300 shrink-0" />
                  <span>Backup</span>
                </button>
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-lg bg-white/10 hover:bg-white/20 border border-white/15 text-xs font-medium text-white transition-colors whitespace-nowrap"
                >
                  <Upload className="w-3.5 h-3.5 text-emerald-200 shrink-0" />
                  <span>Restore</span>
                </button>
              </div>
              <button
                type="button"
                onClick={onOpenResetConfirm}
                className="w-full flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-amber-200 hover:text-white hover:bg-white/10 transition-colors whitespace-nowrap"
              >
                <RotateCcw className="w-3.5 h-3.5 shrink-0" />
                <span>Isi / Reset Data Contoh</span>
              </button>
            </div>
          )}

          <button
            type="button"
            onClick={onLogout}
            className="w-full flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-bold transition-colors whitespace-nowrap"
          >
            <LogOut className="w-3.5 h-3.5 shrink-0" />
            <span className="truncate">Keluar ({session.displayName || session.username})</span>
          </button>
        </div>
      </aside>

      {/* Main Column */}
      <div className="flex-1 md:pl-[268px] flex flex-col min-w-0">
        {/* Top Header */}
        <header className="no-print sticky top-0 z-20 bg-white/90 backdrop-blur border-b border-emerald-100 px-4 sm:px-6 lg:px-8 py-3">
          <div className="max-w-6xl mx-auto flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 min-w-0 flex-1">
              <div className="md:hidden w-8 h-8 rounded-lg bg-gradient-to-br from-[#0F766E] to-[#0D9488] text-white flex items-center justify-center shrink-0">
                <GraduationCap className="w-4 h-4" />
              </div>

              {isAdmin || students.length > 1 ? (
                students.length > 0 && activeStudent ? (
                  <div className="relative min-w-0 flex-1 max-w-md">
                    <label htmlFor="student-switcher" className="sr-only">
                      {isAdmin ? 'Pilih Profil Siswa' : 'Pilih Mapel / Program Belajar'}
                    </label>
                    <div className="relative flex items-center">
                      <select
                        id="student-switcher"
                        value={activeStudent.id}
                        onChange={(e) => onSelectStudent(e.target.value)}
                        className="w-full appearance-none rounded-xl border border-emerald-200 bg-emerald-50/60 hover:bg-emerald-50 pl-3.5 pr-9 py-2 text-sm font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#0F766E]/25 focus:border-[#0F766E] transition-colors truncate cursor-pointer"
                      >
                        {students.map((s) => (
                          <option key={s.id} value={s.id}>
                            {s.name} — {s.subjectLabel}
                          </option>
                        ))}
                      </select>
                      <ChevronDown className="w-4 h-4 text-[#0F766E] pointer-events-none absolute right-3" />
                    </div>
                  </div>
                ) : (
                  <div className="text-sm font-semibold text-slate-700 truncate">
                    Belum ada profil siswa
                  </div>
                )
              ) : (
                <div className="min-w-0 flex items-center gap-2 text-sm">
                  <UserCheck className="w-4 h-4 text-[#0F766E] shrink-0" />
                  <span className="font-bold text-slate-900 truncate">
                    {activeStudent?.name || session.displayName}
                  </span>
                  {activeStudent?.subjectLabel && (
                    <>
                      <span aria-hidden="true" className="text-slate-300 hidden sm:inline">·</span>
                      <span className="text-slate-600 truncate hidden sm:inline">
                        {activeStudent.subjectLabel}
                      </span>
                    </>
                  )}
                </div>
              )}
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <span className="hidden sm:inline-flex items-center gap-1.5 text-xs font-semibold text-[#0F766E] px-2.5 py-1.5 rounded-lg bg-emerald-50 border border-emerald-200/70">
                <ShieldCheck className="w-3.5 h-3.5 text-amber-500" />
                <span>{isAdmin ? 'Admin Guru' : 'Akun Siswa'}</span>
              </span>

              {isAdmin && (
                <>
                  <button
                    type="button"
                    onClick={onOpenAddStudent}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-gradient-to-r from-[#0F766E] to-[#0D9488] hover:from-[#115E59] hover:to-[#0F766E] text-white text-xs sm:text-sm font-semibold transition-all whitespace-nowrap shrink-0 shadow-sm"
                  >
                    <UserPlus className="w-4 h-4 shrink-0" />
                    <span className="hidden sm:inline">Tambah Siswa</span>
                    <span className="sm:hidden">Siswa</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setDataMenuOpen(true)}
                    className="lg:hidden inline-flex items-center justify-center p-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 transition-colors"
                    aria-label="Kelola Data Backup & Restore"
                  >
                    <Database className="w-4 h-4" />
                  </button>
                </>
              )}

              <button
                type="button"
                onClick={onLogout}
                className="md:hidden inline-flex items-center gap-1 px-2.5 py-2 rounded-xl border border-amber-200 bg-amber-50 text-amber-800 text-xs font-semibold"
                aria-label="Keluar"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Keluar</span>
              </button>
            </div>
          </div>
        </header>

        <main className="flex-1 px-4 sm:px-6 lg:px-8 py-6 pb-24 md:pb-10 print-container">
          <div className="max-w-6xl mx-auto print-container">{children}</div>
        </main>
      </div>

      {/* Mobile Bottom Navigation Bar (5 clean touch targets) */}
      <nav
        aria-label="Navigasi Mobile"
        className="no-print md:hidden fixed bottom-0 inset-x-0 z-30 bg-white/95 backdrop-blur border-t border-emerald-100 px-1 py-1.5 shadow-lg"
      >
        <div className="grid grid-cols-5 gap-1">
          {mobilePrimaryItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  onSelectTab(item.id);
                  setMobileMoreOpen(false);
                }}
                className={`flex flex-col items-center justify-center py-1.5 px-1 rounded-lg min-h-[44px] transition-colors ${
                  isActive
                    ? 'text-[#0F766E] bg-emerald-50 font-bold'
                    : 'text-slate-500 hover:text-slate-900'
                }`}
              >
                <Icon className="w-4 h-4 mb-0.5 shrink-0" />
                <span className="text-[10px] leading-tight truncate max-w-full">
                  {item.shortLabel}
                </span>
              </button>
            );
          })}

          <button
            type="button"
            onClick={() => setMobileMoreOpen(true)}
            className={`flex flex-col items-center justify-center py-1.5 px-1 rounded-lg min-h-[44px] transition-colors ${
              isDrawerTabActive
                ? 'text-[#0F766E] bg-emerald-50 font-bold'
                : 'text-slate-500 hover:text-slate-900'
            }`}
          >
            <Menu className="w-4 h-4 mb-0.5 shrink-0" />
            <span className="text-[10px] leading-tight truncate max-w-full">Lainnya</span>
          </button>
        </div>
      </nav>

      {/* Mobile "Lainnya" Drawer */}
      {mobileMoreOpen && (
        <div
          className="no-print md:hidden fixed inset-0 z-50 bg-slate-900/45 flex items-end"
          onClick={() => setMobileMoreOpen(false)}
        >
          <div
            className="w-full rounded-t-3xl bg-white p-5 space-y-3 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <span className="text-sm font-bold text-slate-900">Menu Lainnya</span>
              <button
                type="button"
                onClick={() => setMobileMoreOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              {mobileDrawerItems.map((item) => {
                const Icon = item.icon;
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      onSelectTab(item.id);
                      setMobileMoreOpen(false);
                    }}
                    className={`flex items-center gap-2.5 px-3.5 py-3 rounded-xl border text-xs font-semibold text-left ${
                      isActive
                        ? 'bg-emerald-50 border-emerald-300 text-[#0F766E]'
                        : 'bg-slate-50 border-slate-200 text-slate-700'
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span className="truncate">{item.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Mobile/Tablet Data Backup & Reset Modal (Admin only) */}
      {isAdmin && (
        <Modal
          open={dataMenuOpen}
          onClose={() => setDataMenuOpen(false)}
          title="Kelola Data Aplikasi"
          subtitle="Ekspor cadangan data ke file JSON, pulihkan data, atau reset ke data contoh."
          maxWidthClass="max-w-sm"
        >
          <div className="space-y-3">
            <button
              type="button"
              onClick={() => {
                onBackupJson();
                setDataMenuOpen(false);
              }}
              className="w-full flex items-center gap-3 px-4 py-3 rounded-xl border border-slate-200 hover:bg-slate-50 text-sm font-medium text-slate-800"
            >
              <Download className="w-4 h-4 text-[#0F766E]" />
              <span>Backup Data (.JSON)</span>
            </button>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="w-full flex items-center gap-3 px-4 py-3 rounded-xl border border-slate-200 hover:bg-slate-50 text-sm font-medium text-slate-800"
            >
              <Upload className="w-4 h-4 text-slate-600" />
              <span>Restore Data (.JSON)</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setDataMenuOpen(false);
                onOpenResetConfirm();
              }}
              className="w-full flex items-center gap-3 px-4 py-3 rounded-xl border border-amber-200 bg-amber-50/50 hover:bg-amber-50 text-sm font-medium text-amber-800"
            >
              <RotateCcw className="w-4 h-4 text-amber-600" />
              <span>Reset ke Data Contoh</span>
            </button>
          </div>
        </Modal>
      )}
    </div>
  );
}
