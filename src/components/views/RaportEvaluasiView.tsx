import React, { useEffect, useMemo, useState } from 'react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';
import { Printer, Save, TrendingUp, Award, GraduationCap } from 'lucide-react';
import {
  AspectRating,
  BrandProfile,
  MonthlyEvaluation,
  StudentProfile,
  UserRole,
} from '../../types/tutoring';
import {
  MONTH_NAMES_ID,
  calculateCurriculumProgress,
  formatDateId,
  formatMonthYearId,
  formatShortDateId,
  getMonthKey,
} from '../../utils/helpers';

interface RaportEvaluasiViewProps {
  role: UserRole;
  student: StudentProfile;
  tutorName: string;
  brandProfile?: BrandProfile;
  selectedMonthKey: string;
  onChangeMonthKey: (monthKey: string) => void;
  onSaveEvaluation: (evaluation: MonthlyEvaluation) => void;
}

const ASPECT_OPTIONS: AspectRating[] = [
  'Sangat Baik',
  'Baik',
  'Cukup',
  'Perlu Pendampingan',
];

const YEARS = ['2025', '2026', '2027'];

export function RaportEvaluasiView({
  role,
  student,
  tutorName,
  brandProfile,
  selectedMonthKey,
  onChangeMonthKey,
  onSaveEvaluation,
}: RaportEvaluasiViewProps) {
  const isAdmin = role === 'admin';
  const [year, month] = selectedMonthKey.split('-');

  const existingEval: MonthlyEvaluation = useMemo(() => {
    return (
      student.evaluations[selectedMonthKey] ?? {
        monthKey: selectedMonthKey,
        discipline: 'Baik',
        comprehension: 'Baik',
        activeness: 'Baik',
        strengths: '',
        improvements: '',
        nextMonthFocus: '',
      }
    );
  }, [student.evaluations, selectedMonthKey]);

  const [discipline, setDiscipline] = useState<AspectRating>(existingEval.discipline);
  const [comprehension, setComprehension] = useState<AspectRating>(existingEval.comprehension);
  const [activeness, setActiveness] = useState<AspectRating>(existingEval.activeness);
  const [strengths, setStrengths] = useState(existingEval.strengths);
  const [improvements, setImprovements] = useState(existingEval.improvements);
  const [nextMonthFocus, setNextMonthFocus] = useState(existingEval.nextMonthFocus);

  useEffect(() => {
    setDiscipline(existingEval.discipline);
    setComprehension(existingEval.comprehension);
    setActiveness(existingEval.activeness);
    setStrengths(existingEval.strengths);
    setImprovements(existingEval.improvements);
    setNextMonthFocus(existingEval.nextMonthFocus);
  }, [existingEval]);

  const monthJournals = useMemo(() => {
    return student.journals
      .filter((j) => getMonthKey(j.date) === selectedMonthKey)
      .slice()
      .sort((a, b) => a.date.localeCompare(b.date));
  }, [student.journals, selectedMonthKey]);

  const monthCompletedSessions = useMemo(() => {
    return student.schedules.filter(
      (s) => getMonthKey(s.date) === selectedMonthKey && s.status === 'Selesai'
    ).length;
  }, [student.schedules, selectedMonthKey]);

  const chartData = useMemo(() => {
    return monthJournals.map((j) => ({
      dateLabel: formatShortDateId(j.date),
      fullDate: formatDateId(j.date, false),
      topic: j.topic,
      skor: j.understandingScore,
      fokus: j.focusRating,
    }));
  }, [monthJournals]);

  const avgScore = useMemo(() => {
    if (monthJournals.length === 0) return 0;
    return Math.round(
      monthJournals.reduce((sum, j) => sum + j.understandingScore, 0) /
        monthJournals.length
    );
  }, [monthJournals]);

  const curriculumProgress = useMemo(
    () => calculateCurriculumProgress(student),
    [student]
  );

  const handleSubmitEval = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveEvaluation({
      monthKey: selectedMonthKey,
      discipline,
      comprehension,
      activeness,
      strengths: strengths.trim(),
      improvements: improvements.trim(),
      nextMonthFocus: nextMonthFocus.trim(),
    });
  };

  return (
    <div className="space-y-6 print-container">
      {/* Screen Header & Period Filter */}
      <div className="no-print flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
            Raport &amp; Evaluasi Bulanan
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Grafik perkembangan skor pemahaman dan evaluasi kualitatif resmi untuk {student.name}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <select
            aria-label="Pilih Bulan"
            value={month}
            onChange={(e) => onChangeMonthKey(`${year}-${e.target.value}`)}
            className="rounded-xl border border-emerald-200 bg-white px-3.5 py-2 text-sm font-medium text-slate-800 cursor-pointer"
          >
            {MONTH_NAMES_ID.map((mName, idx) => {
              const val = String(idx + 1).padStart(2, '0');
              return (
                <option key={val} value={val}>
                  {mName}
                </option>
              );
            })}
          </select>

          <select
            aria-label="Pilih Tahun"
            value={year}
            onChange={(e) => onChangeMonthKey(`${e.target.value}-${month}`)}
            className="rounded-xl border border-emerald-200 bg-white px-3.5 py-2 text-sm font-mono tabular-nums font-medium text-slate-800 cursor-pointer"
          >
            {YEARS.map((y) => (
              <option key={y} value={y}>
                {y}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-[#0F766E] to-[#0D9488] hover:from-[#115E59] hover:to-[#0F766E] text-white text-sm font-semibold transition-all whitespace-nowrap shadow-sm"
          >
            <Printer className="w-4 h-4 shrink-0" />
            <span>Cetak Raport / Simpan PDF</span>
          </button>
        </div>
      </div>

      {/* Official Print Letterhead */}
      <div className="hidden print-only border-b-2 border-slate-900 pb-4 mb-5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-[#0F766E] text-white flex items-center justify-center">
              <GraduationCap className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-slate-900 font-display">
                LAPORAN PERKEMBANGAN BELAJAR BULANAN
              </h1>
              <p className="text-xs text-slate-600">
                {brandProfile?.brandName || 'Lentera Privat'} ·{' '}
                {brandProfile?.tagline || 'Program Pendampingan Belajar Terstruktur'}
                {brandProfile?.city ? ` (${brandProfile.city})` : ''}
              </p>
            </div>
          </div>
          <div className="text-right text-xs text-slate-600">
            <p className="font-semibold text-slate-900 text-sm">
              Periode: {formatMonthYearId(selectedMonthKey)}
            </p>
            <p>Pembimbing: {tutorName}</p>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-x-8 gap-y-1.5 text-sm border-t border-slate-200 pt-3">
          <div>
            <span className="text-slate-500">Nama Siswa:</span>{' '}
            <span className="font-semibold text-slate-900">{student.name}</span>
          </div>
          <div>
            <span className="text-slate-500">Orang Tua / Wali:</span>{' '}
            <span className="font-semibold text-slate-900">{student.parentName}</span>
          </div>
          <div>
            <span className="text-slate-500">Bidang Studi:</span>{' '}
            <span className="font-semibold text-slate-900">{student.subjectLabel}</span>
          </div>
          <div>
            <span className="text-slate-500">Sekolah / Kelas:</span>{' '}
            <span className="font-semibold text-slate-900">{student.schoolOrLevel}</span>
          </div>
        </div>
      </div>

      {/* Summary Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="print-card rounded-2xl bg-gradient-to-br from-emerald-50 to-white border border-emerald-200 p-5 shadow-sm">
          <p className="text-xs font-semibold text-emerald-800">
            Kehadiran Bulan {formatMonthYearId(selectedMonthKey)}
          </p>
          <p className="mt-1.5 text-2xl font-extrabold text-slate-900 font-display tabular-nums">
            {monthCompletedSessions} Sesi Selesai
          </p>
        </div>

        <div className="print-card rounded-2xl bg-gradient-to-br from-sky-50 to-white border border-sky-200 p-5 shadow-sm">
          <p className="text-xs font-semibold text-sky-800">
            Rata-rata Skor Pemahaman
          </p>
          <p className="mt-1.5 text-2xl font-extrabold text-[#0F766E] font-display tabular-nums">
            {avgScore} <span className="text-sm font-normal text-slate-500">/ 100</span>
          </p>
        </div>

        <div className="print-card rounded-2xl bg-gradient-to-br from-amber-50 to-white border border-amber-200 p-5 shadow-sm">
          <p className="text-xs font-semibold text-amber-800">
            Capaian Kurikulum Terkini
          </p>
          <p className="mt-1.5 text-2xl font-extrabold text-slate-900 font-display tabular-nums">
            {curriculumProgress.percentage}%{' '}
            <span className="text-sm font-normal text-slate-600">
              ({curriculumProgress.completed}/{curriculumProgress.total} indikator)
            </span>
          </p>
        </div>
      </div>

      {/* Recharts Learning Progress Chart */}
      <section className="print-card rounded-2xl bg-white border border-emerald-100 shadow-sm p-5 sm:p-6">
        <div className="flex items-center justify-between gap-2 mb-4">
          <div>
            <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-[#0F766E] no-print" />
              <span>Grafik Perkembangan Skor Pemahaman ({formatMonthYearId(selectedMonthKey)})</span>
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Data ditarik otomatis dari nilai evaluasi setiap pertemuan pada bulan terpilih.
            </p>
          </div>
        </div>

        {chartData.length === 0 ? (
          <div className="py-12 text-center border border-dashed border-slate-200 rounded-xl bg-slate-50/50">
            <p className="text-sm font-medium text-slate-700">
              Belum ada data jurnal les pada bulan {formatMonthYearId(selectedMonthKey)}.
            </p>
          </div>
        ) : (
          <div className="w-full h-72">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={chartData}
                margin={{ top: 10, right: 16, left: -12, bottom: 5 }}
              >
                <defs>
                  <linearGradient id="emeraldScoreFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#0F766E" stopOpacity={0.28} />
                    <stop offset="95%" stopColor="#0F766E" stopOpacity={0.03} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                <XAxis
                  dataKey="dateLabel"
                  tick={{ fontSize: 12, fill: '#64748B' }}
                  axisLine={{ stroke: '#CBD5E1' }}
                  tickLine={false}
                />
                <YAxis
                  domain={[0, 100]}
                  ticks={[0, 25, 50, 75, 100]}
                  tick={{ fontSize: 12, fill: '#64748B' }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  content={({ active, payload }) => {
                    if (!active || !payload || !payload.length) return null;
                    const data = payload[0].payload as (typeof chartData)[number];
                    return (
                      <div className="rounded-xl bg-white border border-emerald-200 shadow-lg px-3.5 py-2.5 text-xs max-w-xs">
                        <p className="font-semibold text-slate-900">{data.fullDate}</p>
                        <p className="text-slate-600 mt-0.5 line-clamp-2">{data.topic}</p>
                        <p className="mt-1.5 font-bold text-[#0F766E] tabular-nums">
                          Skor Pemahaman: {data.skor} / 100
                        </p>
                      </div>
                    );
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="skor"
                  stroke="#0F766E"
                  strokeWidth={2.5}
                  fill="url(#emeraldScoreFill)"
                  dot={{ r: 5, fill: '#0F766E', stroke: '#FFFFFF', strokeWidth: 2 }}
                  activeDot={{ r: 6.5, fill: '#F59E0B', stroke: '#FFFFFF', strokeWidth: 2 }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        )}
      </section>

      {/* Qualitative Evaluation: Admin Form OR Student Read-Only View */}
      {isAdmin ? (
        <section className="no-print rounded-2xl bg-white border border-emerald-100 shadow-sm p-5 sm:p-6">
          <div className="flex items-center justify-between gap-2 pb-4 mb-5 border-b border-slate-100">
            <div>
              <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                <Award className="w-5 h-5 text-amber-500" />
                <span>Evaluasi Kualitatif &amp; Catatan Raport</span>
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Penilaian deskriptif yang akan dicetak pada dokumen raport {formatMonthYearId(selectedMonthKey)}.
              </p>
            </div>
          </div>

          <form onSubmit={handleSubmitEval} className="space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">
                  Aspek Kedisiplinan
                </label>
                <select
                  value={discipline}
                  onChange={(e) => setDiscipline(e.target.value as AspectRating)}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900"
                >
                  {ASPECT_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">
                  Pemahaman Materi
                </label>
                <select
                  value={comprehension}
                  onChange={(e) => setComprehension(e.target.value as AspectRating)}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900"
                >
                  {ASPECT_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">
                  Keaktifan Bertanya &amp; Latihan
                </label>
                <select
                  value={activeness}
                  onChange={(e) => setActiveness(e.target.value as AspectRating)}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900"
                >
                  {ASPECT_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">
                  Catatan Kelebihan Siswa
                </label>
                <textarea
                  rows={4}
                  value={strengths}
                  onChange={(e) => setStrengths(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">
                  Area yang Perlu Ditingkatkan
                </label>
                <textarea
                  rows={4}
                  value={improvements}
                  onChange={(e) => setImprovements(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">
                  Fokus Bulan Depan
                </label>
                <textarea
                  rows={4}
                  value={nextMonthFocus}
                  onChange={(e) => setNextMonthFocus(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900"
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-2 border-t border-slate-100">
              <button
                type="submit"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#0F766E] hover:bg-[#115E59] text-white text-sm font-semibold transition-colors"
              >
                <Save className="w-4 h-4" />
                <span>Simpan Evaluasi Bulanan</span>
              </button>
            </div>
          </form>
        </section>
      ) : (
        <section className="no-print rounded-2xl bg-white border border-emerald-100 shadow-sm p-6 space-y-5">
          <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
            <Award className="w-5 h-5 text-amber-500" />
            <h2 className="text-lg font-bold text-slate-900">
              Evaluasi Pembimbing ({formatMonthYearId(selectedMonthKey)})
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="p-4 rounded-xl bg-emerald-50/70 border border-emerald-200">
              <p className="text-xs font-medium text-slate-600">Kedisiplinan</p>
              <p className="text-base font-bold text-[#0F766E] mt-1">{discipline}</p>
            </div>
            <div className="p-4 rounded-xl bg-sky-50/70 border border-sky-200">
              <p className="text-xs font-medium text-slate-600">Pemahaman Materi</p>
              <p className="text-base font-bold text-sky-800 mt-1">{comprehension}</p>
            </div>
            <div className="p-4 rounded-xl bg-amber-50/70 border border-amber-200">
              <p className="text-xs font-medium text-slate-600">Keaktifan Belajar</p>
              <p className="text-base font-bold text-amber-800 mt-1">{activeness}</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5 pt-2 text-sm">
            <div>
              <p className="font-bold text-[#0F766E] mb-1">Kelebihan Siswa</p>
              <p className="text-slate-700 leading-relaxed">
                {strengths || 'Siswa menunjukkan semangat belajar yang baik selama sesi berlangsung.'}
              </p>
            </div>
            <div>
              <p className="font-bold text-amber-700 mb-1">Perlu Ditingkatkan</p>
              <p className="text-slate-700 leading-relaxed">
                {improvements || 'Perbanyak latihan mandiri secara konsisten di luar jam les.'}
              </p>
            </div>
            <div>
              <p className="font-bold text-sky-800 mb-1">Fokus Bulan Depan</p>
              <p className="text-slate-700 leading-relaxed">
                {nextMonthFocus || 'Melanjutkan silabus bab berikutnya sesuai rencana pembelajaran.'}
              </p>
            </div>
          </div>
        </section>
      )}

      {/* Print-Only Qualitative Evaluation Summary & Signature Block */}
      <section className="hidden print-only space-y-5">
        <div className="print-card rounded-xl border border-slate-300 p-5">
          <h2 className="text-base font-bold text-slate-900 mb-3">
            Penilaian Aspek Kualitatif
          </h2>
          <table className="w-full text-sm border-collapse">
            <thead>
              <tr className="border-b border-slate-300 text-left text-slate-600">
                <th className="py-2 font-semibold">Aspek Evaluasi</th>
                <th className="py-2 font-semibold">Predikat</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              <tr>
                <td className="py-2 text-slate-800">Kedisiplinan &amp; Kesiapan Belajar</td>
                <td className="py-2 font-semibold text-[#0F766E]">{discipline}</td>
              </tr>
              <tr>
                <td className="py-2 text-slate-800">Pemahaman Materi</td>
                <td className="py-2 font-semibold text-[#0F766E]">{comprehension}</td>
              </tr>
              <tr>
                <td className="py-2 text-slate-800">Keaktifan Bertanya &amp; Latihan Soal</td>
                <td className="py-2 font-semibold text-[#0F766E]">{activeness}</td>
              </tr>
            </tbody>
          </table>

          <div className="mt-4 space-y-3 border-t border-slate-200 pt-4 text-sm">
            <div>
              <p className="font-semibold text-slate-800">Catatan Kelebihan Siswa:</p>
              <p className="text-slate-700 mt-0.5 leading-relaxed">
                {strengths || 'Siswa menunjukkan semangat belajar yang baik selama sesi berlangsung.'}
              </p>
            </div>
            <div>
              <p className="font-semibold text-slate-800">Area yang Perlu Ditingkatkan:</p>
              <p className="text-slate-700 mt-0.5 leading-relaxed">
                {improvements || 'Perbanyak latihan mandiri secara konsisten di luar jam les.'}
              </p>
            </div>
            <div>
              <p className="font-semibold text-slate-800">Fokus Pembelajaran Bulan Depan:</p>
              <p className="text-slate-700 mt-0.5 leading-relaxed">
                {nextMonthFocus || 'Melanjutkan silabus bab berikutnya sesuai rencana pembelajaran.'}
              </p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-12 pt-8 text-sm text-slate-800">
          <div className="text-center">
            <p>Mengetahui,</p>
            <p className="font-semibold">Orang Tua / Wali Siswa</p>
            <div className="h-16" />
            <p className="font-semibold underline underline-offset-4">
              {student.parentName}
            </p>
          </div>
          <div className="text-center">
            <p>Pembimbing Privat,</p>
            <p className="font-semibold">Guru / Tutor</p>
            <div className="h-16" />
            <p className="font-semibold underline underline-offset-4">
              {tutorName}
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
