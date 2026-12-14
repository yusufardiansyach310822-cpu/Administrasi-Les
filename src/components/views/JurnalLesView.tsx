import React, { useEffect, useState } from 'react';
import {
  Plus,
  Star,
  ImagePlus,
  Trash2,
  ChevronDown,
  ChevronUp,
  Copy,
  Maximize2,
  X,
  NotebookPen,
  Eye,
  EyeOff,
  Image as ImageIcon,
} from 'lucide-react';
import {
  JournalEntry,
  JournalPrefill,
  PracticeExercise,
  StudentProfile,
  UserRole,
} from '../../types/tutoring';
import {
  buildJournalWhatsAppReport,
  compressImageToBase64,
  formatDateId,
  generateId,
  getTodayDateStr,
} from '../../utils/helpers';
import { StudyToolsBar } from '../widgets/StudyToolsBar';

interface JurnalLesViewProps {
  role: UserRole;
  student: StudentProfile;
  tutorName: string;
  prefill: JournalPrefill | null;
  onClearPrefill: () => void;
  onAddJournal: (entry: JournalEntry) => void;
  onDeleteJournal: (journalId: string) => void;
  onNotify: (message: string, type?: 'success' | 'error' | 'info') => void;
}

export function JurnalLesView({
  role,
  student,
  tutorName,
  prefill,
  onClearPrefill,
  onAddJournal,
  onDeleteJournal,
  onNotify,
}: JurnalLesViewProps) {
  const isAdmin = role === 'admin';
  const [showForm, setShowForm] = useState(Boolean(prefill) && isAdmin);

  const [date, setDate] = useState(() => prefill?.date || getTodayDateStr());
  const [time, setTime] = useState(prefill?.time || '16:00 - 17:30');
  const [topic, setTopic] = useState(prefill?.topic || '');
  const [scheduleId, setScheduleId] = useState<string | undefined>(prefill?.scheduleId);
  const [teacherNotes, setTeacherNotes] = useState('');
  const [understandingScore, setUnderstandingScore] = useState(85);
  const [focusRating, setFocusRating] = useState(4);
  const [photoDataUrl, setPhotoDataUrl] = useState<string | undefined>(undefined);
  const [isCompressing, setIsCompressing] = useState(false);
  const [materialSummary, setMaterialSummary] = useState('');
  const [exercises, setExercises] = useState<PracticeExercise[]>([
    { id: generateId('ex'), question: '', answerKey: '' },
  ]);

  const [openAnswersMap, setOpenAnswersMap] = useState<Record<string, boolean>>({});
  const [focusViewEntry, setFocusViewEntry] = useState<JournalEntry | null>(null);
  const [focusShowAnswers, setFocusShowAnswers] = useState(false);
  const [zoomPhotoUrl, setZoomPhotoUrl] = useState<string | null>(null);
  const [brokenImages, setBrokenImages] = useState<Record<string, boolean>>({});

  useEffect(() => {
    if (prefill && isAdmin) {
      setShowForm(true);
      setDate(prefill.date);
      setTime(prefill.time);
      setTopic(prefill.topic);
      setScheduleId(prefill.scheduleId);
      if (prefill.photoDataUrl) {
        setPhotoDataUrl(prefill.photoDataUrl);
      }
    }
  }, [prefill, isAdmin]);

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsCompressing(true);
    try {
      const compressed = await compressImageToBase64(file);
      setPhotoDataUrl(compressed);
      const approxKb = Math.round((compressed.length * 3) / 4 / 1024);
      onNotify(`Foto berhasil dikompres otomatis (${approxKb} KB).`, 'success');
    } catch (err) {
      onNotify(
        err instanceof Error ? err.message : 'Gagal memproses gambar.',
        'error'
      );
    } finally {
      setIsCompressing(false);
      e.target.value = '';
    }
  };

  const handleExerciseChange = (
    id: string,
    field: 'question' | 'answerKey',
    value: string
  ) => {
    setExercises((prev) =>
      prev.map((ex) => (ex.id === id ? { ...ex, [field]: value } : ex))
    );
  };

  const handleSubmitJournal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!date || !topic.trim() || !materialSummary.trim()) return;

    const validExercises = exercises.filter(
      (ex) => ex.question.trim() || ex.answerKey.trim()
    );

    const newEntry: JournalEntry = {
      id: generateId('jrn'),
      scheduleId,
      date,
      time: time.trim() || '16:00 - 17:30',
      topic: topic.trim(),
      teacherNotes: teacherNotes.trim() || 'Sesi berjalan kondusif dan lancar.',
      understandingScore: Math.min(100, Math.max(1, Number(understandingScore) || 80)),
      focusRating: Math.min(5, Math.max(1, focusRating)),
      photoDataUrl,
      materialSummary: materialSummary.trim(),
      exercises: validExercises,
    };

    onAddJournal(newEntry);
    onClearPrefill();

    setTopic('');
    setScheduleId(undefined);
    setTeacherNotes('');
    setUnderstandingScore(85);
    setFocusRating(4);
    setPhotoDataUrl(undefined);
    setMaterialSummary('');
    setExercises([{ id: generateId('ex'), question: '', answerKey: '' }]);
    setShowForm(false);
  };

  const handleCopyWhatsApp = async (entry: JournalEntry) => {
    const text = buildJournalWhatsAppReport(student, entry, tutorName);
    try {
      await navigator.clipboard.writeText(text);
      onNotify('Laporan evaluasi WhatsApp berhasil disalin.', 'success');
    } catch {
      onNotify('Gagal menyalin ke clipboard browser.', 'error');
    }
  };

  const sortedJournals = student.journals
    .slice()
    .sort((a, b) => b.date.localeCompare(a.date));

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
            {isAdmin ? 'Jurnal Les, Materi & Latihan Soal' : 'Ringkasan Materi & Latihan Soal'}
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            {isAdmin
              ? `Catatan evaluasi sesi, foto dokumentasi terkompresi, dan soal latihan untuk ${student.name}`
              : `Materi belajar, catatan foto papan/buku, serta latihan soal mandiri untuk ${student.name}`}
          </p>
        </div>

        {isAdmin && (
          <button
            type="button"
            onClick={() => {
              if (showForm) onClearPrefill();
              setShowForm((v) => !v);
            }}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#0F766E] to-[#0D9488] hover:from-[#115E59] hover:to-[#0F766E] text-white text-sm font-semibold transition-all whitespace-nowrap shrink-0 shadow-sm"
          >
            {showForm ? (
              <>
                <X className="w-4 h-4 shrink-0" />
                <span>Tutup Form Jurnal</span>
              </>
            ) : (
              <>
                <Plus className="w-4 h-4 shrink-0" />
                <span>Catat Pertemuan Baru</span>
              </>
            )}
          </button>
        )}
      </div>

      {/* Form Input Pertemuan (Admin only) */}
      {isAdmin && showForm && (
        <section className="rounded-2xl bg-white border border-emerald-200 shadow-sm p-5 sm:p-6">
          <div className="flex items-start justify-between gap-3 pb-4 mb-5 border-b border-slate-100">
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                Form Catatan Pertemuan Les
              </h2>
              {prefill && (
                <p className="text-xs font-semibold text-[#0F766E] mt-1">
                  Data tanggal, jam, dan topik otomatis terisi dari jadwal selesai.
                </p>
              )}
            </div>
          </div>

          <form onSubmit={handleSubmitJournal} className="space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">
                  Tanggal <span className="text-rose-600">*</span>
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
                  Jam Belajar
                </label>
                <input
                  type="text"
                  value={time}
                  onChange={(e) => setTime(e.target.value)}
                  placeholder="16:00 - 17:30"
                  className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm font-mono tabular-nums text-slate-900"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-sm font-medium text-slate-700 mb-1.5">
                  Topik Bahasan <span className="text-rose-600">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  placeholder="Contoh: SPLDV Metode Substitusi"
                  className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 p-4 rounded-xl bg-emerald-50/50 border border-emerald-200/70">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="text-sm font-medium text-slate-700">
                    Skor Pemahaman Materi (1–100)
                  </label>
                  <span className="text-lg font-bold font-mono tabular-nums text-[#0F766E]">
                    {understandingScore}
                  </span>
                </div>
                <div className="flex items-center gap-3">
                  <input
                    type="range"
                    min={1}
                    max={100}
                    value={understandingScore}
                    onChange={(e) => setUnderstandingScore(Number(e.target.value))}
                    className="flex-1 accent-[#0F766E] cursor-pointer"
                  />
                  <input
                    type="number"
                    min={1}
                    max={100}
                    value={understandingScore}
                    onChange={(e) =>
                      setUnderstandingScore(Math.min(100, Math.max(1, Number(e.target.value) || 1)))
                    }
                    className="w-16 rounded-lg border border-slate-300 bg-white px-2 py-1.5 text-sm font-mono tabular-nums text-center text-slate-900"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Tingkat Fokus Belajar ({focusRating}/5 Bintang)
                </label>
                <div className="flex items-center gap-1.5">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setFocusRating(star)}
                      className="p-1.5 rounded-lg hover:bg-amber-50 transition-colors"
                    >
                      <Star
                        className={`w-6 h-6 transition-colors ${
                          star <= focusRating
                            ? 'fill-[#F59E0B] text-[#F59E0B]'
                            : 'text-slate-300'
                        }`}
                      />
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">
                  Ringkasan Materi Inti <span className="text-rose-600">*</span>
                </label>
                <textarea
                  required
                  rows={4}
                  value={materialSummary}
                  onChange={(e) => setMaterialSummary(e.target.value)}
                  placeholder="Tuliskan poin rumus, kaidah, atau ringkasan materi yang dipelajari bersama siswa..."
                  className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">
                  Catatan Pribadi Guru (Disembunyikan dari Akun Siswa)
                </label>
                <textarea
                  rows={4}
                  value={teacherNotes}
                  onChange={(e) => setTeacherNotes(e.target.value)}
                  placeholder="Evaluasi internal guru mengenai ketelitian, fokus, atau catatan laporan WA..."
                  className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">
                Foto Dokumentasi Les (Otomatis dikompres maks. 600px JPEG)
              </label>
              <div className="flex flex-wrap items-center gap-4">
                <label className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-emerald-200 bg-emerald-50/50 hover:bg-emerald-50 text-sm font-semibold text-[#0F766E] cursor-pointer transition-colors">
                  <ImagePlus className="w-4 h-4" />
                  <span>{isCompressing ? 'Mengompres...' : 'Pilih Foto Catatan / Papan'}</span>
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={handlePhotoUpload}
                    disabled={isCompressing}
                  />
                </label>

                {photoDataUrl && (
                  <div className="flex items-center gap-3 p-2 rounded-xl border border-slate-200 bg-slate-50">
                    <img
                      src={photoDataUrl}
                      alt="Preview dokumentasi les"
                      referrerPolicy="no-referrer"
                      className="w-16 h-12 object-cover rounded-lg border border-slate-200"
                    />
                    <button
                      type="button"
                      onClick={() => setPhotoDataUrl(undefined)}
                      className="text-xs font-medium text-rose-600 hover:underline px-1"
                    >
                      Hapus Foto
                    </button>
                  </div>
                )}
              </div>
            </div>

            <div className="space-y-3 pt-2 border-t border-slate-100">
              <div className="flex items-center justify-between">
                <label className="block text-sm font-semibold text-slate-800">
                  Latihan Soal &amp; Pembahasan / Kunci Jawaban
                </label>
                <button
                  type="button"
                  onClick={() =>
                    setExercises((prev) => [
                      ...prev,
                      { id: generateId('ex'), question: '', answerKey: '' },
                    ])
                  }
                  className="text-xs font-semibold text-[#0F766E] hover:underline"
                >
                  + Tambah Soal Latihan
                </button>
              </div>

              <div className="space-y-3">
                {exercises.map((ex, idx) => (
                  <div
                    key={ex.id}
                    className="p-4 rounded-xl border border-slate-200 bg-slate-50/70 space-y-3"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-slate-600">
                        Soal Latihan #{idx + 1}
                      </span>
                      {exercises.length > 1 && (
                        <button
                          type="button"
                          onClick={() =>
                            setExercises((prev) => prev.filter((item) => item.id !== ex.id))
                          }
                          className="text-xs text-rose-600 hover:underline"
                        >
                          Hapus Soal
                        </button>
                      )}
                    </div>
                    <textarea
                      rows={2}
                      value={ex.question}
                      onChange={(e) => handleExerciseChange(ex.id, 'question', e.target.value)}
                      placeholder="Tulis pertanyaan soal latihan..."
                      className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
                    />
                    <textarea
                      rows={2}
                      value={ex.answerKey}
                      onChange={(e) => handleExerciseChange(ex.id, 'answerKey', e.target.value)}
                      placeholder="Tulis kunci jawaban & langkah pembahasan..."
                      className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
                    />
                  </div>
                ))}
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={() => {
                  onClearPrefill();
                  setShowForm(false);
                }}
                className="px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100 rounded-lg"
              >
                Batal
              </button>
              <button
                type="submit"
                className="px-5 py-2.5 text-sm font-semibold text-white bg-[#0F766E] hover:bg-[#115E59] rounded-xl"
              >
                Simpan Jurnal Pertemuan
              </button>
            </div>
          </form>
        </section>
      )}

      {/* Journal History Cards */}
      {sortedJournals.length === 0 ? (
        <div className="rounded-2xl bg-white border border-emerald-100 p-10 text-center shadow-sm">
          <div className="w-12 h-12 rounded-2xl bg-emerald-100 text-[#0F766E] flex items-center justify-center mx-auto mb-3">
            <NotebookPen className="w-6 h-6" />
          </div>
          <h3 className="text-base font-semibold text-slate-900">
            Belum ada catatan materi &amp; jurnal les
          </h3>
          <p className="text-sm text-slate-500 mt-1 max-w-md mx-auto">
            {isAdmin
              ? 'Mulai catat ringkasan materi, skor pemahaman, foto dokumentasi, dan soal latihan setelah sesi belajar selesai.'
              : 'Ringkasan materi dan soal latihan akan tampil di sini setelah pertemuan selesai.'}
          </p>
        </div>
      ) : (
        <div className="space-y-5">
          {sortedJournals.map((entry) => {
            const answersOpen = Boolean(openAnswersMap[entry.id]);
            const isBroken = Boolean(brokenImages[entry.id]);

            return (
              <article
                key={entry.id}
                className="rounded-2xl bg-white border border-emerald-100 shadow-sm overflow-hidden"
              >
                {/* Card Header */}
                <div className="px-5 py-4 bg-gradient-to-r from-emerald-50/70 via-teal-50/30 to-white border-b border-emerald-100 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-slate-500 mb-1">
                      <span className="font-semibold text-slate-700 tabular-nums">
                        {formatDateId(entry.date)}
                      </span>
                      <span aria-hidden="true" className="text-slate-300">·</span>
                      <span className="font-mono tabular-nums">{entry.time} WIB</span>
                      <span aria-hidden="true" className="text-slate-300">·</span>
                      <span className="font-bold text-[#0F766E] tabular-nums">
                        Skor Pemahaman: {entry.understandingScore}/100
                      </span>
                      <span aria-hidden="true" className="text-slate-300">·</span>
                      <span className="inline-flex items-center gap-0.5">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <Star
                            key={star}
                            className={`w-3.5 h-3.5 ${
                              star <= entry.focusRating
                                ? 'fill-[#F59E0B] text-[#F59E0B]'
                                : 'text-slate-200'
                            }`}
                          />
                        ))}
                      </span>
                    </div>
                    <h3 className="text-lg font-bold text-slate-900">{entry.topic}</h3>
                  </div>

                  {/* Card Actions */}
                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => {
                        setFocusShowAnswers(false);
                        setFocusViewEntry(entry);
                      }}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-emerald-200 bg-emerald-100/70 hover:bg-emerald-200/70 text-[#0F766E] text-xs font-semibold transition-colors whitespace-nowrap"
                    >
                      <Maximize2 className="w-3.5 h-3.5" />
                      <span>Mode Layar Siswa</span>
                    </button>

                    {isAdmin && (
                      <>
                        <button
                          type="button"
                          onClick={() => handleCopyWhatsApp(entry)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-amber-200 bg-amber-50 hover:bg-amber-100 text-amber-800 text-xs font-semibold transition-colors whitespace-nowrap"
                        >
                          <Copy className="w-3.5 h-3.5" />
                          <span>Salin Laporan WA</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => onDeleteJournal(entry.id)}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                          aria-label={`Hapus jurnal ${entry.topic}`}
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </>
                    )}
                  </div>
                </div>

                {/* Card Body */}
                <div className="p-5 grid grid-cols-1 lg:grid-cols-12 gap-6">
                  <div className={`${entry.photoDataUrl ? 'lg:col-span-8' : 'lg:col-span-12'} space-y-4`}>
                    <div>
                      <h4 className="text-xs font-bold text-[#0F766E] mb-1.5">
                        Ringkasan Materi Inti
                      </h4>
                      <p className="text-sm text-slate-800 whitespace-pre-line leading-relaxed">
                        {entry.materialSummary}
                      </p>
                    </div>

                    {isAdmin && entry.teacherNotes && (
                      <div className="pt-3 border-t border-slate-100">
                        <h4 className="text-xs font-semibold text-slate-500 mb-1">
                          Catatan Pribadi Guru
                        </h4>
                        <p className="text-sm text-slate-600 leading-relaxed">
                          {entry.teacherNotes}
                        </p>
                      </div>
                    )}

                    {/* Practice Exercises & Accordion Answer Key */}
                    {entry.exercises.length > 0 && (
                      <div className="pt-3 border-t border-slate-100 space-y-3">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <h4 className="text-xs font-bold text-amber-700">
                            Latihan Soal ({entry.exercises.length} butir)
                          </h4>
                          <button
                            type="button"
                            onClick={() =>
                              setOpenAnswersMap((prev) => ({
                                ...prev,
                                [entry.id]: !prev[entry.id],
                              }))
                            }
                            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0F766E] hover:underline"
                          >
                            {answersOpen ? (
                              <>
                                <ChevronUp className="w-3.5 h-3.5" />
                                <span>Tutup Kunci Jawaban &amp; Pembahasan</span>
                              </>
                            ) : (
                              <>
                                <ChevronDown className="w-3.5 h-3.5" />
                                <span>Lihat Kunci Jawaban &amp; Pembahasan</span>
                              </>
                            )}
                          </button>
                        </div>

                        <ol className="space-y-2.5">
                          {entry.exercises.map((ex, i) => (
                            <li key={ex.id} className="text-sm text-slate-800 space-y-1.5">
                              <p className="font-medium leading-relaxed">
                                <span className="font-mono text-[#0F766E] font-bold mr-1.5">
                                  {i + 1}.
                                </span>
                                {ex.question}
                              </p>
                              {answersOpen && ex.answerKey && (
                                <div className="ml-5 p-3 rounded-xl bg-emerald-50/70 border border-emerald-200 text-xs sm:text-sm text-slate-700 leading-relaxed">
                                  <span className="font-semibold text-[#0F766E] block mb-0.5">
                                    Pembahasan / Kunci:
                                  </span>
                                  {ex.answerKey}
                                </div>
                              )}
                            </li>
                          ))}
                        </ol>
                      </div>
                    )}
                  </div>

                  {/* Photo Preview Column */}
                  {entry.photoDataUrl && (
                    <div className="lg:col-span-4">
                      <h4 className="text-xs font-semibold text-slate-500 mb-2">
                        Dokumentasi Sesi
                      </h4>
                      {isBroken ? (
                        <div className="aspect-[4/3] rounded-xl border border-slate-200 bg-slate-100 flex flex-col items-center justify-center p-4 text-center text-slate-500">
                          <ImageIcon className="w-7 h-7 mb-1.5 text-slate-400" />
                          <span className="text-xs font-medium">{entry.topic}</span>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setZoomPhotoUrl(entry.photoDataUrl ?? null)}
                          className="group relative block w-full overflow-hidden rounded-xl border border-emerald-200 bg-slate-100 aspect-[4/3] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0F766E]"
                        >
                          <img
                            src={entry.photoDataUrl}
                            alt={`Dokumentasi ${entry.topic}`}
                            referrerPolicy="no-referrer"
                            onError={() =>
                              setBrokenImages((prev) => ({ ...prev, [entry.id]: true }))
                            }
                            className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-200"
                          />
                        </button>
                      )}
                    </div>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Mode Layar Siswa (Focus View Overlay) */}
      {focusViewEntry && (
        <div
          className="no-print fixed inset-0 z-50 bg-[#F7FBFA] overflow-y-auto flex flex-col"
          role="dialog"
          aria-modal="true"
          aria-label="Mode Layar Siswa"
        >
          <div className="sticky top-0 z-10 bg-gradient-to-r from-[#064E3B] to-[#0F766E] text-white px-4 sm:px-8 py-4 shadow-md">
            <div className="max-w-4xl mx-auto flex flex-wrap items-center justify-between gap-3">
              <div>
                <span className="text-xs font-semibold text-amber-300 block">
                  Mode Layar Siswa · {student.name}
                </span>
                <h2 className="text-lg sm:text-xl font-bold text-white">
                  {focusViewEntry.topic}
                </h2>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <StudyToolsBar compactOnDark onNotify={onNotify} />
                {focusViewEntry.exercises.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setFocusShowAnswers((v) => !v)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/15 hover:bg-white/25 border border-white/20 text-white text-xs sm:text-sm font-semibold transition-colors"
                  >
                    {focusShowAnswers ? (
                      <>
                        <EyeOff className="w-4 h-4" />
                        <span>Sembunyikan Kunci</span>
                      </>
                    ) : (
                      <>
                        <Eye className="w-4 h-4 text-amber-300" />
                        <span>Tampilkan Pembahasan</span>
                      </>
                    )}
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => setFocusViewEntry(null)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs sm:text-sm font-bold transition-colors"
                >
                  <X className="w-4 h-4" />
                  <span>Keluar Mode Siswa</span>
                </button>
              </div>
            </div>
          </div>

          <div className="flex-1 px-4 sm:px-8 py-8">
            <div className="max-w-4xl mx-auto space-y-8">
              <div className="text-sm font-medium text-slate-600 tabular-nums">
                {formatDateId(focusViewEntry.date)} · {focusViewEntry.time} WIB · {student.subjectLabel}
              </div>

              <section className="rounded-2xl border border-emerald-200 bg-white p-6 sm:p-8 shadow-sm">
                <h3 className="text-base font-bold text-[#0F766E] mb-3">
                  Ringkasan Materi Inti
                </h3>
                <p className="text-base sm:text-lg text-slate-800 whitespace-pre-line leading-relaxed">
                  {focusViewEntry.materialSummary}
                </p>
              </section>

              {focusViewEntry.photoDataUrl && !brokenImages[focusViewEntry.id] && (
                <section>
                  <h3 className="text-sm font-semibold text-slate-600 mb-3">
                    Catatan Visual Pertemuan
                  </h3>
                  <img
                    src={focusViewEntry.photoDataUrl}
                    alt={`Catatan ${focusViewEntry.topic}`}
                    referrerPolicy="no-referrer"
                    className="w-full max-h-[420px] object-contain rounded-2xl border border-emerald-200 bg-white p-2"
                  />
                </section>
              )}

              {focusViewEntry.exercises.length > 0 && (
                <section className="space-y-4">
                  <h3 className="text-lg font-bold text-slate-900">
                    Latihan Soal Bersama
                  </h3>
                  <div className="space-y-4">
                    {focusViewEntry.exercises.map((ex, idx) => (
                      <div
                        key={ex.id}
                        className="rounded-2xl border border-emerald-100 bg-white p-5 sm:p-6 space-y-3 shadow-sm"
                      >
                        <p className="text-base sm:text-lg font-medium text-slate-900 leading-relaxed">
                          <span className="font-mono text-[#0F766E] font-bold mr-2">
                            {idx + 1}.
                          </span>
                          {ex.question}
                        </p>
                        {focusShowAnswers && ex.answerKey && (
                          <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-sm sm:text-base text-slate-800 leading-relaxed">
                            <span className="font-semibold text-[#0F766E] block mb-1">
                              Pembahasan:
                            </span>
                            {ex.answerKey}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </section>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Photo Zoom Modal */}
      {zoomPhotoUrl && (
        <div
          className="no-print fixed inset-0 z-50 bg-slate-950/80 flex items-center justify-center p-4"
          onClick={() => setZoomPhotoUrl(null)}
        >
          <div className="relative max-w-3xl w-full" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              onClick={() => setZoomPhotoUrl(null)}
              className="absolute -top-11 right-0 p-2 rounded-lg bg-white/10 text-white hover:bg-white/20"
              aria-label="Tutup foto"
            >
              <X className="w-5 h-5" />
            </button>
            <img
              src={zoomPhotoUrl}
              alt="Dokumentasi les ukuran penuh"
              referrerPolicy="no-referrer"
              className="w-full max-h-[82vh] object-contain rounded-xl bg-white"
            />
          </div>
        </div>
      )}
    </div>
  );
}
