import React, { useEffect, useState } from 'react';
import {
  Gamepad2,
  Timer,
  Trophy,
  RotateCcw,
  Sparkles,
  Brain,
  CheckCircle2,
  Play,
} from 'lucide-react';

interface MathQuestion {
  prompt: string;
  answer: number;
  choices: number[];
}

type MathMode = 'aritmatika' | 'aljabar';
type MemoryDeck = 'arab' | 'tajwid' | 'matematika';

interface MemoryCard {
  uid: string;
  pairId: string;
  text: string;
  kind: 'term' | 'meaning';
  flipped: boolean;
  matched: boolean;
}

const DECKS: Record<MemoryDeck, { label: string; pairs: { id: string; a: string; b: string }[] }> = {
  arab: {
    label: 'Mufradat Bahasa Arab',
    pairs: [
      { id: '1', a: 'مَدْرَسَةٌ', b: 'Sekolah' },
      { id: '2', a: 'كِتَابٌ', b: 'Buku' },
      { id: '3', a: 'قَلَمٌ', b: 'Pena' },
      { id: '4', a: 'فَصْلٌ', b: 'Kelas' },
      { id: '5', a: 'مَكْتَبَةٌ', b: 'Perpustakaan' },
      { id: '6', a: 'مِسْطَرَةٌ', b: 'Penggaris' },
    ],
  },
  tajwid: {
    label: 'Hukum Tajwid Dasar',
    pairs: [
      { id: '1', a: 'Izhar Halqi', b: 'Baca jelas tanpa dengung' },
      { id: '2', a: 'Idgham Bighunnah', b: 'Lebur disertai dengung' },
      { id: '3', a: 'Idgham Bilaghunnah', b: 'Lebur tanpa dengung (ل ر)' },
      { id: '4', a: 'Iqlab', b: 'Ubah Nun sukun jadi Mim (ب)' },
      { id: '5', a: 'Qalqalah', b: 'Pantulan huruf ب ج د ط ق' },
      { id: '6', a: 'Mad Thabi’i', b: 'Panjang alami 2 harakat' },
    ],
  },
  matematika: {
    label: 'Rumus Matematika SMP',
    pairs: [
      { id: '1', a: 'Gradien (m)', b: '(y₂ - y₁) / (x₂ - x₁)' },
      { id: '2', a: 'Garis Sejajar', b: 'm₁ = m₂' },
      { id: '3', a: 'Garis Tegak Lurus', b: 'm₁ × m₂ = -1' },
      { id: '4', a: 'Pythagoras', b: 'a² + b² = c²' },
      { id: '5', a: 'Luas Segitiga', b: '½ × alas × tinggi' },
      { id: '6', a: 'Keliling Lingkaran', b: '2 × π × r' },
    ],
  },
};

function createMathQuestion(mode: MathMode): MathQuestion {
  let prompt = '';
  let answer = 0;

  if (mode === 'aritmatika') {
    const type = Math.floor(Math.random() * 3);
    if (type === 0) {
      const a = 6 + Math.floor(Math.random() * 14);
      const b = 3 + Math.floor(Math.random() * 9);
      prompt = `${a} × ${b} = ?`;
      answer = a * b;
    } else if (type === 1) {
      const a = 15 + Math.floor(Math.random() * 35);
      const b = 12 + Math.floor(Math.random() * 28);
      prompt = `${a} + ${b} = ?`;
      answer = a + b;
    } else {
      const a = 20 + Math.floor(Math.random() * 40);
      const b = 5 + Math.floor(Math.random() * 18);
      prompt = `${a} - ${b} = ?`;
      answer = a - b;
    }
  } else {
    const x = 2 + Math.floor(Math.random() * 9);
    const coef = 2 + Math.floor(Math.random() * 5);
    const offset = 1 + Math.floor(Math.random() * 9);
    const rhs = coef * x + offset;
    prompt = `Jika ${coef}x + ${offset} = ${rhs}, nilai x = ?`;
    answer = x;
  }

  const wrongSet = new Set<number>([answer]);
  while (wrongSet.size < 4) {
    const delta = (Math.floor(Math.random() * 7) + 1) * (Math.random() > 0.5 ? 1 : -1);
    const candidate = answer + delta;
    if (candidate >= 0) wrongSet.add(candidate);
  }
  const choices = Array.from(wrongSet).sort(() => Math.random() - 0.5);
  return { prompt, answer, choices };
}

function buildMemoryCards(deckKey: MemoryDeck): MemoryCard[] {
  const deck = DECKS[deckKey];
  const raw: MemoryCard[] = [];
  for (const p of deck.pairs) {
    raw.push({ uid: `${p.id}-a`, pairId: p.id, text: p.a, kind: 'term', flipped: false, matched: false });
    raw.push({ uid: `${p.id}-b`, pairId: p.id, text: p.b, kind: 'meaning', flipped: false, matched: false });
  }
  return raw.sort(() => Math.random() - 0.5);
}

const GAME_RECORD_STORAGE_KEY = 'lentera_game_records_v1';

interface GameRecords {
  mathBest: Record<MathMode, number>;
  memoryBestMoves: Partial<Record<MemoryDeck, number>>;
}

function loadGameRecords(): GameRecords {
  try {
    const raw = window.localStorage.getItem(GAME_RECORD_STORAGE_KEY);
    if (!raw) return { mathBest: { aritmatika: 0, aljabar: 0 }, memoryBestMoves: {} };
    const parsed = JSON.parse(raw) as GameRecords;
    return {
      mathBest: {
        aritmatika: Number(parsed?.mathBest?.aritmatika) || 0,
        aljabar: Number(parsed?.mathBest?.aljabar) || 0,
      },
      memoryBestMoves: parsed?.memoryBestMoves || {},
    };
  } catch {
    return { mathBest: { aritmatika: 0, aljabar: 0 }, memoryBestMoves: {} };
  }
}

interface GameBelajarViewProps {
  subjectLabel?: string;
  onCelebrate?: (kind?: 'success' | 'milestone') => void;
}

function getRecommendedGameConfig(subjectLabel?: string): {
  game: 'hitung' | 'memory';
  deck: MemoryDeck;
  label: string;
} {
  const lower = (subjectLabel || '').toLowerCase();
  if (lower.includes('tajwid') || lower.includes('iqro') || lower.includes('quran')) {
    return { game: 'memory', deck: 'tajwid', label: 'Cocokkan Kartu Tajwid' };
  }
  if (lower.includes('arab') || lower.includes('tahsin')) {
    return { game: 'memory', deck: 'arab', label: 'Cocokkan Mufradat Arab' };
  }
  if (lower.includes('matematika') || lower.includes('hitung') || lower.includes('ipa') || lower.includes('fisika')) {
    return { game: 'hitung', deck: 'matematika', label: 'Hitung Cepat & Aljabar' };
  }
  return { game: 'hitung', deck: 'matematika', label: 'Hitung Cepat 60s' };
}

export function GameBelajarView({ subjectLabel, onCelebrate }: GameBelajarViewProps) {
  const recommended = getRecommendedGameConfig(subjectLabel);
  const [activeGame, setActiveGame] = useState<'hitung' | 'memory'>(recommended.game);
  const [records, setRecords] = useState<GameRecords>(() => loadGameRecords());
  const [newRecordBanner, setNewRecordBanner] = useState(false);

  // Game 1: Tantangan Hitung Cepat
  const [mathMode, setMathMode] = useState<MathMode>('aritmatika');
  const [mathRunning, setMathRunning] = useState(false);
  const [timeLeft, setTimeLeft] = useState(60);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [question, setQuestion] = useState<MathQuestion>(() => createMathQuestion('aritmatika'));
  const [feedback, setFeedback] = useState<'correct' | 'wrong' | null>(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(GAME_RECORD_STORAGE_KEY, JSON.stringify(records));
    } catch {
      // Ignore storage quota errors
    }
  }, [records]);

  useEffect(() => {
    if (!mathRunning) return;
    if (timeLeft <= 0) {
      setMathRunning(false);
      if (score > (records.mathBest[mathMode] || 0)) {
        setNewRecordBanner(true);
        setRecords((prev) => ({
          ...prev,
          mathBest: { ...prev.mathBest, [mathMode]: score },
        }));
        onCelebrate?.('milestone');
      } else if (score > 0) {
        onCelebrate?.('success');
      }
      return;
    }
    const timer = window.setInterval(() => {
      setTimeLeft((t) => t - 1);
    }, 1000);
    return () => window.clearInterval(timer);
  }, [mathRunning, timeLeft, score, mathMode, records.mathBest]);

  const startMathGame = (mode = mathMode) => {
    setMathMode(mode);
    setScore(0);
    setStreak(0);
    setTimeLeft(60);
    setFeedback(null);
    setNewRecordBanner(false);
    setQuestion(createMathQuestion(mode));
    setMathRunning(true);
  };

  const handleAnswerChoice = (choice: number) => {
    if (!mathRunning) return;
    if (choice === question.answer) {
      const bonus = streak >= 3 ? 15 : 10;
      setScore((s) => s + bonus);
      setStreak((st) => st + 1);
      setFeedback('correct');
    } else {
      setStreak(0);
      setFeedback('wrong');
    }
    window.setTimeout(() => {
      setFeedback(null);
      setQuestion(createMathQuestion(mathMode));
    }, 260);
  };

  // Game 2: Memory Match
  const [deckKey, setDeckKey] = useState<MemoryDeck>(recommended.deck);
  const [cards, setCards] = useState<MemoryCard[]>(() => buildMemoryCards(recommended.deck));
  const [pickedIndices, setPickedIndices] = useState<number[]>([]);
  const [moves, setMoves] = useState(0);
  const [lockBoard, setLockBoard] = useState(false);

  useEffect(() => {
    const rec = getRecommendedGameConfig(subjectLabel);
    setActiveGame(rec.game);
    setDeckKey(rec.deck);
    setCards(buildMemoryCards(rec.deck));
    setPickedIndices([]);
    setMoves(0);
    setLockBoard(false);
  }, [subjectLabel]);

  const resetMemory = (nextDeck = deckKey) => {
    setDeckKey(nextDeck);
    setCards(buildMemoryCards(nextDeck));
    setPickedIndices([]);
    setMoves(0);
    setLockBoard(false);
  };

  const handleCardFlip = (idx: number) => {
    if (lockBoard) return;
    const card = cards[idx];
    if (!card || card.flipped || card.matched) return;

    const nextCards = cards.map((c, i) => (i === idx ? { ...c, flipped: true } : c));
    const nextPicked = [...pickedIndices, idx];
    setCards(nextCards);
    setPickedIndices(nextPicked);

    if (nextPicked.length === 2) {
      setMoves((m) => m + 1);
      const [firstIdx, secondIdx] = nextPicked;
      const firstCard = nextCards[firstIdx];
      const secondCard = nextCards[secondIdx];

      if (firstCard.pairId === secondCard.pairId) {
        const updatedMatched = nextCards.map((c, i) =>
          i === firstIdx || i === secondIdx ? { ...c, matched: true } : c
        );
        setCards(updatedMatched);
        setPickedIndices([]);

        if (updatedMatched.every((c) => c.matched)) {
          const finalMoves = moves + 1;
          const prevBest = records.memoryBestMoves[deckKey];
          if (!prevBest || finalMoves < prevBest) {
            setRecords((prev) => ({
              ...prev,
              memoryBestMoves: { ...prev.memoryBestMoves, [deckKey]: finalMoves },
            }));
          }
          onCelebrate?.('milestone');
        }
      } else {
        setLockBoard(true);
        window.setTimeout(() => {
          setCards((prev) =>
            prev.map((c, i) =>
              i === firstIdx || i === secondIdx ? { ...c, flipped: false } : c
            )
          );
          setPickedIndices([]);
          setLockBoard(false);
        }, 700);
      }
    }
  };

  const allMatched = cards.every((c) => c.matched);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="rounded-2xl bg-gradient-to-r from-[#064E3B] via-[#0F766E] to-[#0284C7] text-white p-6 shadow-md flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-300 mb-1">
            <Gamepad2 className="w-4 h-4" />
            <span>Ice Breaking &amp; Latihan Seru</span>
          </span>
          <h1 className="text-2xl font-bold tracking-tight">
            Mini Game Belajar Sambil Bermain
          </h1>
          <p className="text-sm text-emerald-50/90 mt-1">
            {subjectLabel
              ? `Disarankan untuk ${subjectLabel}: ${recommended.label}. Mainkan 5–10 menit di sela sesi les untuk melatih ketangkasan & daya ingat.`
              : 'Mainkan bersama selama 5–10 menit di sela sesi les untuk melatih kecepatan berpikir & daya ingat.'}
          </p>
        </div>

        <div className="flex items-center gap-1.5 p-1 bg-white/15 rounded-xl shrink-0">
          <button
            type="button"
            onClick={() => setActiveGame('hitung')}
            className={`px-3.5 py-2 rounded-lg text-xs sm:text-sm font-bold transition-colors ${
              activeGame === 'hitung'
                ? 'bg-amber-400 text-slate-950'
                : 'text-white hover:bg-white/10'
            }`}
          >
            Hitung Cepat 60s
          </button>
          <button
            type="button"
            onClick={() => setActiveGame('memory')}
            className={`px-3.5 py-2 rounded-lg text-xs sm:text-sm font-bold transition-colors ${
              activeGame === 'memory'
                ? 'bg-amber-400 text-slate-950'
                : 'text-white hover:bg-white/10'
            }`}
          >
            Cocokkan Kartu
          </button>
        </div>
      </div>

      {activeGame === 'hitung' ? (
        <section className="rounded-2xl bg-white border border-emerald-100 shadow-sm p-6 max-w-3xl mx-auto space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-100">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => startMathGame('aritmatika')}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-bold border transition-colors ${
                  mathMode === 'aritmatika'
                    ? 'bg-emerald-50 border-emerald-300 text-[#0F766E]'
                    : 'bg-white border-slate-200 text-slate-600'
                }`}
              >
                Berhitung Cepat
              </button>
              <button
                type="button"
                onClick={() => startMathGame('aljabar')}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-bold border transition-colors ${
                  mathMode === 'aljabar'
                    ? 'bg-emerald-50 border-emerald-300 text-[#0F766E]'
                    : 'bg-white border-slate-200 text-slate-600'
                }`}
              >
                Tebak Nilai x (Aljabar)
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-4 text-sm font-bold tabular-nums">
              <span className="inline-flex items-center gap-1.5 text-amber-600">
                <Timer className="w-4 h-4" />
                {timeLeft} detik
              </span>
              <span className="inline-flex items-center gap-1.5 text-[#0F766E]">
                <Trophy className="w-4 h-4" />
                Skor: {score}
              </span>
              <span className="text-xs font-semibold text-slate-500">
                Rekor: {records.mathBest[mathMode] || 0}
              </span>
              {streak >= 2 && (
                <span className="inline-flex items-center gap-1 text-sky-600">
                  <Sparkles className="w-4 h-4" />
                  {streak}x Beruntun!
                </span>
              )}
            </div>
          </div>

          {!mathRunning && timeLeft === 60 ? (
            <div className="py-10 text-center space-y-4">
              <div className="w-16 h-16 rounded-2xl bg-emerald-100 text-[#0F766E] flex items-center justify-center mx-auto">
                <Play className="w-8 h-8" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-slate-900">
                  Siap Uji Kecepatan Berhitung?
                </h2>
                <p className="text-sm text-slate-600 mt-1">
                  Jawab sebanyak mungkin dalam 60 detik. Jawaban benar 3x berturut-turut mendapat poin bonus!
                </p>
              </div>
              <button
                type="button"
                onClick={() => startMathGame(mathMode)}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-[#0F766E] to-[#0D9488] text-white font-bold text-sm shadow-sm hover:from-[#115E59]"
              >
                <Play className="w-4 h-4" />
                <span>Mulai Permainan</span>
              </button>
            </div>
          ) : !mathRunning && timeLeft <= 0 ? (
            <div className="py-10 text-center space-y-4">
              <div className="w-16 h-16 rounded-2xl bg-amber-100 text-amber-600 flex items-center justify-center mx-auto">
                <Trophy className="w-8 h-8" />
              </div>
              <div>
                {newRecordBanner && (
                  <p className="text-xs font-extrabold text-amber-700 mb-1">
                    Rekor Tertinggi Baru Tercapai!
                  </p>
                )}
                <h2 className="text-2xl font-extrabold text-slate-900">
                  Waktu Habis! Skor Akhir: <span className="text-[#0F766E] tabular-nums">{score}</span>
                </h2>
                <p className="text-sm text-slate-600 mt-1 tabular-nums">
                  Rekor terbaik mode ini: <span className="font-bold text-slate-900">{records.mathBest[mathMode] || score}</span> · Yuk coba lagi!
                </p>
              </div>
              <button
                type="button"
                onClick={() => startMathGame(mathMode)}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-sm"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Main Lagi</span>
              </button>
            </div>
          ) : (
            <div className="space-y-6 py-4">
              <div
                className={`p-8 rounded-2xl border-2 text-center transition-colors ${
                  feedback === 'correct'
                    ? 'bg-emerald-50 border-emerald-400'
                    : feedback === 'wrong'
                      ? 'bg-rose-50 border-rose-400'
                      : 'bg-slate-50 border-slate-200'
                }`}
              >
                <p className="text-xs font-semibold text-slate-500 mb-2">
                  Pilih jawaban yang paling tepat:
                </p>
                <p className="text-3xl sm:text-4xl font-extrabold font-display text-slate-900 tabular-nums">
                  {question.prompt}
                </p>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {question.choices.map((ch, idx) => (
                  <button
                    key={`${ch}-${idx}`}
                    type="button"
                    onClick={() => handleAnswerChoice(ch)}
                    className="py-4 px-3 rounded-xl border-2 border-emerald-200 bg-white hover:bg-emerald-50 hover:border-[#0F766E] text-xl font-extrabold font-mono text-slate-900 tabular-nums transition-all active:scale-95"
                  >
                    {ch}
                  </button>
                ))}
              </div>
            </div>
          )}
        </section>
      ) : (
        <section className="rounded-2xl bg-white border border-emerald-100 shadow-sm p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-100">
            <div className="flex flex-wrap items-center gap-2">
              {(Object.keys(DECKS) as MemoryDeck[]).map((key) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => resetMemory(key)}
                  className={`px-3.5 py-1.5 rounded-lg text-xs font-bold border transition-colors ${
                    deckKey === key
                      ? 'bg-emerald-50 border-emerald-300 text-[#0F766E]'
                      : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  {DECKS[key].label}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-4 text-sm font-bold">
              <span className="text-slate-600 tabular-nums">Langkah: {moves}</span>
              {records.memoryBestMoves[deckKey] && (
                <span className="text-xs font-semibold text-[#0F766E] tabular-nums">
                  Rekor: {records.memoryBestMoves[deckKey]} langkah
                </span>
              )}
              <button
                type="button"
                onClick={() => resetMemory(deckKey)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-100 hover:bg-amber-200 text-amber-900 text-xs font-bold"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Acak Ulang</span>
              </button>
            </div>
          </div>

          {allMatched && (
            <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 text-[#0F766E]">
                <CheckCircle2 className="w-5 h-5 shrink-0" />
                <span className="text-sm font-bold">
                  MasyaAllah, Hebat! Semua pasangan berhasil dicocokkan dalam {moves} langkah!
                </span>
              </div>
              <button
                type="button"
                onClick={() => resetMemory(deckKey)}
                className="px-3 py-1.5 rounded-lg bg-[#0F766E] text-white text-xs font-bold shrink-0"
              >
                Main Lagi
              </button>
            </div>
          )}

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
            {cards.map((card, idx) => {
              const revealed = card.flipped || card.matched;
              return (
                <button
                  key={card.uid}
                  type="button"
                  onClick={() => handleCardFlip(idx)}
                  className={`min-h-[92px] p-3 rounded-2xl border-2 text-center flex items-center justify-center transition-all ${
                    card.matched
                      ? 'bg-emerald-50 border-emerald-400 text-[#0F766E] font-bold'
                      : revealed
                        ? 'bg-amber-50 border-amber-400 text-slate-900 font-bold shadow-sm'
                        : 'bg-gradient-to-br from-[#0F766E] to-[#0D9488] border-[#064E3B] text-white hover:brightness-105 shadow-sm'
                  }`}
                >
                  {revealed ? (
                    <span className="text-sm sm:text-base leading-snug">{card.text}</span>
                  ) : (
                    <Brain className="w-6 h-6 text-amber-300 opacity-90" />
                  )}
                </button>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}
