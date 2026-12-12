import React from 'react';
import { AlertTriangle, RotateCw } from 'lucide-react';

interface ErrorBoundaryState {
  hasError: boolean;
  errorMessage: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, errorMessage: '' };
  }

  static getDerivedStateFromError(error: unknown): ErrorBoundaryState {
    const rawMsg = error instanceof Error ? error.message : String(error);
    let friendly = rawMsg;

    try {
      const parsed = JSON.parse(rawMsg) as { error?: string; operationType?: string; path?: string };
      if (parsed && parsed.error) {
        if (parsed.error.toLowerCase().includes('permission')) {
          friendly = `Akses data ditolak pada jalur "${parsed.path || '-'}". Pastikan akun Google Anda sudah terverifikasi dan terdaftar.`;
        } else if (parsed.error.toLowerCase().includes('quota')) {
          friendly = 'Kuota harian database Firestore sedang penuh. Coba kembali besok setelah reset harian.';
        } else {
          friendly = parsed.error;
        }
      }
    } catch {
      // Keep raw message if not JSON
    }

    return { hasError: true, errorMessage: friendly };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center p-6 bg-[#EEF6F3]">
          <div className="max-w-md w-full rounded-2xl bg-white border border-rose-200 shadow-lg p-6 text-center space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-rose-100 text-rose-600 flex items-center justify-center mx-auto">
              <AlertTriangle className="w-6 h-6" />
            </div>
            <h1 className="text-lg font-bold text-slate-900">
              Terjadi Kendala Koneksi atau Akses Data
            </h1>
            <p className="text-sm text-slate-600 leading-relaxed">
              {this.state.errorMessage || 'Terjadi kesalahan yang tidak terduga pada aplikasi.'}
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#0F766E] hover:bg-[#115E59] text-white text-sm font-semibold transition-colors"
            >
              <RotateCw className="w-4 h-4" />
              <span>Muat Ulang Aplikasi</span>
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
