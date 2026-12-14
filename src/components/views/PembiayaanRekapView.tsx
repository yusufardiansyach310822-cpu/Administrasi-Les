import React, { useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  Clock3,
  Copy,
  Save,
  Wallet,
  CreditCard,
  HeartHandshake,
} from 'lucide-react';
import { StudentProfile, TutorPaymentInfo, UserRole } from '../../types/tutoring';
import {
  MONTH_NAMES_ID,
  buildBillingWhatsAppMessage,
  buildPaidReceiptWhatsAppMessage,
  formatDateId,
  formatMonthYearId,
  formatRupiah,
  getMonthKey,
} from '../../utils/helpers';

interface PembiayaanRekapViewProps {
  role: UserRole;
  student: StudentProfile;
  tutorPayment: TutorPaymentInfo;
  selectedMonthKey: string;
  onChangeMonthKey: (monthKey: string) => void;
  onUpdateBillingSettings: (sessionRate: number, paymentInfo: TutorPaymentInfo) => void;
  onToggleSessionPaid: (scheduleId: string) => void;
  onNotify: (message: string, type?: 'success' | 'error' | 'info') => void;
}

const YEARS = ['2025', '2026', '2027'];

export function PembiayaanRekapView({
  role,
  student,
  tutorPayment,
  selectedMonthKey,
  onChangeMonthKey,
  onUpdateBillingSettings,
  onToggleSessionPaid,
  onNotify,
}: PembiayaanRekapViewProps) {
  const isAdmin = role === 'admin';
  const [year, month] = selectedMonthKey.split('-');

  const [sessionRate, setSessionRate] = useState(String(student.sessionRate));
  const [tutorName, setTutorName] = useState(tutorPayment.tutorName);
  const [bankName, setBankName] = useState(tutorPayment.bankName);
  const [accountNumber, setAccountNumber] = useState(tutorPayment.accountNumber);
  const [accountHolder, setAccountHolder] = useState(tutorPayment.accountHolder);

  useEffect(() => {
    setSessionRate(String(student.sessionRate));
  }, [student.id, student.sessionRate]);

  useEffect(() => {
    setTutorName(tutorPayment.tutorName);
    setBankName(tutorPayment.bankName);
    setAccountNumber(tutorPayment.accountNumber);
    setAccountHolder(tutorPayment.accountHolder);
  }, [tutorPayment]);

  const completedSessions = useMemo(() => {
    return student.schedules
      .filter((s) => getMonthKey(s.date) === selectedMonthKey && s.status === 'Selesai')
      .slice()
      .sort((a, b) => a.date.localeCompare(b.date));
  }, [student.schedules, selectedMonthKey]);

  const summary = useMemo(() => {
    const totalCount = completedSessions.length;
    const paidCount = completedSessions.filter((s) => s.paid).length;
    const unpaidCount = totalCount - paidCount;
    return {
      totalCount,
      paidCount,
      unpaidCount,
      totalBill: totalCount * student.sessionRate,
      paidAmount: paidCount * student.sessionRate,
      unpaidAmount: unpaidCount * student.sessionRate,
    };
  }, [completedSessions, student.sessionRate]);

  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    const numericRate = Math.max(0, Number(sessionRate) || 0);
    onUpdateBillingSettings(numericRate, {
      tutorName: tutorName.trim() || 'Guru Les Privat',
      bankName: bankName.trim() || '-',
      accountNumber: accountNumber.trim() || '-',
      accountHolder: accountHolder.trim() || '-',
    });
  };

  const handleCopyInvoiceWA = async () => {
    const text = buildBillingWhatsAppMessage(
      student,
      selectedMonthKey,
      completedSessions,
      tutorPayment
    );
    try {
      await navigator.clipboard.writeText(text);
      onNotify(
        isAdmin
          ? 'Rekap tagihan WhatsApp siap kirim berhasil disalin.'
          : 'Rincian tagihan & nomor rekening berhasil disalin.',
        'success'
      );
    } catch {
      onNotify('Gagal menyalin pesan ke clipboard.', 'error');
    }
  };

  const handleCopyAccountNumber = async () => {
    try {
      await navigator.clipboard.writeText(tutorPayment.accountNumber);
      onNotify('Nomor rekening berhasil disalin.', 'success');
    } catch {
      onNotify('Gagal menyalin nomor rekening.', 'error');
    }
  };

  const handleCopyPaidReceiptWA = async () => {
    const text = buildPaidReceiptWhatsAppMessage(
      student,
      selectedMonthKey,
      completedSessions,
      tutorPayment
    );
    try {
      await navigator.clipboard.writeText(text);
      onNotify('Tanda terima ucapan Jazakumullahu Khairan berhasil disalin.', 'success');
    } catch {
      onNotify('Gagal menyalin tanda terima ke clipboard.', 'error');
    }
  };

  return (
    <div className="space-y-6">
      {/* Header & Period Filter */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
            {isAdmin ? 'Pembiayaan & Rekapan Tagihan' : 'Informasi Pembayaran Les'}
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Kalkulasi otomatis pertemuan berstatus &ldquo;Selesai&rdquo; untuk {student.name}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <select
            aria-label="Pilih Bulan Tagihan"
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
            aria-label="Pilih Tahun Tagihan"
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
            onClick={handleCopyInvoiceWA}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-[#0F766E] to-[#0D9488] hover:from-[#115E59] hover:to-[#0F766E] text-white text-sm font-semibold transition-all whitespace-nowrap shadow-sm"
          >
            <Copy className="w-4 h-4 shrink-0" />
            <span>{isAdmin ? 'Salin Tagihan WA' : 'Salin Rincian Pembayaran'}</span>
          </button>
        </div>
      </div>

      {/* Billing Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-2xl bg-gradient-to-br from-sky-50 to-white border border-sky-200 p-5 shadow-sm">
          <p className="text-xs font-semibold text-sky-800">
            Sesi Selesai ({formatMonthYearId(selectedMonthKey)})
          </p>
          <p className="mt-2 text-2xl font-extrabold text-slate-900 font-display tabular-nums">
            {summary.totalCount} Sesi
          </p>
          <p className="mt-1.5 text-xs text-slate-600 tabular-nums">
            Tarif {formatRupiah(student.sessionRate)} / sesi
          </p>
        </div>

        <div className="rounded-2xl bg-gradient-to-br from-slate-50 to-white border border-slate-200 p-5 shadow-sm">
          <p className="text-xs font-semibold text-slate-600">Total Tagihan Bulan Ini</p>
          <p className="mt-2 text-2xl font-extrabold text-slate-900 font-display tabular-nums">
            {formatRupiah(summary.totalBill)}
          </p>
          <p className="mt-1.5 text-xs text-slate-500">Akumulasi otomatis sesi selesai</p>
        </div>

        <div className="rounded-2xl bg-gradient-to-br from-emerald-50 to-white border border-emerald-200 p-5 shadow-sm">
          <p className="text-xs font-semibold text-emerald-800">Total Terbayar (Lunas)</p>
          <p className="mt-2 text-2xl font-extrabold text-[#0F766E] font-display tabular-nums">
            {formatRupiah(summary.paidAmount)}
          </p>
          <p className="mt-1.5 text-xs text-emerald-700 font-medium tabular-nums">
            {summary.paidCount} sesi sudah dilunasi
          </p>
        </div>

        <div className="rounded-2xl bg-gradient-to-br from-amber-50 to-white border border-amber-200 p-5 shadow-sm">
          <p className="text-xs font-semibold text-amber-800">Total Tertunggak</p>
          <p
            className={`mt-2 text-2xl font-extrabold font-display tabular-nums ${
              summary.unpaidAmount > 0 ? 'text-amber-700' : 'text-slate-900'
            }`}
          >
            {formatRupiah(summary.unpaidAmount)}
          </p>
          <p className="mt-1.5 text-xs text-amber-800 font-medium tabular-nums">
            {summary.unpaidCount} sesi belum lunas
          </p>
        </div>
      </div>

      {/* Jazakumullahu Khairan Paid Appreciation Card */}
      {summary.totalCount > 0 && summary.unpaidCount === 0 && (
        <section className="rounded-2xl bg-gradient-to-r from-emerald-50 via-teal-50/70 to-amber-50/60 border border-emerald-200 p-5 shadow-sm flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <div className="w-11 h-11 rounded-xl bg-[#0F766E] text-amber-300 flex items-center justify-center shrink-0 shadow-xs">
              <HeartHandshake className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900">
                Jazakumullahu Khairan · Pembayaran Bulan {formatMonthYearId(selectedMonthKey)} Sudah Lunas
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 mt-0.5 leading-relaxed tabular-nums">
                Terima kasih atas kepercayaan Bapak/Ibu {student.parentName}. Seluruh {summary.paidCount} sesi belajar ({formatRupiah(summary.paidAmount)}) telah dilunasi — semoga ilmunya berkah dan bermanfaat.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleCopyPaidReceiptWA}
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-white border border-emerald-200 hover:bg-emerald-50 text-[#0F766E] text-xs sm:text-sm font-bold transition-colors whitespace-nowrap shrink-0 shadow-xs"
          >
            <Copy className="w-3.5 h-3.5 shrink-0" />
            <span>Salin Tanda Terima WA</span>
          </button>
        </section>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Session Billing Table */}
        <section className="lg:col-span-8 rounded-2xl bg-white border border-emerald-100 shadow-sm overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-100">
            <h2 className="text-lg font-bold text-slate-900">
              Rincian Biaya Per Pertemuan
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              {isAdmin
                ? 'Klik tombol status untuk mengubah status Lunas / Belum Lunas secara instan.'
                : 'Daftar rincian pertemuan selesai beserta status pembayarannya.'}
            </p>
          </div>

          {completedSessions.length === 0 ? (
            <div className="p-10 text-center">
              <div className="w-12 h-12 rounded-2xl bg-emerald-100 text-[#0F766E] flex items-center justify-center mx-auto mb-3">
                <Wallet className="w-6 h-6" />
              </div>
              <h3 className="text-base font-semibold text-slate-900">
                Belum ada sesi selesai di {formatMonthYearId(selectedMonthKey)}
              </h3>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 bg-emerald-50/50 text-xs font-semibold text-slate-600">
                    <th className="py-3 px-4">Tanggal &amp; Jam</th>
                    <th className="py-3 px-4">Topik Bahasan</th>
                    <th className="py-3 px-4 text-right">Nominal</th>
                    <th className="py-3 px-4 text-right">Status Pembayaran</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-sm">
                  {completedSessions.map((session) => (
                    <tr
                      key={session.id}
                      className="hover:bg-emerald-50/30 transition-colors"
                    >
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <span className="font-medium text-slate-900 block tabular-nums">
                          {formatDateId(session.date, false)}
                        </span>
                        <span className="text-xs text-slate-500 font-mono tabular-nums">
                          {session.startTime} – {session.endTime}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-slate-700 max-w-xs">
                        <span className="line-clamp-2">{session.topic}</span>
                      </td>
                      <td className="py-3.5 px-4 text-right font-mono tabular-nums font-semibold text-slate-900 whitespace-nowrap">
                        {formatRupiah(student.sessionRate)}
                      </td>
                      <td className="py-3.5 px-4 text-right whitespace-nowrap">
                        {isAdmin ? (
                          <button
                            type="button"
                            onClick={() => onToggleSessionPaid(session.id)}
                            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-semibold transition-colors ${
                              session.paid
                                ? 'bg-emerald-50 border-emerald-200 text-[#0F766E] hover:bg-emerald-100'
                                : 'bg-amber-50 border-amber-200 text-amber-800 hover:bg-amber-100'
                            }`}
                          >
                            {session.paid ? (
                              <>
                                <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                                <span>Lunas</span>
                              </>
                            ) : (
                              <>
                                <Clock3 className="w-3.5 h-3.5 shrink-0" />
                                <span>Belum Lunas</span>
                              </>
                            )}
                          </button>
                        ) : (
                          <span
                            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-semibold ${
                              session.paid
                                ? 'bg-emerald-50 border-emerald-200 text-[#0F766E]'
                                : 'bg-amber-50 border-amber-200 text-amber-800'
                            }`}
                          >
                            {session.paid ? (
                              <>
                                <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                                <span>Lunas</span>
                              </>
                            ) : (
                              <>
                                <Clock3 className="w-3.5 h-3.5 shrink-0" />
                                <span>Belum Lunas</span>
                              </>
                            )}
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        {/* Settings Card (Admin) OR Payment Info Card (Student/Parent) */}
        {isAdmin ? (
          <section className="lg:col-span-4 rounded-2xl bg-white border border-emerald-100 shadow-sm p-5">
            <div className="flex items-center gap-2 pb-3 mb-4 border-b border-slate-100">
              <CreditCard className="w-4 h-4 text-[#0F766E]" />
              <h2 className="text-base font-bold text-slate-900">
                Pengaturan Tarif &amp; Rekening
              </h2>
            </div>

            <form onSubmit={handleSaveSettings} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  Tarif Les Per Sesi — {student.name} (Rp)
                </label>
                <input
                  type="number"
                  min={0}
                  step={5000}
                  value={sessionRate}
                  onChange={(e) => setSessionRate(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-mono tabular-nums text-slate-900"
                />
              </div>

              <div className="pt-2 border-t border-slate-100 space-y-3">
                <p className="text-xs font-semibold text-slate-500">
                  Informasi Pembayaran Guru
                </p>

                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">
                    Nama Tutor / Guru
                  </label>
                  <input
                    type="text"
                    value={tutorName}
                    onChange={(e) => setTutorName(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">
                    Nama Bank / E-Wallet
                  </label>
                  <input
                    type="text"
                    value={bankName}
                    onChange={(e) => setBankName(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">
                    Nomor Rekening / No. E-Wallet
                  </label>
                  <input
                    type="text"
                    value={accountNumber}
                    onChange={(e) => setAccountNumber(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-mono tabular-nums text-slate-900"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">
                    Atas Nama
                  </label>
                  <input
                    type="text"
                    value={accountHolder}
                    onChange={(e) => setAccountHolder(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#0F766E] hover:bg-[#115E59] text-white text-sm font-semibold transition-colors"
              >
                <Save className="w-4 h-4" />
                <span>Simpan Pengaturan</span>
              </button>
            </form>
          </section>
        ) : (
          <section className="lg:col-span-4 rounded-2xl bg-gradient-to-br from-[#064E3B] to-[#0F766E] text-white p-6 shadow-md space-y-4">
            <div className="flex items-center gap-2 pb-3 border-b border-white/15">
              <CreditCard className="w-5 h-5 text-amber-300" />
              <h2 className="text-base font-bold">Rekening Pembayaran Guru</h2>
            </div>

            <div className="space-y-3 text-sm">
              <div>
                <p className="text-xs text-emerald-100/80">Bank / E-Wallet</p>
                <p className="font-bold text-white mt-0.5">{tutorPayment.bankName}</p>
              </div>
              <div>
                <p className="text-xs text-emerald-100/80">Nomor Rekening</p>
                <p className="font-mono text-lg font-extrabold text-amber-300 tracking-wide mt-0.5 tabular-nums">
                  {tutorPayment.accountNumber}
                </p>
              </div>
              <div>
                <p className="text-xs text-emerald-100/80">Atas Nama</p>
                <p className="font-semibold text-white mt-0.5">{tutorPayment.accountHolder}</p>
              </div>
              <div>
                <p className="text-xs text-emerald-100/80">Pengajar / Pembimbing</p>
                <p className="font-medium text-emerald-50 mt-0.5">{tutorPayment.tutorName}</p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleCopyAccountNumber}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-sm font-bold transition-colors"
            >
              <Copy className="w-4 h-4" />
              <span>Salin Nomor Rekening</span>
            </button>
          </section>
        )}
      </div>
    </div>
  );
}
