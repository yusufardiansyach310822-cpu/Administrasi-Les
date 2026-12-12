import { BrandProfile, TutoringAppData } from '../types/tutoring';

export const STORAGE_KEY = 'lentera_privat_data_v1';

export const DEFAULT_BRAND_PROFILE: BrandProfile = {
  brandName: 'Lentera Privat',
  tagline: 'Pendampingan Belajar Personal, Terukur & Transparan',
  city: 'Jakarta & Sekitarnya · Tatap Muka / Online',
  whatsappNumber: '6281234567890',
  highlights: [
    'Matematika & IPA SD–SMP Terstruktur',
    'Tahsin, Tajwid & Bahasa Arab Dasar',
    'Laporan Harian WA, Silabus & Raport PDF',
  ],
};

export const SEED_DATA: TutoringAppData = {
  version: 3,
  activeStudentId: 'student_ahmad',
  adminEmail: 'yusufardiansyach310822@gmail.com',
  brandProfile: DEFAULT_BRAND_PROFILE,
  tutorPayment: {
    tutorName: 'Ustadz/Kak Yusuf Ardiansyah, S.Pd.',
    bankName: 'Bank Syariah Indonesia (BSI)',
    accountNumber: '7148290345',
    accountHolder: 'Yusuf Ardiansyah',
  },
  students: [
    {
      id: 'student_ahmad',
      name: 'Ahmad Fauzan',
      parentEmail: '',
      subjectLabel: 'Matematika SMP (Kelas 8)',
      parentName: 'Ibu Ratna Dewi',
      schoolOrLevel: 'SMPN 1 Jakarta · Kelas 8B',
      sessionRate: 125000,
      hideBillingFromStudent: false,
      stickers: ['bintang-fokus', 'progres-cepat'],
      schedules: [
        {
          id: 'sch_ahmad_1',
          date: '2026-12-01',
          startTime: '16:00',
          endTime: '17:30',
          topic: 'Gradien & Persamaan Garis Lurus',
          status: 'Selesai',
          paid: true,
        },
        {
          id: 'sch_ahmad_2',
          date: '2026-12-03',
          startTime: '16:00',
          endTime: '17:30',
          topic: 'Sistem Persamaan Linear Dua Variabel (Metode Eliminasi)',
          status: 'Selesai',
          paid: true,
        },
        {
          id: 'sch_ahmad_3',
          date: '2026-12-05',
          startTime: '10:00',
          endTime: '11:30',
          topic: 'SPLDV Metode Substitusi & Soal Cerita Kontekstual',
          status: 'Selesai',
          paid: false,
        },
        {
          id: 'sch_ahmad_4',
          date: '2026-12-08',
          startTime: '16:00',
          endTime: '17:30',
          topic: 'Teorema Pythagoras & Tripel Pythagoras',
          status: 'Terjadwal',
          paid: false,
        },
        {
          id: 'sch_ahmad_5',
          date: '2026-12-10',
          startTime: '16:00',
          endTime: '17:30',
          topic: 'Aplikasi Pythagoras pada Bangun Datar',
          status: 'Terjadwal',
          paid: false,
        },
      ],
      lessonPlans: [
        {
          id: 'lp_ahmad_1',
          title: 'Bab 4: Persamaan Garis Lurus',
          targetSessions: 3,
          method: 'Visualisasi grafik koordinat Kartesius & latihan bertahap',
          indicators: [
            { id: 'ind_a1_1', text: 'Menentukan gradien dari dua titik koordinat', completed: true },
            { id: 'ind_a1_2', text: 'Menyusun persamaan garis sejajar dan tegak lurus', completed: true },
            { id: 'ind_a1_3', text: 'Menggambar grafik fungsi linear secara tepat', completed: true },
          ],
        },
        {
          id: 'lp_ahmad_2',
          title: 'Bab 5: Sistem Persamaan Linear Dua Variabel (SPLDV)',
          targetSessions: 4,
          method: 'Pemodelan masalah nyata & perbandingan eliminasi-substitusi',
          indicators: [
            { id: 'ind_a2_1', text: 'Menyelesaikan SPLDV dengan metode grafik & eliminasi', completed: true },
            { id: 'ind_a2_2', text: 'Menyelesaikan SPLDV dengan metode substitusi & campuran', completed: true },
            { id: 'ind_a2_3', text: 'Mengubah soal cerita harga barang menjadi model matematika', completed: false },
          ],
        },
        {
          id: 'lp_ahmad_3',
          title: 'Bab 6: Teorema Pythagoras',
          targetSessions: 3,
          method: 'Pembuktian luas persegi & eksplorasi tripel Pythagoras',
          indicators: [
            { id: 'ind_a3_1', text: 'Membuktikan hubungan sisi miring dan sisi siku-siku', completed: false },
            { id: 'ind_a3_2', text: 'Menghafal dan menerapkan tripel Pythagoras dasar', completed: false },
            { id: 'ind_a3_3', text: 'Menentukan jenis segitiga (lancip, siku-siku, tumpul)', completed: false },
          ],
        },
      ],
      journals: [
        {
          id: 'jrn_ahmad_1',
          scheduleId: 'sch_ahmad_1',
          date: '2026-12-01',
          time: '16:00 - 17:30',
          topic: 'Gradien & Persamaan Garis Lurus',
          teacherNotes:
            'Ahmad cepat memahami rumus gradien m = (y2 - y1)/(x2 - x1). Masih perlu ketelitian saat menghitung bilangan bertanda negatif di penyebut.',
          understandingScore: 78,
          focusRating: 4,
          photoDataUrl: '/src/assets/images/sample_math_notes_1796565688236.jpg',
          materialSummary:
            '1. Gradien garis melalui (x1, y1) dan (x2, y2) adalah m = (y2 - y1) / (x2 - x1).\n2. Dua garis sejajar memiliki gradien sama (m1 = m2).\n3. Dua garis saling tegak lurus memenuhi m1 × m2 = -1.',
          exercises: [
            {
              id: 'ex_a1_1',
              question: 'Tentukan gradien garis yang melalui titik A(2, -3) dan B(6, 5).',
              answerKey: 'm = (5 - (-3)) / (6 - 2) = 8 / 4 = 2.',
            },
            {
              id: 'ex_a1_2',
              question: 'Tentukan persamaan garis yang melalui (1, 4) dan sejajar dengan garis y = 3x - 7.',
              answerKey: 'Karena sejajar maka m = 3. y - 4 = 3(x - 1) → y = 3x + 1.',
            },
          ],
        },
        {
          id: 'jrn_ahmad_2',
          scheduleId: 'sch_ahmad_2',
          date: '2026-12-03',
          time: '16:00 - 17:30',
          topic: 'Sistem Persamaan Linear Dua Variabel (Metode Eliminasi)',
          teacherNotes:
            'Kemampuan aljabar Ahmad meningkat pesat. Sudah lancar menyamakan koefisien variabel sebelum melakukan penjumlahan atau pengurangan persamaan.',
          understandingScore: 84,
          focusRating: 4,
          materialSummary:
            'Langkah metode eliminasi:\n1. Pilih variabel yang ingin dihilangkan (x atau y).\n2. Samakan nilai mutlak koefisiennya dengan mengalikan kedua persamaan.\n3. Jumlahkan (jika tanda berlawanan) atau kurangkan (jika tanda sama).',
          exercises: [
            {
              id: 'ex_a2_1',
              question: 'Selesaikan SPLDV berikut dengan eliminasi: 2x + y = 11 dan x - y = 1.',
              answerKey: 'Jumlahkan kedua persamaan: 3x = 12 → x = 4. Substitusi ke x - y = 1 → y = 3. Himpunan penyelesaian: {(4, 3)}.',
            },
          ],
        },
        {
          id: 'jrn_ahmad_3',
          scheduleId: 'sch_ahmad_3',
          date: '2026-12-05',
          time: '10:00 - 11:30',
          topic: 'SPLDV Metode Substitusi & Soal Cerita Kontekstual',
          teacherNotes:
            'Fokus sangat baik di sesi pagi. Ahmad berhasil memodelkan soal harga tiket dan alat tulis secara mandiri tanpa banyak bantuan.',
          understandingScore: 90,
          focusRating: 5,
          materialSummary:
            'Metode substitusi efektif ketika salah satu variabel berkoefisien 1.\nUbah kalimat cerita menjadi variabel x dan y terlebih dahulu sebelum menyusun dua persamaan.',
          exercises: [
            {
              id: 'ex_a3_1',
              question:
                'Harga 2 buku tulis dan 1 pensil adalah Rp 13.000. Harga 1 buku tulis dan 2 pensil adalah Rp 11.000. Berapakah harga 1 buku tulis?',
              answerKey:
                'Misal buku = x, pensil = y. 2x + y = 13.000 dan x + 2y = 11.000. Dari pers 1: y = 13.000 - 2x. Substitusi: x + 2(13.000 - 2x) = 11.000 → -3x = -15.000 → x = Rp 5.000.',
            },
          ],
        },
      ],
      homeworks: [
        {
          id: 'hw_ahmad_1',
          title: 'Latihan 5 Soal Cerita SPLDV',
          description: 'Kerjakan soal cerita di buku catatan halaman 24 nomor 1 sampai 5 lengkap dengan permisalan x dan y.',
          dueDate: '2026-12-08',
          completed: false,
        },
        {
          id: 'hw_ahmad_2',
          title: 'Merangkum Rumus Gradien & Garis Lurus',
          description: 'Buat ringkasan 1 halaman rumus gradien sejajar dan tegak lurus untuk persiapan kuis.',
          dueDate: '2026-12-05',
          completed: true,
        },
      ],
      evaluations: {
        '2026-12': {
          monthKey: '2026-12',
          discipline: 'Sangat Baik',
          comprehension: 'Baik',
          activeness: 'Sangat Baik',
          strengths:
            'Ahmad sangat antusias bertanya setiap kali menemukan langkah yang kurang dipahami dan rapi dalam menuliskan proses perhitungan aljabar.',
          improvements:
            'Ketelitian saat melakukan operasi bilangan bulat negatif dan pengecekan ulang jawaban akhir pada soal cerita berlangkah ganda.',
          nextMonthFocus:
            'Menuntaskan bab Teorema Pythagoras dan memperbanyak latihan soal HOTS persiapan Penilaian Tengah Semester.',
        },
      },
    },
    {
      id: 'student_nayla',
      name: 'Nayla Putri',
      parentEmail: '',
      subjectLabel: 'Bahasa Arab & Tahsin',
      parentName: 'Bapak Hendra Wijaya',
      schoolOrLevel: 'SDIT Al-Hikmah · Kelas 6',
      sessionRate: 110000,
      hideBillingFromStudent: false,
      stickers: ['rajin-murojaah', 'catatan-rapi'],
      schedules: [
        {
          id: 'sch_nayla_1',
          date: '2026-12-01',
          startTime: '18:30',
          endTime: '19:45',
          topic: 'Makharijul Huruf (Halqiyah & Lisaniyah) + Surah Al-Mulk 1-10',
          status: 'Selesai',
          paid: true,
        },
        {
          id: 'sch_nayla_2',
          date: '2026-12-03',
          startTime: '18:30',
          endTime: '19:45',
          topic: 'Hukum Nun Sukun & Tanwin (Idgham Bighunnah & Bilaghunnah)',
          status: 'Selesai',
          paid: false,
        },
        {
          id: 'sch_nayla_3',
          date: '2026-12-05',
          startTime: '15:30',
          endTime: '16:45',
          topic: 'Hiwar (Percakapan) Bahasa Arab: Fil Madrasah & Mufradat Baru',
          status: 'Selesai',
          paid: false,
        },
        {
          id: 'sch_nayla_4',
          date: '2026-12-06',
          startTime: '18:30',
          endTime: '19:45',
          topic: 'Izin Acara Keluarga',
          status: 'Izin',
          paid: false,
        },
        {
          id: 'sch_nayla_5',
          date: '2026-12-09',
          startTime: '18:30',
          endTime: '19:45',
          topic: 'Dhamir Munfashil & Latihan Tashrif Fi’il Madhi',
          status: 'Terjadwal',
          paid: false,
        },
      ],
      lessonPlans: [
        {
          id: 'lp_nayla_1',
          title: 'Tahsin: Makharijul Huruf & Sifatul Huruf',
          targetSessions: 4,
          method: 'Talaqqi musyafahah & koreksi rekaman suara pelafalan',
          indicators: [
            { id: 'ind_n1_1', text: 'Membedakan huruf tenggorokan (ع، ح، غ، خ) dengan fasih', completed: true },
            { id: 'ind_n1_2', text: 'Menjaga konsistensi panjang Mad Thabi’i (2 harakat)', completed: true },
            { id: 'ind_n1_3', text: 'Menerapkan pantulan Qalqalah Sughra dan Kubra secara tepat', completed: true },
          ],
        },
        {
          id: 'lp_nayla_2',
          title: 'Tajwid: Hukum Nun Sukun, Tanwin & Mim Sukun',
          targetSessions: 3,
          method: 'Identifikasi warna tajwid pada mushaf & praktik membaca QS. Al-Mulk',
          indicators: [
            { id: 'ind_n2_1', text: 'Menguasai Izhar Halqi dan Idgham (Bighunnah & Bilaghunnah)', completed: true },
            { id: 'ind_n2_2', text: 'Menguasai Iqlab dan Ikhfa Haqiqi dengan kadar dengung 2 harakat', completed: false },
            { id: 'ind_n2_3', text: 'Membedakan Ikhfa Syafawi dan Idgham Mimi', completed: false },
          ],
        },
        {
          id: 'lp_nayla_3',
          title: 'Bahasa Arab: Kosakata Sekolah & Kata Ganti (Dhamir)',
          targetSessions: 4,
          method: 'Roleplay percakapan (Hiwar) & kartu mufradat bergambar',
          indicators: [
            { id: 'ind_n3_1', text: 'Menghafal 20 mufradat peralatan dan aktivitas di sekolah', completed: true },
            { id: 'ind_n3_2', text: 'Menggunakan Isim Isyarah (هذا / هذه) sesuai mudzakkar-muannats', completed: true },
            { id: 'ind_n3_3', text: 'Menyusun 5 kalimat perkenalan menggunakan Dhamir Munfashil', completed: false },
          ],
        },
      ],
      journals: [
        {
          id: 'jrn_nayla_1',
          scheduleId: 'sch_nayla_1',
          date: '2026-12-01',
          time: '18:30 - 19:45',
          topic: 'Makharijul Huruf (Halqiyah & Lisaniyah) + Surah Al-Mulk 1-10',
          teacherNotes:
            'Pelafalan huruf ح (Ha pedas) dan ع (‘Ain) sudah semakin jernih. Perlu sedikit pembiasaan pada panjang ghunnah agar tidak terburu-buru.',
          understandingScore: 82,
          focusRating: 5,
          photoDataUrl: '/src/assets/images/sample_arabic_notes_1796565688480.jpg',
          materialSummary:
            'Huruf Halqiyah keluar dari tenggorokan:\n- Pangkal tenggorokan: ء، هـ\n- Tengah tenggorokan: ع، ح\n- Ujung tenggorokan: غ، خ\nPastikan tidak menukar suara ح dengan هـ saat membaca Surah Al-Mulk.',
          exercises: [
            {
              id: 'ex_n1_1',
              question: 'Sebutkan makhraj dan contoh kata dari huruf ع (‘Ain) dalam QS. Al-Mulk ayat 1-5!',
              answerKey: 'Makhrajnya di tengah tenggorokan (Wasathul Halq). Contohnya pada lafaz عَلَىٰ كُلِّ شَيْءٍ dan خَلَقَ سَبْعَ سَمَاوَاتٍ (pada kata sab‘a).',
            },
          ],
        },
        {
          id: 'jrn_nayla_2',
          scheduleId: 'sch_nayla_2',
          date: '2026-12-03',
          time: '18:30 - 19:45',
          topic: 'Hukum Nun Sukun & Tanwin (Idgham Bighunnah & Bilaghunnah)',
          teacherNotes:
            'Nayla mampu mengidentifikasi huruf Idgham (ي ن م و untuk Bighunnah dan ل ر untuk Bilaghunnah) dengan cepat dari ayat yang ditunjuk.',
          understandingScore: 86,
          focusRating: 4,
          materialSummary:
            'Idgham Bighunnah (memasukkan dengan dengung): نْ / ــًــٍــٌ + ي ن م و.\nIdgham Bilaghunnah (memasukkan tanpa dengung): نْ / ــًــٍــٌ + ل ر.',
          exercises: [
            {
              id: 'ex_n2_1',
              question: 'Apa hukum bacaan pada lafaz "مِنْ رَّبِّهِمْ" dan bagaimana cara membacanya?',
              answerKey: 'Idgham Bilaghunnah, karena Nun Sukun bertemu huruf Ra (ر). Dibaca melebur ke huruf Ra tanpa dengung.',
            },
          ],
        },
        {
          id: 'jrn_nayla_3',
          scheduleId: 'sch_nayla_3',
          date: '2026-12-05',
          time: '15:30 - 16:45',
          topic: 'Hiwar (Percakapan) Bahasa Arab: Fil Madrasah & Mufradat Baru',
          teacherNotes:
            'Nayla sangat percaya diri saat praktik dialog bahasa Arab. Sudah bisa membedakan penggunaan هَذَا (untuk mudzakkar) dan هَذِهِ (untuk muannats).',
          understandingScore: 92,
          focusRating: 5,
          materialSummary:
            'Mufradat Penting:\n- مَدْرَسَةٌ (Sekolah) · فَصْلٌ (Kelas) · مَكْتَبَةٌ (Perpustakaan)\n- كِتَابٌ (Buku) · قَلَمٌ (Pena) · مِسْطَرَةٌ (Penggaris)\nKaidah Isim Isyarah: Kata benda berakhiran Ta Marbutah (ة) menggunakan هَذِهِ.',
          exercises: [
            {
              id: 'ex_n3_1',
              question: 'Lengkapi dengan هذا atau هذه: (1) .... مِسْطَرَةٌ (2) .... قَلَمٌ جَدِيدٌ',
              answerKey: '(1) هَذِهِ مِسْطَرَةٌ (karena terdapat ة / muannats). (2) هَذَا قَلَمٌ جَدِيدٌ (mudzakkar).',
            },
          ],
        },
      ],
      homeworks: [
        {
          id: 'hw_nayla_1',
          title: 'Hafalan 10 Mufradat Kelas & Murojaah Al-Mulk 1-10',
          description: 'Ulangi bacaan Surah Al-Mulk ayat 1-10 setiap habis Maghrib dan hafalkan 10 kosakata peralatan sekolah.',
          dueDate: '2026-12-09',
          completed: false,
        },
        {
          id: 'hw_nayla_2',
          title: 'Menulis Ulang Contoh Idgham Bighunnah',
          description: 'Cari 3 contoh bacaan Idgham Bighunnah di Juz 30 lalu tulis di buku catatan tajwid.',
          dueDate: '2026-12-05',
          completed: true,
        },
      ],
      evaluations: {
        '2026-12': {
          monthKey: '2026-12',
          discipline: 'Sangat Baik',
          comprehension: 'Sangat Baik',
          activeness: 'Sangat Baik',
          strengths:
            'Nayla memiliki daya ingat mufradat yang kuat, suara bacaan tartil yang jernih, serta selalu menyiapkan buku catatan dengan rapi.',
          improvements:
            'Menjaga tempo panjang-pendek harakat dan ghunnah ketika membaca ayat yang panjang dalam satu tarikan napas.',
          nextMonthFocus:
            'Melanjutkan penguasaan hukum Ikhfa Haqiqi serta menyusun paragraf pendek Bahasa Arab tentang rutinitas harian.',
        },
      },
    },
  ],
};
