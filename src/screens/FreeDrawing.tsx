import { useState, useRef, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Stage, Layer, Line, Rect } from 'react-konva';
import { ArrowLeft, Save, Undo, Redo, Eraser, PenTool, Paintbrush, Highlighter, Pencil } from 'lucide-react';
import { saveDrawing } from '../utils/storage';

import ColorPalette from '../components/ColorPalette';

interface Stroke {
  tool: 'pen' | 'eraser' | 'marker' | 'brush' | 'crayon';
  color: string;
  size: number;
  points: number[];
}

const TOOLS = [
  { id: 'pen', icon: PenTool },
  { id: 'marker', icon: Highlighter },
  { id: 'brush', icon: Paintbrush },
  { id: 'crayon', icon: Pencil },
  { id: 'eraser', icon: Eraser },
] as const;

export default function FreeDrawing() {
  const navigate = useNavigate();
  const { state } = useLocation();
  const stageRef = useRef<any>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [stageSize, setStageSize] = useState({ width: 800, height: 600 });

  useEffect(() => {
    const updateSize = () => {
      if (containerRef.current) {
        setStageSize({
          width: containerRef.current.offsetWidth,
          height: containerRef.current.offsetHeight,
        });
      }
    };
    
    // Slight delay to ensure DOM is painted
    setTimeout(updateSize, 100);
    window.addEventListener('resize', updateSize);
    return () => window.removeEventListener('resize', updateSize);
  }, []);
  
  const [lines, setLines] = useState<Stroke[]>(state?.lines || []);
  const [history, setHistory] = useState<Stroke[][]>([state?.lines || []]);
  const [historyStep, setHistoryStep] = useState(0);
  
  const [tool, setTool] = useState<'pen' | 'eraser' | 'marker' | 'brush' | 'crayon'>('pen');
  const [color, setColor] = useState('#FF6B6B');
  const [size, setSize] = useState(10);
  const isDrawing = useRef(false);

  const handleMouseDown = (e: any) => {
    isDrawing.current = true;
    const pos = e.target.getStage().getPointerPosition();
    const newLines = [...lines, { tool, color, size, points: [pos.x, pos.y] }];
    setLines(newLines);
  };

  const handleMouseMove = (e: any) => {
    if (!isDrawing.current) return;
    const stage = e.target.getStage();
    const point = stage.getPointerPosition();
    
    setLines(prevLines => {
      const lastLine = { ...prevLines[prevLines.length - 1] };
      lastLine.points = lastLine.points.concat([point.x, point.y]);
      const newLinesList = [...prevLines];
      newLinesList.splice(prevLines.length - 1, 1, lastLine);
      return newLinesList;
    });
  };

  const handleMouseUp = () => {
    isDrawing.current = false;
    // Save to history
    const newHistory = history.slice(0, historyStep + 1);
    newHistory.push(lines);
    setHistory(newHistory);
    setHistoryStep(newHistory.length - 1);
  };

  const undo = () => {
    if (historyStep > 0) {
      setHistoryStep(step => step - 1);
      setLines(history[historyStep - 1]);
    }
  };

  const redo = () => {
    if (historyStep < history.length - 1) {
      setHistoryStep(step => step + 1);
      setLines(history[historyStep + 1]);
    }
  };

  const handleSave = async () => {
    const stage = stageRef.current;
    if (stage) {
      const dataURL = stage.toDataURL({ pixelRatio: 2 });
      const id = Date.now().toString();
      await saveDrawing({
        id,
        imageData: dataURL,
        createdAt: Date.now(),
        type: 'free',
        freeDrawingState: {
          lines,
          background: '#ffffff'
        }
      });
      alert('Saved to Gallery! 🎉');
    }
  };

  return (
    <div className="w-full h-full flex flex-col bg-slate-50">
      {/* TopBar */}
      <div className="p-4 bg-white shadow-sm flex items-center justify-between z-10">
        <div className="flex items-center gap-4">
          <button onClick={() => navigate(state?.fromGallery ? '/gallery' : '/home')} className="p-3 bg-slate-100 rounded-full text-slate-700 active:scale-95">
            <ArrowLeft size={28} />
          </button>
          <h1 className="text-2xl font-comic font-bold text-slate-800">Free Drawing</h1>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={undo} disabled={historyStep === 0} className="p-3 bg-slate-100 rounded-full disabled:opacity-50 text-slate-700 active:scale-95">
            <Undo size={24} />
          </button>
          <button onClick={redo} disabled={historyStep === history.length - 1} className="p-3 bg-slate-100 rounded-full disabled:opacity-50 text-slate-700 active:scale-95">
            <Redo size={24} />
          </button>
          <button onClick={handleSave} className="p-3 bg-secondary text-white rounded-full active:scale-95 shadow-md flex items-center gap-2 px-6 ml-2 font-bold font-nunito">
            <Save size={24} /> Save
          </button>
        </div>
      </div>

      {/* Canvas Area */}
      <div className="flex-1 w-full bg-slate-200 p-4 min-h-0">
         <div ref={containerRef} className="bg-white shadow-xl border-4 border-white rounded-2xl overflow-hidden w-full h-full relative cursor-crosshair">
            <Stage
              width={stageSize.width}
              height={stageSize.height}
              onMouseDown={handleMouseDown}
              onMousemove={handleMouseMove}
              onMouseup={handleMouseUp}
              onTouchStart={handleMouseDown}
              onTouchMove={handleMouseMove}
              onTouchEnd={handleMouseUp}
              ref={stageRef}
            >
              <Layer>
                {/* Background white rect to ensure saves have white bg */}
                <Rect x={0} y={0} width={Math.max(800, stageSize.width)} height={Math.max(600, stageSize.height)} fill="white" />
                {lines.map((line, i) => {
                  let opacity = 1;
                  let lineCap: "round" | "square" | "butt" = "round";
                  let tension = 0.5;
                  let shadowBlur = 0;
                  
                  if (line.tool === 'marker') {
                    opacity = 0.5;
                    lineCap = "square";
                  } else if (line.tool === 'brush') {
                    opacity = 0.9;
                    tension = 0.8;
                    shadowBlur = 4;
                  } else if (line.tool === 'crayon') {
                    opacity = 0.8;
                    tension = 0;
                  }

                  return (
                    <Line
                      key={i}
                      points={line.points}
                      stroke={line.tool === 'eraser' ? '#FFFFFF' : line.color}
                      strokeWidth={line.size}
                      tension={tension}
                      lineCap={lineCap}
                      lineJoin="round"
                      opacity={opacity}
                      shadowBlur={shadowBlur}
                      shadowColor={line.tool !== 'eraser' ? line.color : undefined}
                      globalCompositeOperation={
                        line.tool === 'eraser' ? 'destination-out' : 'source-over'
                      }
                    />
                  );
                })}
              </Layer>
            </Stage>
         </div>
      </div>

      {/* Tool Palette */}
      <div className="bg-white shadow-[0_-4px_20px_rgba(0,0,0,0.05)] p-4 flex flex-col gap-4 z-10">
        <div className="flex items-center justify-between max-w-3xl mx-auto w-full px-4">
          
          <div className="flex gap-2 items-center bg-slate-100 p-2 rounded-2xl flex-wrap">
            {TOOLS.map(({ id, icon: Icon }) => (
              <button
                key={id}
                onClick={() => setTool(id)}
                title={id.charAt(0).toUpperCase() + id.slice(1)}
                className={`p-3 rounded-xl transition-colors ${tool === id ? 'bg-white shadow-md text-primary' : 'text-slate-500 hover:text-slate-700'}`}
              >
                <Icon size={28} />
              </button>
            ))}
          </div>
          
          <div className="flex gap-2 items-center bg-slate-100 p-2 rounded-2xl">
            <button onClick={() => setSize(5)} className={`w-8 h-8 rounded-full flex items-center justify-center ${size === 5 ? 'bg-slate-300' : ''}`}><div className="w-2 h-2 bg-slate-800 rounded-full"></div></button>
            <button onClick={() => setSize(15)} className={`w-10 h-10 rounded-full flex items-center justify-center ${size === 15 ? 'bg-slate-300' : ''}`}><div className="w-4 h-4 bg-slate-800 rounded-full"></div></button>
            <button onClick={() => setSize(30)} className={`w-12 h-12 rounded-full flex items-center justify-center ${size === 30 ? 'bg-slate-300' : ''}`}><div className="w-6 h-6 bg-slate-800 rounded-full"></div></button>
          </div>

        </div>

        {/* Colors */}
        {tool !== 'eraser' && (
          <ColorPalette activeColor={color} onColorSelect={setColor} />
        )}
      </div>
    </div>
  );
}
