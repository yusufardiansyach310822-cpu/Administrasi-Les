import React, { useRef, useState } from 'react';
import {
  GraduationCap,
  ShieldCheck,
  Users,
  BookOpen,
  FileBarChart2,
  ArrowRight,
  CalendarDays,
  PenTool,
  Gamepad2,
  MessageCircle,
  CheckCircle2,
  MapPin,
  LogOut,
  AlertCircle,
} from 'lucide-react';
import { BrandProfile } from '../../types/tutoring';
import { DEFAULT_BRAND_PROFILE } from '../../data/seedData';
import { buildWhatsAppContactUrl } from '../../utils/helpers';
import { signInWithGoogle, signOutFirebase } from '../../firebase';

interface LoginPortalProps {
  brandProfile: BrandProfile;
  unlinkedUser?: {
    email: string;
    displayName: string;
  } | null;
  authError?: string;
}

export function LoginPortal({
  brandProfile,
  unlinkedUser,
  authError,
}: LoginPortalProps) {
  const brand = brandProfile || DEFAULT_BRAND_PROFILE;
  const highlights =
    brand.highlights && brand.highlights.length > 0
      ? brand.highlights
      : DEFAULT_BRAND_PROFILE.highlights;

  const waUrl = buildWhatsAppContactUrl(brand.whatsappNumber, brand.brandName);
  const loginCardRef = useRef<HTMLDivElement | null>(null);

  const [loading, setLoading] = useState(false);
  const [localError, setLocalError] = useState('');

  const focusLoginCard = () => {
    loginCardRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  const handleGoogleLogin = async () => {
    setLocalError('');
    setLoading(true);
    try {
      await signInWithGoogle();
    } catch (err) {
      const code = (err as { code?: string })?.code || '';
      if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') {
        setLocalError('Jendela login Google ditutup sebelum selesai. Silakan coba lagi.');
      } else if (code === 'auth/popup-blocked') {
        setLocalError('Popup login diblokir oleh browser. Izinkan popup lalu klik Masuk lagi.');
      } else if (code === 'auth/unauthorized-domain') {
        setLocalError(
          `Domain "${window.location.hostname}" belum diizinkan di Firebase Authentication. Tambahkan domain ini di Firebase Console → Authentication → Settings → Authorized domains.`
        );
      } else {
        setLocalError('Gagal masuk menggunakan Google. Periksa koneksi internet Anda.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleSwitchAccount = async () => {
    setLocalError('');
    setLoading(true);
    try {
      await signOutFirebase();
      await signInWithGoogle();
    } catch {
      setLocalError('Gagal mengganti akun Google.');
    } finally {
      setLoading(false);
    }
  };

  const displayError = localError || authError;

  return (
    <div className="min-h-screen flex flex-col bg-[#F2F7F5] text-slate-900">
      {/* Clean 3-Zone Top Bar */}
      <header className="sticky top-0 z-30 bg-white/90 backdrop-blur border-b border-emerald-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
          <a
            href="#beranda"
            className="font-display text-lg font-extrabold tracking-tight text-[#064E3B] whitespace-nowrap shrink-0"
          >
            {brand.brandName}
          </a>

          <nav
            aria-label="Navigasi Halaman"
            className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600"
          >
            <a
              href="#program"
              className="hover:text-[#0F766E] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Program Les
            </a>
            <a
              href="#fitur"
              className="hover:text-[#0F766E] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Fitur Portal
            </a>
            <a
              href="#alur"
              className="hover:text-[#0F766E] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Cara Masuk
            </a>
            <a
              href="#kontak"
              className="hover:text-[#0F766E] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Kontak
            </a>
          </nav>

          <div className="shrink-0">
            {waUrl ? (
              <a
                href={waUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#0F766E] hover:bg-[#115E59] text-white text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 shadow-xs"
              >
                <MessageCircle className="w-4 h-4 text-amber-300 shrink-0" />
                <span>Daftar &amp; Konsultasi</span>
              </a>
            ) : (
              <button
                type="button"
                onClick={focusLoginCard}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#0F766E] hover:bg-[#115E59] text-white text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 shadow-xs"
              >
                <span>Masuk Portal</span>
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Hero Split + Integrated Google Sign-In Card */}
      <section
        id="beranda"
        className="relative overflow-hidden bg-gradient-to-br from-[#064E3B] via-[#0F766E] to-[#0284C7] text-white py-10 sm:py-14 lg:py-16"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
          {/* Left Hero Value Proposition */}
          <div className="lg:col-span-7 flex flex-col justify-between space-y-8 py-1">
            <div className="space-y-5">
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs sm:text-sm text-emerald-100 font-medium">
                <span className="inline-flex items-center gap-1.5 text-amber-300 font-semibold">
                  <MapPin className="w-4 h-4 shrink-0" />
                  <span>{brand.city}</span>
                </span>
                <span aria-hidden="true" className="text-white/30">·</span>
                <span>{brand.tagline}</span>
              </div>

              <h1 className="text-3xl sm:text-4xl lg:text-[2.85rem] font-extrabold leading-[1.14] tracking-tight text-balance">
                Belajar Privat Lebih Terarah dengan Laporan Kemajuan yang Transparan
              </h1>

              <p className="text-base sm:text-lg text-emerald-50/90 leading-relaxed max-w-2xl">
                {brand.brandName} menghadirkan pendampingan belajar personal yang dilengkapi jadwal kalender interaktif, papan tulis digital, catatan materi harian, serta raport evaluasi bulanan untuk orang tua dan siswa.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={handleGoogleLogin}
                  disabled={loading}
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-sm font-bold transition-colors whitespace-nowrap shadow-sm disabled:opacity-60"
                >
                  <span>Masuk Portal dengan Google</span>
                  <ArrowRight className="w-4 h-4 shrink-0" />
                </button>
                {waUrl && (
                  <a
                    href={waUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-white/15 hover:bg-white/25 border border-white/20 text-white text-sm font-semibold transition-colors whitespace-nowrap"
                  >
                    <MessageCircle className="w-4 h-4 text-amber-300 shrink-0" />
                    <span>Tanya Jadwal via WhatsApp</span>
                  </a>
                )}
              </div>
            </div>

            {/* Clean 3-Column Evidence Bar (Zero Pills) */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-6 border-t border-white/15">
              <div>
                <p className="text-lg font-extrabold font-display text-amber-300 tabular-nums">
                  1 Akun / Anak
                </p>
                <p className="text-xs text-emerald-100/90 mt-0.5 leading-relaxed">
                  Privasi terjaga—orang tua hanya mengakses data anaknya sendiri.
                </p>
              </div>
              <div>
                <p className="text-lg font-extrabold font-display text-amber-300 tabular-nums">
                  100% Terpantau
                </p>
                <p className="text-xs text-emerald-100/90 mt-0.5 leading-relaxed">
                  Ringkasan materi, latihan soal, PR, dan skor pemahaman tiap sesi.
                </p>
              </div>
              <div>
                <p className="text-lg font-extrabold font-display text-amber-300 tabular-nums">
                  Siap Cetak PDF
                </p>
                <p className="text-xs text-emerald-100/90 mt-0.5 leading-relaxed">
                  Kalender bulanan 1–31, coretan papan tulis, dan raport grafik resmi.
                </p>
              </div>
            </div>
          </div>

          {/* Right Integrated Google Login Card */}
          <div ref={loginCardRef} className="lg:col-span-5 flex flex-col justify-center">
            <div className="rounded-3xl bg-white text-slate-900 p-6 sm:p-8 shadow-2xl border border-emerald-200/80 space-y-5">
              {unlinkedUser ? (
                <div className="space-y-4">
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center shrink-0">
                      <AlertCircle className="w-5 h-5" />
                    </div>
                    <div>
                      <h2 className="text-lg font-bold text-slate-900">
                        Email Google Belum Terhubung
                      </h2>
                      <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                        Anda masuk sebagai{' '}
                        <span className="font-mono font-semibold text-slate-900">
                          {unlinkedUser.email}
                        </span>
                        , namun email ini belum ditautkan oleh Guru/Admin ke profil siswa mana pun.
                      </p>
                    </div>
                  </div>

                  <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-900 leading-relaxed">
                    Silakan hubungi Guru pembimbing agar menambahkan email{' '}
                    <span className="font-mono font-bold">{unlinkedUser.email}</span> pada menu{' '}
                    <span className="font-semibold">Pengaturan &amp; Akun</span>, atau ganti ke akun Google lain yang sudah didaftarkan.
                  </div>

                  <div className="flex flex-col sm:flex-row gap-2.5">
                    <button
                      type="button"
                      onClick={handleSwitchAccount}
                      disabled={loading}
                      className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#0F766E] hover:bg-[#115E59] text-white text-xs sm:text-sm font-bold transition-colors disabled:opacity-60"
                    >
                      <span>{loading ? 'Memproses...' : 'Ganti Akun Google'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => signOutFirebase()}
                      className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-xs sm:text-sm font-semibold transition-colors"
                    >
                      <LogOut className="w-4 h-4" />
                      <span>Keluar</span>
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  <div className="flex items-center gap-3">
                    <div className="w-11 h-11 rounded-xl bg-amber-400 text-slate-950 flex items-center justify-center shrink-0 shadow-xs">
                      <GraduationCap className="w-6 h-6" />
                    </div>
                    <div>
                      <h2 className="text-xl font-bold text-slate-900">
                        Masuk Portal Belajar
                      </h2>
                      <p className="text-xs text-slate-600">
                        Akses aman untuk Guru (Admin), Orang Tua, dan Siswa.
                      </p>
                    </div>
                  </div>

                  {displayError && (
                    <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-sm text-rose-700 font-medium">
                      {displayError}
                    </div>
                  )}

                  <div className="space-y-3">
                    <button
                      type="button"
                      onClick={handleGoogleLogin}
                      disabled={loading}
                      className="w-full inline-flex items-center justify-center gap-3 px-5 py-3.5 rounded-xl bg-gradient-to-r from-[#0F766E] to-[#0D9488] hover:from-[#115E59] hover:to-[#0F766E] text-white text-sm font-bold shadow-sm transition-all disabled:opacity-60"
                    >
                      <svg className="w-5 h-5 bg-white rounded-full p-0.5 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                        <path
                          fill="#4285F4"
                          d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
                        />
                        <path
                          fill="#34A853"
                          d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
                        />
                        <path
                          fill="#FBBC05"
                          d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
                        />
                        <path
                          fill="#EA4335"
                          d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
                        />
                      </svg>
                      <span>{loading ? 'Menghubungkan ke Google...' : 'Masuk dengan Google'}</span>
                    </button>
                  </div>

                  <div className="pt-4 border-t border-slate-100 space-y-2.5 text-xs text-slate-600 leading-relaxed">
                    <div className="flex items-start gap-2">
                      <ShieldCheck className="w-4 h-4 text-[#0F766E] shrink-0 mt-0.5" />
                      <p>
                        <span className="font-semibold text-slate-800">Untuk Guru / Admin:</span>{' '}
                        Masuk menggunakan akun Google utama pengelola untuk mengakses seluruh data siswa dan mengatur hak akses.
                      </p>
                    </div>
                    <div className="flex items-start gap-2">
                      <Users className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                      <p>
                        <span className="font-semibold text-slate-800">Untuk Siswa &amp; Orang Tua:</span>{' '}
                        Masuk menggunakan alamat Gmail yang telah didaftarkan oleh Guru—hanya dapat melihat laporan milik anak sendiri.
                      </p>
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Section 1: Program & Pendekatan Belajar */}
      <section id="program" className="py-12 sm:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="max-w-2xl space-y-2">
            <p className="text-xs font-bold text-[#0F766E]">
              Fokus Pendampingan
            </p>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight text-balance">
              Program Belajar Privat yang Disesuaikan dengan Ritme Siswa
            </h2>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
              Setiap siswa memiliki target kurikulum terukur, latihan bertahap, serta umpan balik langsung di setiap akhir pertemuan.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            <div className="lg:col-span-6 rounded-2xl bg-white border border-emerald-200 p-6 sm:p-7 flex flex-col justify-between gap-5">
              <div className="space-y-3">
                <span className="text-xs font-mono font-semibold text-[#0F766E]">
                  01. Program Utama
                </span>
                <h3 className="text-xl font-bold text-slate-900">
                  {highlights[0]}
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  Membangun pemahaman konsep dari dasar hingga mampu memecahkan soal cerita dan persiapan penilaian sekolah dengan percaya diri.
                </p>
              </div>
              <div className="pt-4 border-t border-slate-100 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs font-medium text-slate-600">
                <span className="inline-flex items-center gap-1.5 text-[#0F766E]">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  Target silabus bertahap
                </span>
                <span aria-hidden="true" className="text-slate-300">·</span>
                <span>Latihan soal beserta pembahasan</span>
              </div>
            </div>

            <div className="lg:col-span-3 rounded-2xl bg-white border border-slate-200 p-6 flex flex-col justify-between gap-4">
              <div className="space-y-2.5">
                <span className="text-xs font-mono font-semibold text-amber-700">
                  02. Pembinaan Khusus
                </span>
                <h3 className="text-lg font-bold text-slate-900">
                  {highlights[1] || 'Tahsin, Tajwid & Bahasa Arab Dasar'}
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  Latihan talaqqi, perbaikan makhraj, kaidah tajwid praktis, serta hafalan kosakata harian.
                </p>
              </div>
              <p className="text-xs text-slate-500 pt-3 border-t border-slate-100">
                Pendekatan sabar dan bertahap sesuai kemampuan anak
              </p>
            </div>

            <div className="lg:col-span-3 rounded-2xl bg-white border border-slate-200 p-6 flex flex-col justify-between gap-4">
              <div className="space-y-2.5">
                <span className="text-xs font-mono font-semibold text-sky-700">
                  03. Evaluasi Berkala
                </span>
                <h3 className="text-lg font-bold text-slate-900">
                  {highlights[2] || 'Laporan Harian WA, Silabus & Raport PDF'}
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  Orang tua selalu mendapat kabar progres setiap sesi, PR mandiri, dan raport grafik bulanan.
                </p>
              </div>
              <p className="text-xs text-slate-500 pt-3 border-t border-slate-100">
                Terbuka dan mudah dipantau kapan saja
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Section 2: Fitur Portal Orang Tua & Siswa */}
      <section id="fitur" className="py-12 sm:py-16 bg-white border-y border-emerald-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="max-w-2xl space-y-2">
            <p className="text-xs font-bold text-[#0F766E]">
              Keunggulan Portal Belajar
            </p>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight text-balance">
              Semua Kebutuhan Les Privat dalam Satu Tempat
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="rounded-2xl border border-slate-200 p-6 flex items-start gap-4">
              <div className="w-11 h-11 rounded-xl bg-emerald-100 text-[#0F766E] flex items-center justify-center shrink-0">
                <CalendarDays className="w-5 h-5" />
              </div>
              <div className="space-y-1">
                <h3 className="text-base font-bold text-slate-900">
                  Kalender Jadwal 1–31 &amp; Pengingat Otomatis
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  Lihat tanggal sesi selesai, terjadwal, dan izin dalam tampilan kalender 1 atau 3 bulan lengkap dengan pengingat sesi berikutnya serta status tagihan.
                </p>
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 p-6 flex items-start gap-4">
              <div className="w-11 h-11 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center shrink-0">
                <PenTool className="w-5 h-5" />
              </div>
              <div className="space-y-1">
                <h3 className="text-base font-bold text-slate-900">
                  Papan Tulis Digital &amp; Simpan PDF
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  Menulis rumus, sumbu koordinat Kartesius, atau catatan latihan langsung di papan tulis interaktif lalu menyimpannya sebagai PDF atau lampiran jurnal.
                </p>
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 p-6 flex items-start gap-4">
              <div className="w-11 h-11 rounded-xl bg-sky-100 text-sky-700 flex items-center justify-center shrink-0">
                <FileBarChart2 className="w-5 h-5" />
              </div>
              <div className="space-y-1">
                <h3 className="text-base font-bold text-slate-900">
                  Grafik Perkembangan &amp; Raport Bulanan
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  Pantau tren skor pemahaman per pertemuan dalam grafik interaktif serta cetak raport resmi bulanan dengan catatan kekuatan dan fokus bulan depan.
                </p>
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 p-6 flex items-start gap-4">
              <div className="w-11 h-11 rounded-xl bg-teal-100 text-teal-800 flex items-center justify-center shrink-0">
                <Gamepad2 className="w-5 h-5" />
              </div>
              <div className="space-y-1">
                <h3 className="text-base font-bold text-slate-900">
                  Mode Layar Siswa, Pelacak PR &amp; Mini Game
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  Tampilan belajar bebas distraksi saat mengulas soal, daftar PR mandiri, stiker apresiasi bintang, serta game berhitung dan kartu memori edukatif.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Section 3: Alur Akses Terpisah Admin & Siswa */}
      <section id="alur" className="py-12 sm:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="max-w-2xl space-y-2">
            <p className="text-xs font-bold text-[#0F766E]">
              Privasi &amp; Kemudahan Akses
            </p>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              Akses Terpisah antara Guru dan Setiap Siswa
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <div className="rounded-2xl bg-white border border-slate-200 p-6 space-y-2">
              <div className="flex items-center gap-2 text-sm font-bold text-[#0F766E]">
                <ShieldCheck className="w-5 h-5 shrink-0" />
                <span>01. Tautan Gmail oleh Guru</span>
              </div>
              <p className="text-sm text-slate-600 leading-relaxed">
                Guru menambahkan alamat email Google (Gmail) masing-masing orang tua atau siswa dari menu Pengaturan &amp; Akun.
              </p>
            </div>

            <div className="rounded-2xl bg-white border border-slate-200 p-6 space-y-2">
              <div className="flex items-center gap-2 text-sm font-bold text-[#0F766E]">
                <Users className="w-5 h-5 shrink-0" />
                <span>02. Masuk 1-Klik dengan Google</span>
              </div>
              <p className="text-sm text-slate-600 leading-relaxed">
                Orang tua atau siswa masuk menggunakan akun Google tanpa perlu menghafal sandi baru, dan hanya melihat data belajar anaknya sendiri.
              </p>
            </div>

            <div className="rounded-2xl bg-white border border-slate-200 p-6 space-y-2">
              <div className="flex items-center gap-2 text-sm font-bold text-[#0F766E]">
                <BookOpen className="w-5 h-5 shrink-0" />
                <span>03. Tersimpan Aman di Cloud</span>
              </div>
              <p className="text-sm text-slate-600 leading-relaxed">
                Semua catatan materi, foto papan tulis, tugas PR, raport grafik, dan rincian biaya tersimpan otomatis dan dapat diakses dari perangkat mana saja.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Quiet Footer & Contact */}
      <footer
        id="kontak"
        className="mt-auto bg-[#064E3B] text-emerald-50 py-10 border-t border-emerald-900"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row md:items-center md:justify-between gap-6">
          <div className="space-y-1">
            <p className="font-display text-lg font-extrabold text-white">
              {brand.brandName}
            </p>
            <p className="text-xs sm:text-sm text-emerald-100/90">
              {brand.tagline} · {brand.city}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {waUrl && (
              <a
                href={waUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs sm:text-sm font-bold transition-colors whitespace-nowrap"
              >
                <MessageCircle className="w-4 h-4 shrink-0" />
                <span>Konsultasi via WhatsApp</span>
              </a>
            )}
            <button
              type="button"
              onClick={focusLoginCard}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-white text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap"
            >
              <span>Kembali ke Atas</span>
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
