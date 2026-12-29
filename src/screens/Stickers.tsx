import { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Stage, Layer, Text, Transformer, Rect } from 'react-konva';
import { ArrowLeft, Save, Trash2 } from 'lucide-react';
import { saveDrawing } from '../utils/storage';
import { playSuccess, playTap } from '../utils/audio';

const STICKER_CATEGORIES = {
  Animals: ['🐶', '🐱', '🐭', '🐰', '🦊', '🐻', '🐼', '🐨', '🐯', '🦁', '🐵', '🐸', '🐧', '🐷', '🐔', '🐙', '🦀', '🐌'],
  Fantasy: ['👻', '👽', '🤖', '🥷', '🦸', '🧙', '🧚', '🧛', '🧜', '🧟', '🦄', '🐉'],
  People: ['👦', '👧', '👨‍🚀', '🤡', '🤠'],
  Space: ['⭐', '🌟', '✨', '💫', '☄️', '🌍', '🌙', '🚀', '🛸', '🪐'],
  Hearts: ['❤️', '🧡', '💛', '💚', '💙', '💜', '💖', '💗', '💓'],
  Faces: ['😀', '😂', '😎', '😍', '🥳', '😋', '😡'],
  Food: ['🍬', '🍭', '🍫', '🍩', '🍪', '🍰', '🍎', '🍌', '🍇', '🫐', '🍊', '🥥', '🍔', '🍕', '🍟', '🌭', '🍿', '🌮'],
  Nature: ['🌲', '🌵', '🌸', '🍄', '🍁', '🍀', '🌻', '🌷', '☀️', '☁️', '⛈️', '❄️', '🌪️', '🌈'],
  Sea: ['🐟', '🐬', '🐳', '🐙', '🦀', '🐚'],
  Fun: ['🚗', '🚕', '🚙', '🚌', '🏎️', '🚓', '⚽', '🏀', '🏈', '⚾', '🎾', '🏐']
};

interface StickerObj {
  id: string;
  text: string;
  x: number;
  y: number;
  rotation: number;
  scaleX: number;
  scaleY: number;
}

export default function Stickers() {
  const navigate = useNavigate();
  const stageRef = useRef<any>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const transformerRef = useRef<any>(null);

  const [stageSize, setStageSize] = useState({ width: 800, height: 600 });
  const [stickers, setStickers] = useState<StickerObj[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [activeCategory, setActiveCategory] = useState<keyof typeof STICKER_CATEGORIES>('Animals');

  useEffect(() => {
    const updateSize = () => {
      if (containerRef.current) {
        setStageSize({
          width: containerRef.current.offsetWidth,
          height: containerRef.current.offsetHeight,
        });
      }
    };
    setTimeout(updateSize, 100);
    window.addEventListener('resize', updateSize);
    return () => window.removeEventListener('resize', updateSize);
  }, []);

  useEffect(() => {
    if (selectedId && transformerRef.current) {
      const node = stageRef.current.findOne(`#${selectedId}`);
      if (node) {
        transformerRef.current.nodes([node]);
        transformerRef.current.getLayer().batchDraw();
      }
    } else if (transformerRef.current) {
      transformerRef.current.nodes([]);
    }
  }, [selectedId, stickers]);

  const addSticker = (text: string) => {
    playTap();
    const newSticker: StickerObj = {
      id: `sticker_${Date.now()}`,
      text,
      x: stageSize.width / 2,
      y: stageSize.height / 2,
      rotation: 0,
      scaleX: 1,
      scaleY: 1,
    };
    setStickers([...stickers, newSticker]);
    setSelectedId(newSticker.id);
  };

  const handleStageMouseDown = (e: any) => {
    if (e.target === e.target.getStage() || e.target.name() === 'background') {
      setSelectedId(null);
    }
  };

  const handleDragEnd = (e: any, id: string) => {
    const node = e.target;
    setStickers(
      stickers.map(s => s.id === id ? { ...s, x: node.x(), y: node.y() } : s)
    );
  };

  const handleTransformEnd = (e: any, id: string) => {
    const node = e.target;
    setStickers(
      stickers.map(s => s.id === id ? {
        ...s,
        x: node.x(),
        y: node.y(),
        rotation: node.rotation(),
        scaleX: node.scaleX(),
        scaleY: node.scaleY()
      } : s)
    );
  };

  const deleteSelected = () => {
    if (selectedId) {
      setStickers(stickers.filter(s => s.id !== selectedId));
      setSelectedId(null);
      playTap();
    }
  };

  const handleSave = async () => {
    setSelectedId(null); // Deselect before saving
    setTimeout(async () => {
      const stage = stageRef.current;
      if (stage) {
        const dataURL = stage.toDataURL({ pixelRatio: 2 });
        await saveDrawing({
          id: Date.now().toString(),
          imageData: dataURL,
          createdAt: Date.now(),
          type: 'free'
        });
        playSuccess();
        alert('Saved to Gallery! 🎉');
      }
    }, 100);
  };

  return (
    <div className="w-full h-full flex flex-col bg-slate-50">
      <div className="p-4 bg-white shadow-sm flex items-center justify-between z-10">
        <div className="flex items-center gap-4">
          <button onClick={() => navigate('/home')} className="p-3 bg-slate-100 rounded-full text-slate-700 active:scale-95">
            <ArrowLeft size={28} />
          </button>
          <h1 className="text-2xl font-comic font-bold text-slate-800">Stickers</h1>
        </div>
        <div className="flex items-center gap-2">
          {selectedId && (
            <button onClick={deleteSelected} className="p-3 bg-red-100 text-red-600 rounded-full active:scale-95 shadow-sm flex items-center gap-2 px-4 font-bold font-nunito">
              <Trash2 size={20} /> Delete
            </button>
          )}
          <button onClick={handleSave} className="p-3 bg-secondary text-white rounded-full active:scale-95 shadow-md flex items-center gap-2 px-6 ml-2 font-bold font-nunito">
            <Save size={24} /> Save
          </button>
        </div>
      </div>

      <div className="flex-1 w-full bg-slate-200 p-4 min-h-0">
        <div ref={containerRef} className="bg-white shadow-xl border-4 border-white rounded-2xl overflow-hidden w-full h-full relative">
          <Stage
            width={stageSize.width}
            height={stageSize.height}
            onMouseDown={handleStageMouseDown}
            onTouchStart={handleStageMouseDown}
            ref={stageRef}
          >
            <Layer>
              <Rect name="background" x={0} y={0} width={Math.max(800, stageSize.width)} height={Math.max(600, stageSize.height)} fill="white" />
              {stickers.map((s) => (
                <Text
                  key={s.id}
                  id={s.id}
                  text={s.text}
                  fontSize={60}
                  x={s.x}
                  y={s.y}
                  rotation={s.rotation}
                  scaleX={s.scaleX}
                  scaleY={s.scaleY}
                  draggable
                  onClick={() => setSelectedId(s.id)}
                  onTap={() => setSelectedId(s.id)}
                  onDragEnd={(e) => handleDragEnd(e, s.id)}
                  onTransformEnd={(e) => handleTransformEnd(e, s.id)}
                  offsetX={30} // rough center for a 60px emoji
                  offsetY={30}
                />
              ))}
              <Transformer 
                ref={transformerRef}
                keepRatio={true}
                enabledAnchors={['top-left', 'top-right', 'bottom-left', 'bottom-right']}
                boundBoxFunc={(oldBox, newBox) => {
                  if (newBox.width < 20 || newBox.height < 20) return oldBox;
                  return newBox;
                }}
              />
            </Layer>
          </Stage>
        </div>
      </div>

      <div className="bg-white shadow-[0_-4px_20px_rgba(0,0,0,0.05)] p-4 flex flex-col gap-2 z-10 h-48">
        <div className="flex gap-2 overflow-x-auto no-scrollbar pb-2">
          {(Object.keys(STICKER_CATEGORIES) as Array<keyof typeof STICKER_CATEGORIES>).map(cat => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`px-4 py-2 rounded-xl font-bold font-nunito whitespace-nowrap transition-colors ${activeCategory === cat ? 'bg-primary text-white shadow-md' : 'bg-slate-100 text-slate-600'}`}
            >
              {cat}
            </button>
          ))}
        </div>
        <div className="flex-1 overflow-y-auto">
          <div className="flex flex-wrap gap-4 items-center justify-center pt-2">
            {STICKER_CATEGORIES[activeCategory].map((emoji, i) => (
              <button
                key={i}
                onClick={() => addSticker(emoji)}
                className="text-4xl hover:scale-125 active:scale-95 transition-transform p-2 bg-slate-50 rounded-2xl shadow-sm"
              >
                {emoji}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
