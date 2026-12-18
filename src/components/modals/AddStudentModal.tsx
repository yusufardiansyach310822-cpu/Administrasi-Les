import React, { useEffect, useMemo, useState } from 'react';
import { CalendarDays } from 'lucide-react';
import { ScheduleItem } from '../../types/tutoring';
import {
  formatShortDateId,
  generateRecurringScheduleItems,
  getTodayDateStr,
} from '../../utils/helpers';
import { Modal } from '../ui/Modal';
import { RupiahInput } from '../ui/RupiahInput';

export interface AddStudentPrefill {
  name?: string;
  parentEmail?: string;
  parentName?: string;
  schoolOrLevel?: string;
  sessionRate?: number;
}

interface AddStudentModalProps {
  open: boolean;
  onClose: () => void;
  prefill?: AddStudentPrefill | null;
  onAdd: (payload: {
    name: string;
    parentEmail: string;
    subjectLabel: string;
    parentName: string;
    schoolOrLevel: string;
    sessionRate: number;
    hideBillingFromStudent: boolean;
    initialSchedules: ScheduleItem[];
  }) => Promise<boolean>;
}

const WEEKDAY_BUTTONS = [
  { day: 1, short: 'Sen' },
  { day: 2, short: 'Sel' },
  { day: 3, short: 'Rab' },
  { day: 4, short: 'Kam' },
  { day: 5, short: 'Jum' },
  { day: 6, short: 'Sab' },
  { day: 0, short: 'Min' },
];

export function AddStudentModal({ open, onClose, prefill, onAdd }: AddStudentModalProps) {
  const [name, setName] = useState('');
  const [parentEmail, setParentEmail] = useState('');
  const [subjectLabel, setSubjectLabel] = useState('');
  const [parentName, setParentName] = useState('');
  const [schoolOrLevel, setSchoolOrLevel] = useState('');
  const [sessionRate, setSessionRate] = useState<number>(100000);
  const [hideBillingFromStudent, setHideBillingFromStudent] = useState(false);

  // Weekly Routine Schedule Builder
  const [enableRoutineSchedule, setEnableRoutineSchedule] = useState(false);
  const [routineDays, setRoutineDays] = useState<number[]>([5]); // Default Jumat
  const [routineStartTime, setRoutineStartTime] = useState('16:00');
  const [routineEndTime, setRoutineEndTime] = useState('17:30');
  const [routineStartDate, setRoutineStartDate] = useState(() => getTodayDateStr());
  const [routineWeeks, setRoutineWeeks] = useState<number>(4);
  const [routineTopic, setRoutineTopic] = useState('');

  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!open) return;
    if (prefill) {
      setName(prefill.name || '');
      setParentEmail(prefill.parentEmail || '');
      setParentName(prefill.parentName || '');
      setSchoolOrLevel(prefill.schoolOrLevel || '');
      if (typeof prefill.sessionRate === 'number' && prefill.sessionRate > 0) {
        setSessionRate(prefill.sessionRate);
      }
      setSubjectLabel('');
    }
  }, [open, prefill]);

  const toggleDay = (day: number) => {
    setRoutineDays((prev) =>
      prev.includes(day) ? prev.filter((d) => d !== day) : [...prev, day]
    );
  };

  const previewSchedules = useMemo(() => {
    if (!enableRoutineSchedule || routineDays.length === 0) return [];
    const fallbackTopic = subjectLabel.trim()
      ? `Pertemuan Rutin ${subjectLabel.trim()}`
      : 'Pertemuan Les Privat';
    return generateRecurringScheduleItems({
      daysOfWeek: routineDays,
      startDate: routineStartDate,
      weeksCount: routineWeeks,
      startTime: routineStartTime,
      endTime: routineEndTime,
      topic: routineTopic.trim() || fallbackTopic,
    });
  }, [
    enableRoutineSchedule,
    routineDays,
    routineStartDate,
    routineWeeks,
    routineStartTime,
    routineEndTime,
    routineTopic,
    subjectLabel,
  ]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !subjectLabel.trim()) return;

    setSubmitting(true);
    const ok = await onAdd({
      name: name.trim().slice(0, 100),
      parentEmail: parentEmail.trim().toLowerCase().slice(0, 160),
      subjectLabel: subjectLabel.trim().slice(0, 120),
      parentName: (parentName.trim() || 'Orang Tua Siswa').slice(0, 100),
      schoolOrLevel: (schoolOrLevel.trim() || 'Program Privat').slice(0, 120),
      sessionRate: Math.max(0, Number(sessionRate) || 0),
      hideBillingFromStudent,
      initialSchedules: previewSchedules,
    });
    setSubmitting(false);

    if (ok) {
      setName('');
      setParentEmail('');
      setSubjectLabel('');
      setParentName('');
      setSchoolOrLevel('');
      setSessionRate(100000);
      setHideBillingFromStudent(false);
      setEnableRoutineSchedule(false);
      setRoutineDays([5]);
      setRoutineTopic('');
      setRoutineWeeks(4);
      onClose();
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      maxWidthClass="max-w-xl"
      title={prefill?.name ? `Tambah Mapel Baru untuk ${prefill.name}` : 'Tambah Profil & Akses Siswa Baru'}
      subtitle={
        prefill?.name
          ? 'Siswa dengan dua mapel tetap memakai Gmail orang tua yang sama agar mudah dipantau dalam satu akun.'
          : 'Isi biodata siswa, tarif per pertemuan, dan jadwal rutin mingguan jika sudah pasti.'
      }
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">
              Nama Lengkap Siswa <span className="text-rose-600">*</span>
            </label>
            <input
              type="text"
              required
              maxLength={100}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Contoh: Danishwara"
              className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0F766E]/25 focus:border-[#0F766E]"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">
              Mata Pelajaran &amp; Jenjang <span className="text-rose-600">*</span>
            </label>
            <input
              type="text"
              required
              maxLength={120}
              value={subjectLabel}
              onChange={(e) => setSubjectLabel(e.target.value)}
              placeholder="Contoh: Matematika / Mengaji"
              className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0F766E]/25 focus:border-[#0F766E]"
            />
          </div>
        </div>

        <div className="p-3.5 rounded-xl bg-emerald-50/70 border border-emerald-200 space-y-2">
          <label className="block text-xs font-semibold text-[#0F766E]">
            Email Google (Gmail) Siswa / Orang Tua <span className="font-normal text-slate-500">(Opsional — boleh dikosongkan dulu)</span>
          </label>
          <input
            type="email"
            maxLength={160}
            value={parentEmail}
            onChange={(e) => setParentEmail(e.target.value)}
            placeholder="Kosongkan jika ingin diisi belakangan (misal: ortu@gmail.com)"
            className="w-full rounded-lg border border-emerald-300 bg-white px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#0F766E]/25 focus:border-[#0F766E]"
          />
          <p className="text-[11px] text-slate-600">
            Jika anak mengikuti 2 mapel (misal Matematika &amp; Mengaji), gunakan Gmail yang sama agar orang tua bisa langsung berganti mapel dari satu akun.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">
              Nama Orang Tua / Wali
            </label>
            <input
              type="text"
              maxLength={100}
              value={parentName}
              onChange={(e) => setParentName(e.target.value)}
              placeholder="Contoh: Ibu Sinta"
              className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0F766E]/25 focus:border-[#0F766E]"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">
              Sekolah / Kelas
            </label>
            <input
              type="text"
              maxLength={120}
              value={schoolOrLevel}
              onChange={(e) => setSchoolOrLevel(e.target.value)}
              placeholder="Contoh: SD Kelas 5"
              className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0F766E]/25 focus:border-[#0F766E]"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1.5">
            Tarif Les Per Pertemuan
          </label>
          <RupiahInput
            value={sessionRate}
            onChange={setSessionRate}
            placeholder="Contoh: 112.000"
          />
          <p className="text-[11px] text-slate-500 mt-1">
            Bebas ketik nominal berapa pun (misal 112.000 atau 85.000) — titik ribuan terformat otomatis.
          </p>
        </div>

        {/* Optional Weekly Routine Schedule Generator */}
        <div className="rounded-xl border border-sky-200 bg-sky-50/60 p-3.5 space-y-3">
          <label className="flex items-start gap-2.5 cursor-pointer">
            <input
              type="checkbox"
              checked={enableRoutineSchedule}
              onChange={(e) => setEnableRoutineSchedule(e.target.checked)}
              className="mt-0.5 rounded border-slate-300 text-[#0F766E] focus:ring-[#0F766E]"
            />
            <span className="text-xs text-slate-700 leading-relaxed">
              <span className="font-bold text-sky-950 flex items-center gap-1.5">
                <CalendarDays className="w-3.5 h-3.5 text-sky-700" />
                <span>Langsung Isi Jadwal Rutin Mingguan ke Kalender</span>
              </span>
              Pilih hari rutin (misal tiap Jumat sore) agar tanggal-tanggal pertemuannya otomatis langsung masuk ke kalender.
            </span>
          </label>

          {enableRoutineSchedule && (
            <div className="space-y-3 pt-2 border-t border-sky-200/80">
              <div>
                <span className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Pilih Hari Mengajar Rutin
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {WEEKDAY_BUTTONS.map((wb) => {
                    const active = routineDays.includes(wb.day);
                    return (
                      <button
                        key={wb.day}
                        type="button"
                        onClick={() => toggleDay(wb.day)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition-colors ${
                          active
                            ? 'bg-[#0F766E] border-[#0F766E] text-white shadow-xs'
                            : 'bg-white border-slate-300 text-slate-700 hover:bg-slate-50'
                        }`}
                      >
                        {wb.short}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                    Mulai Tanggal
                  </label>
                  <input
                    type="date"
                    value={routineStartDate}
                    onChange={(e) => setRoutineStartDate(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-mono text-slate-900"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                    Jam Mulai
                  </label>
                  <input
                    type="time"
                    value={routineStartTime}
                    onChange={(e) => setRoutineStartTime(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-mono text-slate-900"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                    Jam Selesai
                  </label>
                  <input
                    type="time"
                    value={routineEndTime}
                    onChange={(e) => setRoutineEndTime(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-mono text-slate-900"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                    Buat Untuk
                  </label>
                  <select
                    value={routineWeeks}
                    onChange={(e) => setRoutineWeeks(Number(e.target.value))}
                    className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-900"
                  >
                    <option value={4}>4 Pekan</option>
                    <option value={8}>8 Pekan</option>
                    <option value={12}>12 Pekan</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                  Topik / Keterangan Awal (Opsional)
                </label>
                <input
                  type="text"
                  maxLength={180}
                  value={routineTopic}
                  onChange={(e) => setRoutineTopic(e.target.value)}
                  placeholder={`Default: Pertemuan Rutin ${subjectLabel.trim() || 'Les Privat'}`}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs text-slate-900"
                />
              </div>

              <div className="rounded-lg bg-white border border-sky-200 px-3 py-2 text-[11px] text-sky-900">
                {previewSchedules.length === 0 ? (
                  <span>Pilih minimal 1 hari untuk melihat tanggal yang akan dibuat otomatis.</span>
                ) : (
                  <span>
                    Otomatis membuat <strong className="tabular-nums">{previewSchedules.length} tanggal jadwal</strong>:{' '}
                    {previewSchedules
                      .slice(0, 4)
                      .map((s) => formatShortDateId(s.date))
                      .join(', ')}
                    {previewSchedules.length > 4 ? `, +${previewSchedules.length - 4} lainnya` : ''}.
                  </span>
                )}
              </div>
            </div>
          )}
        </div>

        <label className="flex items-start gap-2.5 p-3 rounded-xl border border-slate-200 bg-slate-50/70 cursor-pointer">
          <input
            type="checkbox"
            checked={hideBillingFromStudent}
            onChange={(e) => setHideBillingFromStudent(e.target.checked)}
            className="mt-0.5 rounded border-slate-300 text-[#0F766E] focus:ring-[#0F766E]"
          />
          <span className="text-xs text-slate-700 leading-relaxed">
            <span className="font-semibold text-slate-900 block">
              Sembunyikan Info Tagihan dari Beranda Anak
            </span>
            Nominal biaya &amp; pengingat belum lunas tidak ditampilkan di Beranda utama (rincian tetap tersedia di menu Info Pembayaran untuk orang tua).
          </span>
        </label>

        <div className="flex items-center justify-end gap-3 pt-2 border-t border-slate-100">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-sm font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors"
          >
            Batal
          </button>
          <button
            type="submit"
            disabled={submitting}
            className="px-5 py-2 text-sm font-semibold text-white bg-[#0F766E] hover:bg-[#115E59] rounded-lg transition-colors disabled:opacity-60"
          >
            {submitting ? 'Menyimpan...' : 'Simpan Profil Siswa'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
