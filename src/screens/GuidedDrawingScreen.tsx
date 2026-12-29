import { useState, useRef, useEffect } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { Stage, Layer, Path, Line, Circle } from 'react-konva';
import { ArrowLeft, Pencil, PenTool, CheckCircle, Sparkles, Palette } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { playSuccess } from '../utils/audio';
import { useProgressStore } from '../store/useProgressStore';

interface ParsedElement {
  id: string;
  type: 'path' | 'circle';
  props: any;
}

interface Stroke {
  tool: 'pen' | 'pencil';
  color: string;
  size: number;
  points: number[];
}

export default function GuidedDrawingScreen() {
  const navigate = useNavigate();
  const { id } = useParams();
  const { state } = useLocation();
  const { markCompleted } = useProgressStore();
  const containerRef = useRef<HTMLDivElement>(null);
  const dotRef = useRef<any>(null);
  
  const [elements, setElements] = useState<ParsedElement[]>([]);
  const [svgViewBox, setSvgViewBox] = useState([0, 0, 1024, 1024]);
  const [stageSize, setStageSize] = useState({ width: 800, height: 600 });
  const [stagePos] = useState({ x: 0, y: 0 });
  const [scale] = useState(1);

  // Drawing state
  const [lines, setLines] = useState<Stroke[]>([]);
  const [tool, setTool] = useState<'pen' | 'pencil'>('pen');
  const isDrawing = useRef(false);

  // Guided step state
  const [currentPathIndex, setCurrentPathIndex] = useState(0);
  const [isCompleted, setIsCompleted] = useState(false);
  const animationRef = useRef<number | undefined>(undefined);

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

  // Fetch and parse SVG
  useEffect(() => {
    if (!state?.image) {
      navigate('/guided-book');
      return;
    }
    fetch(state.image)
      .then(res => res.text())
      .then(svgText => {
        const parser = new DOMParser();
        const doc = parser.parseFromString(svgText, 'image/svg+xml');
        const svgEl = doc.querySelector('svg');
        if (!svgEl) return;
        
        let vb = [0, 0, 1024, 1024];
        const viewBoxAttr = svgEl.getAttribute('viewBox');
        if (viewBoxAttr) {
          vb = viewBoxAttr.split(/[\s,]+/).map(Number);
        } else if (svgEl.getAttribute('width')) {
          vb[2] = parseFloat(svgEl.getAttribute('width') || '1024');
          vb[3] = parseFloat(svgEl.getAttribute('height') || '1024');
        }
        setSvgViewBox(vb);
        
        const parsed: ParsedElement[] = [];
        Array.from(svgEl.children).forEach((child, index) => {
          const id = child.id || `el_${index}`;
          let translateX = 0;
          let translateY = 0;
          const transformAttr = child.getAttribute('transform');
          if (transformAttr) {
            const translateMatch = transformAttr.match(/translate\(\s*([-\d.]+)\s*,\s*([-\d.]+)\s*\)/);
            if (translateMatch) {
              translateX = parseFloat(translateMatch[1]);
              translateY = parseFloat(translateMatch[2]);
            }
          }

          // We only care about paths for guiding
          if (child.tagName === 'path') {
            const d = child.getAttribute('d');
            if (d && d.length > 5) {
              parsed.push({
                id,
                type: 'path',
                props: {
                  data: d,
                  x: translateX,
                  y: translateY,
                }
              });
            }
          }
        });
        
        setElements(parsed);
      });
  }, [state, navigate]);

  // Dot Animation Logic
  useEffect(() => {
    if (elements.length === 0) return;
    
    if (currentPathIndex >= elements.length) {
      setIsCompleted(true);
      playSuccess();
      return;
    }

    const currentElement = elements[currentPathIndex];
    const pathEl = document.createElementNS("http://www.w3.org/2000/svg", "path");
    pathEl.setAttribute('d', currentElement.props.data);
    
    let totalLength = 0;
    try {
      totalLength = pathEl.getTotalLength();
    } catch (e) {
      // Fallback if path is invalid
      setCurrentPathIndex(i => i + 1);
      return;
    }

    if (totalLength === 0) {
      setCurrentPathIndex(i => i + 1);
      return;
    }

    let startTime: number | null = null;
    const duration = Math.min(Math.max(totalLength * 2, 1000), 3000); // Between 1 and 3 seconds based on length

    const animate = (timestamp: number) => {
      if (!startTime) startTime = timestamp;
      const progress = ((timestamp - startTime) % duration) / duration;
      const point = pathEl.getPointAtLength(progress * totalLength);
      
      if (dotRef.current) {
        dotRef.current.position({
          x: point.x + currentElement.props.x,
          y: point.y + currentElement.props.y
        });
      }
      
      animationRef.current = requestAnimationFrame(animate);
    };

    animationRef.current = requestAnimationFrame(animate);

    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [elements, currentPathIndex]);

  // Drawing Handlers
  const handleMouseDown = (e: any) => {
    if (isCompleted) return;
    isDrawing.current = true;
    const pos = e.target.getStage().getPointerPosition();
    
    // Convert stage coordinates to viewBox coordinates considering scale and centering
    const scaleFactor = scale * Math.min(stageSize.width / (svgViewBox[2] || 1024), stageSize.height / (svgViewBox[3] || 1024)) * 0.95;
    const stageX = stagePos.x + (stageSize.width - (svgViewBox[2] * scaleFactor)) / 2;
    const stageY = stagePos.y + (stageSize.height - (svgViewBox[3] * scaleFactor)) / 2;
    
    const x = (pos.x - stageX) / scaleFactor;
    const y = (pos.y - stageY) / scaleFactor;

    setLines(prev => [...prev, { tool, color: '#333333', size: tool === 'pen' ? 4 : 8, points: [x, y] }]);
  };

  const handleMouseMove = (e: any) => {
    if (!isDrawing.current || isCompleted) return;
    const pos = e.target.getStage().getPointerPosition();
    
    const scaleFactor = scale * Math.min(stageSize.width / (svgViewBox[2] || 1024), stageSize.height / (svgViewBox[3] || 1024)) * 0.95;
    const stageX = stagePos.x + (stageSize.width - (svgViewBox[2] * scaleFactor)) / 2;
    const stageY = stagePos.y + (stageSize.height - (svgViewBox[3] * scaleFactor)) / 2;
    
    const x = (pos.x - stageX) / scaleFactor;
    const y = (pos.y - stageY) / scaleFactor;
    
    setLines(prevLines => {
      const lastLine = { ...prevLines[prevLines.length - 1] };
      lastLine.points = lastLine.points.concat([x, y]);
      const newLinesList = [...prevLines];
      newLinesList.splice(prevLines.length - 1, 1, lastLine);
      return newLinesList;
    });
  };

  const handleMouseUp = () => {
    if (!isDrawing.current || isCompleted) return;
    isDrawing.current = false;
    
    // When stroke is finished, advance the guide
    setCurrentPathIndex(prev => prev + 1);
  };

  const renderSparkles = () => {
    return Array.from({ length: 12 }).map((_, i) => (
      <motion.div
        key={i}
        className="absolute w-8 h-8 pointer-events-none"
        initial={{ 
          opacity: 0, 
          scale: 0,
          x: "50%",
          y: "50%" 
        }}
        animate={{ 
          opacity: [0, 1, 0],
          scale: [0, 1.5, 0],
          x: `calc(50% + ${Math.cos(i * 30 * Math.PI / 180) * 150}px)`,
          y: `calc(50% + ${Math.sin(i * 30 * Math.PI / 180) * 150}px)`,
          rotate: 180
        }}
        transition={{ duration: 1.5, repeat: Infinity, delay: i * 0.1 }}
      >
        <Sparkles size={32} className="text-yellow-400 fill-yellow-400" />
      </motion.div>
    ));
  };

  const stageScale = scale * Math.min(stageSize.width / (svgViewBox[2] || 1024), stageSize.height / (svgViewBox[3] || 1024)) * 0.95;
  const stageX = stagePos.x + (stageSize.width - (svgViewBox[2] * stageScale)) / 2;
  const stageY = stagePos.y + (stageSize.height - (svgViewBox[3] * stageScale)) / 2;

  return (
    <div className="w-full h-full flex flex-col bg-slate-50 relative overflow-hidden">
      {/* TopBar */}
      <div className="p-4 bg-white shadow-sm flex items-center justify-between z-20 relative">
        <div className="flex items-center gap-4">
          <button onClick={() => navigate('/guided-book')} className="p-3 bg-slate-100 rounded-full text-slate-700 active:scale-95">
            <ArrowLeft size={28} />
          </button>
          <h1 className="text-2xl font-comic font-bold text-slate-800">Learn to Draw</h1>
        </div>
        
        {/* Progress indicator */}
        <div className="hidden sm:flex items-center gap-2 bg-slate-100 px-4 py-2 rounded-full">
          <div className="w-48 h-3 bg-slate-200 rounded-full overflow-hidden">
            <div 
              className="h-full bg-blue-500 transition-all duration-300 ease-out"
              style={{ width: `${elements.length > 0 ? (Math.min(currentPathIndex, elements.length) / elements.length) * 100 : 0}%` }}
            />
          </div>
          <span className="font-nunito font-bold text-slate-500 text-sm">
            {Math.min(currentPathIndex, elements.length)} / {elements.length}
          </span>
        </div>
        
        <div className="flex items-center gap-2">
          <div className="flex gap-2 items-center bg-slate-100 p-2 rounded-2xl mr-4">
            <button
              onClick={() => setTool('pen')}
              className={`p-3 rounded-xl transition-colors ${tool === 'pen' ? 'bg-white shadow-md text-primary' : 'text-slate-500 hover:text-slate-700'}`}
            >
              <PenTool size={24} />
            </button>
            <button
              onClick={() => setTool('pencil')}
              className={`p-3 rounded-xl transition-colors ${tool === 'pencil' ? 'bg-white shadow-md text-primary' : 'text-slate-500 hover:text-slate-700'}`}
            >
              <Pencil size={24} />
            </button>
          </div>
        </div>
      </div>

      {/* Completion Overlay */}
      <AnimatePresence>
        {isCompleted && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-white/60 backdrop-blur-sm"
          >
            <div className="relative flex items-center justify-center">
              {renderSparkles()}
              <motion.div
                initial={{ scale: 0, rotate: -10 }}
                animate={{ scale: 1, rotate: 0 }}
                transition={{ type: "spring", bounce: 0.5 }}
                className="bg-white p-8 rounded-3xl shadow-2xl flex flex-col items-center border-4 border-yellow-400"
              >
                <div className="w-20 h-20 bg-green-100 text-green-500 rounded-full flex items-center justify-center mb-4">
                  <CheckCircle size={48} />
                </div>
                <h2 className="text-4xl font-comic font-bold text-slate-800 mb-2">Amazing Job!</h2>
                <p className="text-xl text-slate-600 font-nunito mb-8 text-center max-w-sm">
                  You drew it perfectly! Now it's time to bring it to life with colors.
                </p>
                <button 
                  onClick={() => {
                    if (id) {
                      markCompleted(`guided_${id}`);
                    }
                    navigate(`/coloring/${id || 'default'}`, { state: { image: state.image, title: state.title } });
                  }}
                  className="bg-primary text-white text-2xl font-bold font-nunito px-10 py-4 rounded-full shadow-lg hover:shadow-xl hover:scale-105 active:scale-95 transition-all flex items-center gap-3"
                >
                  <Palette size={32} /> Color It!
                </button>
              </motion.div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Canvas Area */}
      <div className="flex-1 w-full p-4 min-h-0 relative">
         <div ref={containerRef} className="bg-white shadow-xl border-4 border-slate-200 rounded-3xl overflow-hidden w-full h-full relative cursor-crosshair">
            <Stage
              width={stageSize.width}
              height={stageSize.height}
              onMouseDown={handleMouseDown}
              onMousemove={handleMouseMove}
              onMouseup={handleMouseUp}
              onTouchStart={handleMouseDown}
              onTouchMove={handleMouseMove}
              onTouchEnd={handleMouseUp}
              onMouseLeave={handleMouseUp}
            >
              <Layer
                x={stageX}
                y={stageY}
                scaleX={stageScale}
                scaleY={stageScale}
              >
                {/* SVG Guide Paths */}
                {elements.map((el, i) => {
                  if (el.type !== 'path') return null;
                  
                  const isPast = i < currentPathIndex;
                  const isCurrent = i === currentPathIndex;
                  
                  // Don't show future paths, only show current and past
                  if (!isPast && !isCurrent && !isCompleted) return null;

                  return (
                    <Path
                      key={el.id}
                      data={el.props.data}
                      x={el.props.x}
                      y={el.props.y}
                      stroke={isCompleted ? "black" : "#cbd5e1"}
                      strokeWidth={isCompleted ? 3 : 4}
                      dash={isCurrent ? [10, 10] : undefined}
                      opacity={isCompleted ? 1 : (isCurrent ? 0.6 : 0.2)}
                      lineCap="round"
                      lineJoin="round"
                    />
                  );
                })}

                {/* The Guide Dot */}
                {!isCompleted && currentPathIndex < elements.length && (
                  <Circle
                    ref={dotRef}
                    x={0}
                    y={0}
                    radius={12}
                    fill="#3b82f6"
                    shadowColor="#3b82f6"
                    shadowBlur={10}
                    shadowOpacity={0.8}
                  />
                )}

                {/* User's Hand-drawn Lines */}
                {!isCompleted && lines.map((line, i) => (
                  <Line
                    key={`user_line_${i}`}
                    points={line.points}
                    stroke={line.color}
                    strokeWidth={line.size}
                    tension={line.tool === 'pencil' ? 0 : 0.5}
                    lineCap={line.tool === 'pen' ? "round" : "square"}
                    lineJoin="round"
                    opacity={line.tool === 'pencil' ? 0.6 : 0.9}
                  />
                ))}
              </Layer>
            </Stage>
         </div>
      </div>
    </div>
  );
}
