import { useCallback, useEffect, useRef, useState } from 'react';
import { onAuthStateChanged, User } from 'firebase/auth';
import { MotionConfig, motion } from 'motion/react';
import { Sparkles, UserPlus, Database } from 'lucide-react';
import { BOOTSTRAPPED_ADMIN_EMAIL, auth, signOutFirebase } from './firebase';
import { DEFAULT_BRAND_PROFILE, SEED_DATA } from './data/seedData';
import {
  AuthSession,
  BrandProfile,
  HomeworkItem,
  JournalEntry,
  JournalPrefill,
  LessonPlanTopic,
  MonthlyEvaluation,
  NavTab,
  ParentMessage,
  ScheduleItem,
  ScheduleStatus,
  StudentProfile,
  TutorPaymentInfo,
  TutoringAppData,
} from './types/tutoring';
import {
  checkIsUserAdmin,
  createHomeworkInFirestore,
  createJournalInFirestore,
  createParentMessageInFirestore,
  createStudentInFirestore,
  deleteHomeworkInFirestore,
  deleteJournalInFirestore,
  deleteLessonPlanInFirestore,
  deleteParentMessageInFirestore,
  deleteScheduleInFirestore,
  deleteStudentInFirestore,
  fetchPublicBrandProfile,
  loadAdminWorkspace,
  loadStudentWorkspaceByEmail,
  markParentMessageReadInFirestore,
  markSchedulesPaidBatchInFirestore,
  saveAdminSettingsToFirestore,
  saveBrandProfileToFirestore,
  saveEvaluationInFirestore,
  saveLessonPlanInFirestore,
  saveScheduleInFirestore,
  saveSchedulesBatchInFirestore,
  seedSampleDataToFirestore,
  syncFullWorkspaceToFirestore,
  toggleHomeworkCompletedInFirestore,
  updateStudentInFirestore,
} from './services/tutoringFirestore';
import { generateId, getTodayDateStr } from './utils/helpers';
import { playGentleChime } from './utils/celebration';
import { ErrorBoundary } from './components/ui/ErrorBoundary';
import { LoginPortal } from './components/auth/LoginPortal';
import { AppShell } from './components/layout/AppShell';
import { DashboardJadwalView } from './components/views/DashboardJadwalView';
import { LessonPlanView } from './components/views/LessonPlanView';
import { JurnalLesView } from './components/views/JurnalLesView';
import { PapanTulisView } from './components/views/PapanTulisView';
import { GameBelajarView } from './components/views/GameBelajarView';
import { RaportEvaluasiView } from './components/views/RaportEvaluasiView';
import { PembiayaanRekapView } from './components/views/PembiayaanRekapView';
import { PengaturanAdminView } from './components/views/PengaturanAdminView';
import { AddStudentModal, AddStudentPrefill } from './components/modals/AddStudentModal';
import { ResetConfirmModal } from './components/modals/ResetConfirmModal';
import { WelcomePopupModal } from './components/modals/WelcomePopupModal';
import { CelebrationBurst } from './components/ui/CelebrationBurst';
import { ToastContainer, ToastItem, ToastType } from './components/ui/ToastContainer';

function createEmptyWorkspace(brandProfile: BrandProfile): TutoringAppData {
  return {
    version: 3,
    activeStudentId: '',
    adminEmail: BOOTSTRAPPED_ADMIN_EMAIL,
    brandProfile,
    tutorPayment: { ...SEED_DATA.tutorPayment },
    students: [],
  };
}

function TutoringAppContent() {
  const [authReady, setAuthReady] = useState(false);
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [session, setSession] = useState<AuthSession | null>(null);
  const [unlinkedUser, setUnlinkedUser] = useState<{
    email: string;
    displayName: string;
  } | null>(null);
  const [authError, setAuthError] = useState('');
  const [fatalError, setFatalError] = useState<Error | null>(null);

  const [publicBrand, setPublicBrand] = useState<BrandProfile>(DEFAULT_BRAND_PROFILE);
  const [appData, setAppData] = useState<TutoringAppData>(() =>
    createEmptyWorkspace(DEFAULT_BRAND_PROFILE)
  );
  const [loadingWorkspace, setLoadingWorkspace] = useState(false);
  const [seedingSample, setSeedingSample] = useState(false);

  const [activeTab, setActiveTab] = useState<NavTab>('dashboard');
  const [selectedMonthKey, setSelectedMonthKey] = useState<string>('2026-12');
  const [journalPrefill, setJournalPrefill] = useState<JournalPrefill | null>(null);

  const [addStudentOpen, setAddStudentOpen] = useState(false);
  const [addStudentPrefill, setAddStudentPrefill] = useState<AddStudentPrefill | null>(null);
  const [resetConfirmOpen, setResetConfirmOpen] = useState(false);
  const [welcomeOpen, setWelcomeOpen] = useState(false);
  const shownWelcomeUidRef = useRef<string | null>(null);
  const [celebrationKey, setCelebrationKey] = useState(0);
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  if (fatalError) {
    throw fatalError;
  }

  const notify = useCallback((message: string, type: ToastType = 'success') => {
    const id = generateId('toast');
    setToasts((prev) => [...prev, { id, message, type }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3400);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const triggerCelebration = useCallback((kind: 'success' | 'milestone' = 'success') => {
    setCelebrationKey((k) => k + 1);
    playGentleChime(kind);
  }, []);

  // Load public branding for LoginPortal
  useEffect(() => {
    let active = true;
    fetchPublicBrandProfile()
      .then((brand) => {
        if (active) {
          setPublicBrand(brand);
        }
      })
      .catch(() => {
        // Keep DEFAULT_BRAND_PROFILE when offline or uninitialized
      });
    return () => {
      active = false;
    };
  }, []);

  // Subscribe to Firebase Authentication state
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setAuthError('');
      setUnlinkedUser(null);

      if (!user) {
        shownWelcomeUidRef.current = null;
        setWelcomeOpen(false);
        setFirebaseUser(null);
        setSession(null);
        setAppData(createEmptyWorkspace(publicBrand));
        setAuthReady(true);
        return;
      }

      if (!user.email || !user.emailVerified) {
        setAuthError(
          'Akun Google Anda belum terverifikasi email-nya. Gunakan akun Google dengan email aktif.'
        );
        await signOutFirebase().catch(() => {});
        setFirebaseUser(null);
        setSession(null);
        setAuthReady(true);
        return;
      }

      setFirebaseUser(user);
      setLoadingWorkspace(true);

      try {
        const isAdmin = await checkIsUserAdmin(user.uid, user.email, user.emailVerified);

        if (isAdmin) {
          const workspace = await loadAdminWorkspace();
          setPublicBrand(workspace.brandProfile || DEFAULT_BRAND_PROFILE);
          setAppData(workspace);
          setSession({
            uid: user.uid,
            email: user.email,
            role: 'admin',
            username: user.email,
            displayName: user.displayName || 'Admin Guru',
          });
          if (shownWelcomeUidRef.current !== user.uid) {
            shownWelcomeUidRef.current = user.uid;
            setWelcomeOpen(true);
          }
        } else {
          const studentWorkspace = await loadStudentWorkspaceByEmail(user.email);
          if (!studentWorkspace || studentWorkspace.students.length === 0) {
            setSession(null);
            setUnlinkedUser({
              email: user.email,
              displayName: user.displayName || 'Orang Tua / Siswa',
            });
          } else {
            const firstStudent = studentWorkspace.students[0];
            setPublicBrand(studentWorkspace.brandProfile || DEFAULT_BRAND_PROFILE);
            setAppData(studentWorkspace);
            setSession({
              uid: user.uid,
              email: user.email,
              role: 'student',
              username: firstStudent.name,
              displayName: firstStudent.name,
              studentId: firstStudent.id,
            });
            if (shownWelcomeUidRef.current !== user.uid) {
              shownWelcomeUidRef.current = user.uid;
              setWelcomeOpen(true);
            }
          }
        }
      } catch (err) {
        setFatalError(err instanceof Error ? err : new Error(String(err)));
      } finally {
        setLoadingWorkspace(false);
        setAuthReady(true);
      }
    });

    return () => unsubscribe();
  }, []);

  const handleLogout = async () => {
    shownWelcomeUidRef.current = null;
    setWelcomeOpen(false);
    await signOutFirebase();
    setSession(null);
    setUnlinkedUser(null);
    setActiveTab('dashboard');
    setJournalPrefill(null);
  };

  const activeStudent: StudentProfile | null =
    appData.students.find((s) => s.id === appData.activeStudentId) ??
    appData.students[0] ??
    null;

  const brandProfile: BrandProfile =
    appData.brandProfile || publicBrand || DEFAULT_BRAND_PROFILE;

  const isAdmin = session?.role === 'admin';

  // Ensure document title tracks brand profile
  useEffect(() => {
    document.title = `${brandProfile.brandName} — Manajemen Pembelajaran Les Privat`;
  }, [brandProfile.brandName]);

  // Guard hidden billing tab for students when hideBillingFromStudent is active
  useEffect(() => {
    if (!isAdmin && activeStudent?.hideBillingFromStudent && activeTab === 'pembiayaan') {
      setActiveTab('dashboard');
    }
  }, [isAdmin, activeStudent?.hideBillingFromStudent, activeTab]);

  const updateActiveStudentLocal = useCallback(
    (updater: (student: StudentProfile) => StudentProfile) => {
      if (!activeStudent) return;
      const targetId = activeStudent.id;
      setAppData((prev) => ({
        ...prev,
        students: prev.students.map((s) => (s.id === targetId ? updater(s) : s)),
      }));
    },
    [activeStudent?.id]
  );

  // Brand & Settings
  const handleUpdateBrandProfile = async (nextBrand: BrandProfile) => {
    if (!isAdmin) return;
    try {
      const saved = await saveBrandProfileToFirestore(nextBrand);
      setPublicBrand(saved);
      setAppData((prev) => ({
        ...prev,
        brandProfile: saved,
      }));
      notify('Identitas lembaga & halaman publik berhasil diperbarui.');
    } catch {
      notify('Gagal menyimpan identitas lembaga ke Cloud Firestore.', 'error');
    }
  };

  const handleSelectStudent = async (studentId: string) => {
    setAppData((prev) => ({ ...prev, activeStudentId: studentId }));
    setJournalPrefill(null);
    if (isAdmin) {
      try {
        await saveAdminSettingsToFirestore(appData.tutorPayment, studentId);
      } catch {
        notify('Gagal menyimpan pilihan siswa aktif.', 'error');
      }
    }
  };

  const openAddStudentEmpty = () => {
    setAddStudentPrefill(null);
    setAddStudentOpen(true);
  };

  const openAddSubjectForStudent = (st: StudentProfile) => {
    setAddStudentPrefill({
      name: st.name,
      parentEmail: st.parentEmail,
      parentName: st.parentName,
      schoolOrLevel: st.schoolOrLevel,
      sessionRate: st.sessionRate,
    });
    setAddStudentOpen(true);
  };

  const handleAddStudent = async (payload: {
    name: string;
    parentEmail: string;
    subjectLabel: string;
    parentName: string;
    schoolOrLevel: string;
    sessionRate: number;
    hideBillingFromStudent: boolean;
    initialSchedules: ScheduleItem[];
  }): Promise<boolean> => {
    if (!session || session.role !== 'admin') return false;
    try {
      const created = await createStudentInFirestore(
        session.uid,
        payload,
        appData.tutorPayment
      );
      setAppData((prev) => ({
        ...prev,
        activeStudentId: created.id,
        students: [...prev.students, created],
      }));
      if (created.schedules.length > 0) {
        notify(
          `Profil "${created.name}" & ${created.schedules.length} jadwal rutin berhasil disimpan ke Cloud.`
        );
      } else {
        notify(`Profil siswa "${created.name}" berhasil disimpan ke Cloud.`);
      }
      return true;
    } catch {
      notify('Gagal menambahkan profil siswa ke Firestore.', 'error');
      return false;
    }
  };

  const handleUpdateStudentAccount = async (
    studentId: string,
    payload: {
      name: string;
      parentEmail: string;
      subjectLabel: string;
      parentName: string;
      schoolOrLevel: string;
      sessionRate: number;
      hideBillingFromStudent: boolean;
    }
  ): Promise<boolean> => {
    if (!session || session.role !== 'admin') return false;
    const target = appData.students.find((s) => s.id === studentId);
    if (!target) return false;

    const updated: StudentProfile = {
      ...target,
      name: payload.name,
      parentEmail: payload.parentEmail.trim().toLowerCase(),
      subjectLabel: payload.subjectLabel,
      parentName: payload.parentName,
      schoolOrLevel: payload.schoolOrLevel,
      sessionRate: payload.sessionRate,
      hideBillingFromStudent: payload.hideBillingFromStudent,
    };

    try {
      await updateStudentInFirestore(updated, appData.tutorPayment);
      setAppData((prev) => ({
        ...prev,
        students: prev.students.map((s) => (s.id === studentId ? updated : s)),
      }));
      notify(`Profil & akses Gmail "${updated.name}" berhasil diperbarui.`);
      return true;
    } catch {
      notify('Gagal memperbarui profil siswa ke Firestore.', 'error');
      return false;
    }
  };

  const handleDeleteStudent = async (studentId: string) => {
    if (!session || session.role !== 'admin') return;
    const target = appData.students.find((s) => s.id === studentId);
    if (!target) return;

    const remaining = appData.students.filter((s) => s.id !== studentId);
    const nextActiveId =
      appData.activeStudentId === studentId
        ? remaining[0]?.id || ''
        : appData.activeStudentId;

    try {
      await deleteStudentInFirestore(target, nextActiveId, appData.tutorPayment);
      setAppData((prev) => ({
        ...prev,
        activeStudentId: nextActiveId,
        students: remaining,
      }));
      notify('Profil siswa dihapus dari Cloud.', 'info');
    } catch {
      notify('Gagal menghapus profil siswa.', 'error');
    }
  };

  const handleBackupJson = () => {
    const jsonString = JSON.stringify(appData, null, 2);
    const blob = new Blob([jsonString], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = `lentera-privat-backup-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(anchor);
    anchor.click();
    document.body.removeChild(anchor);
    URL.revokeObjectURL(url);
    notify('Backup data (.JSON) berhasil diunduh.');
  };

  const handleRestoreJson = (file: File) => {
    if (!session || session.role !== 'admin') return;
    const reader = new FileReader();
    reader.onload = async (event) => {
      try {
        const parsed = JSON.parse(String(event.target?.result ?? '')) as TutoringAppData;
        if (!parsed || !Array.isArray(parsed.students)) {
          throw new Error('Struktur file backup tidak valid.');
        }
        const synced = await syncFullWorkspaceToFirestore(
          session.uid,
          parsed,
          appData.students
        );
        setAppData(synced);
        setPublicBrand(synced.brandProfile || DEFAULT_BRAND_PROFILE);
        setJournalPrefill(null);
        notify('Data berhasil dipulihkan ke Cloud Firestore.');
      } catch {
        notify('Gagal memulihkan data: file JSON tidak valid atau gagal tersimpan.', 'error');
      }
    };
    reader.readAsText(file);
  };

  const handleResetSeed = async () => {
    if (!session || session.role !== 'admin') return;
    setSeedingSample(true);
    try {
      const seeded = await seedSampleDataToFirestore(
        session.uid,
        appData.students,
        brandProfile
      );
      setAppData(seeded);
      setPublicBrand(seeded.brandProfile || DEFAULT_BRAND_PROFILE);
      setJournalPrefill(null);
      setSelectedMonthKey('2026-12');
      setActiveTab('dashboard');
      notify('Data contoh awal berhasil dimuat ke Cloud Firestore.', 'info');
    } catch {
      notify('Gagal mengisi data contoh awal ke Firestore.', 'error');
    } finally {
      setSeedingSample(false);
    }
  };

  // Schedules
  const handleAddSchedule = async (item: ScheduleItem) => {
    if (!activeStudent) return;
    updateActiveStudentLocal((s) => ({
      ...s,
      schedules: [...s.schedules, item],
    }));
    try {
      await saveScheduleInFirestore(activeStudent.id, item, true);
      notify('Jadwal les baru berhasil disimpan ke Cloud.');
    } catch {
      notify('Gagal menyimpan jadwal baru ke Firestore.', 'error');
    }
  };

  const handleAddSchedulesBatch = async (items: ScheduleItem[]) => {
    if (!activeStudent || items.length === 0) return;
    updateActiveStudentLocal((s) => ({
      ...s,
      schedules: [...s.schedules, ...items],
    }));
    try {
      await saveSchedulesBatchInFirestore(activeStudent.id, items);
      notify(`${items.length} jadwal rutin berhasil dibuat di kalender.`);
    } catch {
      notify('Gagal menyimpan jadwal rutin ke Firestore.', 'error');
    }
  };

  const handleUpdateScheduleStatus = async (scheduleId: string, status: ScheduleStatus) => {
    if (!activeStudent) return;
    const target = activeStudent.schedules.find((sch) => sch.id === scheduleId);
    if (!target) return;
    const updatedItem: ScheduleItem = { ...target, status };

    updateActiveStudentLocal((s) => ({
      ...s,
      schedules: s.schedules.map((item) => (item.id === scheduleId ? updatedItem : item)),
    }));

    try {
      await saveScheduleInFirestore(activeStudent.id, updatedItem, false);
      notify(`Status jadwal diperbarui menjadi "${status}".`);
    } catch {
      notify('Gagal memperbarui status jadwal di Firestore.', 'error');
    }
  };

  const handleDeleteSchedule = async (scheduleId: string) => {
    if (!activeStudent) return;
    updateActiveStudentLocal((s) => ({
      ...s,
      schedules: s.schedules.filter((item) => item.id !== scheduleId),
    }));
    try {
      await deleteScheduleInFirestore(activeStudent.id, scheduleId);
      notify('Jadwal dihapus.', 'info');
    } catch {
      notify('Gagal menghapus jadwal dari Firestore.', 'error');
    }
  };

  const handleGoToJournalWithPrefill = (prefill: JournalPrefill) => {
    setJournalPrefill(prefill);
    setActiveTab('jurnal');
  };

  // Stickers
  const handleToggleSticker = async (stickerId: string) => {
    if (!activeStudent) return;
    const current = activeStudent.stickers || [];
    const exists = current.includes(stickerId);
    const nextStickers = exists
      ? current.filter((x) => x !== stickerId)
      : [...current, stickerId];
    const nextStudent: StudentProfile = { ...activeStudent, stickers: nextStickers };

    updateActiveStudentLocal((s) => ({ ...s, stickers: nextStickers }));
    try {
      await updateStudentInFirestore(nextStudent, appData.tutorPayment);
      notify('Stiker apresiasi siswa diperbarui.');
    } catch {
      notify('Gagal menyimpan stiker ke Firestore.', 'error');
    }
  };

  // Homework Tracker
  const handleAddHomework = async (hw: HomeworkItem) => {
    if (!activeStudent) return;
    updateActiveStudentLocal((s) => ({
      ...s,
      homeworks: [hw, ...(s.homeworks || [])],
    }));
    try {
      await createHomeworkInFirestore(activeStudent.id, hw);
      notify('Tugas PR baru berhasil ditambahkan.');
    } catch {
      notify('Gagal menyimpan tugas PR ke Firestore.', 'error');
    }
  };

  const handleToggleHomework = async (homeworkId: string) => {
    if (!session || !activeStudent) return;
    const targetHw = (activeStudent.homeworks || []).find((hw) => hw.id === homeworkId);
    if (!targetHw) return;
    const nextCompleted = !targetHw.completed;

    updateActiveStudentLocal((s) => ({
      ...s,
      homeworks: (s.homeworks || []).map((hw) =>
        hw.id === homeworkId ? { ...hw, completed: nextCompleted } : hw
      ),
    }));

    try {
      await toggleHomeworkCompletedInFirestore(activeStudent.id, homeworkId, nextCompleted);
      if (nextCompleted) {
        triggerCelebration('success');
        notify('MasyaAllah, tugas PR selesai! (+2 ⭐ Tabungan Bintang)');
      } else {
        notify('Status tugas PR diperbarui.');
      }
    } catch {
      notify('Gagal menyimpan status PR ke Firestore.', 'error');
    }
  };

  const handleDeleteHomework = async (homeworkId: string) => {
    if (!activeStudent) return;
    updateActiveStudentLocal((s) => ({
      ...s,
      homeworks: (s.homeworks || []).filter((hw) => hw.id !== homeworkId),
    }));
    try {
      await deleteHomeworkInFirestore(activeStudent.id, homeworkId);
      notify('Tugas PR dihapus.', 'info');
    } catch {
      notify('Gagal menghapus tugas PR.', 'error');
    }
  };

  // Lesson Plans
  const handleAddLessonPlan = async (plan: LessonPlanTopic) => {
    if (!activeStudent) return;
    updateActiveStudentLocal((s) => ({
      ...s,
      lessonPlans: [...s.lessonPlans, plan],
    }));
    try {
      await saveLessonPlanInFirestore(activeStudent.id, plan, true);
      notify('Topik Lesson Plan baru berhasil ditambahkan.');
    } catch {
      notify('Gagal menyimpan topik silabus ke Firestore.', 'error');
    }
  };

  const handleToggleIndicator = async (planId: string, indicatorId: string) => {
    if (!activeStudent) return;
    const targetPlan = activeStudent.lessonPlans.find((p) => p.id === planId);
    if (!targetPlan) return;

    const nextPlan: LessonPlanTopic = {
      ...targetPlan,
      indicators: targetPlan.indicators.map((ind) =>
        ind.id === indicatorId ? { ...ind, completed: !ind.completed } : ind
      ),
    };

    updateActiveStudentLocal((s) => ({
      ...s,
      lessonPlans: s.lessonPlans.map((plan) => (plan.id === planId ? nextPlan : plan)),
    }));

    try {
      await saveLessonPlanInFirestore(activeStudent.id, nextPlan, false);
    } catch {
      notify('Gagal memperbarui indikator capaian di Firestore.', 'error');
    }
  };

  const handleAddIndicator = async (planId: string, text: string) => {
    if (!activeStudent) return;
    const targetPlan = activeStudent.lessonPlans.find((p) => p.id === planId);
    if (!targetPlan) return;

    const nextPlan: LessonPlanTopic = {
      ...targetPlan,
      indicators: [
        ...targetPlan.indicators,
        { id: generateId('ind'), text, completed: false },
      ],
    };

    updateActiveStudentLocal((s) => ({
      ...s,
      lessonPlans: s.lessonPlans.map((plan) => (plan.id === planId ? nextPlan : plan)),
    }));

    try {
      await saveLessonPlanInFirestore(activeStudent.id, nextPlan, false);
      notify('Indikator capaian ditambahkan.');
    } catch {
      notify('Gagal menambahkan indikator ke Firestore.', 'error');
    }
  };

  const handleDeleteIndicator = async (planId: string, indicatorId: string) => {
    if (!activeStudent) return;
    const targetPlan = activeStudent.lessonPlans.find((p) => p.id === planId);
    if (!targetPlan) return;

    const nextPlan: LessonPlanTopic = {
      ...targetPlan,
      indicators: targetPlan.indicators.filter((ind) => ind.id !== indicatorId),
    };

    updateActiveStudentLocal((s) => ({
      ...s,
      lessonPlans: s.lessonPlans.map((plan) => (plan.id === planId ? nextPlan : plan)),
    }));

    try {
      await saveLessonPlanInFirestore(activeStudent.id, nextPlan, false);
    } catch {
      notify('Gagal menghapus indikator dari Firestore.', 'error');
    }
  };

  const handleDeleteLessonPlan = async (planId: string) => {
    if (!activeStudent) return;
    updateActiveStudentLocal((s) => ({
      ...s,
      lessonPlans: s.lessonPlans.filter((plan) => plan.id !== planId),
    }));
    try {
      await deleteLessonPlanInFirestore(activeStudent.id, planId);
      notify('Topik silabus dihapus.', 'info');
    } catch {
      notify('Gagal menghapus topik silabus.', 'error');
    }
  };

  // Journals
  const handleAddJournal = async (entry: JournalEntry) => {
    if (!activeStudent) return;
    updateActiveStudentLocal((s) => ({
      ...s,
      journals: [entry, ...s.journals],
    }));
    try {
      await createJournalInFirestore(activeStudent.id, entry);
      notify('Jurnal pertemuan berhasil disimpan ke Cloud.');
    } catch {
      notify('Gagal menyimpan jurnal pertemuan ke Firestore.', 'error');
    }
  };

  const handleDeleteJournal = async (journalId: string) => {
    if (!activeStudent) return;
    updateActiveStudentLocal((s) => ({
      ...s,
      journals: s.journals.filter((j) => j.id !== journalId),
    }));
    try {
      await deleteJournalInFirestore(activeStudent.id, journalId);
      notify('Catatan jurnal dihapus.', 'info');
    } catch {
      notify('Gagal menghapus jurnal dari Firestore.', 'error');
    }
  };

  // Evaluations
  const handleSaveEvaluation = async (evaluation: MonthlyEvaluation) => {
    if (!activeStudent) return;
    updateActiveStudentLocal((s) => ({
      ...s,
      evaluations: {
        ...s.evaluations,
        [evaluation.monthKey]: evaluation,
      },
    }));
    try {
      await saveEvaluationInFirestore(activeStudent.id, evaluation);
      notify('Evaluasi bulanan berhasil disimpan.');
    } catch {
      notify('Gagal menyimpan evaluasi bulanan ke Firestore.', 'error');
    }
  };

  // Billing
  const handleUpdateBillingSettings = async (
    sessionRate: number,
    paymentInfo: TutorPaymentInfo
  ) => {
    if (!activeStudent) return;
    const nextStudent: StudentProfile = { ...activeStudent, sessionRate };
    const allIds = appData.students.map((s) => s.id);

    setAppData((prev) => ({
      ...prev,
      tutorPayment: paymentInfo,
      students: prev.students.map((s) => (s.id === activeStudent.id ? nextStudent : s)),
    }));

    try {
      await Promise.all([
        updateStudentInFirestore(nextStudent, paymentInfo),
        saveAdminSettingsToFirestore(paymentInfo, activeStudent.id, allIds),
      ]);
      notify('Pengaturan tarif & rekening pembayaran berhasil disimpan.');
    } catch {
      notify('Gagal menyimpan pengaturan pembayaran ke Firestore.', 'error');
    }
  };

  const handleToggleSessionPaid = async (scheduleId: string) => {
    if (!activeStudent) return;
    const target = activeStudent.schedules.find((sch) => sch.id === scheduleId);
    if (!target) return;
    const updatedItem: ScheduleItem = { ...target, paid: !target.paid };

    updateActiveStudentLocal((s) => ({
      ...s,
      schedules: s.schedules.map((sch) => (sch.id === scheduleId ? updatedItem : sch)),
    }));

    try {
      await saveScheduleInFirestore(activeStudent.id, updatedItem, false);
    } catch {
      notify('Gagal memperbarui status pembayaran sesi.', 'error');
    }
  };

  const handleMarkSessionsPaidBatch = async (
    studentId: string,
    scheduleIds: string[],
    paid: boolean
  ) => {
    const targetStudent = appData.students.find((s) => s.id === studentId);
    if (!targetStudent || scheduleIds.length === 0) return;
    const idSet = new Set(scheduleIds);
    const updatedSchedules = targetStudent.schedules.map((sch) =>
      idSet.has(sch.id) ? { ...sch, paid } : sch
    );
    const changedItems = updatedSchedules.filter((sch) => idSet.has(sch.id));

    setAppData((prev) => ({
      ...prev,
      students: prev.students.map((s) =>
        s.id === studentId ? { ...s, schedules: updatedSchedules } : s
      ),
    }));

    try {
      await markSchedulesPaidBatchInFirestore(studentId, changedItems);
      notify(
        `${changedItems.length} pertemuan ditandai ${paid ? 'Lunas' : 'Belum Lunas'}.`
      );
    } catch {
      notify('Gagal memperbarui status pembayaran massal.', 'error');
    }
  };

  // Parent <-> Tutor Messages
  const handleSendParentMessage = async (messageText: string) => {
    if (!session || !activeStudent) return;
    const newMsg: ParentMessage = {
      id: generateId('msg'),
      senderName:
        session.role === 'admin'
          ? appData.tutorPayment.tutorName || session.displayName
          : activeStudent.parentName || session.displayName,
      senderRole: session.role,
      authorUid: session.uid,
      message: messageText.trim(),
      isRead: session.role === 'admin',
      createdAt: new Date().toISOString(),
    };

    updateActiveStudentLocal((s) => ({
      ...s,
      parentMessages: [newMsg, ...(s.parentMessages || [])],
    }));

    try {
      await createParentMessageInFirestore(activeStudent.id, newMsg);
      notify('Pesan berhasil dikirim.');
    } catch {
      updateActiveStudentLocal((s) => ({
        ...s,
        parentMessages: (s.parentMessages || []).filter((m) => m.id !== newMsg.id),
      }));
      notify('Gagal mengirim pesan ke Cloud Firestore.', 'error');
    }
  };

  const handleMarkParentMessageRead = async (messageId: string) => {
    if (!session || session.role !== 'admin' || !activeStudent) return;
    updateActiveStudentLocal((s) => ({
      ...s,
      parentMessages: (s.parentMessages || []).map((m) =>
        m.id === messageId ? { ...m, isRead: true } : m
      ),
    }));
    try {
      await markParentMessageReadInFirestore(activeStudent.id, messageId);
    } catch {
      notify('Gagal menandai pesan sudah dibaca.', 'error');
    }
  };

  const handleDeleteParentMessage = async (messageId: string) => {
    if (!session || !activeStudent) return;
    const prevMessages = activeStudent.parentMessages || [];
    updateActiveStudentLocal((s) => ({
      ...s,
      parentMessages: (s.parentMessages || []).filter((m) => m.id !== messageId),
    }));
    try {
      await deleteParentMessageInFirestore(activeStudent.id, messageId);
      notify('Pesan dihapus.', 'info');
    } catch {
      updateActiveStudentLocal((s) => ({ ...s, parentMessages: prevMessages }));
      notify('Gagal menghapus pesan.', 'error');
    }
  };

  // Attach whiteboard snapshot into a new journal draft
  const handleAttachWhiteboardToJournal = (
    compressedDataUrl: string,
    topicTitle: string
  ) => {
    if (!activeStudent) return;
    setJournalPrefill({
      date: getTodayDateStr(),
      time: '16:00 - 17:30',
      topic: topicTitle || `Latihan Materi ${activeStudent.subjectLabel}`,
      photoDataUrl: compressedDataUrl,
    });
    setActiveTab('jurnal');
    notify('Coretan papan tulis dilampirkan ke form Jurnal Les.');
  };

  if (!authReady || (firebaseUser && loadingWorkspace)) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6 bg-[#EEF6F3]">
        <div className="text-sm font-medium text-[#0F766E]">
          Menyiapkan Portal Belajar Cloud...
        </div>
      </div>
    );
  }

  if (!session) {
    return (
      <MotionConfig reducedMotion="user">
        <LoginPortal
          brandProfile={publicBrand}
          unlinkedUser={unlinkedUser}
          authError={authError}
        />
        <ToastContainer toasts={toasts} onDismiss={dismissToast} />
      </MotionConfig>
    );
  }

  return (
    <MotionConfig reducedMotion="user">
      <AppShell
        session={session}
        brandName={brandProfile.brandName}
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        students={appData.students}
        activeStudent={activeStudent}
        onSelectStudent={handleSelectStudent}
        onOpenAddStudent={openAddStudentEmpty}
        onBackupJson={handleBackupJson}
        onRestoreJson={handleRestoreJson}
        onOpenResetConfirm={() => setResetConfirmOpen(true)}
        onLogout={handleLogout}
      >
        <motion.div
          key={`${activeTab}-${activeStudent?.id || 'empty'}`}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
        >
          {!activeStudent ? (
            isAdmin && activeTab === 'pengaturan' ? (
              <PengaturanAdminView
                adminEmail={session.email || BOOTSTRAPPED_ADMIN_EMAIL}
                brandProfile={brandProfile}
                students={appData.students}
                onOpenAddStudent={openAddStudentEmpty}
                onOpenAddSubjectForStudent={openAddSubjectForStudent}
                onUpdateBrandProfile={handleUpdateBrandProfile}
                onUpdateStudentAccount={handleUpdateStudentAccount}
                onDeleteStudent={handleDeleteStudent}
                onBackupJson={handleBackupJson}
                onRestoreJson={handleRestoreJson}
                onOpenResetConfirm={() => setResetConfirmOpen(true)}
              />
            ) : (
              <div className="rounded-3xl bg-white border border-emerald-200 shadow-sm p-8 sm:p-10 text-center max-w-2xl mx-auto mt-6 space-y-5">
                <div className="w-14 h-14 rounded-2xl bg-emerald-100 text-[#0F766E] flex items-center justify-center mx-auto">
                  <Sparkles className="w-7 h-7" />
                </div>
                <div className="space-y-2">
                  <h1 className="text-2xl font-bold text-slate-900">
                    Selamat Datang di {brandProfile.brandName} Cloud
                  </h1>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    Database Cloud Firestore Anda sudah aktif dan aman. Silakan tambahkan siswa pertama Anda atau muat data contoh awal (Ahmad Fauzan &amp; Nayla Putri) untuk langsung mencoba semua fitur.
                  </p>
                </div>
                <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
                  <button
                    type="button"
                    onClick={openAddStudentEmpty}
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-gradient-to-r from-[#0F766E] to-[#0D9488] hover:from-[#115E59] hover:to-[#0F766E] text-white text-sm font-bold shadow-sm transition-all"
                  >
                    <UserPlus className="w-4 h-4" />
                    <span>+ Tambah Siswa Pertama</span>
                  </button>
                  <button
                    type="button"
                    disabled={seedingSample}
                    onClick={handleResetSeed}
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl border border-amber-300 bg-amber-50 hover:bg-amber-100 text-amber-900 text-sm font-bold transition-colors disabled:opacity-60"
                  >
                    <Database className="w-4 h-4 text-amber-600" />
                    <span>
                      {seedingSample ? 'Mengisi Data Contoh...' : 'Isi Data Contoh Awal'}
                    </span>
                  </button>
                </div>
              </div>
            )
          ) : (
            <>
              {activeTab === 'dashboard' && (
                <DashboardJadwalView
                  role={session.role}
                  currentUid={session.uid}
                  student={activeStudent}
                  allStudents={appData.students}
                  selectedMonthKey={selectedMonthKey}
                  onChangeMonthKey={setSelectedMonthKey}
                  onAddSchedule={handleAddSchedule}
                  onAddSchedulesBatch={handleAddSchedulesBatch}
                  onUpdateScheduleStatus={handleUpdateScheduleStatus}
                  onDeleteSchedule={handleDeleteSchedule}
                  onGoToJournalWithPrefill={handleGoToJournalWithPrefill}
                  onAddHomework={handleAddHomework}
                  onToggleHomework={handleToggleHomework}
                  onDeleteHomework={handleDeleteHomework}
                  onToggleSticker={handleToggleSticker}
                  onSendParentMessage={handleSendParentMessage}
                  onMarkParentMessageRead={handleMarkParentMessageRead}
                  onDeleteParentMessage={handleDeleteParentMessage}
                  onNavigateTab={(tab) => setActiveTab(tab)}
                  onNotify={notify}
                />
              )}

              {activeTab === 'lesson-plan' && (
                <LessonPlanView
                  role={session.role}
                  student={activeStudent}
                  onAddLessonPlan={handleAddLessonPlan}
                  onToggleIndicator={handleToggleIndicator}
                  onAddIndicator={handleAddIndicator}
                  onDeleteIndicator={handleDeleteIndicator}
                  onDeleteLessonPlan={handleDeleteLessonPlan}
                  onCelebrate={triggerCelebration}
                />
              )}

              {activeTab === 'jurnal' && (
                <JurnalLesView
                  role={session.role}
                  student={activeStudent}
                  tutorName={appData.tutorPayment.tutorName}
                  prefill={journalPrefill}
                  onClearPrefill={() => setJournalPrefill(null)}
                  onAddJournal={handleAddJournal}
                  onDeleteJournal={handleDeleteJournal}
                  onNotify={notify}
                />
              )}

              {activeTab === 'papan-tulis' && (
                <PapanTulisView
                  role={session.role}
                  student={activeStudent}
                  onAttachToNewJournal={isAdmin ? handleAttachWhiteboardToJournal : undefined}
                  onNotify={notify}
                />
              )}

              {activeTab === 'game-belajar' && (
                <GameBelajarView
                  subjectLabel={activeStudent.subjectLabel}
                  onCelebrate={triggerCelebration}
                />
              )}

              {activeTab === 'raport' && (
                <RaportEvaluasiView
                  role={session.role}
                  student={activeStudent}
                  tutorName={appData.tutorPayment.tutorName}
                  brandProfile={brandProfile}
                  selectedMonthKey={selectedMonthKey}
                  onChangeMonthKey={setSelectedMonthKey}
                  onSaveEvaluation={handleSaveEvaluation}
                />
              )}

              {activeTab === 'pembiayaan' &&
                (isAdmin || !activeStudent.hideBillingFromStudent) && (
                  <PembiayaanRekapView
                    role={session.role}
                    student={activeStudent}
                    allStudents={appData.students}
                    tutorPayment={appData.tutorPayment}
                    selectedMonthKey={selectedMonthKey}
                    onChangeMonthKey={setSelectedMonthKey}
                    onSelectStudent={handleSelectStudent}
                    onUpdateBillingSettings={handleUpdateBillingSettings}
                    onToggleSessionPaid={handleToggleSessionPaid}
                    onMarkSessionsPaidBatch={handleMarkSessionsPaidBatch}
                    onNotify={notify}
                  />
                )}

              {activeTab === 'pengaturan' && isAdmin && (
                <PengaturanAdminView
                  adminEmail={session.email || BOOTSTRAPPED_ADMIN_EMAIL}
                  brandProfile={brandProfile}
                  students={appData.students}
                  onOpenAddStudent={openAddStudentEmpty}
                  onOpenAddSubjectForStudent={openAddSubjectForStudent}
                  onUpdateBrandProfile={handleUpdateBrandProfile}
                  onUpdateStudentAccount={handleUpdateStudentAccount}
                  onDeleteStudent={handleDeleteStudent}
                  onBackupJson={handleBackupJson}
                  onRestoreJson={handleRestoreJson}
                  onOpenResetConfirm={() => setResetConfirmOpen(true)}
                />
              )}
            </>
          )}
        </motion.div>
      </AppShell>

      {isAdmin && (
        <>
          <AddStudentModal
            open={addStudentOpen}
            prefill={addStudentPrefill}
            onClose={() => {
              setAddStudentOpen(false);
              setAddStudentPrefill(null);
            }}
            onAdd={handleAddStudent}
          />

          <ResetConfirmModal
            open={resetConfirmOpen}
            onClose={() => setResetConfirmOpen(false)}
            onConfirm={handleResetSeed}
          />
        </>
      )}

      <WelcomePopupModal
        open={welcomeOpen}
        role={session.role}
        displayName={session.displayName}
        brandName={brandProfile.brandName}
        activeStudent={activeStudent}
        allStudents={appData.students}
        onClose={() => setWelcomeOpen(false)}
      />

      <CelebrationBurst burstKey={celebrationKey} />
      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </MotionConfig>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <TutoringAppContent />
    </ErrorBoundary>
  );
}
