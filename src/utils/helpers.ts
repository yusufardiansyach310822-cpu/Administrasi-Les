import { JournalEntry, ScheduleItem, StudentProfile, TutorPaymentInfo } from '../types/tutoring';

export const MONTH_NAMES_ID = [
  'Januari',
  'Februari',
  'Maret',
  'April',
  'Mei',
  'Juni',
  'Juli',
  'Agustus',
  'September',
  'Oktober',
  'November',
  'Desember',
];

export const DAY_NAMES_ID = [
  'Minggu',
  'Senin',
  'Selasa',
  'Rabu',
  'Kamis',
  'Jumat',
  'Sabtu',
];

export function generateId(prefix = 'id'): string {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
}

export function getTodayDateStr(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function buildWhatsAppContactUrl(rawPhone: string, brandName: string): string | null {
  const digitsOnly = String(rawPhone || '').replace(/\D/g, '');
  if (digitsOnly.length < 8) return null;
  let normalized = digitsOnly;
  if (normalized.startsWith('0')) {
    normalized = `62${normalized.slice(1)}`;
  }
  const message = encodeURIComponent(
    `Assalamu'alaikum / Halo Admin ${brandName}, saya ingin berkonsultasi mengenai program les privat.`
  );
  return `https://wa.me/${normalized}?text=${message}`;
}

export function formatRupiah(amount: number): string {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatThousandsId(amount: number): string {
  const num = Math.max(0, Math.round(Number(amount) || 0));
  return num.toLocaleString('id-ID');
}

export function generateRecurringScheduleItems(params: {
  daysOfWeek: number[];
  startDate: string;
  weeksCount: number;
  startTime: string;
  endTime: string;
  topic: string;
}): ScheduleItem[] {
  const { daysOfWeek, startDate, weeksCount, startTime, endTime, topic } = params;
  if (!daysOfWeek.length || !startDate) return [];
  const parts = startDate.split('-').map(Number);
  if (parts.length !== 3 || parts.some(isNaN)) return [];

  const [year, month, day] = parts;
  const safeWeeks = Math.min(16, Math.max(1, Math.round(weeksCount) || 4));
  const totalDays = safeWeeks * 7;
  const daySet = new Set(daysOfWeek);
  const items: ScheduleItem[] = [];

  for (let offset = 0; offset < totalDays && items.length < 48; offset += 1) {
    const d = new Date(year, month - 1, day + offset);
    if (daySet.has(d.getDay())) {
      const yStr = String(d.getFullYear());
      const mStr = String(d.getMonth() + 1).padStart(2, '0');
      const dStr = String(d.getDate()).padStart(2, '0');
      items.push({
        id: generateId('sch'),
        date: `${yStr}-${mStr}-${dStr}`,
        startTime: startTime || '16:00',
        endTime: endTime || '17:30',
        topic: topic.trim() || 'Pertemuan Les Privat',
        status: 'Terjadwal',
        paid: false,
      });
    }
  }
  return items;
}

export function formatDateId(dateStr: string, withDay = true): string {
  if (!dateStr) return '-';
  const parts = dateStr.split('-').map(Number);
  if (parts.length !== 3 || parts.some(isNaN)) return dateStr;
  const [year, month, day] = parts;
  const dateObj = new Date(year, month - 1, day);
  const dayName = DAY_NAMES_ID[dateObj.getDay()];
  const monthName = MONTH_NAMES_ID[month - 1] ?? '';
  if (withDay) {
    return `${dayName}, ${day} ${monthName} ${year}`;
  }
  return `${day} ${monthName} ${year}`;
}

export function formatShortDateId(dateStr: string): string {
  if (!dateStr) return '-';
  const parts = dateStr.split('-').map(Number);
  if (parts.length !== 3 || parts.some(isNaN)) return dateStr;
  const [, month, day] = parts;
  const shortMonths = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
  return `${day} ${shortMonths[month - 1] ?? ''}`;
}

export function formatMonthYearId(monthKey: string): string {
  const [yearStr, monthStr] = monthKey.split('-');
  const year = Number(yearStr);
  const month = Number(monthStr);
  if (!year || !month) return monthKey;
  return `${MONTH_NAMES_ID[month - 1]} ${year}`;
}

export function getMonthKey(dateStr: string): string {
  return dateStr.slice(0, 7);
}

export function calculateCurriculumProgress(student: StudentProfile): {
  completed: number;
  total: number;
  percentage: number;
} {
  let completed = 0;
  let total = 0;
  for (const plan of student.lessonPlans) {
    for (const ind of plan.indicators) {
      total += 1;
      if (ind.completed) completed += 1;
    }
  }
  const percentage = total === 0 ? 0 : Math.round((completed / total) * 100);
  return { completed, total, percentage };
}

/**
 * Compresses an uploaded image file via HTML5 Canvas:
 * - Resizes proportionally to max width 600px
 * - Encodes to image/jpeg with quality 0.5
 * - Returns Base64 Data URL string
 */
export function compressImageToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Gagal membaca file gambar.'));
    reader.onload = (event) => {
      const img = new Image();
      img.onerror = () => reject(new Error('File bukan gambar yang valid.'));
      img.onload = () => {
        const MAX_WIDTH = 600;
        let targetWidth = img.width;
        let targetHeight = img.height;

        if (targetWidth > MAX_WIDTH) {
          const ratio = MAX_WIDTH / targetWidth;
          targetWidth = MAX_WIDTH;
          targetHeight = Math.round(img.height * ratio);
        }

        const canvas = document.createElement('canvas');
        canvas.width = targetWidth;
        canvas.height = targetHeight;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Canvas tidak didukung di browser ini.'));
          return;
        }

        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, targetWidth, targetHeight);
        ctx.drawImage(img, 0, 0, targetWidth, targetHeight);

        const compressedDataUrl = canvas.toDataURL('image/jpeg', 0.5);
        resolve(compressedDataUrl);
      };
      img.src = String(event.target?.result ?? '');
    };
    reader.readAsDataURL(file);
  });
}

export function buildJournalWhatsAppReport(
  student: StudentProfile,
  entry: JournalEntry,
  tutorName: string
): string {
  const stars = '★'.repeat(entry.focusRating) + '☆'.repeat(Math.max(0, 5 - entry.focusRating));
  return [
    `Assalamu'alaikum / Selamat Bapak/Ibu ${student.parentName},`,
    `Berikut laporan hasil belajar les privat ananda *${student.name}* (${student.subjectLabel}):`,
    ``,
    `Tanggal: ${formatDateId(entry.date)}`,
    `Waktu: ${entry.time} WIB`,
    `Topik Bahasan: ${entry.topic}`,
    `Skor Pemahaman: ${entry.understandingScore}/100`,
    `Tingkat Fokus: ${stars} (${entry.focusRating}/5)`,
    ``,
    `*Ringkasan Materi Inti:*`,
    entry.materialSummary,
    ``,
    `*Catatan Perkembangan:*`,
    entry.teacherNotes,
    ``,
    `Terima kasih atas kerja samanya.`,
    `Salam hangat,`,
    `${tutorName}`,
  ].join('\n');
}

export function buildBillingWhatsAppMessage(
  student: StudentProfile,
  monthKey: string,
  completedSessions: ScheduleItem[],
  tutorPayment: TutorPaymentInfo
): string {
  const unpaidSessions = completedSessions.filter((s) => !s.paid);
  const targetSessions = unpaidSessions.length > 0 ? unpaidSessions : completedSessions;
  const totalAmount = targetSessions.length * student.sessionRate;
  const allPaid = unpaidSessions.length === 0 && completedSessions.length > 0;

  const sessionLines = targetSessions
    .slice()
    .sort((a, b) => a.date.localeCompare(b.date))
    .map(
      (s, idx) =>
        `${idx + 1}. ${formatDateId(s.date, false)} (${s.startTime}-${s.endTime}) — ${s.topic} [${formatRupiah(student.sessionRate)}]`
    );

  return [
    `Assalamu'alaikum / Selamat Bapak/Ibu ${student.parentName},`,
    `Berikut rekapan biaya les privat ananda *${student.name}* (${student.subjectLabel}) untuk periode *${formatMonthYearId(monthKey)}*:`,
    ``,
    `*Rincian Pertemuan (${targetSessions.length} sesi ${allPaid ? '— Sudah Lunas' : '— Belum Lunas'}):*`,
    ...(sessionLines.length > 0 ? sessionLines : ['(Belum ada sesi selesai pada periode ini)']),
    ``,
    `*Total Tagihan:* ${formatRupiah(totalAmount)}`,
    ``,
    `*Informasi Pembayaran:*`,
    `Bank / E-Wallet: ${tutorPayment.bankName}`,
    `No. Rekening: ${tutorPayment.accountNumber}`,
    `Atas Nama: ${tutorPayment.accountHolder}`,
    ``,
    `Mohon konfirmasinya apabila sudah melakukan transfer. Terima kasih banyak atas kepercayaannya.`,
    `Hormat saya, ${tutorPayment.tutorName}`,
  ].join('\n');
}

export function calculateStudentStars(student: StudentProfile): {
  totalStars: number;
  journalStars: number;
  homeworkBonus: number;
  stickerBonus: number;
  levelTitle: string;
  nextLevelTitle: string | null;
  starsToNext: number;
  progressPercent: number;
} {
  const journalStars = (student.journals || []).reduce(
    (sum, j) => sum + Math.max(0, Number(j.focusRating) || 0),
    0
  );
  const homeworkBonus =
    (student.homeworks || []).filter((hw) => hw.completed).length * 2;
  const stickerBonus = (student.stickers || []).length * 3;
  const totalStars = journalStars + homeworkBonus + stickerBonus;

  if (totalStars < 10) {
    return {
      totalStars,
      journalStars,
      homeworkBonus,
      stickerBonus,
      levelTitle: 'Penuntut Ilmu Pemula',
      nextLevelTitle: 'Bintang Rajin',
      starsToNext: 10 - totalStars,
      progressPercent: Math.round((totalStars / 10) * 100),
    };
  }
  if (totalStars < 25) {
    return {
      totalStars,
      journalStars,
      homeworkBonus,
      stickerBonus,
      levelTitle: 'Bintang Rajin',
      nextLevelTitle: 'Pejuang Cerdas',
      starsToNext: 25 - totalStars,
      progressPercent: Math.round(((totalStars - 10) / 15) * 100),
    };
  }
  if (totalStars < 50) {
    return {
      totalStars,
      journalStars,
      homeworkBonus,
      stickerBonus,
      levelTitle: 'Pejuang Cerdas',
      nextLevelTitle: 'Juara Teladan',
      starsToNext: 50 - totalStars,
      progressPercent: Math.round(((totalStars - 25) / 25) * 100),
    };
  }
  return {
    totalStars,
    journalStars,
    homeworkBonus,
    stickerBonus,
    levelTitle: 'Juara Teladan',
    nextLevelTitle: null,
    starsToNext: 0,
    progressPercent: 100,
  };
}

export function buildPaidReceiptWhatsAppMessage(
  student: StudentProfile,
  monthKey: string,
  completedSessions: ScheduleItem[],
  tutorPayment: TutorPaymentInfo
): string {
  const totalAmount = completedSessions.length * student.sessionRate;
  return [
    `Jazakumullahu Khairan / Terima kasih Bapak/Ibu ${student.parentName},`,
    `Pembayaran les privat ananda *${student.name}* (${student.subjectLabel}) periode *${formatMonthYearId(monthKey)}* telah diterima & dinyatakan *LUNAS*.`,
    ``,
    `Jumlah Pertemuan: ${completedSessions.length} sesi`,
    `Total Terbayar: ${formatRupiah(totalAmount)}`,
    `Rekening Tujuan: ${tutorPayment.bankName} — ${tutorPayment.accountNumber} (${tutorPayment.accountHolder})`,
    ``,
    `Semoga ilmunya berkah dan bermanfaat. Salam hangat, ${tutorPayment.tutorName}.`,
  ].join('\n');
}
