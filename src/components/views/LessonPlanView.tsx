import React, { useMemo, useState } from 'react';
import {
  Plus,
  BookOpen,
  CheckSquare,
  Square,
  Trash2,
  ListPlus,
  X,
} from 'lucide-react';
import { LessonPlanTopic, StudentProfile, UserRole } from '../../types/tutoring';
import { calculateCurriculumProgress, generateId } from '../../utils/helpers';
import { Modal } from '../ui/Modal';

interface LessonPlanViewProps {
  role: UserRole;
  student: StudentProfile;
  onAddLessonPlan: (plan: LessonPlanTopic) => void;
  onToggleIndicator: (planId: string, indicatorId: string) => void;
  onAddIndicator: (planId: string, text: string) => void;
  onDeleteIndicator: (planId: string, indicatorId: string) => void;
  onDeleteLessonPlan: (planId: string) => void;
  onCelebrate?: (kind?: 'success' | 'milestone') => void;
}

export function LessonPlanView({
  role,
  student,
  onAddLessonPlan,
  onToggleIndicator,
  onAddIndicator,
  onDeleteIndicator,
  onDeleteLessonPlan,
  onCelebrate,
}: LessonPlanViewProps) {
  const isAdmin = role === 'admin';
  const [modalOpen, setModalOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [targetSessions, setTargetSessions] = useState('3');
  const [method, setMethod] = useState('');
  const [draftIndicators, setDraftIndicators] = useState<string[]>(['', '']);
  const [newIndicatorMap, setNewIndicatorMap] = useState<Record<string, string>>({});

  const progress = useMemo(() => calculateCurriculumProgress(student), [student]);

  const handleDraftIndicatorChange = (index: number, value: string) => {
    setDraftIndicators((prev) => prev.map((item, idx) => (idx === index ? value : item)));
  };

  const handleSubmitPlan = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    const cleanIndicators = draftIndicators
      .map((t) => t.trim())
      .filter(Boolean)
      .map((text) => ({
        id: generateId('ind'),
        text,
        completed: false,
      }));

    if (cleanIndicators.length === 0) {
      cleanIndicators.push({
        id: generateId('ind'),
        text: `Menguasai konsep dasar ${title.trim()}`,
        completed: false,
      });
    }

    onAddLessonPlan({
      id: generateId('lp'),
      title: title.trim(),
      targetSessions: Math.max(1, Number(targetSessions) || 1),
      method: method.trim() || 'Diskusi interaktif dan latihan terstruktur',
      indicators: cleanIndicators,
    });

    setTitle('');
    setTargetSessions('3');
    setMethod('');
    setDraftIndicators(['', '']);
    setModalOpen(false);
  };

  const handleAddInlineIndicator = (e: React.FormEvent, planId: string) => {
    e.preventDefault();
    const text = (newIndicatorMap[planId] ?? '').trim();
    if (!text) return;
    onAddIndicator(planId, text);
    setNewIndicatorMap((prev) => ({ ...prev, [planId]: '' }));
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
            {isAdmin ? 'Lesson Plan & Capaian Kurikulum' : 'Target Silabus Belajar'}
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Silabus belajar untuk {student.name} · {student.subjectLabel}
          </p>
        </div>

        {isAdmin && (
          <button
            type="button"
            onClick={() => setModalOpen(true)}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#0F766E] to-[#0D9488] hover:from-[#115E59] hover:to-[#0F766E] text-white text-sm font-semibold transition-all whitespace-nowrap shrink-0 shadow-sm"
          >
            <Plus className="w-4 h-4 shrink-0" />
            <span>Tambah Topik Silabus</span>
          </button>
        )}
      </div>

      {/* Overall Curriculum Progress Card */}
      <section className="rounded-2xl bg-gradient-to-r from-[#064E3B] via-[#0F766E] to-[#0D9488] text-white p-6 shadow-md">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-3">
          <div>
            <span className="text-xs font-semibold text-amber-300 block">
              Progres Keseluruhan Silabus Belajar
            </span>
            <h2 className="text-xl font-bold text-white mt-0.5">
              {progress.completed} dari {progress.total} Indikator Tercapai
            </h2>
          </div>
          <span className="text-3xl font-extrabold text-amber-300 font-display tabular-nums">
            {progress.percentage}%
          </span>
        </div>

        <div
          className="h-3 w-full rounded-full bg-white/20 overflow-hidden"
          role="progressbar"
          aria-valuenow={progress.percentage}
          aria-valuemin={0}
          aria-valuemax={100}
        >
          <div
            className="h-full rounded-full bg-amber-400 transition-all duration-300"
            style={{ width: `${progress.percentage}%` }}
          />
        </div>
      </section>

      {/* Lesson Plan Cards */}
      {student.lessonPlans.length === 0 ? (
        <div className="rounded-2xl bg-white border border-emerald-100 p-10 text-center shadow-sm">
          <div className="w-12 h-12 rounded-2xl bg-emerald-100 text-[#0F766E] flex items-center justify-center mx-auto mb-3">
            <BookOpen className="w-6 h-6" />
          </div>
          <h3 className="text-base font-semibold text-slate-900">
            Belum ada topik silabus tercatat
          </h3>
          <p className="text-sm text-slate-500 mt-1 max-w-md mx-auto">
            {isAdmin
              ? 'Buat rencana bab, target pertemuan, metode ajar, dan indikator capaian agar progres belajar terukur jelas.'
              : 'Rencana silabus akan tampil di sini setelah disusun oleh guru pembimbing.'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 items-start">
          {student.lessonPlans.map((plan, index) => {
            const doneCount = plan.indicators.filter((i) => i.completed).length;
            const totalCount = plan.indicators.length;
            const topicPct = totalCount === 0 ? 0 : Math.round((doneCount / totalCount) * 100);

            return (
              <article
                key={plan.id}
                className="rounded-2xl bg-white border border-emerald-100 shadow-sm overflow-hidden"
              >
                <div className="p-5 bg-gradient-to-r from-emerald-50/70 via-teal-50/40 to-white border-b border-emerald-100">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 mb-1">
                        <span className="font-mono tabular-nums font-bold text-[#0F766E]">
                          0{index + 1}
                        </span>
                        <span aria-hidden="true" className="text-slate-300">·</span>
                        <span className="tabular-nums">
                          Target {plan.targetSessions} Pertemuan
                        </span>
                        <span aria-hidden="true" className="text-slate-300">·</span>
                        <span className="tabular-nums font-bold text-amber-700">
                          {topicPct}% Selesai
                        </span>
                      </div>
                      <h3 className="text-lg font-bold text-slate-900 leading-snug">
                        {plan.title}
                      </h3>
                      <p className="text-sm text-slate-600 mt-1">
                        Metode: {plan.method}
                      </p>
                    </div>

                    {isAdmin && (
                      <button
                        type="button"
                        onClick={() => onDeleteLessonPlan(plan.id)}
                        className="p-2 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors shrink-0"
                        aria-label={`Hapus topik ${plan.title}`}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>

                  <div className="mt-3.5 h-2 w-full rounded-full bg-emerald-100 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-[#0F766E] transition-all duration-300"
                      style={{ width: `${topicPct}%` }}
                    />
                  </div>
                </div>

                {/* Checklist Indicators */}
                <div className="p-5 space-y-2.5">
                  <p className="text-xs font-semibold text-slate-500">
                    Indikator Capaian ({doneCount}/{totalCount})
                  </p>
                  <ul className="space-y-1.5">
                    {plan.indicators.map((ind) => (
                      <li
                        key={ind.id}
                        className="flex items-start justify-between gap-2 group py-1"
                      >
                        {isAdmin ? (
                          <button
                            type="button"
                            onClick={() => {
                              const willCompleteTopic =
                                !ind.completed &&
                                plan.indicators.every((item) =>
                                  item.id === ind.id ? true : item.completed
                                );
                              onToggleIndicator(plan.id, ind.id);
                              if (willCompleteTopic) {
                                onCelebrate?.('milestone');
                              }
                            }}
                            className="flex items-start gap-2.5 text-left flex-1 min-w-0 py-0.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0F766E] rounded"
                          >
                            {ind.completed ? (
                              <CheckSquare className="w-4 h-4 text-[#0F766E] shrink-0 mt-0.5" />
                            ) : (
                              <Square className="w-4 h-4 text-slate-400 group-hover:text-[#0F766E] shrink-0 mt-0.5" />
                            )}
                            <span
                              className={`text-sm leading-snug ${
                                ind.completed ? 'text-slate-500 line-through' : 'text-slate-800'
                              }`}
                            >
                              {ind.text}
                            </span>
                          </button>
                        ) : (
                          <div className="flex items-start gap-2.5 flex-1 min-w-0 py-0.5">
                            {ind.completed ? (
                              <CheckSquare className="w-4 h-4 text-[#0F766E] shrink-0 mt-0.5" />
                            ) : (
                              <Square className="w-4 h-4 text-slate-300 shrink-0 mt-0.5" />
                            )}
                            <span
                              className={`text-sm leading-snug ${
                                ind.completed ? 'text-[#0F766E] font-medium' : 'text-slate-700'
                              }`}
                            >
                              {ind.text}
                            </span>
                          </div>
                        )}

                        {isAdmin && (
                          <button
                            type="button"
                            onClick={() => onDeleteIndicator(plan.id, ind.id)}
                            className="p-1 text-slate-300 hover:text-rose-600 transition-colors shrink-0"
                            aria-label="Hapus indikator"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </li>
                    ))}
                  </ul>

                  {isAdmin && (
                    <form
                      onSubmit={(e) => handleAddInlineIndicator(e, plan.id)}
                      className="pt-3 mt-2 border-t border-slate-100 flex items-center gap-2"
                    >
                      <input
                        type="text"
                        value={newIndicatorMap[plan.id] ?? ''}
                        onChange={(e) =>
                          setNewIndicatorMap((prev) => ({ ...prev, [plan.id]: e.target.value }))
                        }
                        placeholder="Tambah indikator baru..."
                        className="flex-1 min-w-0 rounded-lg border border-slate-200 px-3 py-1.5 text-xs text-slate-900 placeholder:text-slate-400"
                      />
                      <button
                        type="submit"
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-[#0F766E] text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
                      >
                        <ListPlus className="w-3.5 h-3.5" />
                        <span>Tambah</span>
                      </button>
                    </form>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Modal Tambah Lesson Plan (Admin only) */}
      {isAdmin && (
        <Modal
          open={modalOpen}
          onClose={() => setModalOpen(false)}
          title="Tambah Topik Lesson Plan"
          subtitle={`Tambahkan bab atau kompetensi baru untuk ${student.name}`}
        >
          <form onSubmit={handleSubmitPlan} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">
                Judul Bab / Topik <span className="text-rose-600">*</span>
              </label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Contoh: Bab 7: Lingkaran & Garis Singgung"
                className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">
                  Target Pertemuan
                </label>
                <input
                  type="number"
                  min={1}
                  max={30}
                  value={targetSessions}
                  onChange={(e) => setTargetSessions(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm font-mono tabular-nums text-slate-900"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-sm font-medium text-slate-700 mb-1.5">
                  Metode Belajar
                </label>
                <input
                  type="text"
                  value={method}
                  onChange={(e) => setMethod(e.target.value)}
                  placeholder="Contoh: Eksplorasi alat peraga & drill soal"
                  className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900"
                />
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="block text-sm font-medium text-slate-700">
                  Indikator Capaian
                </label>
                <button
                  type="button"
                  onClick={() => setDraftIndicators((prev) => [...prev, ''])}
                  className="text-xs font-semibold text-[#0F766E] hover:underline"
                >
                  + Tambah Baris Indikator
                </button>
              </div>
              {draftIndicators.map((val, idx) => (
                <div key={idx} className="flex items-center gap-2">
                  <input
                    type="text"
                    value={val}
                    onChange={(e) => handleDraftIndicatorChange(idx, e.target.value)}
                    placeholder={`Indikator ke-${idx + 1}...`}
                    className="flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
                  />
                  {draftIndicators.length > 1 && (
                    <button
                      type="button"
                      onClick={() =>
                        setDraftIndicators((prev) => prev.filter((_, i) => i !== idx))
                      }
                      className="p-2 text-slate-400 hover:text-rose-600 rounded-lg"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  )}
                </div>
              ))}
            </div>

            <div className="flex items-center justify-end gap-3 pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100 rounded-lg"
              >
                Batal
              </button>
              <button
                type="submit"
                className="px-5 py-2 text-sm font-semibold text-white bg-[#0F766E] hover:bg-[#115E59] rounded-lg"
              >
                Simpan Topik
              </button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}
