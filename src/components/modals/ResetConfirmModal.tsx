import { AlertTriangle } from 'lucide-react';
import { Modal } from '../ui/Modal';

interface ResetConfirmModalProps {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
}

export function ResetConfirmModal({ open, onClose, onConfirm }: ResetConfirmModalProps) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Isi / Reset Data Contoh Awal"
      subtitle="Konfirmasi pengisian atau pemulihan data contoh di Cloud Firestore."
      maxWidthClass="max-w-md"
    >
      <div className="space-y-4">
        <div className="flex items-start gap-3 p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-sm">
          <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
          <p className="leading-relaxed">
            Data siswa, jadwal, jurnal les, lesson plan, dan tagihan di database Cloud saat ini akan diganti dengan data contoh awal (Ahmad Fauzan &amp; Nayla Putri).
          </p>
        </div>

        <div className="flex items-center justify-end gap-3 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-sm font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors"
          >
            Batal
          </button>
          <button
            type="button"
            onClick={() => {
              onConfirm();
              onClose();
            }}
            className="px-4 py-2 text-sm font-semibold text-white bg-amber-600 hover:bg-amber-700 rounded-lg transition-colors"
          >
            Ya, Isi Data Contoh
          </button>
        </div>
      </div>
    </Modal>
  );
}
