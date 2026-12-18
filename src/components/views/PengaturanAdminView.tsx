import React, { useState } from 'react';
import {
  UserPlus,
  Pencil,
  Trash2,
  ShieldCheck,
  Download,
  Upload,
  RotateCcw,
  Users,
  CheckCircle2,
  AlertCircle,
  Globe,
  Save,
  Mail,
  EyeOff,
  BookPlus,
} from 'lucide-react';
import { BrandProfile, StudentProfile } from '../../types/tutoring';
import { DEFAULT_BRAND_PROFILE } from '../../data/seedData';
import { formatRupiah } from '../../utils/helpers';
import { Modal } from '../ui/Modal';
import { RupiahInput } from '../ui/RupiahInput';

interface PengaturanAdminViewProps {
  adminEmail: string;
  brandProfile: BrandProfile;
  students: StudentProfile[];
  onOpenAddStudent: () => void;
  onOpenAddSubjectForStudent: (student: StudentProfile) => void;
  onUpdateBrandProfile: (profile: BrandProfile) => void;
  onUpdateStudentAccount: (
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
  ) => Promise<boolean>;
  onDeleteStudent: (studentId: string) => Promise<void>;
  onBackupJson: () => void;
  onRestoreJson: (file: File) => void;
  onOpenResetConfirm: () => void;
}

export function PengaturanAdminView({
  adminEmail,
  brandProfile,
  students,
  onOpenAddStudent,
  onOpenAddSubjectForStudent,
  onUpdateBrandProfile,
  onUpdateStudentAccount,
  onDeleteStudent,
  onBackupJson,
  onRestoreJson,
  onOpenResetConfirm,
}: PengaturanAdminViewProps) {
  const [brandName, setBrandName] = useState(
    brandProfile?.brandName || DEFAULT_BRAND_PROFILE.brandName
  );
  const [tagline, setTagline] = useState(
    brandProfile?.tagline || DEFAULT_BRAND_PROFILE.tagline
  );
  const [city, setCity] = useState(brandProfile?.city || DEFAULT_BRAND_PROFILE.city);
  const [whatsappNumber, setWhatsappNumber] = useState(
    brandProfile?.whatsappNumber || DEFAULT_BRAND_PROFILE.whatsappNumber
  );
  const [highlight1, setHighlight1] = useState(
    brandProfile?.highlights?.[0] || DEFAULT_BRAND_PROFILE.highlights[0]
  );
  const [highlight2, setHighlight2] = useState(
    brandProfile?.highlights?.[1] || DEFAULT_BRAND_PROFILE.highlights[1]
  );
  const [highlight3, setHighlight3] = useState(
    brandProfile?.highlights?.[2] || DEFAULT_BRAND_PROFILE.highlights[2]
  );

  const [editingStudent, setEditingStudent] = useState<StudentProfile | null>(null);
  const [editName, setEditName] = useState('');
  const [editParentEmail, setEditParentEmail] = useState('');
  const [editSubject, setEditSubject] = useState('');
  const [editParent, setEditParent] = useState('');
  const [editSchool, setEditSchool] = useState('');
  const [editRate, setEditRate] = useState<number>(100000);
  const [editHideBilling, setEditHideBilling] = useState(false);
  const [savingStudent, setSavingStudent] = useState(false);

  const handleSaveBrandProfile = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanedHighlights = [highlight1, highlight2, highlight3]
      .map((h) => h.trim().slice(0, 160))
      .filter(Boolean);
    onUpdateBrandProfile({
      brandName: (brandName.trim() || DEFAULT_BRAND_PROFILE.brandName).slice(0, 80),
      tagline: (tagline.trim() || DEFAULT_BRAND_PROFILE.tagline).slice(0, 180),
      city: (city.trim() || DEFAULT_BRAND_PROFILE.city).slice(0, 120),
      whatsappNumber: whatsappNumber.replace(/[^\d+]/g, '').slice(0, 30),
      highlights:
        cleanedHighlights.length > 0
          ? cleanedHighlights
          : DEFAULT_BRAND_PROFILE.highlights,
    });
  };

  const openEditModal = (student: StudentProfile) => {
    setEditingStudent(student);
    setEditName(student.name);
    setEditParentEmail(student.parentEmail || '');
    setEditSubject(student.subjectLabel);
    setEditParent(student.parentName);
    setEditSchool(student.schoolOrLevel);
    setEditRate(Math.max(0, Number(student.sessionRate) || 0));
    setEditHideBilling(Boolean(student.hideBillingFromStudent));
  };

  const handleSaveStudentEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingStudent) return;
    setSavingStudent(true);
    const ok = await onUpdateStudentAccount(editingStudent.id, {
      name: editName.trim().slice(0, 100),
      parentEmail: editParentEmail.trim().toLowerCase().slice(0, 160),
      subjectLabel: editSubject.trim().slice(0, 120),
      parentName: editParent.trim().slice(0, 100),
      schoolOrLevel: editSchool.trim().slice(0, 120),
      sessionRate: Math.max(0, Number(editRate) || 0),
      hideBillingFromStudent: editHideBilling,
    });
    setSavingStudent(false);
    if (ok) {
      setEditingStudent(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="rounded-2xl bg-gradient-to-r from-[#064E3B] via-[#0F766E] to-[#0D9488] text-white p-6 shadow-sm flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-300 mb-1">
            <ShieldCheck className="w-4 h-4" />
            <span>Panel Kontrol Khusus Admin</span>
          </span>
          <h1 className="text-2xl font-bold tracking-tight">
            Pengaturan Akses Siswa &amp; Identitas Lembaga
          </h1>
          <p className="text-sm text-emerald-50/90 mt-1">
            Tautkan email Google (Gmail) setiap orang tua/siswa, atur privasi tagihan di beranda anak, dan kelola data cloud Firestore.
          </p>
        </div>

        <button
          type="button"
          onClick={onOpenAddStudent}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-sm font-bold transition-colors whitespace-nowrap shrink-0 shadow-sm"
        >
          <UserPlus className="w-4 h-4 shrink-0" />
          <span>+ Tambah Siswa Baru</span>
        </button>
      </div>

      {/* Public Brand & Publication Identity Section */}
      <section className="rounded-2xl bg-white border border-emerald-100 shadow-sm p-6">
        <div className="flex items-center gap-2.5 pb-4 mb-5 border-b border-slate-100">
          <div className="w-9 h-9 rounded-xl bg-emerald-100 text-[#0F766E] flex items-center justify-center shrink-0">
            <Globe className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              Identitas Lembaga &amp; Halaman Publik
            </h2>
            <p className="text-xs text-slate-500">
              Nama lembaga, wilayah, tombol WhatsApp konsultasi, dan program unggulan ini tampil di halaman depan sebelum login serta di Kop Raport PDF.
            </p>
          </div>
        </div>

        <form onSubmit={handleSaveBrandProfile} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                Nama Lembaga / Nama Bimbingan Les
              </label>
              <input
                type="text"
                required
                maxLength={80}
                value={brandName}
                onChange={(e) => setBrandName(e.target.value)}
                placeholder="Contoh: Bimbel Al-Fath / Lentera Privat"
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#0F766E]/25 focus:border-[#0F766E]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                Kota / Wilayah &amp; Mode Belajar
              </label>
              <input
                type="text"
                maxLength={120}
                value={city}
                onChange={(e) => setCity(e.target.value)}
                placeholder="Contoh: Bandung · Tatap Muka / Online"
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#0F766E]/25 focus:border-[#0F766E]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                Tagline Singkat
              </label>
              <input
                type="text"
                maxLength={180}
                value={tagline}
                onChange={(e) => setTagline(e.target.value)}
                placeholder="Pendampingan Belajar Personal, Terukur & Transparan"
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#0F766E]/25 focus:border-[#0F766E]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                Nomor WhatsApp Pendaftaran / Konsultasi
              </label>
              <input
                type="text"
                maxLength={30}
                value={whatsappNumber}
                onChange={(e) => setWhatsappNumber(e.target.value)}
                placeholder="Contoh: 081234567890 atau 6281234567890"
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm font-mono text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#0F766E]/25 focus:border-[#0F766E]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-1">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Program Unggulan 1
              </label>
              <input
                type="text"
                maxLength={160}
                value={highlight1}
                onChange={(e) => setHighlight1(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs sm:text-sm text-slate-900"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Program Unggulan 2
              </label>
              <input
                type="text"
                maxLength={160}
                value={highlight2}
                onChange={(e) => setHighlight2(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs sm:text-sm text-slate-900"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Program Unggulan 3
              </label>
              <input
                type="text"
                maxLength={160}
                value={highlight3}
                onChange={(e) => setHighlight3(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs sm:text-sm text-slate-900"
              />
            </div>
          </div>

          <div className="flex justify-end pt-1">
            <button
              type="submit"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#0F766E] hover:bg-[#115E59] text-white text-sm font-semibold transition-colors"
            >
              <Save className="w-4 h-4" />
              <span>Simpan Identitas Publik</span>
            </button>
          </div>
        </form>
      </section>

      {/* Students & Google Email Binding List */}
      <section className="rounded-2xl bg-white border border-emerald-100 shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-emerald-100 text-[#0F766E] flex items-center justify-center">
              <Users className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                Daftar Profil Siswa &amp; Tautan Gmail ({students.length})
              </h2>
              <p className="text-xs text-slate-500">
                Jika 1 anak ikut 2 mapel (misal Matematika &amp; Mengaji), klik &ldquo;+ Mapel&rdquo; agar kedua mapel memakai Gmail orang tua yang sama.
              </p>
            </div>
          </div>
        </div>

        {students.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate-500">
            Belum ada profil siswa di database. Klik &ldquo;+ Tambah Siswa Baru&rdquo; atau &ldquo;Isi / Reset Data Contoh Awal&rdquo; di bawah.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50/80 border-b border-slate-200 text-xs font-semibold text-slate-500">
                  <th className="py-3 px-5">Nama Siswa &amp; Mapel</th>
                  <th className="py-3 px-4">Email Google Terdaftar</th>
                  <th className="py-3 px-4">Tagihan di Beranda Anak</th>
                  <th className="py-3 px-4 text-right">Tarif / Sesi</th>
                  <th className="py-3 px-5 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {students.map((st) => (
                  <tr key={st.id} className="hover:bg-emerald-50/30 transition-colors">
                    <td className="py-4 px-5">
                      <p className="font-bold text-slate-900">{st.name}</p>
                      <p className="text-xs text-slate-500 mt-0.5">
                        {st.subjectLabel} · Wali: {st.parentName}
                      </p>
                    </td>
                    <td className="py-4 px-4">
                      {st.parentEmail ? (
                        <span className="inline-flex items-center gap-1.5 font-mono text-xs font-semibold text-[#0F766E] bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded-lg">
                          <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                          <span>{st.parentEmail}</span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-700">
                          <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                          <span>Belum ditautkan</span>
                        </span>
                      )}
                    </td>
                    <td className="py-4 px-4 text-xs">
                      {st.hideBillingFromStudent ? (
                        <span className="inline-flex items-center gap-1 font-medium text-slate-600">
                          <EyeOff className="w-3.5 h-3.5 text-slate-400" />
                          <span>Disembunyikan</span>
                        </span>
                      ) : (
                        <span className="font-medium text-emerald-700">Ditampilkan</span>
                      )}
                    </td>
                    <td className="py-4 px-4 text-right font-mono tabular-nums font-semibold text-slate-800 whitespace-nowrap">
                      {formatRupiah(st.sessionRate)}
                    </td>
                    <td className="py-4 px-5 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => onOpenAddSubjectForStudent(st)}
                          title={`Tambah mapel baru untuk ${st.name}`}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-sky-200 bg-sky-50/70 hover:bg-sky-100 text-sky-800 text-xs font-semibold transition-colors"
                        >
                          <BookPlus className="w-3.5 h-3.5" />
                          <span>+ Mapel</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => openEditModal(st)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-emerald-200 bg-emerald-50/70 hover:bg-emerald-100 text-[#0F766E] text-xs font-semibold transition-colors"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                          <span>Edit Profil &amp; Email</span>
                        </button>
                        {students.length > 1 && (
                          <button
                            type="button"
                            onClick={() => onDeleteStudent(st.id)}
                            className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                            aria-label={`Hapus siswa ${st.name}`}
                            title="Hapus Siswa"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
        {/* Admin Google Identity Card */}
        <section className="rounded-2xl bg-white border border-emerald-100 shadow-sm p-6 space-y-4">
          <div className="flex items-center gap-2.5 pb-3 border-b border-slate-100">
            <div className="w-8 h-8 rounded-lg bg-amber-100 text-amber-700 flex items-center justify-center">
              <Mail className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900">
                Akses Admin Utama (Google Auth)
              </h2>
              <p className="text-xs text-slate-500">
                Keamanan login dikelola langsung oleh autentikasi Google &amp; Firestore Rules.
              </p>
            </div>
          </div>

          <div className="p-4 rounded-xl bg-emerald-50/70 border border-emerald-200 space-y-1.5">
            <p className="text-xs font-medium text-slate-600">Akun Google Pengelola Aktif:</p>
            <p className="text-sm font-mono font-bold text-[#0F766E] break-all">{adminEmail}</p>
          </div>

          <p className="text-xs text-slate-600 leading-relaxed">
            Catatan: Catatan pribadi guru pada setiap jurnal disimpan di subkoleksi privat yang hanya dapat dibaca oleh akun Admin ini dan tidak pernah dikirim ke akun siswa atau orang tua.
          </p>
        </section>

        {/* Backup / Restore / Reset Card */}
        <section className="rounded-2xl bg-white border border-emerald-100 shadow-sm p-6 space-y-4">
          <div className="pb-3 border-b border-slate-100">
            <h2 className="text-base font-bold text-slate-900">
              Cadangan &amp; Pemulihan Data Cloud
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Unduh cadangan JSON ke perangkat atau isi database dengan data contoh awal.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <button
              type="button"
              onClick={onBackupJson}
              className="flex items-center justify-center gap-2 px-4 py-3 rounded-xl border border-emerald-200 bg-emerald-50/70 hover:bg-emerald-100 text-[#0F766E] text-sm font-semibold transition-colors"
            >
              <Download className="w-4 h-4" />
              <span>Backup Data (.JSON)</span>
            </button>

            <label className="flex items-center justify-center gap-2 px-4 py-3 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-sm font-semibold cursor-pointer transition-colors">
              <Upload className="w-4 h-4 text-slate-600" />
              <span>Restore Data (.JSON)</span>
              <input
                type="file"
                accept="application/json,.json"
                className="hidden"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) {
                    onRestoreJson(f);
                    e.target.value = '';
                  }
                }}
              />
            </label>
          </div>

          <button
            type="button"
            onClick={onOpenResetConfirm}
            className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-amber-200 bg-amber-50 hover:bg-amber-100 text-amber-800 text-sm font-semibold transition-colors"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Isi / Reset Data Contoh Awal</span>
          </button>
        </section>
      </div>

      {/* Modal Edit Student & Gmail Binding */}
      <Modal
        open={Boolean(editingStudent)}
        onClose={() => setEditingStudent(null)}
        title={`Edit Profil: ${editingStudent?.name ?? ''}`}
        subtitle="Ubah data siswa, alamat Gmail orang tua/siswa, dan visibilitas tagihan di beranda anak."
      >
        <form onSubmit={handleSaveStudentEdit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">
                Nama Siswa
              </label>
              <input
                type="text"
                required
                maxLength={100}
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">
                Mata Pelajaran
              </label>
              <input
                type="text"
                required
                maxLength={120}
                value={editSubject}
                onChange={(e) => setEditSubject(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
              />
            </div>
          </div>

          <div className="p-3.5 rounded-xl bg-emerald-50/70 border border-emerald-200 space-y-1.5">
            <label className="block text-xs font-semibold text-[#0F766E]">
              Email Google (Gmail) Siswa / Orang Tua
            </label>
            <input
              type="email"
              maxLength={160}
              value={editParentEmail}
              onChange={(e) => setEditParentEmail(e.target.value)}
              placeholder="contoh.ortu@gmail.com"
              className="w-full rounded-lg border border-emerald-300 bg-white px-3 py-2 text-sm text-slate-900"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">
                Orang Tua / Wali
              </label>
              <input
                type="text"
                maxLength={100}
                value={editParent}
                onChange={(e) => setEditParent(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">
                Sekolah / Kelas
              </label>
              <input
                type="text"
                maxLength={120}
                value={editSchool}
                onChange={(e) => setEditSchool(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">
              Tarif Per Sesi
            </label>
            <RupiahInput
              value={editRate}
              onChange={setEditRate}
              placeholder="Contoh: 112.000"
            />
          </div>

          <label className="flex items-start gap-2.5 p-3 rounded-xl border border-slate-200 bg-slate-50/70 cursor-pointer">
            <input
              type="checkbox"
              checked={editHideBilling}
              onChange={(e) => setEditHideBilling(e.target.checked)}
              className="mt-0.5 rounded border-slate-300 text-[#0F766E] focus:ring-[#0F766E]"
            />
            <span className="text-xs text-slate-700 leading-relaxed">
              <span className="font-semibold text-slate-900 block">
                Sembunyikan Info Tagihan dari Beranda Anak
              </span>
              Nominal biaya &amp; pengingat belum lunas disembunyikan dari halaman utama agar anak fokus belajar.
            </span>
          </label>

          <div className="flex items-center justify-end gap-3 pt-2 border-t border-slate-100">
            <button
              type="button"
              onClick={() => setEditingStudent(null)}
              className="px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100 rounded-lg"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={savingStudent}
              className="px-5 py-2 text-sm font-semibold text-white bg-[#0F766E] hover:bg-[#115E59] rounded-lg disabled:opacity-60"
            >
              {savingStudent ? 'Menyimpan...' : 'Simpan Perubahan'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
