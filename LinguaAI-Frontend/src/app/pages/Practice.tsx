import { useState, useRef, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router';
import { ArrowLeft, Volume2, RotateCcw, ChevronLeft, ChevronRight, Eraser } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { getPracticeFlashcards, type PracticeFlashcard } from '../services/practiceService';

export function Practice() {
  const navigate = useNavigate();
  const [flashcards, setFlashcards] = useState<PracticeFlashcard[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [isDrawing, setIsDrawing] = useState(false);
  const [direction, setDirection] = useState(0);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const lastPos = useRef<{ x: number; y: number } | null>(null);

  const loadFlashcards = useCallback(async () => {
    setIsLoading(true);
    setLoadError(null);

    try {
      const cards = await getPracticeFlashcards();
      setFlashcards(cards);
      setCurrentIndex(0);
      setIsFlipped(false);
    } catch (error) {
      setLoadError(error instanceof Error ? error.message : 'Failed to load flashcards.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadFlashcards();
  }, [loadFlashcards]);

  if (isLoading) {
    return (
      <div className="flex flex-col min-h-full bg-white px-5 pt-12">
        <p className="text-gray-500 text-sm">Loading flashcards...</p>
      </div>
    );
  }

  if (loadError) {
    return (
      <div className="flex flex-col min-h-full bg-white px-5 pt-12 gap-4">
        <p className="text-red-600 text-sm">{loadError}</p>
        <button
          onClick={() => void loadFlashcards()}
          className="w-fit px-4 py-2 rounded-xl bg-[#1D4ED8] text-white text-sm font-semibold"
        >
          Try again
        </button>
      </div>
    );
  }

  if (flashcards.length === 0) {
    return (
      <div className="flex flex-col min-h-full bg-white px-5 pt-12 gap-4">
        <p className="text-gray-500 text-sm">No flashcards available.</p>
        <button
          onClick={() => void loadFlashcards()}
          className="w-fit px-4 py-2 rounded-xl bg-[#1D4ED8] text-white text-sm font-semibold"
        >
          Reload
        </button>
      </div>
    );
  }

  const card = flashcards[currentIndex];
  const progress = ((currentIndex + 1) / flashcards.length) * 100;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.fillStyle = '#F8FAFC';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    // Draw grid
    ctx.strokeStyle = '#E2E8F0';
    ctx.lineWidth = 0.5;
    const w = canvas.width;
    const h = canvas.height;
    ctx.beginPath();
    ctx.moveTo(w / 2, 0); ctx.lineTo(w / 2, h);
    ctx.moveTo(0, h / 2); ctx.lineTo(w, h / 2);
    ctx.setLineDash([4, 4]);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.strokeStyle = '#CBD5E1';
    ctx.lineWidth = 1;
    ctx.strokeRect(0, 0, w, h);
  }, [currentIndex]);

  function getPos(e: React.MouseEvent | React.TouchEvent, canvas: HTMLCanvasElement) {
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    if ('touches' in e) {
      const touch = e.touches[0];
      return {
        x: (touch.clientX - rect.left) * scaleX,
        y: (touch.clientY - rect.top) * scaleY,
      };
    }
    return {
      x: (e.clientX - rect.left) * scaleX,
      y: (e.clientY - rect.top) * scaleY,
    };
  }

  function startDraw(e: React.MouseEvent | React.TouchEvent) {
    e.preventDefault();
    const canvas = canvasRef.current;
    if (!canvas) return;
    setIsDrawing(true);
    lastPos.current = getPos(e, canvas);
  }

  function draw(e: React.MouseEvent | React.TouchEvent) {
    e.preventDefault();
    if (!isDrawing) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const pos = getPos(e, canvas);
    if (lastPos.current) {
      ctx.beginPath();
      ctx.moveTo(lastPos.current.x, lastPos.current.y);
      ctx.lineTo(pos.x, pos.y);
      ctx.strokeStyle = '#1D4ED8';
      ctx.lineWidth = 4;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.stroke();
    }
    lastPos.current = pos;
  }

  function endDraw() {
    setIsDrawing(false);
    lastPos.current = null;
  }

  function clearCanvas() {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.fillStyle = '#F8FAFC';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    // Redraw grid
    ctx.strokeStyle = '#E2E8F0';
    ctx.lineWidth = 0.5;
    const w = canvas.width;
    const h = canvas.height;
    ctx.beginPath();
    ctx.moveTo(w / 2, 0); ctx.lineTo(w / 2, h);
    ctx.moveTo(0, h / 2); ctx.lineTo(w, h / 2);
    ctx.setLineDash([4, 4]);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.strokeStyle = '#CBD5E1';
    ctx.lineWidth = 1;
    ctx.strokeRect(0, 0, w, h);
  }

  function goNext(result: 'got' | 'review') {
    if (currentIndex < flashcards.length - 1) {
      setDirection(1);
      setCurrentIndex(i => i + 1);
      setIsFlipped(false);
    }
  }

  function goPrev() {
    if (currentIndex > 0) {
      setDirection(-1);
      setCurrentIndex(i => i - 1);
      setIsFlipped(false);
    }
  }

  return (
    <div className="flex flex-col min-h-full bg-white">
      {/* Top Bar */}
      <div className="flex items-center gap-3 px-5 pt-12 pb-4 border-b border-gray-100">
        <button
          onClick={() => navigate('/')}
          className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center hover:bg-gray-200 transition-colors"
        >
          <ArrowLeft size={16} className="text-gray-700" />
        </button>
        <div className="flex-1">
          <h1 className="text-gray-900 font-bold">Kanji / Hanzi Practice</h1>
          <p className="text-gray-400 text-xs">JLPT N3 · Vocabulary Set A</p>
        </div>
        <span className="text-xs text-gray-400 font-medium">{currentIndex + 1}/{flashcards.length}</span>
      </div>

      {/* Progress Bar */}
      <div className="px-5 py-3">
        <div className="flex items-center justify-between mb-1.5">
          <span className="text-xs text-gray-500">Card {currentIndex + 1} of {flashcards.length}</span>
          <span className="text-xs font-semibold text-[#1D4ED8]">{Math.round(progress)}%</span>
        </div>
        <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
          <motion.div
            className="h-full bg-linear-to-r from-[#1D4ED8] to-[#60A5FA] rounded-full"
            initial={{ width: 0 }}
            animate={{ width: `${progress}%` }}
            transition={{ duration: 0.4 }}
          />
        </div>
      </div>

      <div className="flex flex-col gap-4 px-5 pb-6">
        {/* Flashcard */}
        <AnimatePresence mode="wait">
          <motion.div
            key={currentIndex}
            initial={{ opacity: 0, x: direction * 60 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: direction * -60 }}
            transition={{ duration: 0.3 }}
            onClick={() => setIsFlipped(!isFlipped)}
            className="cursor-pointer"
          >
            <div
              className="relative bg-white rounded-3xl border-2 border-gray-100 shadow-lg shadow-blue-50 flex flex-col items-center justify-center py-8 px-6"
              style={{ minHeight: '200px' }}
            >
              {/* Tap hint */}
              <p className="absolute top-3 right-4 text-gray-300 text-[10px]">Tap to flip</p>

              <AnimatePresence mode="wait">
                {!isFlipped ? (
                  <motion.div
                    key="front"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="flex flex-col items-center gap-3"
                  >
                    <div
                      className="text-[96px] leading-none font-bold"
                      style={{ fontFamily: "'Noto Sans JP', 'Noto Sans SC', serif", color: '#1E293B' }}
                    >
                      {card.character}
                    </div>
                    <div className="flex flex-col items-center gap-1">
                      <span className="text-gray-500 text-sm" style={{ fontFamily: "'Noto Sans JP', sans-serif" }}>
                        {card.reading}
                      </span>
                      <button
                        onClick={(e) => { e.stopPropagation(); }}
                        className="w-8 h-8 rounded-full bg-[#EEF2FF] flex items-center justify-center hover:bg-[#DBEAFE] transition-colors"
                      >
                        <Volume2 size={14} className="text-[#1D4ED8]" />
                      </button>
                    </div>
                    <div className="flex items-center gap-1.5 bg-gray-50 px-3 py-1 rounded-full">
                      <span className="text-gray-400 text-xs">{card.strokeHint}</span>
                    </div>
                  </motion.div>
                ) : (
                  <motion.div
                    key="back"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="flex flex-col items-center gap-2"
                  >
                    <div
                      className="text-6xl font-bold"
                      style={{ fontFamily: "'Noto Sans JP', 'Noto Sans SC', serif", color: '#1D4ED8' }}
                    >
                      {card.character}
                    </div>
                    <p className="text-gray-800 font-semibold text-lg">{card.meaning}</p>
                    <p className="text-gray-400 text-sm">{card.reading}</p>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Nav arrows */}
              <div className="absolute left-4 bottom-4">
                <button
                  onClick={(e) => { e.stopPropagation(); goPrev(); }}
                  className={`w-8 h-8 rounded-full flex items-center justify-center transition-colors ${currentIndex > 0 ? 'bg-gray-100 hover:bg-gray-200' : 'bg-gray-50 opacity-40'}`}
                  disabled={currentIndex === 0}
                >
                  <ChevronLeft size={16} className="text-gray-600" />
                </button>
              </div>
              <div className="absolute right-4 bottom-4">
                <button
                  onClick={(e) => { e.stopPropagation(); goNext('got'); }}
                  className={`w-8 h-8 rounded-full flex items-center justify-center transition-colors ${currentIndex < flashcards.length - 1 ? 'bg-[#EEF2FF] hover:bg-[#DBEAFE]' : 'bg-gray-50 opacity-40'}`}
                  disabled={currentIndex === flashcards.length - 1}
                >
                  <ChevronRight size={16} className="text-[#1D4ED8]" />
                </button>
              </div>
            </div>
          </motion.div>
        </AnimatePresence>

        {/* Example Sentence */}
        <div className="bg-amber-50 rounded-2xl p-4 border border-amber-100">
          <div className="flex items-center gap-2 mb-2">
            <div className="w-1 h-4 bg-amber-400 rounded-full" />
            <p className="text-amber-700 text-xs font-semibold uppercase tracking-wide">Example Sentence</p>
          </div>
          <p
            className="text-gray-800 mb-1"
            style={{ fontFamily: "'Noto Sans JP', 'Noto Sans SC', serif", fontSize: '15px', lineHeight: '1.7' }}
          >
            {card.example_jp}
          </p>
          <p className="text-gray-500 text-sm">{card.example_en}</p>
        </div>

        {/* Drawing Canvas */}
        <div className="bg-gray-50 rounded-2xl p-4 border border-gray-200">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <div className="w-1 h-4 bg-[#1D4ED8] rounded-full" />
              <p className="text-gray-700 text-xs font-semibold uppercase tracking-wide">Draw the character here</p>
            </div>
            <button
              onClick={clearCanvas}
              className="flex items-center gap-1 px-2.5 py-1 bg-white rounded-lg border border-gray-200 text-gray-500 hover:text-red-500 hover:border-red-200 transition-colors"
            >
              <Eraser size={12} />
              <span className="text-xs">Clear</span>
            </button>
          </div>

          {/* Reference character */}
          <div className="relative flex justify-center">
            <div className="text-[120px] absolute opacity-[0.06] select-none pointer-events-none"
              style={{ fontFamily: "'Noto Sans JP', 'Noto Sans SC', serif", color: '#1D4ED8', lineHeight: 1, top: '50%', left: '50%', transform: 'translate(-50%, -50%)' }}
            >
              {card.character}
            </div>
            <canvas
              ref={canvasRef}
              width={280}
              height={200}
              className="rounded-xl touch-none cursor-crosshair"
              style={{ touchAction: 'none', width: '100%', maxWidth: '280px' }}
              onMouseDown={startDraw}
              onMouseMove={draw}
              onMouseUp={endDraw}
              onMouseLeave={endDraw}
              onTouchStart={startDraw}
              onTouchMove={draw}
              onTouchEnd={endDraw}
            />
          </div>
          <p className="text-gray-400 text-[10px] text-center mt-2">
            {card.strokeHint} · Trace along the guidelines
          </p>
        </div>

        {/* Action Buttons */}
        <div className="grid grid-cols-2 gap-3 pt-1">
          <motion.button
            whileTap={{ scale: 0.96 }}
            onClick={() => goNext('review')}
            className="flex items-center justify-center gap-2 py-4 rounded-2xl border-2 border-orange-200 bg-orange-50 text-orange-600 font-semibold transition-all hover:bg-orange-100"
          >
            <RotateCcw size={18} />
            <span>Needs Review</span>
          </motion.button>
          <motion.button
            whileTap={{ scale: 0.96 }}
            onClick={() => goNext('got')}
            className="flex items-center justify-center gap-2 py-4 rounded-2xl bg-linear-to-r from-[#16A34A] to-[#22C55E] text-white font-semibold shadow-md shadow-green-200 transition-all hover:shadow-lg"
          >
            <span className="text-lg">✓</span>
            <span>Got It!</span>
          </motion.button>
        </div>
      </div>
    </div>
  );
}
