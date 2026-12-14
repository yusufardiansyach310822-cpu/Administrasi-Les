import React, { useState } from 'react';
import { Modal } from '../ui/Modal';

interface AddStudentModalProps {
  open: boolean;
  onClose: () => void;
  onAdd: (payload: {
    name: string;
    parentEmail: string;
    subjectLabel: string;
    parentName: string;
    schoolOrLevel: string;
    sessionRate: number;
    hideBillingFromStudent: boolean;
  }) => Promise<boolean>;
}

export function AddStudentModal({ open, onClose, onAdd }: AddStudentModalProps) {
  const [name, setName] = useState('');
  const [parentEmail, setParentEmail] = useState('');
  const [subjectLabel, setSubjectLabel] = useState('');
  const [parentName, setParentName] = useState('');
  const [schoolOrLevel, setSchoolOrLevel] = useState('');
  const [sessionRate, setSessionRate] = useState('100000');
  const [hideBillingFromStudent, setHideBillingFromStudent] = useState(false);
  const [submitting, setSubmitting] = useState(false);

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
      sessionRate: Math.max(0, Number(sessionRate) || 100000),
      hideBillingFromStudent,
    });
    setSubmitting(false);

    if (ok) {
      setName('');
      setParentEmail('');
      setSubjectLabel('');
      setParentName('');
      setSchoolOrLevel('');
      setSessionRate('100000');
      setHideBillingFromStudent(false);
      onClose();
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Tambah Profil & Akses Siswa Baru"
      subtitle="Tautkan alamat Email Google (Gmail) anak atau orang tua agar dapat masuk secara mandiri."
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
              placeholder="Contoh: Raka Pratama"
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
              placeholder="Contoh: Bahasa Inggris SMA (Kelas 11)"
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
            Anda bisa membuat profil siswa dulu tanpa email, lalu menautkan Gmail orang tua kapan saja lewat menu Pengaturan &amp; Akun → Edit Profil &amp; Email.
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
              placeholder="Contoh: SMAN 3 Bandung · 11 IPA"
              className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0F766E]/25 focus:border-[#0F766E]"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1.5">
            Tarif Les Per Sesi (Rp)
          </label>
          <input
            type="number"
            min={0}
            max={100000000}
            step={5000}
            value={sessionRate}
            onChange={(e) => setSessionRate(e.target.value)}
            className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm font-mono tabular-nums text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#0F766E]/25 focus:border-[#0F766E]"
          />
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
