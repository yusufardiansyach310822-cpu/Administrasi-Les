import { useEffect, useState } from 'react';
import {
  BookOpen,
  Timer,
  Play,
  Pause,
  RotateCcw,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { isSoundMuted, playGentleChime, setSoundMuted } from '../../utils/celebration';

interface StudyToolsBarProps {
  compactOnDark?: boolean;
  onNotify?: (message: string, type?: 'success' | 'error' | 'info') => void;
}

const PRESET_MINUTES = [45, 60, 90] as const;

export function StudyToolsBar({ compactOnDark = false, onNotify }: StudyToolsBarProps) {
  const [prayerOpen, setPrayerOpen] = useState(false);
  const [durationMinutes, setDurationMinutes] = useState<number>(60);
  const [secondsLeft, setSecondsLeft] = useState<number>(60 * 60);
  const [running, setRunning] = useState(false);
  const [muted, setMuted] = useState(() => isSoundMuted());

  useEffect(() => {
    if (!running) return;
    if (secondsLeft <= 0) {
      setRunning(false);
      playGentleChime('timer');
      onNotify?.('Alhamdulillah, timer sesi les selesai!', 'info');
      return;
    }
    const id = window.setInterval(() => {
      setSecondsLeft((s) => Math.max(0, s - 1));
    }, 1000);
    return () => window.clearInterval(id);
  }, [running, secondsLeft, onNotify]);

  const handleSelectDuration = (mins: number) => {
    setRunning(false);
    setDurationMinutes(mins);
    setSecondsLeft(mins * 60);
  };

  const handleResetTimer = () => {
    setRunning(false);
    setSecondsLeft(durationMinutes * 60);
  };

  const handleToggleMute = () => {
    const next = !muted;
    setMuted(next);
    setSoundMuted(next);
    onNotify?.(next ? 'Efek suara dimatikan.' : 'Efek suara diaktifkan.', 'info');
  };

  const minsText = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const secsText = String(secondsLeft % 60).padStart(2, '0');

  return (
    <>
      <div
        className={`no-print flex flex-wrap items-center gap-2 ${
          compactOnDark
            ? 'text-white'
            : 'rounded-2xl bg-white border border-emerald-100 px-3.5 py-2.5 shadow-xs'
        }`}
      >
        {/* Doa Belajar Trigger */}
        <button
          type="button"
          onClick={() => setPrayerOpen(true)}
          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap ${
            compactOnDark
              ? 'bg-white/15 hover:bg-white/25 border border-white/20 text-white'
              : 'bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-[#0F766E]'
          }`}
        >
          <BookOpen className="w-3.5 h-3.5 shrink-0" />
          <span>Doa Belajar</span>
        </button>

        {/* Session Countdown Timer */}
        <div
          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl border ${
            compactOnDark
              ? 'bg-white/10 border-white/20 text-white'
              : 'bg-slate-50 border-slate-200 text-slate-800'
          }`}
        >
          <Timer className="w-3.5 h-3.5 text-amber-500 shrink-0" />
          <span className="font-mono text-xs sm:text-sm font-bold tabular-nums min-w-[46px] text-center">
            {minsText}:{secsText}
          </span>

          <div className="flex items-center gap-0.5 ml-1">
            {PRESET_MINUTES.map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => handleSelectDuration(m)}
                className={`px-1.5 py-0.5 rounded text-[11px] font-semibold transition-colors ${
                  durationMinutes === m
                    ? compactOnDark
                      ? 'bg-amber-400 text-slate-950'
                      : 'bg-[#0F766E] text-white'
                    : compactOnDark
                      ? 'text-emerald-100 hover:bg-white/15'
                      : 'text-slate-600 hover:bg-slate-200'
                }`}
              >
                {m}m
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setRunning((r) => !r)}
            aria-label={running ? 'Jeda timer' : 'Mulai timer'}
            title={running ? 'Jeda timer' : 'Mulai timer'}
            className={`p-1 rounded-lg transition-colors ${
              compactOnDark ? 'hover:bg-white/20 text-amber-300' : 'hover:bg-slate-200 text-[#0F766E]'
            }`}
          >
            {running ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
          </button>
          <button
            type="button"
            onClick={handleResetTimer}
            aria-label="Reset timer"
            title="Reset timer"
            className={`p-1 rounded-lg transition-colors ${
              compactOnDark ? 'hover:bg-white/20 text-emerald-100' : 'hover:bg-slate-200 text-slate-500'
            }`}
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Sound Mute Toggle */}
        <button
          type="button"
          onClick={handleToggleMute}
          aria-label={muted ? 'Aktifkan suara apresiasi' : 'Matikan suara apresiasi'}
          title={muted ? 'Aktifkan suara apresiasi' : 'Matikan suara apresiasi'}
          className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-medium border transition-colors ${
            compactOnDark
              ? 'bg-white/10 hover:bg-white/20 border-white/20 text-emerald-100'
              : 'bg-white hover:bg-slate-50 border-slate-200 text-slate-600'
          }`}
        >
          {muted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5 text-[#0F766E]" />}
          <span className="hidden sm:inline">{muted ? 'Bisu' : 'Suara'}</span>
        </button>
      </div>

      {/* Prayer Modal */}
      {prayerOpen && (
        <div
          className="no-print fixed inset-0 z-[65] bg-slate-950/55 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Doa Sebelum dan Sesudah Belajar"
          onClick={() => setPrayerOpen(false)}
        >
          <div
            className="w-full max-w-lg rounded-2xl bg-white border border-emerald-200 shadow-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-6 py-4 bg-gradient-to-r from-[#064E3B] to-[#0F766E] text-white flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold">Doa Belajar &amp; Penutup Majelis</h3>
                <p className="text-xs text-emerald-100">
                  Awali dengan doa agar ilmu mudah dipahami dan diberkahi.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setPrayerOpen(false)}
                aria-label="Tutup jendela doa"
                className="p-1.5 rounded-lg hover:bg-white/15 text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 space-y-5">
              <div className="p-4 rounded-xl bg-emerald-50/70 border border-emerald-200 space-y-2">
                <p className="text-xs font-bold text-[#0F766E]">Doa Sebelum Belajar</p>
                <p
                  dir="rtl"
                  className="text-xl sm:text-2xl font-bold text-slate-900 leading-loose text-right"
                >
                  رَبِّ زِدْنِي عِلْمًا، وَارْزُقْنِي فَهْمًا
                </p>
                <p className="text-xs font-semibold text-slate-700 italic">
                  Rabbi zidnī &lsquo;ilman, warzuqnī fahman.
                </p>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Artinya: &ldquo;Ya Rabb, tambahkanlah kepadaku ilmu dan karuniakanlah kepadaku pemahaman yang baik.&rdquo;
                </p>
              </div>

              <div className="p-4 rounded-xl bg-amber-50/70 border border-amber-200 space-y-2">
                <p className="text-xs font-bold text-amber-800">
                  Doa Sesudah Belajar (Penutup Majelis)
                </p>
                <p
                  dir="rtl"
                  className="text-lg sm:text-xl font-bold text-slate-900 leading-loose text-right"
                >
                  سُبْحَانَكَ اللَّهُمَّ وَبِحَمْدِكَ، أَشْهَدُ أَنْ لَا إِلَهَ إِلَّا أَنْتَ، أَسْتَغْفِرُكَ وَأَتُوبُ إِلَيْكَ
                </p>
                <p className="text-xs font-semibold text-slate-700 italic">
                  Subhānakallāhumma wa bihamdika, asyhadu allā ilāha illā anta, astaghfiruka wa atūbu ilaik.
                </p>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Artinya: &ldquo;Mahasuci Engkau ya Allah, segala puji bagi-Mu. Aku bersaksi tiada sesembahan yang berhak disembah selain Engkau. Aku memohon ampun dan bertaubat kepada-Mu.&rdquo;
                </p>
              </div>

              <button
                type="button"
                onClick={() => setPrayerOpen(false)}
                className="w-full py-2.5 rounded-xl bg-[#0F766E] hover:bg-[#115E59] text-white text-sm font-bold transition-colors"
              >
                Aamiin, Kembali ke Belajar
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
