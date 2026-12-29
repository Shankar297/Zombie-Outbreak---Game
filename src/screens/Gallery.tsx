import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Trash2, Share2, Download } from 'lucide-react';
import { getAllDrawings, deleteDrawing, type SavedDrawing } from '../utils/storage';
import { useSubscriptionStore } from '../store/useSubscriptionStore';
import { UnlockModal } from '../components/UnlockModal';
import { ExportModal } from '../components/animation/ExportModal';
import { motion } from 'framer-motion';
import { Capacitor } from '@capacitor/core';
import { Share } from '@capacitor/share';
import { Filesystem, Directory } from '@capacitor/filesystem';

export default function Gallery() {
  const navigate = useNavigate();
  const [drawings, setDrawings] = useState<SavedDrawing[]>([]);
  const { isPremium } = useSubscriptionStore();
  const [showUnlockModal, setShowUnlockModal] = useState(false);
  const [showExportModal, setShowExportModal] = useState(false);
  const [exportingDrawing, setExportingDrawing] = useState<SavedDrawing | null>(null);
  const [exportAction, setExportAction] = useState<'download' | 'share' | null>(null);



  useEffect(() => {
    loadDrawings();
  }, []);

  const loadDrawings = async () => {
    const data = await getAllDrawings();
    setDrawings(data);
  };

  const handleDelete = async (id: string) => {
    if (window.confirm('Are you sure you want to delete this drawing?')) {
      await deleteDrawing(id);
      loadDrawings();
    }
  };

  const addWatermark = async (base64Data: string): Promise<string> => {
    return new Promise((resolve) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        canvas.width = img.width;
        canvas.height = img.height;
        const ctx = canvas.getContext('2d')!;
        
        ctx.drawImage(img, 0, 0);
        
        const fontSize = Math.max(20, img.width * 0.01);
        ctx.font = `bold ${fontSize}px sans-serif`;
        const text = '🎨 Kids Art Studio';
        const textWidth = ctx.measureText(text).width;
        const padding = fontSize * 0.5;
        
        const x = img.width - textWidth - padding * 2 - 20;
        const y = img.height - fontSize - padding * 2 - 20;
        
        ctx.fillStyle = 'rgba(255, 255, 255, 0.75)';
        ctx.beginPath();
        if (ctx.roundRect) {
          ctx.roundRect(x, y, textWidth + padding * 2, fontSize + padding * 2, 12);
        } else {
          ctx.rect(x, y, textWidth + padding * 2, fontSize + padding * 2);
        }
        ctx.fill();
        
        ctx.fillStyle = 'rgba(0, 0, 0, 0.8)';
        ctx.textBaseline = 'top';
        ctx.fillText(text, x + padding, y + padding + 4);
        
        resolve(canvas.toDataURL('image/png'));
      };
      img.src = base64Data;
    });
  };

  const executeAction = async (drawing: SavedDrawing, action: 'download' | 'share', withWatermark: boolean) => {
    let finalImageData = drawing.imageData;
    
    if (withWatermark) {
      finalImageData = await addWatermark(drawing.imageData);
    }

    if (action === 'download') {
      if (Capacitor.isNativePlatform()) {
        try {
          const base64Data = finalImageData.split(',')[1];
          await Filesystem.writeFile({
            path: `ColorPlayground-Art-${drawing.createdAt}.png`,
            data: base64Data,
            directory: Directory.Documents
          });
          alert('Saved to your device Documents!');
        } catch (e: any) {
          console.error('Download error:', e);
          alert('Failed to save image: ' + e.message);
        }
      } else {
        const link = document.createElement('a');
        link.download = `ColorPlayground-Art-${drawing.createdAt}.png`;
        link.href = finalImageData;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
      }
    } else if (action === 'share') {
      if (Capacitor.isNativePlatform()) {
        try {
          const base64Data = finalImageData.split(',')[1];
          const writeResult = await Filesystem.writeFile({
            path: `ColorPlayground-Art-${drawing.createdAt}.png`,
            data: base64Data,
            directory: Directory.Cache
          });
          await Share.share({
            title: 'My Artwork',
            text: 'Check out my drawing from Color Playground!',
            url: writeResult.uri,
          });
        } catch (error) {
          console.error('Error sharing natively:', error);
          alert('Failed to share.');
        }
      } else {
        try {
          const res = await fetch(finalImageData);
          const blob = await res.blob();
          const file = new File([blob], `ColorPlayground-Art-${drawing.createdAt}.png`, { type: 'image/png' });
          
          if (navigator.share && navigator.canShare && navigator.canShare({ files: [file] })) {
            await navigator.share({
              title: 'My Artwork',
              text: 'Check out my drawing from Color Playground!',
              files: [file],
            });
          } else {
            alert('File sharing is not supported on this browser. You can download the image instead.');
          }
        } catch (error) {
          console.error('Error sharing:', error);
        }
      }
    }
  };

  const handleShare = (drawing: SavedDrawing) => {
    setExportingDrawing(drawing);
    setExportAction('share');
    setShowExportModal(true);
  };

  const handleDownload = (drawing: SavedDrawing) => {
    setExportingDrawing(drawing);
    setExportAction('download');
    setShowExportModal(true);
  };

  const handleExportWithWatermark = async () => {
    if (exportingDrawing && exportAction) {
      await executeAction(exportingDrawing, exportAction, true);
    }
  };

  const handleExportNoWatermark = async () => {
    if (!isPremium) {
      setShowUnlockModal(true);
      return;
    }
    if (exportingDrawing && exportAction) {
      await executeAction(exportingDrawing, exportAction, false);
    }
  };

  return (
    <div className="w-full h-full flex flex-col bg-slate-50 relative">
      {/* Header */}
      <div className="px-4 pb-4 pt-[max(env(safe-area-inset-top),1rem)] flex items-center bg-white shadow-md z-10 shrink-0">
        <button onClick={() => navigate('/home')} className="p-2 sm:p-3 bg-slate-100 rounded-full text-slate-700 hover:bg-slate-200 active:scale-95 transition-transform shrink-0">
          <ArrowLeft size={28} />
        </button>
        <h1 className="text-2xl sm:text-3xl font-comic font-bold ml-4 flex-1 text-center pr-12 sm:pr-14 text-slate-800 truncate">
          My Gallery
        </h1>
      </div>

      {/* Grid */}
      <div className="flex-1 overflow-y-auto p-6">
        {drawings.length === 0 ? (
          <div className="w-full h-full flex flex-col items-center justify-center text-slate-400">
            <div className="text-8xl mb-4">🖼️</div>
            <h2 className="text-2xl font-nunito font-bold">No drawings yet!</h2>
            <p className="mt-2">Go color or draw something beautiful.</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {drawings.map((drawing, i) => (
              <motion.div
                key={drawing.id}
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: i * 0.05 }}
                className="bg-white rounded-3xl p-4 shadow-md flex flex-col relative group"
              >
                <div 
                  className="w-full aspect-square bg-slate-100 rounded-2xl overflow-hidden mb-3 border-2 border-slate-100 cursor-pointer hover:border-blue-400 transition-colors"
                  onClick={() => {
                    if (drawing.type === 'coloring' && drawing.coloringState) {
                      navigate(`/coloring/${drawing.id}`, { state: { ...drawing.coloringState, fromGallery: true } });
                    } else if (drawing.type === 'free' && drawing.freeDrawingState) {
                      navigate('/draw', { state: { ...drawing.freeDrawingState, fromGallery: true } });
                    } else if (drawing.type === 'free' || drawing.type === 'magic_mask' as any) {
                      // Magic mask photos are non-editable, just view them in the gallery. Do nothing on click.
                    } else {
                      alert('This drawing was saved in an older version and cannot be edited further.');
                    }
                  }}
                >
                  <img src={drawing.imageData} alt="Saved Art" className="w-full h-full object-contain bg-white" />
                </div>
                <div className="flex items-center justify-between flex-wrap gap-2">
                  <span className="text-xs sm:text-sm font-nunito text-slate-500 font-bold whitespace-nowrap">
                    {new Date(drawing.createdAt).toLocaleDateString()}
                  </span>
                  <div className="flex items-center gap-0.5 sm:gap-1">
                    <button 
                      onClick={() => handleDownload(drawing)}
                      className="p-2 text-blue-400 hover:text-blue-600 hover:bg-blue-50 rounded-full transition-colors"
                      title="Download Image"
                    >
                      <Download size={20} />
                    </button>
                    <button 
                      onClick={() => handleShare(drawing)}
                      className="p-2 text-green-400 hover:text-green-600 hover:bg-green-50 rounded-full transition-colors"
                      title="Share Image"
                    >
                      <Share2 size={20} />
                    </button>
                    <button 
                      onClick={() => handleDelete(drawing.id)}
                      className="p-2 text-red-400 hover:text-red-600 hover:bg-red-50 rounded-full transition-colors"
                      title="Delete Image"
                    >
                      <Trash2 size={20} />
                    </button>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>
      <ExportModal
        isOpen={showExportModal}
        onClose={() => setShowExportModal(false)}
        onExportWithWatermark={handleExportWithWatermark}
        onExportNoWatermark={handleExportNoWatermark}
      />
      <UnlockModal isOpen={showUnlockModal} onClose={() => setShowUnlockModal(false)} />
    </div>
  );
}
