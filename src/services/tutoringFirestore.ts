import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import {
  BOOTSTRAPPED_ADMIN_EMAIL,
  OperationType,
  db,
  handleFirestoreError,
} from '../firebase';
import { DEFAULT_BRAND_PROFILE, SEED_DATA } from '../data/seedData';
import {
  AspectRating,
  BrandProfile,
  HomeworkItem,
  JournalEntry,
  LessonIndicator,
  LessonPlanTopic,
  MonthlyEvaluation,
  ParentMessage,
  PracticeExercise,
  ScheduleItem,
  ScheduleStatus,
  StudentProfile,
  TutorPaymentInfo,
  TutoringAppData,
} from '../types/tutoring';

// Exact volumetric bounds synchronized with firebase-blueprint.json and firestore.rules
export const FIELD_LIMITS = {
  ID: 128,
  BRAND_NAME: 80,
  TAGLINE: 180,
  CITY: 120,
  WHATSAPP: 30,
  HIGHLIGHT: 160,
  HIGHLIGHTS_MAX: 6,
  TUTOR_NAME: 100,
  BANK_NAME: 100,
  ACCOUNT_NUMBER: 60,
  ACCOUNT_HOLDER: 100,
  STUDENT_NAME: 100,
  EMAIL: 160,
  SUBJECT_LABEL: 120,
  PARENT_NAME: 100,
  SCHOOL_LEVEL: 120,
  STICKERS_MAX: 10,
  STICKER_ID: 60,
  DATE: 20,
  TIME_SHORT: 10,
  TIME_RANGE: 40,
  TOPIC: 200,
  SCHEDULE_NOTES: 500,
  PLAN_TITLE: 160,
  PLAN_METHOD: 300,
  INDICATORS_MAX: 30,
  INDICATOR_TEXT: 240,
  PHOTO_DATA_URL: 300000,
  MATERIAL_SUMMARY: 4000,
  EXERCISES_MAX: 25,
  EXERCISE_TEXT: 1500,
  TEACHER_NOTES: 2000,
  HW_TITLE: 160,
  HW_DESC: 1000,
  MONTH_KEY: 15,
  EVAL_TEXT: 2000,
  SENDER_NAME: 100,
  PARENT_MESSAGE: 500,
} as const;

const VALID_ID_REGEX = /^[a-zA-Z0-9_\-]+$/;

function sanitizeId(rawId: string, fallbackPrefix = 'id'): string {
  const cleaned = String(rawId || '').replace(/[^a-zA-Z0-9_\-]/g, '_').slice(0, FIELD_LIMITS.ID);
  if (cleaned.length > 0 && VALID_ID_REGEX.test(cleaned)) {
    return cleaned;
  }
  return `${fallbackPrefix}_${Date.now().toString(36)}`;
}

function clampStr(value: unknown, max: number, fallback = ''): string {
  const str = typeof value === 'string' ? value.trim() : '';
  if (!str) return fallback;
  return str.slice(0, max);
}

function sanitizeEmail(email: unknown): string {
  return clampStr(email, FIELD_LIMITS.EMAIL, '').toLowerCase();
}

function sanitizeBrandPayload(brand: BrandProfile) {
  const highlights = Array.isArray(brand.highlights)
    ? brand.highlights
        .map((h) => clampStr(h, FIELD_LIMITS.HIGHLIGHT))
        .filter(Boolean)
        .slice(0, FIELD_LIMITS.HIGHLIGHTS_MAX)
    : [...DEFAULT_BRAND_PROFILE.highlights];

  return {
    brandName: clampStr(brand.brandName, FIELD_LIMITS.BRAND_NAME, DEFAULT_BRAND_PROFILE.brandName),
    tagline: clampStr(brand.tagline, FIELD_LIMITS.TAGLINE, DEFAULT_BRAND_PROFILE.tagline),
    city: clampStr(brand.city, FIELD_LIMITS.CITY, DEFAULT_BRAND_PROFILE.city),
    businessWhatsapp: String(brand.whatsappNumber || '')
      .replace(/[^\d+]/g, '')
      .slice(0, FIELD_LIMITS.WHATSAPP),
    highlights: highlights.length > 0 ? highlights : [...DEFAULT_BRAND_PROFILE.highlights],
  };
}

function sanitizeTutorPaymentPayload(tp: TutorPaymentInfo) {
  return {
    tutorName: clampStr(tp?.tutorName, FIELD_LIMITS.TUTOR_NAME, 'Guru Les Privat'),
    bankName: clampStr(tp?.bankName, FIELD_LIMITS.BANK_NAME, '-'),
    accountNumber: clampStr(tp?.accountNumber, FIELD_LIMITS.ACCOUNT_NUMBER, '-'),
    accountHolder: clampStr(tp?.accountHolder, FIELD_LIMITS.ACCOUNT_HOLDER, '-'),
  };
}

function sanitizeStudentPayload(
  student: Partial<StudentProfile>,
  tutorPayment: TutorPaymentInfo
) {
  const stickers = Array.isArray(student.stickers)
    ? student.stickers
        .map((st) => clampStr(st, FIELD_LIMITS.STICKER_ID))
        .filter(Boolean)
        .slice(0, FIELD_LIMITS.STICKERS_MAX)
    : [];

  return {
    name: clampStr(student.name, FIELD_LIMITS.STUDENT_NAME, 'Siswa'),
    parentEmail: sanitizeEmail(student.parentEmail),
    subjectLabel: clampStr(student.subjectLabel, FIELD_LIMITS.SUBJECT_LABEL, 'Les Privat'),
    parentName: clampStr(student.parentName, FIELD_LIMITS.PARENT_NAME, 'Orang Tua Siswa'),
    schoolOrLevel: clampStr(student.schoolOrLevel, FIELD_LIMITS.SCHOOL_LEVEL, 'Program Privat'),
    sessionRate: Math.min(100000000, Math.max(0, Number(student.sessionRate) || 0)),
    hideBillingFromStudent: Boolean(student.hideBillingFromStudent),
    stickers,
    tutorPayment: sanitizeTutorPaymentPayload(tutorPayment),
  };
}

function sanitizeSchedulePayload(item: ScheduleItem) {
  const allowedStatus: ScheduleStatus[] = ['Terjadwal', 'Selesai', 'Izin'];
  const status: ScheduleStatus = allowedStatus.includes(item.status) ? item.status : 'Terjadwal';
  return {
    date: clampStr(item.date, FIELD_LIMITS.DATE, '2026-12-01'),
    startTime: clampStr(item.startTime, FIELD_LIMITS.TIME_SHORT, '16:00'),
    endTime: clampStr(item.endTime, FIELD_LIMITS.TIME_SHORT, '17:30'),
    topic: clampStr(item.topic, FIELD_LIMITS.TOPIC, 'Sesi Les Privat'),
    status,
    notes: clampStr(item.notes, FIELD_LIMITS.SCHEDULE_NOTES, ''),
    paid: Boolean(item.paid),
  };
}

function sanitizeLessonPlanPayload(plan: LessonPlanTopic) {
  const indicators: LessonIndicator[] = (Array.isArray(plan.indicators) ? plan.indicators : [])
    .slice(0, FIELD_LIMITS.INDICATORS_MAX)
    .map((ind, idx) => ({
      id: sanitizeId(ind.id || `ind_${idx}`, 'ind'),
      text: clampStr(ind.text, FIELD_LIMITS.INDICATOR_TEXT, 'Indikator capaian'),
      completed: Boolean(ind.completed),
    }));

  return {
    title: clampStr(plan.title, FIELD_LIMITS.PLAN_TITLE, 'Topik Pembelajaran'),
    targetSessions: Math.min(100, Math.max(1, Math.round(Number(plan.targetSessions) || 1))),
    method: clampStr(plan.method, FIELD_LIMITS.PLAN_METHOD, 'Pendampingan bertahap'),
    indicators,
  };
}

function sanitizeJournalPayload(entry: JournalEntry) {
  const exercises: PracticeExercise[] = (Array.isArray(entry.exercises) ? entry.exercises : [])
    .slice(0, FIELD_LIMITS.EXERCISES_MAX)
    .map((ex, idx) => ({
      id: sanitizeId(ex.id || `ex_${idx}`, 'ex'),
      question: clampStr(ex.question, FIELD_LIMITS.EXERCISE_TEXT, ''),
      answerKey: clampStr(ex.answerKey, FIELD_LIMITS.EXERCISE_TEXT, ''),
    }))
    .filter((ex) => ex.question.length > 0 || ex.answerKey.length > 0);

  let safePhoto = typeof entry.photoDataUrl === 'string' ? entry.photoDataUrl.trim() : '';
  if (safePhoto.length > FIELD_LIMITS.PHOTO_DATA_URL) {
    safePhoto = '';
  }

  return {
    scheduleId: entry.scheduleId ? sanitizeId(entry.scheduleId, 'sch') : '',
    date: clampStr(entry.date, FIELD_LIMITS.DATE, '2026-12-01'),
    time: clampStr(entry.time, FIELD_LIMITS.TIME_RANGE, '16:00 - 17:30'),
    topic: clampStr(entry.topic, FIELD_LIMITS.TOPIC, 'Pertemuan Les Privat'),
    understandingScore: Math.min(100, Math.max(1, Math.round(Number(entry.understandingScore) || 80))),
    focusRating: Math.min(5, Math.max(1, Math.round(Number(entry.focusRating) || 4))),
    photoDataUrl: safePhoto,
    materialSummary: clampStr(
      entry.materialSummary,
      FIELD_LIMITS.MATERIAL_SUMMARY,
      'Ringkasan materi pembelajaran sesi ini.'
    ),
    exercises,
  };
}

function sanitizeHomeworkPayload(hw: HomeworkItem) {
  return {
    title: clampStr(hw.title, FIELD_LIMITS.HW_TITLE, 'Tugas Latihan'),
    description: clampStr(hw.description, FIELD_LIMITS.HW_DESC, ''),
    dueDate: clampStr(hw.dueDate, FIELD_LIMITS.DATE, ''),
    completed: Boolean(hw.completed),
  };
}

function sanitizeEvaluationPayload(ev: MonthlyEvaluation) {
  const allowed: AspectRating[] = ['Sangat Baik', 'Baik', 'Cukup', 'Perlu Pendampingan'];
  return {
    monthKey: sanitizeId(ev.monthKey, 'month').slice(0, FIELD_LIMITS.MONTH_KEY),
    discipline: allowed.includes(ev.discipline) ? ev.discipline : 'Baik',
    comprehension: allowed.includes(ev.comprehension) ? ev.comprehension : 'Baik',
    activeness: allowed.includes(ev.activeness) ? ev.activeness : 'Baik',
    strengths: clampStr(ev.strengths, FIELD_LIMITS.EVAL_TEXT, ''),
    improvements: clampStr(ev.improvements, FIELD_LIMITS.EVAL_TEXT, ''),
    nextMonthFocus: clampStr(ev.nextMonthFocus, FIELD_LIMITS.EVAL_TEXT, ''),
  };
}

// --- Public Brand Config ---
export async function fetchPublicBrandProfile(): Promise<BrandProfile> {
  const path = 'siteConfig/public';
  try {
    const snap = await getDoc(doc(db, 'siteConfig', 'public'));
    if (!snap.exists()) {
      return DEFAULT_BRAND_PROFILE;
    }
    const data = snap.data();
    return {
      brandName: typeof data.brandName === 'string' ? data.brandName : DEFAULT_BRAND_PROFILE.brandName,
      tagline: typeof data.tagline === 'string' ? data.tagline : DEFAULT_BRAND_PROFILE.tagline,
      city: typeof data.city === 'string' ? data.city : DEFAULT_BRAND_PROFILE.city,
      whatsappNumber:
        typeof data.businessWhatsapp === 'string'
          ? data.businessWhatsapp
          : DEFAULT_BRAND_PROFILE.whatsappNumber,
      highlights:
        Array.isArray(data.highlights) && data.highlights.length > 0
          ? data.highlights
          : DEFAULT_BRAND_PROFILE.highlights,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

// --- Admin Role Verification ---
export async function checkIsUserAdmin(
  uid: string,
  email: string | null | undefined,
  emailVerified: boolean
): Promise<boolean> {
  if (!emailVerified || !email) return false;
  if (email.trim().toLowerCase() === BOOTSTRAPPED_ADMIN_EMAIL) return true;
  const path = `admins/${uid}`;
  try {
    const snap = await getDoc(doc(db, 'admins', uid));
    return snap.exists();
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

// --- Subcollection Hydration Helper ---
async function hydrateStudentSubcollections(
  studentId: string,
  baseData: Record<string, unknown>,
  includePrivateNotes: boolean
): Promise<StudentProfile> {
  const basePath = `students/${studentId}`;

  const [schSnap, lpSnap, jrnSnap, hwSnap, evalSnap, msgSnap, notesSnap] = await Promise.all([
    getDocs(query(collection(db, basePath, 'schedules'), limit(200))).catch((err) =>
      handleFirestoreError(err, OperationType.LIST, `${basePath}/schedules`)
    ),
    getDocs(query(collection(db, basePath, 'lessonPlans'), limit(50))).catch((err) =>
      handleFirestoreError(err, OperationType.LIST, `${basePath}/lessonPlans`)
    ),
    getDocs(query(collection(db, basePath, 'journals'), limit(100))).catch((err) =>
      handleFirestoreError(err, OperationType.LIST, `${basePath}/journals`)
    ),
    getDocs(query(collection(db, basePath, 'homeworks'), limit(100))).catch((err) =>
      handleFirestoreError(err, OperationType.LIST, `${basePath}/homeworks`)
    ),
    getDocs(query(collection(db, basePath, 'evaluations'), limit(36))).catch((err) =>
      handleFirestoreError(err, OperationType.LIST, `${basePath}/evaluations`)
    ),
    getDocs(query(collection(db, basePath, 'parentMessages'), limit(50))).catch((err) =>
      handleFirestoreError(err, OperationType.LIST, `${basePath}/parentMessages`)
    ),
    includePrivateNotes
      ? getDocs(query(collection(db, basePath, 'privateNotes'), limit(100))).catch((err) =>
          handleFirestoreError(err, OperationType.LIST, `${basePath}/privateNotes`)
        )
      : Promise.resolve(null),
  ]);

  const notesByJournalId = new Map<string, string>();
  if (notesSnap) {
    for (const d of notesSnap.docs) {
      const nd = d.data();
      notesByJournalId.set(String(nd.journalId || d.id), String(nd.teacherNotes || ''));
    }
  }

  const schedules: ScheduleItem[] = schSnap.docs.map((d) => {
    const data = d.data();
    return {
      id: d.id,
      date: String(data.date || ''),
      startTime: String(data.startTime || ''),
      endTime: String(data.endTime || ''),
      topic: String(data.topic || ''),
      status: (data.status as ScheduleStatus) || 'Terjadwal',
      notes: data.notes ? String(data.notes) : undefined,
      paid: Boolean(data.paid),
    };
  });

  const lessonPlans: LessonPlanTopic[] = lpSnap.docs.map((d) => {
    const data = d.data();
    return {
      id: d.id,
      title: String(data.title || ''),
      targetSessions: Number(data.targetSessions) || 1,
      method: String(data.method || ''),
      indicators: Array.isArray(data.indicators)
        ? data.indicators.map((ind: Record<string, unknown>) => ({
            id: String(ind.id || ''),
            text: String(ind.text || ''),
            completed: Boolean(ind.completed),
          }))
        : [],
    };
  });

  const journals: JournalEntry[] = jrnSnap.docs.map((d) => {
    const data = d.data();
    return {
      id: d.id,
      scheduleId: data.scheduleId ? String(data.scheduleId) : undefined,
      date: String(data.date || ''),
      time: String(data.time || ''),
      topic: String(data.topic || ''),
      teacherNotes: includePrivateNotes ? notesByJournalId.get(d.id) || '' : '',
      understandingScore: Number(data.understandingScore) || 80,
      focusRating: Number(data.focusRating) || 4,
      photoDataUrl: data.photoDataUrl ? String(data.photoDataUrl) : undefined,
      materialSummary: String(data.materialSummary || ''),
      exercises: Array.isArray(data.exercises)
        ? data.exercises.map((ex: Record<string, unknown>) => ({
            id: String(ex.id || ''),
            question: String(ex.question || ''),
            answerKey: String(ex.answerKey || ''),
          }))
        : [],
    };
  });

  const homeworks: HomeworkItem[] = hwSnap.docs.map((d) => {
    const data = d.data();
    return {
      id: d.id,
      title: String(data.title || ''),
      description: String(data.description || ''),
      dueDate: String(data.dueDate || ''),
      completed: Boolean(data.completed),
    };
  });

  const evaluations: Record<string, MonthlyEvaluation> = {};
  for (const d of evalSnap.docs) {
    const data = d.data();
    const key = String(data.monthKey || d.id);
    evaluations[key] = {
      monthKey: key,
      discipline: (data.discipline as AspectRating) || 'Baik',
      comprehension: (data.comprehension as AspectRating) || 'Baik',
      activeness: (data.activeness as AspectRating) || 'Baik',
      strengths: String(data.strengths || ''),
      improvements: String(data.improvements || ''),
      nextMonthFocus: String(data.nextMonthFocus || ''),
    };
  }

  const parentMessages: ParentMessage[] = msgSnap.docs
    .map((d) => {
      const data = d.data();
      const rawCreated = data.createdAt as { toDate?: () => Date } | undefined;
      return {
        id: d.id,
        senderName: String(data.senderName || 'Orang Tua'),
        senderRole: data.senderRole === 'admin' ? ('admin' as const) : ('student' as const),
        authorUid: String(data.authorUid || ''),
        message: String(data.message || ''),
        isRead: Boolean(data.isRead),
        createdAt: rawCreated?.toDate ? rawCreated.toDate().toISOString() : '',
      };
    })
    .sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));

  return {
    id: studentId,
    name: String(baseData.name || 'Siswa'),
    parentEmail: String(baseData.parentEmail || ''),
    subjectLabel: String(baseData.subjectLabel || ''),
    parentName: String(baseData.parentName || 'Orang Tua Siswa'),
    schoolOrLevel: String(baseData.schoolOrLevel || ''),
    sessionRate: Number(baseData.sessionRate) || 0,
    hideBillingFromStudent: Boolean(baseData.hideBillingFromStudent),
    stickers: Array.isArray(baseData.stickers) ? baseData.stickers.map(String) : [],
    schedules,
    lessonPlans,
    journals,
    homeworks,
    evaluations,
    parentMessages,
  };
}

// --- Load Admin Workspace ---
export async function loadAdminWorkspace(): Promise<TutoringAppData> {
  const brandProfile = await fetchPublicBrandProfile();

  let tutorPayment: TutorPaymentInfo = { ...SEED_DATA.tutorPayment };
  let activeStudentId = '';

  try {
    const paySnap = await getDoc(doc(db, 'adminSettings', 'payment'));
    if (paySnap.exists()) {
      const pd = paySnap.data();
      tutorPayment = {
        tutorName: String(pd.tutorName || SEED_DATA.tutorPayment.tutorName),
        bankName: String(pd.bankName || SEED_DATA.tutorPayment.bankName),
        accountNumber: String(pd.accountNumber || SEED_DATA.tutorPayment.accountNumber),
        accountHolder: String(pd.accountHolder || SEED_DATA.tutorPayment.accountHolder),
      };
      activeStudentId = String(pd.activeStudentId || '');
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, 'adminSettings/payment');
  }

  let studentDocs;
  try {
    const snap = await getDocs(query(collection(db, 'students'), limit(50)));
    studentDocs = snap.docs;
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'students');
  }

  const students = await Promise.all(
    studentDocs.map((d) => hydrateStudentSubcollections(d.id, d.data(), true))
  );

  const resolvedActiveId =
    students.find((s) => s.id === activeStudentId)?.id || students[0]?.id || '';

  return {
    version: 3,
    activeStudentId: resolvedActiveId,
    adminEmail: BOOTSTRAPPED_ADMIN_EMAIL,
    brandProfile,
    tutorPayment,
    students,
  };
}

// --- Load Scoped Student / Parent Workspace ---
export async function loadStudentWorkspaceByEmail(
  email: string
): Promise<TutoringAppData | null> {
  const cleanEmail = sanitizeEmail(email);
  if (!cleanEmail) return null;

  const brandProfile = await fetchPublicBrandProfile();

  let matchedDocs;
  try {
    const q = query(
      collection(db, 'students'),
      where('parentEmail', '==', cleanEmail),
      limit(12)
    );
    const snap = await getDocs(q);
    matchedDocs = snap.docs;
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'students');
  }

  if (matchedDocs.length === 0) {
    return null;
  }

  const primaryData = matchedDocs[0].data();
  const tpRaw = (primaryData.tutorPayment || {}) as Record<string, unknown>;
  const tutorPayment: TutorPaymentInfo = {
    tutorName: String(tpRaw.tutorName || SEED_DATA.tutorPayment.tutorName),
    bankName: String(tpRaw.bankName || SEED_DATA.tutorPayment.bankName),
    accountNumber: String(tpRaw.accountNumber || SEED_DATA.tutorPayment.accountNumber),
    accountHolder: String(tpRaw.accountHolder || SEED_DATA.tutorPayment.accountHolder),
  };

  const students = await Promise.all(
    matchedDocs.map((d) => hydrateStudentSubcollections(d.id, d.data(), false))
  );

  return {
    version: 3,
    activeStudentId: students[0].id,
    brandProfile,
    tutorPayment,
    students,
  };
}

// --- Brand & Admin Payment Mutations ---
export async function saveBrandProfileToFirestore(brand: BrandProfile): Promise<BrandProfile> {
  const sanitized = sanitizeBrandPayload(brand);
  const ref = doc(db, 'siteConfig', 'public');
  try {
    const snap = await getDoc(ref);
    if (snap.exists()) {
      await updateDoc(ref, {
        ...sanitized,
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(ref, {
        ...sanitized,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    return {
      brandName: sanitized.brandName,
      tagline: sanitized.tagline,
      city: sanitized.city,
      whatsappNumber: sanitized.businessWhatsapp,
      highlights: sanitized.highlights,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'siteConfig/public');
  }
}

export async function saveAdminSettingsToFirestore(
  tutorPayment: TutorPaymentInfo,
  activeStudentId: string,
  studentIdsToSync: string[] = []
): Promise<void> {
  const cleanPayment = sanitizeTutorPaymentPayload(tutorPayment);
  const cleanActive = activeStudentId ? sanitizeId(activeStudentId, 'student') : '';
  const settingsRef = doc(db, 'adminSettings', 'payment');

  try {
    const snap = await getDoc(settingsRef);
    const batch = writeBatch(db);
    if (snap.exists()) {
      batch.update(settingsRef, {
        ...cleanPayment,
        activeStudentId: cleanActive,
        updatedAt: serverTimestamp(),
      });
    } else {
      batch.set(settingsRef, {
        ...cleanPayment,
        activeStudentId: cleanActive,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }

    for (const sid of studentIdsToSync.slice(0, 50)) {
      batch.update(doc(db, 'students', sanitizeId(sid, 'student')), {
        tutorPayment: cleanPayment,
        updatedAt: serverTimestamp(),
      });
    }
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'adminSettings/payment');
  }
}

// --- Student CRUD ---
export async function createStudentInFirestore(
  ownerUid: string,
  payload: {
    name: string;
    parentEmail: string;
    subjectLabel: string;
    parentName: string;
    schoolOrLevel: string;
    sessionRate: number;
    hideBillingFromStudent: boolean;
    initialSchedules?: ScheduleItem[];
  },
  tutorPayment: TutorPaymentInfo
): Promise<StudentProfile> {
  const id = sanitizeId(
    `student_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`,
    'student'
  );
  const docPayload = sanitizeStudentPayload(payload, tutorPayment);
  const path = `students/${id}`;
  const cleanInitialSchedules: ScheduleItem[] = [];

  try {
    await setDoc(doc(db, 'students', id), {
      ...docPayload,
      ownerId: ownerUid,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    const rawSchedules = (payload.initialSchedules || []).slice(0, 48);
    if (rawSchedules.length > 0) {
      const batch = writeBatch(db);
      for (const sch of rawSchedules) {
        const schId = sanitizeId(sch.id, 'sch');
        const sp = sanitizeSchedulePayload(sch);
        batch.set(doc(db, 'students', id, 'schedules', schId), {
          ...sp,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        cleanInitialSchedules.push({ id: schId, ...sp });
      }
      await batch.commit();
    }

    await saveAdminSettingsToFirestore(tutorPayment, id);
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }

  return {
    id,
    name: docPayload.name,
    parentEmail: docPayload.parentEmail,
    subjectLabel: docPayload.subjectLabel,
    parentName: docPayload.parentName,
    schoolOrLevel: docPayload.schoolOrLevel,
    sessionRate: docPayload.sessionRate,
    hideBillingFromStudent: docPayload.hideBillingFromStudent,
    stickers: docPayload.stickers,
    schedules: cleanInitialSchedules,
    lessonPlans: [],
    journals: [],
    homeworks: [],
    evaluations: {},
  };
}

export async function updateStudentInFirestore(
  student: StudentProfile,
  tutorPayment: TutorPaymentInfo
): Promise<void> {
  const id = sanitizeId(student.id, 'student');
  const path = `students/${id}`;
  const docPayload = sanitizeStudentPayload(student, tutorPayment);
  try {
    await updateDoc(doc(db, 'students', id), {
      ...docPayload,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteStudentInFirestore(
  student: StudentProfile,
  nextActiveStudentId: string,
  tutorPayment: TutorPaymentInfo
): Promise<void> {
  const id = sanitizeId(student.id, 'student');
  const path = `students/${id}`;
  try {
    const batch = writeBatch(db);
    for (const s of student.schedules) {
      batch.delete(doc(db, 'students', id, 'schedules', s.id));
    }
    for (const lp of student.lessonPlans) {
      batch.delete(doc(db, 'students', id, 'lessonPlans', lp.id));
    }
    for (const j of student.journals) {
      batch.delete(doc(db, 'students', id, 'journals', j.id));
      batch.delete(doc(db, 'students', id, 'privateNotes', j.id));
    }
    for (const hw of student.homeworks) {
      batch.delete(doc(db, 'students', id, 'homeworks', hw.id));
    }
    for (const monthKey of Object.keys(student.evaluations || {})) {
      batch.delete(doc(db, 'students', id, 'evaluations', monthKey));
    }
    for (const pm of student.parentMessages || []) {
      batch.delete(doc(db, 'students', id, 'parentMessages', pm.id));
    }
    batch.delete(doc(db, 'students', id));
    await batch.commit();

    await saveAdminSettingsToFirestore(tutorPayment, nextActiveStudentId);
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// --- Schedule CRUD ---
export async function saveScheduleInFirestore(
  studentId: string,
  schedule: ScheduleItem,
  isNew: boolean
): Promise<void> {
  const sid = sanitizeId(studentId, 'student');
  const schId = sanitizeId(schedule.id, 'sch');
  const path = `students/${sid}/schedules/${schId}`;
  const payload = sanitizeSchedulePayload(schedule);
  const ref = doc(db, 'students', sid, 'schedules', schId);

  try {
    if (isNew) {
      await setDoc(ref, {
        ...payload,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(ref, {
        ...payload,
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, isNew ? OperationType.CREATE : OperationType.UPDATE, path);
  }
}

export async function saveSchedulesBatchInFirestore(
  studentId: string,
  schedules: ScheduleItem[]
): Promise<void> {
  if (schedules.length === 0) return;
  const sid = sanitizeId(studentId, 'student');
  const path = `students/${sid}/schedules`;
  try {
    const batch = writeBatch(db);
    for (const sch of schedules.slice(0, 48)) {
      const schId = sanitizeId(sch.id, 'sch');
      const payload = sanitizeSchedulePayload(sch);
      batch.set(doc(db, 'students', sid, 'schedules', schId), {
        ...payload,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function markSchedulesPaidBatchInFirestore(
  studentId: string,
  schedules: ScheduleItem[]
): Promise<void> {
  if (schedules.length === 0) return;
  const sid = sanitizeId(studentId, 'student');
  const path = `students/${sid}/schedules`;
  try {
    const batch = writeBatch(db);
    for (const sch of schedules.slice(0, 50)) {
      const schId = sanitizeId(sch.id, 'sch');
      const payload = sanitizeSchedulePayload(sch);
      batch.update(doc(db, 'students', sid, 'schedules', schId), {
        ...payload,
        updatedAt: serverTimestamp(),
      });
    }
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteScheduleInFirestore(
  studentId: string,
  scheduleId: string
): Promise<void> {
  const sid = sanitizeId(studentId, 'student');
  const schId = sanitizeId(scheduleId, 'sch');
  const path = `students/${sid}/schedules/${schId}`;
  try {
    await deleteDoc(doc(db, 'students', sid, 'schedules', schId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// --- Lesson Plan CRUD ---
export async function saveLessonPlanInFirestore(
  studentId: string,
  plan: LessonPlanTopic,
  isNew: boolean
): Promise<void> {
  const sid = sanitizeId(studentId, 'student');
  const planId = sanitizeId(plan.id, 'lp');
  const path = `students/${sid}/lessonPlans/${planId}`;
  const payload = sanitizeLessonPlanPayload(plan);
  const ref = doc(db, 'students', sid, 'lessonPlans', planId);

  try {
    if (isNew) {
      await setDoc(ref, {
        ...payload,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(ref, {
        ...payload,
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, isNew ? OperationType.CREATE : OperationType.UPDATE, path);
  }
}

export async function deleteLessonPlanInFirestore(
  studentId: string,
  planId: string
): Promise<void> {
  const sid = sanitizeId(studentId, 'student');
  const pid = sanitizeId(planId, 'lp');
  const path = `students/${sid}/lessonPlans/${pid}`;
  try {
    await deleteDoc(doc(db, 'students', sid, 'lessonPlans', pid));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// --- Journal + Private Teacher Notes Atomic Batch CRUD ---
export async function createJournalInFirestore(
  studentId: string,
  entry: JournalEntry
): Promise<void> {
  const sid = sanitizeId(studentId, 'student');
  const jid = sanitizeId(entry.id, 'jrn');
  const path = `students/${sid}/journals/${jid}`;
  const journalPayload = sanitizeJournalPayload(entry);
  const noteText = clampStr(entry.teacherNotes, FIELD_LIMITS.TEACHER_NOTES, '');

  try {
    const batch = writeBatch(db);
    batch.set(doc(db, 'students', sid, 'journals', jid), {
      ...journalPayload,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    batch.set(doc(db, 'students', sid, 'privateNotes', jid), {
      journalId: jid,
      teacherNotes: noteText,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function deleteJournalInFirestore(
  studentId: string,
  journalId: string
): Promise<void> {
  const sid = sanitizeId(studentId, 'student');
  const jid = sanitizeId(journalId, 'jrn');
  const path = `students/${sid}/journals/${jid}`;
  try {
    const batch = writeBatch(db);
    batch.delete(doc(db, 'students', sid, 'journals', jid));
    batch.delete(doc(db, 'students', sid, 'privateNotes', jid));
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// --- Homework CRUD (Tiered Update Support) ---
export async function createHomeworkInFirestore(
  studentId: string,
  hw: HomeworkItem
): Promise<void> {
  const sid = sanitizeId(studentId, 'student');
  const hwid = sanitizeId(hw.id, 'hw');
  const path = `students/${sid}/homeworks/${hwid}`;
  const payload = sanitizeHomeworkPayload(hw);
  try {
    await setDoc(doc(db, 'students', sid, 'homeworks', hwid), {
      ...payload,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function toggleHomeworkCompletedInFirestore(
  studentId: string,
  homeworkId: string,
  nextCompleted: boolean
): Promise<void> {
  const sid = sanitizeId(studentId, 'student');
  const hwid = sanitizeId(homeworkId, 'hw');
  const path = `students/${sid}/homeworks/${hwid}`;
  try {
    await updateDoc(doc(db, 'students', sid, 'homeworks', hwid), {
      completed: Boolean(nextCompleted),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteHomeworkInFirestore(
  studentId: string,
  homeworkId: string
): Promise<void> {
  const sid = sanitizeId(studentId, 'student');
  const hwid = sanitizeId(homeworkId, 'hw');
  const path = `students/${sid}/homeworks/${hwid}`;
  try {
    await deleteDoc(doc(db, 'students', sid, 'homeworks', hwid));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// --- Monthly Evaluation CRUD ---
export async function saveEvaluationInFirestore(
  studentId: string,
  evaluation: MonthlyEvaluation
): Promise<void> {
  const sid = sanitizeId(studentId, 'student');
  const payload = sanitizeEvaluationPayload(evaluation);
  const path = `students/${sid}/evaluations/${payload.monthKey}`;
  const ref = doc(db, 'students', sid, 'evaluations', payload.monthKey);

  try {
    const snap = await getDoc(ref);
    if (snap.exists()) {
      await updateDoc(ref, {
        discipline: payload.discipline,
        comprehension: payload.comprehension,
        activeness: payload.activeness,
        strengths: payload.strengths,
        improvements: payload.improvements,
        nextMonthFocus: payload.nextMonthFocus,
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(ref, {
        ...payload,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

// --- Parent-to-Tutor Quick Messages CRUD ---
export async function createParentMessageInFirestore(
  studentId: string,
  msg: ParentMessage
): Promise<void> {
  const sid = sanitizeId(studentId, 'student');
  const mid = sanitizeId(msg.id, 'msg');
  const path = `students/${sid}/parentMessages/${mid}`;
  try {
    await setDoc(doc(db, 'students', sid, 'parentMessages', mid), {
      senderName: clampStr(msg.senderName, FIELD_LIMITS.SENDER_NAME, 'Orang Tua / Wali'),
      senderRole: msg.senderRole === 'admin' ? 'admin' : 'student',
      authorUid: sanitizeId(msg.authorUid, 'uid'),
      message: clampStr(msg.message, FIELD_LIMITS.PARENT_MESSAGE, 'Pesan baru'),
      isRead: msg.senderRole === 'admin' ? true : false,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function markParentMessageReadInFirestore(
  studentId: string,
  messageId: string
): Promise<void> {
  const sid = sanitizeId(studentId, 'student');
  const mid = sanitizeId(messageId, 'msg');
  const path = `students/${sid}/parentMessages/${mid}`;
  try {
    await updateDoc(doc(db, 'students', sid, 'parentMessages', mid), {
      isRead: true,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteParentMessageInFirestore(
  studentId: string,
  messageId: string
): Promise<void> {
  const sid = sanitizeId(studentId, 'student');
  const mid = sanitizeId(messageId, 'msg');
  const path = `students/${sid}/parentMessages/${mid}`;
  try {
    await deleteDoc(doc(db, 'students', sid, 'parentMessages', mid));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// --- Explicit Admin-Only Workspace Seed / JSON Restore ---
export async function syncFullWorkspaceToFirestore(
  ownerUid: string,
  data: TutoringAppData,
  existingStudents: StudentProfile[] = []
): Promise<TutoringAppData> {
  const brand = data.brandProfile || DEFAULT_BRAND_PROFILE;
  const tutorPayment = sanitizeTutorPaymentPayload(data.tutorPayment || SEED_DATA.tutorPayment);
  const brandPayload = sanitizeBrandPayload(brand);
  const activeId = sanitizeId(
    data.activeStudentId || data.students[0]?.id || 'student_ahmad',
    'student'
  );

  try {
    // 1. Delete existing students & subcollections cleanly so Reset / Restore is exact
    for (const prev of existingStudents) {
      await deleteStudentInFirestore(prev, activeId, tutorPayment);
    }

    // 2. Write siteConfig/public and adminSettings/payment
    await saveBrandProfileToFirestore(brand);
    await saveAdminSettingsToFirestore(tutorPayment, activeId);

    // 3. Batch write each student + subcollections cleanly
    const normalizedStudents: StudentProfile[] = [];
    for (const rawStudent of data.students.slice(0, 30)) {
      const sid = sanitizeId(rawStudent.id, 'student');
      const stPayload = sanitizeStudentPayload(rawStudent, tutorPayment);

      const batch = writeBatch(db);
      batch.set(doc(db, 'students', sid), {
        ...stPayload,
        ownerId: ownerUid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });

      const cleanSchedules: ScheduleItem[] = [];
      for (const sch of (rawStudent.schedules || []).slice(0, 100)) {
        const schId = sanitizeId(sch.id, 'sch');
        const sp = sanitizeSchedulePayload(sch);
        batch.set(doc(db, 'students', sid, 'schedules', schId), {
          ...sp,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        cleanSchedules.push({ id: schId, ...sp });
      }

      const cleanPlans: LessonPlanTopic[] = [];
      for (const lp of (rawStudent.lessonPlans || []).slice(0, 30)) {
        const lpId = sanitizeId(lp.id, 'lp');
        const lpp = sanitizeLessonPlanPayload(lp);
        batch.set(doc(db, 'students', sid, 'lessonPlans', lpId), {
          ...lpp,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        cleanPlans.push({ id: lpId, ...lpp });
      }

      const cleanJournals: JournalEntry[] = [];
      for (const jrn of (rawStudent.journals || []).slice(0, 50)) {
        const jId = sanitizeId(jrn.id, 'jrn');
        const jp = sanitizeJournalPayload(jrn);
        const noteText = clampStr(jrn.teacherNotes, FIELD_LIMITS.TEACHER_NOTES, '');
        batch.set(doc(db, 'students', sid, 'journals', jId), {
          ...jp,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        batch.set(doc(db, 'students', sid, 'privateNotes', jId), {
          journalId: jId,
          teacherNotes: noteText,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        cleanJournals.push({
          id: jId,
          scheduleId: jp.scheduleId || undefined,
          date: jp.date,
          time: jp.time,
          topic: jp.topic,
          teacherNotes: noteText,
          understandingScore: jp.understandingScore,
          focusRating: jp.focusRating,
          photoDataUrl: jp.photoDataUrl || undefined,
          materialSummary: jp.materialSummary,
          exercises: jp.exercises,
        });
      }

      const cleanHomeworks: HomeworkItem[] = [];
      for (const hw of (rawStudent.homeworks || []).slice(0, 50)) {
        const hwId = sanitizeId(hw.id, 'hw');
        const hwp = sanitizeHomeworkPayload(hw);
        batch.set(doc(db, 'students', sid, 'homeworks', hwId), {
          ...hwp,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        cleanHomeworks.push({ id: hwId, ...hwp });
      }

      const cleanEvaluations: Record<string, MonthlyEvaluation> = {};
      for (const ev of Object.values(rawStudent.evaluations || {}).slice(0, 24)) {
        const evp = sanitizeEvaluationPayload(ev);
        batch.set(doc(db, 'students', sid, 'evaluations', evp.monthKey), {
          ...evp,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        cleanEvaluations[evp.monthKey] = evp;
      }

      await batch.commit();

      normalizedStudents.push({
        id: sid,
        name: stPayload.name,
        parentEmail: stPayload.parentEmail,
        subjectLabel: stPayload.subjectLabel,
        parentName: stPayload.parentName,
        schoolOrLevel: stPayload.schoolOrLevel,
        sessionRate: stPayload.sessionRate,
        hideBillingFromStudent: stPayload.hideBillingFromStudent,
        stickers: stPayload.stickers,
        schedules: cleanSchedules,
        lessonPlans: cleanPlans,
        journals: cleanJournals,
        homeworks: cleanHomeworks,
        evaluations: cleanEvaluations,
      });
    }

    return {
      version: 3,
      activeStudentId:
        normalizedStudents.find((s) => s.id === activeId)?.id || normalizedStudents[0]?.id || '',
      adminEmail: BOOTSTRAPPED_ADMIN_EMAIL,
      brandProfile: {
        brandName: brandPayload.brandName,
        tagline: brandPayload.tagline,
        city: brandPayload.city,
        whatsappNumber: brandPayload.businessWhatsapp,
        highlights: brandPayload.highlights,
      },
      tutorPayment,
      students: normalizedStudents,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'students');
  }
}

export async function seedSampleDataToFirestore(
  ownerUid: string,
  existingStudents: StudentProfile[] = [],
  keepBrand?: BrandProfile
): Promise<TutoringAppData> {
  const seedClone: TutoringAppData = {
    ...SEED_DATA,
    brandProfile: keepBrand || DEFAULT_BRAND_PROFILE,
  };
  return syncFullWorkspaceToFirestore(ownerUid, seedClone, existingStudents);
}
