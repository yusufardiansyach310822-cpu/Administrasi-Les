import React, { useEffect, useRef, useState } from 'react';
import {
  PenTool,
  Eraser,
  Undo2,
  Trash2,
  Download,
  Printer,
  Grid,
  AlignJustify,
  Square,
  NotebookPen,
  Type,
  Crosshair,
} from 'lucide-react';
import { StudentProfile, UserRole } from '../../types/tutoring';
import { StudyToolsBar } from '../widgets/StudyToolsBar';

interface PapanTulisViewProps {
  role: UserRole;
  student: StudentProfile;
  onAttachToNewJournal?: (compressedDataUrl: string, topicTitle: string) => void;
  onNotify: (message: string, type?: 'success' | 'error' | 'info') => void;
}

type PaperStyle = 'plain' | 'lined' | 'grid';

const PEN_COLORS = [
  { label: 'Hitam', hex: '#0F172A' },
  { label: 'Biru', hex: '#2563EB' },
  { label: 'Hijau Emerald', hex: '#0F766E' },
  { label: 'Merah', hex: '#DC2626' },
  { label: 'Oranye Amber', hex: '#D97706' },
];

export function PapanTulisView({
  role,
  student,
  onAttachToNewJournal,
  onNotify,
}: PapanTulisViewProps) {
  const isAdmin = role === 'admin';
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [tool, setTool] = useState<'pen' | 'eraser'>('pen');
  const [color, setColor] = useState('#0F172A');
  const [lineWidth, setLineWidth] = useState(3);
  const [paperStyle, setPaperStyle] = useState<PaperStyle>('grid');
  const [boardTitle, setBoardTitle] = useState(`Latihan Materi — ${student.subjectLabel}`);
  const [history, setHistory] = useState<string[]>([]);
  const [printSnapshot, setPrintSnapshot] = useState<string>('');

  const drawBackground = (
    ctx: CanvasRenderingContext2D,
    width: number,
    height: number,
    style: PaperStyle
  ) => {
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, width, height);

    if (style === 'lined') {
      ctx.strokeStyle = '#E2E8F0';
      ctx.lineWidth = 1;
      for (let y = 36; y < height; y += 36) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
        ctx.stroke();
      }
    } else if (style === 'grid') {
      ctx.strokeStyle = '#E2E8F0';
      ctx.lineWidth = 1;
      for (let x = 32; x < width; x += 32) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, height);
        ctx.stroke();
      }
      for (let y = 32; y < height; y += 32) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
        ctx.stroke();
      }
    }
  };

  // Initialize crisp canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    canvas.width = 1100;
    canvas.height = 620;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    drawBackground(ctx, canvas.width, canvas.height, paperStyle);
    setHistory([canvas.toDataURL('image/png')]);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handlePaperStyleChange = (nextStyle: PaperStyle) => {
    setPaperStyle(nextStyle);
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    // Save current drawing snapshot, redraw background, or reset cleanly
    const currentSnapshot = canvas.toDataURL('image/png');
    const img = new Image();
    img.onload = () => {
      drawBackground(ctx, canvas.width, canvas.height, nextStyle);
      ctx.drawImage(img, 0, 0);
      setHistory((prev) => [...prev.slice(-14), canvas.toDataURL('image/png')]);
    };
    img.src = currentSnapshot;
  };

  const getPointerCoords = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    return {
      x: (e.clientX - rect.left) * scaleX,
      y: (e.clientY - rect.top) * scaleY,
    };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    canvas.setPointerCapture(e.pointerId);
    const { x, y } = getPointerCoords(e);
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = tool === 'eraser' ? '#FFFFFF' : color;
    ctx.lineWidth = tool === 'eraser' ? lineWidth * 4.5 : lineWidth;
    setIsDrawing(true);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawing) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const { x, y } = getPointerCoords(e);
    ctx.lineTo(x, y);
    ctx.stroke();
  };

  const handlePointerUp = () => {
    if (!isDrawing) return;
    setIsDrawing(false);
    const canvas = canvasRef.current;
    if (!canvas) return;
    setHistory((prev) => [...prev.slice(-14), canvas.toDataURL('image/png')]);
  };

  const handleUndo = () => {
    if (history.length <= 1) return;
    const nextHistory = history.slice(0, -1);
    const prevSnapshot = nextHistory[nextHistory.length - 1];
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const img = new Image();
    img.onload = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0);
      setHistory(nextHistory);
    };
    img.src = prevSnapshot;
  };

  const handleClear = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    drawBackground(ctx, canvas.width, canvas.height, paperStyle);
    setHistory([canvas.toDataURL('image/png')]);
    onNotify('Papan tulis dibersihkan.', 'info');
  };

  const handleStampTitle = () => {
    const canvas = canvasRef.current;
    if (!canvas || !boardTitle.trim()) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.save();
    ctx.fillStyle = '#0F766E';
    ctx.font = 'bold 22px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(boardTitle.trim(), 28, 40);
    ctx.restore();
    setHistory((prev) => [...prev.slice(-14), canvas.toDataURL('image/png')]);
    onNotify('Judul materi ditambahkan ke papan tulis.');
  };

  const handleDrawCartesianAxes = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const cx = Math.round(canvas.width / 2);
    const cy = Math.round(canvas.height / 2);

    ctx.save();
    ctx.strokeStyle = '#0F172A';
    ctx.fillStyle = '#0F172A';
    ctx.lineWidth = 2.5;

    // Horizontal X axis
    ctx.beginPath();
    ctx.moveTo(80, cy);
    ctx.lineTo(canvas.width - 80, cy);
    ctx.stroke();

    // Vertical Y axis
    ctx.beginPath();
    ctx.moveTo(cx, 50);
    ctx.lineTo(cx, canvas.height - 50);
    ctx.stroke();

    // Arrowheads
    ctx.beginPath();
    ctx.moveTo(canvas.width - 80, cy);
    ctx.lineTo(canvas.width - 92, cy - 6);
    ctx.lineTo(canvas.width - 92, cy + 6);
    ctx.closePath();
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(cx, 50);
    ctx.lineTo(cx - 6, 62);
    ctx.lineTo(cx + 6, 62);
    ctx.closePath();
    ctx.fill();

    // Grid ticks every 32px
    ctx.lineWidth = 1.5;
    for (let offset = 32; offset <= 420; offset += 32) {
      if (cx + offset < canvas.width - 100) {
        ctx.beginPath();
        ctx.moveTo(cx + offset, cy - 5);
        ctx.lineTo(cx + offset, cy + 5);
        ctx.moveTo(cx - offset, cy - 5);
        ctx.lineTo(cx - offset, cy + 5);
        ctx.stroke();
      }
      if (cy + offset < canvas.height - 60) {
        ctx.beginPath();
        ctx.moveTo(cx - 5, cy + offset);
        ctx.lineTo(cx + 5, cy + offset);
        ctx.moveTo(cx - 5, cy - offset);
        ctx.lineTo(cx + 5, cy - offset);
        ctx.stroke();
      }
    }

    // Labels X, Y, O
    ctx.font = 'bold 18px "JetBrains Mono", monospace';
    ctx.fillText('X', canvas.width - 70, cy + 6);
    ctx.fillText('Y', cx + 10, 62);
    ctx.fillText('O', cx - 18, cy + 20);
    ctx.restore();

    setHistory((prev) => [...prev.slice(-14), canvas.toDataURL('image/png')]);
    onNotify('Sumbu Kartesius (X-Y) ditambahkan ke papan tulis.');
  };

  const handleStampSymbol = (symbol: string) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.save();
    ctx.fillStyle = color;
    ctx.font = 'bold 28px "Plus Jakarta Sans", sans-serif';
    const x = 44 + (history.length % 6) * 110;
    const y = 92 + (Math.floor(history.length / 6) % 3) * 44;
    ctx.fillText(symbol, x, y);
    ctx.restore();
    setHistory((prev) => [...prev.slice(-14), canvas.toDataURL('image/png')]);
  };

  const handleDownloadPng = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const link = document.createElement('a');
    link.download = `papan-tulis-${student.name.toLowerCase().replace(/\s+/g, '-')}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
    onNotify('Catatan papan tulis berhasil diunduh (.PNG).');
  };

  const handlePrintPdf = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    setPrintSnapshot(canvas.toDataURL('image/png'));
    window.setTimeout(() => {
      window.print();
    }, 120);
  };

  const handleAttachToJournal = () => {
    const canvas = canvasRef.current;
    if (!canvas || !onAttachToNewJournal) return;

    // Resize to max width 600px JPEG 0.5 just like uploaded photos
    const exportCanvas = document.createElement('canvas');
    const MAX_W = 600;
    const ratio = MAX_W / canvas.width;
    exportCanvas.width = MAX_W;
    exportCanvas.height = Math.round(canvas.height * ratio);
    const ctx = exportCanvas.getContext('2d');
    if (!ctx) return;
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, exportCanvas.width, exportCanvas.height);
    ctx.drawImage(canvas, 0, 0, exportCanvas.width, exportCanvas.height);

    const dataUrl = exportCanvas.toDataURL('image/jpeg', 0.55);
    onAttachToNewJournal(dataUrl, boardTitle.trim());
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="no-print flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
            Papan Tulis Digital &amp; Coretan Latihan
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Tulis rumus, grafik, atau latihan soal langsung saat les (mendukung mouse, sentuhan jari, dan stylus) lalu ekspor ke PDF atau Jurnal.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleDownloadPng}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-emerald-200 bg-white hover:bg-emerald-50 text-[#0F766E] text-xs sm:text-sm font-semibold transition-colors"
          >
            <Download className="w-4 h-4" />
            <span>Simpan Gambar</span>
          </button>

          <button
            type="button"
            onClick={handlePrintPdf}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-gradient-to-r from-[#0F766E] to-[#0D9488] hover:from-[#115E59] hover:to-[#0F766E] text-white text-xs sm:text-sm font-semibold transition-all shadow-sm"
          >
            <Printer className="w-4 h-4" />
            <span>Cetak / Simpan PDF</span>
          </button>

          {isAdmin && onAttachToNewJournal && (
            <button
              type="button"
              onClick={handleAttachToJournal}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs sm:text-sm font-bold transition-colors shadow-sm"
            >
              <NotebookPen className="w-4 h-4" />
              <span>Kirim ke Jurnal Les</span>
            </button>
          )}
        </div>
      </div>

      {/* Study Prayer & Session Countdown Timer */}
      <StudyToolsBar onNotify={onNotify} />

      {/* Whiteboard Toolbar */}
      <div className="no-print rounded-2xl bg-white border border-emerald-100 shadow-sm p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          {/* Tools & Colors */}
          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center p-1 bg-slate-100 rounded-xl">
              <button
                type="button"
                onClick={() => setTool('pen')}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                  tool === 'pen' ? 'bg-white text-[#0F766E] shadow-sm' : 'text-slate-600'
                }`}
              >
                <PenTool className="w-3.5 h-3.5" />
                <span>Spidol</span>
              </button>
              <button
                type="button"
                onClick={() => setTool('eraser')}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                  tool === 'eraser' ? 'bg-white text-rose-600 shadow-sm' : 'text-slate-600'
                }`}
              >
                <Eraser className="w-3.5 h-3.5" />
                <span>Penghapus</span>
              </button>
            </div>

            {/* Color Swatches */}
            <div className="flex items-center gap-1.5 px-2">
              {PEN_COLORS.map((c) => (
                <button
                  key={c.hex}
                  type="button"
                  onClick={() => {
                    setColor(c.hex);
                    setTool('pen');
                  }}
                  title={c.label}
                  aria-label={`Pilih warna ${c.label}`}
                  className={`w-6 h-6 rounded-full border-2 transition-transform ${
                    color === c.hex && tool === 'pen'
                      ? 'scale-115 border-amber-400 ring-2 ring-[#0F766E]/30'
                      : 'border-white shadow-sm'
                  }`}
                  style={{ backgroundColor: c.hex }}
                />
              ))}
            </div>

            {/* Stroke Width */}
            <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-xl">
              {[
                { label: 'Tipis', val: 2 },
                { label: 'Sedang', val: 5 },
                { label: 'Tebal', val: 9 },
              ].map((w) => (
                <button
                  key={w.val}
                  type="button"
                  onClick={() => setLineWidth(w.val)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-colors ${
                    lineWidth === w.val ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'
                  }`}
                >
                  {w.label}
                </button>
              ))}
            </div>
          </div>

          {/* Paper Background + Actions */}
          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-xl">
              <button
                type="button"
                onClick={() => handlePaperStyleChange('plain')}
                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium ${
                  paperStyle === 'plain' ? 'bg-white text-[#0F766E] shadow-sm' : 'text-slate-600'
                }`}
              >
                <Square className="w-3 h-3" />
                <span>Polos</span>
              </button>
              <button
                type="button"
                onClick={() => handlePaperStyleChange('lined')}
                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium ${
                  paperStyle === 'lined' ? 'bg-white text-[#0F766E] shadow-sm' : 'text-slate-600'
                }`}
              >
                <AlignJustify className="w-3 h-3" />
                <span>Bergaris</span>
              </button>
              <button
                type="button"
                onClick={() => handlePaperStyleChange('grid')}
                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium ${
                  paperStyle === 'grid' ? 'bg-white text-[#0F766E] shadow-sm' : 'text-slate-600'
                }`}
              >
                <Grid className="w-3 h-3" />
                <span>Kotak Grafik</span>
              </button>
            </div>

            <button
              type="button"
              onClick={handleUndo}
              disabled={history.length <= 1}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 text-xs font-semibold text-slate-700 disabled:opacity-40"
            >
              <Undo2 className="w-3.5 h-3.5" />
              <span>Undo</span>
            </button>

            <button
              type="button"
              onClick={handleClear}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-rose-200 bg-rose-50 hover:bg-rose-100 text-xs font-semibold text-rose-700"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Bersihkan</span>
            </button>
          </div>
        </div>

        {/* Stamp Topic Title, Cartesian Axes & Quick Symbols Helper */}
        <div className="pt-2 border-t border-slate-100 flex flex-wrap items-center gap-2">
          <input
            type="text"
            value={boardTitle}
            onChange={(e) => setBoardTitle(e.target.value)}
            placeholder="Ketik judul soal atau rumus untuk ditempel di papan..."
            className="flex-1 min-w-[200px] rounded-lg border border-slate-200 px-3 py-1.5 text-xs text-slate-800"
          />
          <button
            type="button"
            onClick={handleStampTitle}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-[#0F766E] text-xs font-semibold whitespace-nowrap"
          >
            <Type className="w-3.5 h-3.5" />
            <span>Tulis Judul</span>
          </button>
          <button
            type="button"
            onClick={handleDrawCartesianAxes}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-sky-50 hover:bg-sky-100 border border-sky-200 text-sky-800 text-xs font-semibold whitespace-nowrap"
          >
            <Crosshair className="w-3.5 h-3.5" />
            <span>Sumbu Kartesius (X-Y)</span>
          </button>

          <div className="flex items-center gap-1 pl-1">
            {['√', 'π', 'x²', '∠', 'بِسْمِ اللّٰهِ'].map((sym) => (
              <button
                key={sym}
                type="button"
                onClick={() => handleStampSymbol(sym)}
                title={`Tempel simbol ${sym}`}
                className="px-2 py-1 rounded-md border border-slate-200 bg-slate-50 hover:bg-amber-50 hover:border-amber-300 text-xs font-bold text-slate-800 transition-colors"
              >
                {sym}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Interactive Canvas */}
      <div className="no-print rounded-2xl bg-white border-2 border-emerald-200 shadow-md overflow-hidden">
        <canvas
          ref={canvasRef}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          className="w-full h-auto block cursor-crosshair touch-none bg-white"
        />
      </div>

      {/* Print-Only Whiteboard A4 Sheet */}
      {printSnapshot && (
        <div className="hidden print-only space-y-4">
          <div className="border-b-2 border-slate-900 pb-3 flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                Catatan Papan Tulis Belajar Privat
              </h2>
              <p className="text-xs text-slate-600">
                Siswa: {student.name} · {student.subjectLabel}
              </p>
            </div>
            <p className="text-xs font-semibold text-slate-700">{boardTitle}</p>
          </div>
          <img
            src={printSnapshot}
            alt="Hasil Papan Tulis"
            className="w-full border border-slate-300 rounded-lg"
          />
        </div>
      )}
    </div>
  );
}
