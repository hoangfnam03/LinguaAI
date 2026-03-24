import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router';
import { Clock, Video, AlertTriangle, X, CheckCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

const passage = `Tokyo (東京) is the capital and most populous city of Japan. 
It serves as the country's economic, cultural, and political center. 
The city has a population of over 13 million in its special ward area, 
with the Greater Tokyo Area being the most populous metropolitan area in the world.

Tokyo was originally a small fishing village named Edo before it became 
the seat of the Tokugawa shogunate in 1603. After the Meiji Restoration in 1868, 
the Emperor moved to Edo, which was renamed Tokyo ("Eastern Capital").

The city is renowned for its extraordinary blend of ultra-modern and traditional elements. 
Towering skyscrapers stand alongside ancient temples and shrines. Tokyo's Shinjuku district 
is one of the world's busiest commercial zones, while the Asakusa area preserves the 
atmosphere of old Edo with its historic Senso-ji temple.

Tokyo hosted the Summer Olympics in 1964 and 2021, becoming one of only a handful 
of cities to have hosted the games twice. The city's efficient public transportation 
system, including its famous bullet trains (新幹線), serves millions of commuters daily.`;

const questions = [
  {
    id: 1,
    text: 'What was Tokyo originally called before it became the seat of the Tokugawa shogunate?',
    options: ['A. Kyoto', 'B. Osaka', 'C. Edo', 'D. Nara'],
    correct: 2,
  },
  {
    id: 2,
    text: 'In what year did the Meiji Restoration occur, leading to the city\'s renaming?',
    options: ['A. 1603', 'B. 1868', 'C. 1964', 'D. 1945'],
    correct: 1,
  },
  {
    id: 3,
    text: 'What is the meaning of "Tokyo" in Japanese?',
    options: ['A. Northern Capital', 'B. Western Capital', 'C. Central Capital', 'D. Eastern Capital'],
    correct: 3,
  },
  {
    id: 4,
    text: 'Which Tokyo district is described as one of the world\'s busiest commercial zones?',
    options: ['A. Asakusa', 'B. Shibuya', 'C. Shinjuku', 'D. Akihabara'],
    correct: 2,
  },
  {
    id: 5,
    text: 'How many times has Tokyo hosted the Summer Olympics according to the passage?',
    options: ['A. Once', 'B. Twice', 'C. Three times', 'D. Four times'],
    correct: 1,
  },
];

function formatTime(seconds: number) {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export function MockTest() {
  const navigate = useNavigate();
  const [timeLeft, setTimeLeft] = useState(45 * 60);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [showWarning, setShowWarning] = useState(true);
  const [submitted, setSubmitted] = useState(false);
  const [warningCount] = useState(1);
  const isUrgent = timeLeft < 300;

  useEffect(() => {
    if (submitted) return;
    const interval = setInterval(() => {
      setTimeLeft(t => {
        if (t <= 1) { clearInterval(interval); return 0; }
        return t - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [submitted]);

  const answeredCount = Object.keys(answers).length;
  const scorePercent = submitted
    ? Math.round((questions.filter(q => answers[q.id] === q.correct).length / questions.length) * 100)
    : 0;

  if (submitted) {
    const correct = questions.filter(q => answers[q.id] === q.correct).length;
    return (
      <div className="min-h-screen bg-[#0F172A] flex items-center justify-center p-6">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-[#1E293B] rounded-3xl p-8 max-w-sm w-full text-center border border-[#334155]"
        >
          <div className="w-20 h-20 rounded-full bg-gradient-to-br from-[#1D4ED8] to-[#60A5FA] mx-auto flex items-center justify-center mb-4 shadow-lg shadow-blue-900">
            <CheckCircle size={36} className="text-white" />
          </div>
          <h2 className="text-white text-2xl font-bold mb-1">Test Complete!</h2>
          <p className="text-slate-400 text-sm mb-6">Reading Comprehension · 45 min</p>
          <div className="bg-[#0F172A] rounded-2xl p-5 mb-6">
            <div className="text-5xl font-bold text-[#60A5FA] mb-1">{scorePercent}%</div>
            <p className="text-slate-400 text-sm">{correct} / {questions.length} correct</p>
          </div>
          <div className="grid grid-cols-2 gap-3 mb-6">
            {[
              { label: 'Time Used', value: formatTime(45 * 60 - timeLeft) },
              { label: 'Accuracy', value: `${scorePercent}%` },
              { label: 'Questions', value: `${questions.length}`, },
              { label: 'Score', value: correct >= 4 ? 'Pass ✓' : 'Retry ↩' },
            ].map(stat => (
              <div key={stat.label} className="bg-[#0F172A] rounded-xl p-3">
                <p className="text-slate-500 text-xs mb-0.5">{stat.label}</p>
                <p className="text-white font-semibold text-sm">{stat.value}</p>
              </div>
            ))}
          </div>
          <button
            onClick={() => navigate('/')}
            className="w-full py-3 bg-[#1D4ED8] text-white rounded-xl font-semibold hover:bg-[#1E40AF] transition-colors"
          >
            Back to Dashboard
          </button>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0F172A] flex flex-col relative">
      {/* Fixed Header */}
      <div className="fixed top-0 left-0 right-0 z-40 bg-[#1E293B] border-b border-[#334155] shadow-xl">
        <div className="flex items-center justify-between px-6 py-3">
          {/* Timer */}
          <div className={`flex items-center gap-2 px-4 py-2 rounded-xl font-mono font-bold text-lg ${isUrgent ? 'bg-red-900/40 text-red-400 animate-pulse' : 'bg-[#0F172A] text-[#60A5FA]'}`}>
            <Clock size={18} className={isUrgent ? 'text-red-400' : 'text-[#60A5FA]'} />
            {formatTime(timeLeft)}
          </div>

          {/* Section Title */}
          <div className="flex flex-col items-center">
            <p className="text-slate-500 text-[10px] uppercase tracking-widest">Section</p>
            <p className="text-white font-semibold text-sm">Reading Comprehension</p>
            <div className="flex items-center gap-1 mt-0.5">
              {questions.map((_, i) => (
                <div
                  key={i}
                  className={`h-1.5 w-4 rounded-full transition-colors ${answers[i + 1] !== undefined ? 'bg-[#22C55E]' : 'bg-[#334155]'}`}
                />
              ))}
            </div>
          </div>

          {/* Submit */}
          <button
            onClick={() => setSubmitted(true)}
            className="flex items-center gap-2 px-4 py-2 bg-[#1D4ED8] text-white rounded-xl text-sm font-semibold hover:bg-[#1E40AF] transition-colors shadow-lg shadow-blue-900/40"
          >
            Submit
          </button>
        </div>

        {/* Progress bar */}
        <div className="h-1 bg-[#0F172A]">
          <motion.div
            className="h-full bg-gradient-to-r from-[#1D4ED8] to-[#60A5FA]"
            animate={{ width: `${(answeredCount / questions.length) * 100}%` }}
            transition={{ duration: 0.3 }}
          />
        </div>
      </div>

      {/* Webcam Overlay */}
      <div className="fixed top-20 right-4 z-50">
        <div className="bg-[#1E293B] rounded-xl border border-[#334155] overflow-hidden shadow-xl" style={{ width: 110 }}>
          <div className="bg-[#0F172A] flex items-center justify-center" style={{ height: 80 }}>
            <Video size={28} className="text-slate-600" />
          </div>
          <div className="flex items-center gap-1 px-2 py-1">
            <div className="w-1.5 h-1.5 bg-green-400 rounded-full animate-pulse" />
            <span className="text-green-400 text-[9px] font-medium">AI Monitoring</span>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex gap-0 pt-20" style={{ height: 'calc(100vh - 64px)', overflow: 'hidden' }}>
        {/* Left: Passage (60%) */}
        <div className="w-[60%] h-full overflow-y-auto border-r border-[#334155]">
          <div className="p-6">
            <div className="mb-4">
              <div className="flex items-center gap-2 mb-3">
                <div className="w-1 h-5 bg-[#1D4ED8] rounded-full" />
                <h3 className="text-white font-semibold">Reading Passage</h3>
                <span className="ml-auto text-slate-500 text-xs bg-[#1E293B] px-2 py-0.5 rounded-full">Tokyo</span>
              </div>
              <p
                className="text-slate-300 leading-relaxed text-sm"
                style={{ whiteSpace: 'pre-line', fontFamily: "'Noto Sans JP', sans-serif" }}
              >
                {passage}
              </p>
            </div>

            {/* Vocab highlights */}
            <div className="mt-6 bg-[#1E293B] rounded-xl p-4 border border-[#334155]">
              <p className="text-slate-400 text-xs font-semibold uppercase tracking-wide mb-3">Key Vocabulary</p>
              <div className="flex flex-wrap gap-2">
                {['東京', '新幹線', '明治維新', '江戸', '将軍'].map(word => (
                  <span key={word} className="px-3 py-1 bg-[#1D4ED8]/20 text-[#60A5FA] rounded-full text-xs border border-[#1D4ED8]/30"
                    style={{ fontFamily: "'Noto Sans JP', sans-serif" }}>
                    {word}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Right: Questions (40%) */}
        <div className="w-[40%] h-full overflow-y-auto">
          <div className="p-5 space-y-4">
            <div className="flex items-center justify-between mb-1">
              <p className="text-white font-semibold text-sm">Questions</p>
              <span className="text-slate-500 text-xs">{answeredCount}/{questions.length} answered</span>
            </div>
            {questions.map((q) => (
              <div key={q.id} className="bg-[#1E293B] rounded-2xl p-4 border border-[#334155]">
                <p className="text-slate-200 text-sm mb-3 leading-relaxed">
                  <span className="text-[#60A5FA] font-bold mr-1.5">{q.id}.</span>
                  {q.text}
                </p>
                <div className="space-y-2">
                  {q.options.map((opt, oi) => {
                    const isSelected = answers[q.id] === oi;
                    return (
                      <button
                        key={oi}
                        onClick={() => setAnswers(prev => ({ ...prev, [q.id]: oi }))}
                        className={`w-full text-left px-3 py-2.5 rounded-xl text-sm transition-all border ${
                          isSelected
                            ? 'bg-[#1D4ED8]/30 border-[#1D4ED8] text-[#93C5FD] font-medium'
                            : 'border-[#334155] text-slate-400 hover:border-slate-500 hover:text-slate-300'
                        }`}
                      >
                        {opt}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Warning Modal */}
      <AnimatePresence>
        {showWarning && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex items-center justify-center bg-black/70 backdrop-blur-sm"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.85, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.85, y: 20 }}
              transition={{ type: 'spring', damping: 20 }}
              className="bg-[#1E293B] rounded-3xl p-8 max-w-xs w-full mx-4 border border-red-900/50 shadow-2xl shadow-red-900/20"
            >
              {/* Warning Icon */}
              <div className="flex items-center justify-center mb-4">
                <div className="w-16 h-16 rounded-full bg-red-900/40 border-2 border-red-500/40 flex items-center justify-center">
                  <AlertTriangle size={32} className="text-red-400" />
                </div>
              </div>

              <h3 className="text-white text-center font-bold mb-2 text-lg">Focus Warning!</h3>
              <p className="text-slate-300 text-center text-sm mb-2 leading-relaxed">
                Please look at the screen during the exam.
              </p>

              {/* Strike indicators */}
              <div className="flex items-center justify-center gap-2 mb-4">
                {[1, 2, 3].map(n => (
                  <div
                    key={n}
                    className={`w-8 h-2.5 rounded-full ${n <= warningCount ? 'bg-red-500' : 'bg-[#334155]'}`}
                  />
                ))}
              </div>
              <p className="text-red-400 text-center text-xs font-semibold mb-6">
                Strike {warningCount}/3 — 3 strikes = disqualification
              </p>

              <button
                onClick={() => setShowWarning(false)}
                className="w-full py-3 bg-[#1D4ED8] text-white rounded-xl font-semibold hover:bg-[#1E40AF] transition-colors flex items-center justify-center gap-2"
              >
                <X size={16} />
                Resume Test
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
