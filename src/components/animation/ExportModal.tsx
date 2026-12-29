import React, { useState } from 'react';
import { X, Image, Crown } from 'lucide-react';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  onExportWithWatermark: () => void;
  onExportNoWatermark: () => void;
}

export const ExportModal: React.FC<Props> = ({
  isOpen, onClose, onExportWithWatermark, onExportNoWatermark
}) => {
  const [loading, setLoading] = useState<null | 'watermark' | 'noWatermark'>(null);

  if (!isOpen) return null;

  const handleWithWatermark = async () => {
    setLoading('watermark');
    await onExportWithWatermark();
    setLoading(null);
    onClose();
  };

  const handleNoWatermark = async () => {
    setLoading('noWatermark');
    await onExportNoWatermark();
    setLoading(null);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-[200] flex items-center justify-center"
      style={{ backgroundColor: 'rgba(0,0,0,0.45)', backdropFilter: 'blur(4px)' }}
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div
        className="bg-white rounded-3xl shadow-2xl w-[90vw] max-w-[420px] p-8 flex flex-col items-center gap-5"
        style={{ animation: 'modalPop 0.22s cubic-bezier(0.34,1.56,0.64,1) both' }}
      >
        {/* Header */}
        <div className="flex flex-col items-center gap-1 w-full relative">
          <button
            onClick={onClose}
            className="absolute right-0 top-0 p-1 text-slate-400 hover:text-slate-600 transition-colors"
          >
            <X size={20} />
          </button>
          <h2 className="text-2xl font-bold text-slate-800">Export Image</h2>
          <p className="text-slate-500 text-sm text-center">
            Choose how you want to download your artwork.
          </p>
        </div>

        {/* Option 1 — With Watermark */}
        <button
          onClick={handleWithWatermark}
          disabled={loading !== null}
          className="w-full flex items-center gap-4 p-5 rounded-2xl border-2 border-slate-100 bg-white hover:border-slate-200 hover:bg-slate-50 transition-all active:scale-98 disabled:opacity-50"
        >
          <div className="w-12 h-12 rounded-xl bg-slate-100 flex items-center justify-center flex-shrink-0">
            {loading === 'watermark' ? (
              <div className="w-6 h-6 border-2 border-slate-400 border-t-transparent rounded-full animate-spin" />
            ) : (
              <Image size={24} className="text-slate-600" />
            )}
          </div>
          <div className="text-left">
            <p className="font-bold text-slate-800 text-base">With Watermark</p>
            <p className="text-slate-500 text-sm">Free, instant export</p>
          </div>
        </button>

        {/* Option 2 — No Watermark */}
        <button
          onClick={handleNoWatermark}
          disabled={loading !== null}
          className="w-full flex items-center gap-4 p-5 rounded-2xl border-2 border-red-100 bg-red-50 hover:border-red-200 hover:bg-red-100 transition-all active:scale-98 disabled:opacity-50"
        >
          <div className="w-12 h-12 rounded-xl bg-red-400 flex items-center justify-center flex-shrink-0 shadow-md">
            {loading === 'noWatermark' ? (
              <div className="w-6 h-6 border-2 border-white border-t-transparent rounded-full animate-spin" />
            ) : (
              <Crown size={24} className="text-white" />
            )}
          </div>
          <div className="text-left">
            <p className="font-bold text-red-600 text-base">No Watermark</p>
            <p className="text-slate-500 text-sm">Unlock premium to remove</p>
          </div>
        </button>

        {/* Cancel */}
        <button
          onClick={onClose}
          className="text-slate-400 hover:text-slate-600 font-medium text-base transition-colors py-1"
        >
          Cancel
        </button>
      </div>

      <style>{`
        @keyframes modalPop {
          from { opacity: 0; transform: scale(0.85); }
          to   { opacity: 1; transform: scale(1); }
        }
      `}</style>
    </div>
  );
};
