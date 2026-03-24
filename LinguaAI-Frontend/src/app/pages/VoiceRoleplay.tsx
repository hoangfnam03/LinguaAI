import { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router';
import { motion, AnimatePresence } from 'motion/react';
import {
  Hash, BookMarked, Layers, Headphones, FileText, Trophy,
  Home, Target, Mic, Shield, GraduationCap, ChevronRight,
  Flame, Zap, Award, Languages, RotateCcw, Volume2,
  MessageSquare, AlignLeft, Lightbulb, Sparkles, Loader2,
  RefreshCw, CheckCircle2, XCircle, Star, BookOpen,
  PhoneOff, Radio, ArrowLeftRight, SendHorizonal,
  ChevronDown, ChevronUp, Info, Clock, BarChart2,
  PenLine, Mic2, StopCircle, Play, Pause,
} from 'lucide-react';
import { getVoiceTurn } from '../services/mainScreensService';

// ─── Types ─────────────────────────────────────────────────────────────────────
type ActiveNav = 'kanji' | 'vocabulary' | 'grammar' | 'reading' | 'listening' | 'mock';
type MainTab = 'conversation' | 'summarization';
type ScenarioId = 'work' | 'school' | 'travel';
type AppState = 'idle' | 'ai-speaking' | 'user-speaking' | 'processing';
type Role = 'user' | 'ai';

interface TranscriptEntry {
  id: number;
  speaker: string;
  role: Role;
  jp: string;
  translation: string;
  grammarNote?: string;
}

interface Scenario {
  id: ScenarioId;
  emoji: string;
  label: string;
  jpLabel: string;
  color: string;
  bg: string;
  borderColor: string;
  description: string;
  aiName: string;
  aiRole: string;
  aiEmoji: string;
  userRole: string;
  openingLine: { jp: string; translation: string };
  sampleExchanges: TranscriptEntry[];
}

// ─── Data ──────────────────────────────────────────────────────────────────────
const SCENARIOS: Scenario[] = [
  {
    id: 'work',
    emoji: '🏢',
    label: 'Work / Office',
    jpLabel: '仕事・オフィス',
    color: '#1D4ED8',
    bg: '#EEF2FF',
    borderColor: '#C7D2FE',
    description: 'Practice business Japanese in a professional office setting',
    aiName: 'Tanaka-san',
    aiRole: 'Department Manager',
    aiEmoji: '👔',
    userRole: 'New Employee',
    openingLine: {
      jp: 'おはようございます。今日の会議の資料は準備できていますか？',
      translation: 'Good morning. Are the materials for today\'s meeting ready?',
    },
    sampleExchanges: [
      { id: 1, speaker: 'Tanaka-san', role: 'ai', jp: 'おはようございます。今日の会議の資料は準備できていますか？', translation: 'Good morning. Are the materials for today\'s meeting ready?', grammarNote: '〜できていますか = "Is ~ ready/done?" — polite inquiry about completion' },
      { id: 2, speaker: 'You', role: 'user', jp: 'はい、もう準備できています。ご確認いただけますか？', translation: 'Yes, they\'re already ready. Could you please check them?' },
      { id: 3, speaker: 'Tanaka-san', role: 'ai', jp: 'ありがとうございます。会議は午後二時から始まります。', translation: 'Thank you. The meeting starts at 2 PM.', grammarNote: '〜から始まります = "starts from ~" — use から for starting point of time' },
    ],
  },
  {
    id: 'school',
    emoji: '🏫',
    label: 'School',
    jpLabel: '学校・授業',
    color: '#059669',
    bg: '#ECFDF5',
    borderColor: '#6EE7B7',
    description: 'Navigate school life — talk to teachers and classmates',
    aiName: 'Yamamoto-sensei',
    aiRole: 'Japanese Teacher',
    aiEmoji: '👩‍🏫',
    userRole: 'Exchange Student',
    openingLine: {
      jp: 'こんにちは！今日の授業について質問はありますか？',
      translation: 'Hello! Do you have any questions about today\'s lesson?',
    },
    sampleExchanges: [
      { id: 1, speaker: 'Yamamoto-sensei', role: 'ai', jp: 'こんにちは！今日の授業について質問はありますか？', translation: 'Hello! Do you have any questions about today\'s lesson?', grammarNote: '〜について = "about / regarding ~" — very common in formal speech' },
      { id: 2, speaker: 'You', role: 'user', jp: 'はい、先生。この漢字の読み方を教えていただけますか？', translation: 'Yes, sensei. Could you teach me how to read this kanji?' },
      { id: 3, speaker: 'Yamamoto-sensei', role: 'ai', jp: 'もちろん！これは「自然」と読みます。「しぜん」ですよ。', translation: 'Of course! This is read as "shizen". It means nature.', grammarNote: '〜と読みます = "is read as ~" — use と for quoted reading/pronunciation' },
    ],
  },
  {
    id: 'travel',
    emoji: '✈️',
    label: 'Travel & Shopping',
    jpLabel: '旅行・買い物',
    color: '#D97706',
    bg: '#FFFBEB',
    borderColor: '#FCD34D',
    description: 'Shop, ask directions, and navigate travel situations in Japan',
    aiName: 'Mika',
    aiRole: 'Store Clerk',
    aiEmoji: '🛍️',
    userRole: 'Customer / Traveler',
    openingLine: {
      jp: 'いらっしゃいませ！何かお探しですか？',
      translation: 'Welcome! Are you looking for something?',
    },
    sampleExchanges: [
      { id: 1, speaker: 'Mika', role: 'ai', jp: 'いらっしゃいませ！何かお探しですか？', translation: 'Welcome! Are you looking for something?', grammarNote: 'いらっしゃいませ = formal greeting when customers enter a store' },
      { id: 2, speaker: 'You', role: 'user', jp: 'このシャツのLサイズはありますか？', translation: 'Do you have this shirt in size L?' },
      { id: 3, speaker: 'Mika', role: 'ai', jp: 'はい、こちらにございます。お試しになりますか？', translation: 'Yes, we have it here. Would you like to try it on?', grammarNote: 'ございます = very formal form of あります — used in customer service' },
    ],
  },
];

const SUMMARIZATION_CONTEXTS = [
  {
    id: 'weather',
    title: '天気ニュース',
    englishTitle: 'Weather News',
    emoji: '🌤️',
    level: 'N4',
    text: '今日の東京は晴れのち曇りで、最高気温は二十三度の予報です。午後から雨が降り始める可能性があるため、お出かけの際は傘をお持ちください。明日は全国的に天気が回復し、週末は気持ちの良い秋晴れが続くでしょう。',
    translation: 'Today\'s forecast for Tokyo is sunny then cloudy, with a high of 23°C. There is a possibility of rain starting in the afternoon, so please bring an umbrella when going out. Tomorrow, the weather will improve nationwide, and a pleasant autumn sky will continue throughout the weekend.',
    prompt: 'Summarize this weather forecast in 2–3 Japanese sentences.',
    sampleAnswer: '今日の東京は晴れのち曇りで、午後から雨が降るかもしれません。傘を持って出かけましょう。明日から週末にかけて天気は回復します。',
  },
  {
    id: 'culture',
    title: '日本の祭り',
    englishTitle: 'Japanese Festivals',
    emoji: '🎆',
    level: 'N3',
    text: '日本には様々な伝統的な祭りがあります。夏には「花火大会」が各地で開催され、多くの人が浴衣を着て楽しみます。秋には紅葉を楽しむ「紅葉狩り」という文化があり、山や公園が美しい赤や黄色に染まります。これらの祭りは日本の季節と深く結びついており、地域の文化を次世代に伝える大切な役割を果たしています。',
    translation: 'Japan has various traditional festivals. In summer, fireworks festivals are held throughout the country, and many people enjoy them wearing yukata. In autumn, there is a culture called "momijigari" (maple leaf viewing), where mountains and parks are dyed in beautiful reds and yellows. These festivals are deeply connected to Japan\'s seasons and play an important role in passing regional culture to the next generation.',
    prompt: 'In Japanese, write a 2-sentence summary of Japan\'s seasonal festivals.',
    sampleAnswer: '日本には夏の花火大会や秋の紅葉狩りなど、季節ごとに様々な伝統的な祭りがあります。これらの祭りは日本の文化を次世代に伝える大切な役割を果たしています。',
  },
  {
    id: 'tech',
    title: 'AI と教育',
    englishTitle: 'AI & Education',
    emoji: '🤖',
    level: 'N2',
    text: '近年、人工知能（AI）技術の発展により、教育分野での活用が急速に広がっています。AIを用いた学習アプリは、学習者一人ひとりの理解度に合わせてカスタマイズされたコンテンツを提供し、効率的な学習を可能にします。また、AIによる自動添削機能により、教師の負担軽減と学習者へのリアルタイムフィードバックが実現しています。専門家たちは、AIと人間の教師が補完し合う「ハイブリッド教育」こそが未来の教育の姿だと指摘しています。',
    translation: 'In recent years, with the development of artificial intelligence (AI) technology, its application in the field of education has been rapidly expanding. AI-powered learning apps provide customized content tailored to each learner\'s level, enabling efficient learning. AI-based automatic grading also reduces teacher workload and provides real-time feedback to learners. Experts point out that "hybrid education," where AI and human teachers complement each other, is the future of education.',
    prompt: 'Summarize this article about AI in education in 3 sentences in Japanese.',
    sampleAnswer: 'AI技術の発展により、教育分野での活用が急速に広がっています。AIアプリは学習者に合わせたコンテンツを提供し、自動添削でリアルタイムフィードバックも実現しています。専門家は、AIと人間の教師が協力する「ハイブリッド教育」が未来の姿だと述べています。',
  },
];

// ─── Feedback Data ─────────────────────────────────────────────────────────────
const FEEDBACK_REPORT = {
  overallScore: 78,
  breakdown: [
    { label: 'Grammar', score: 82, icon: '📝', color: '#1D4ED8' },
    { label: 'Vocabulary', score: 75, icon: '📚', color: '#7C3AED' },
    { label: 'Fluency', score: 71, icon: '🗣️', color: '#059669' },
    { label: 'Politeness', score: 85, icon: '🎌', color: '#D97706' },
  ],
  corrections: [
    { original: 'ご確認いただけますか', corrected: 'ご確認いただけますか？', note: 'Add question mark for clarity in writing' },
    { original: '準備できています', corrected: '準備ができています', note: 'が is naturally inserted in this pattern: 〜ができています' },
  ],
  goodPoints: [
    'Correct use of いただける form for polite requests',
    'Natural response timing and turn-taking',
    'Appropriate politeness level for the scenario',
  ],
  nextSuggestion: 'Try practice scenario: Asking for directions in Tokyo',
};

const NUM_BARS = 36;

// ─── Waveform ──────────────────────────────────────────────────────────────────
function WaveformBars({ state, color }: { state: AppState; color: string }) {
  const [bars, setBars] = useState<number[]>(Array(NUM_BARS).fill(4));

  useEffect(() => {
    if (state === 'idle') { setBars(Array(NUM_BARS).fill(4)); return; }
    const interval = setInterval(() => {
      setBars(Array(NUM_BARS).fill(0).map((_, i) => {
        if (state === 'ai-speaking') {
          const center = NUM_BARS / 2;
          const dist = Math.abs(i - center) / center;
          return Math.max(4, (1 - dist * 0.5) * 48 + (Math.random() - 0.5) * 28);
        }
        if (state === 'user-speaking') return Math.random() * 52 + 6;
        if (state === 'processing') return Math.sin((i / NUM_BARS) * Math.PI * 3 + Date.now() * 0.006) * 22 + 26;
        return 4;
      }));
    }, 75);
    return () => clearInterval(interval);
  }, [state]);

  const barColor = state === 'idle' ? '#CBD5E1' : color;

  return (
    <div className="flex items-center justify-center gap-[2.5px]" style={{ height: 72 }}>
      {bars.map((h, i) => (
        <motion.div
          key={i}
          animate={{ height: `${h}px` }}
          transition={{ duration: 0.07, ease: 'linear' }}
          className="rounded-full"
          style={{ width: 3.5, backgroundColor: barColor, opacity: state === 'idle' ? 0.25 : 0.85 }}
        />
      ))}
    </div>
  );
}

// ─── Left Sidebar ─────────────────────────────────────────────────────────────
function LeftSidebar({ active }: { active: ActiveNav }) {
  const navigate = useNavigate();
  const NAV = [
    { id: 'kanji' as ActiveNav, label: 'Kanji', jpLabel: '漢字', icon: Hash, count: 342, path: '/kanji-vocab' },
    { id: 'vocabulary' as ActiveNav, label: 'Vocabulary', jpLabel: '語彙', icon: BookMarked, count: 890, path: '' },
    { id: 'grammar' as ActiveNav, label: 'Grammar', jpLabel: '文法', icon: Layers, count: 84, path: '/grammar' },
    { id: 'reading' as ActiveNav, label: 'Reading', jpLabel: '読解', icon: FileText, count: 24, path: '/reading' },
    { id: 'listening' as ActiveNav, label: 'Listening', jpLabel: '聴解', icon: Headphones, count: 36, path: '/listening' },
    { id: 'mock' as ActiveNav, label: 'Mock Exams', jpLabel: '模擬試験', icon: Trophy, count: 8, path: '/proctored-exam' },
  ];
  const stats = [
    { label: 'Day Streak', value: '12', icon: Flame, color: '#F97316' },
    { label: 'XP Today', value: '340', icon: Zap, color: '#EAB308' },
    { label: 'Accuracy', value: '84%', icon: Award, color: '#059669' },
  ];
  return (
    <aside className="w-[220px] shrink-0 flex flex-col bg-white border-r border-gray-200 overflow-hidden" style={{ height: '100vh' }}>
      <div className="px-5 py-5 border-b border-gray-100">
        <button onClick={() => navigate('/')} className="flex items-center gap-2.5 w-full">
          <div className="w-8 h-8 bg-gradient-to-br from-[#1D4ED8] to-[#60A5FA] rounded-xl flex items-center justify-center shadow-sm">
            <GraduationCap size={16} className="text-white" />
          </div>
          <div className="text-left">
            <p className="font-bold text-gray-900 text-sm leading-tight">LinguaAI</p>
            <p className="text-gray-400 text-[10px]">JLPT N3 · 🇯🇵</p>
          </div>
        </button>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-4">
        <p className="text-gray-400 text-[10px] font-bold uppercase tracking-widest px-2 mb-3">Study Modules</p>
        <div className="space-y-1">
          {NAV.map(({ id, label, jpLabel, icon: Icon, count, path }) => {
            const isActive = active === id;
            return (
              <button key={id}
                onClick={() => path && navigate(path)}
                className={`group w-full flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all text-left ${isActive ? 'bg-[#EEF2FF] border border-[#C7D2FE] shadow-sm' : 'hover:bg-gray-50 border border-transparent'}`}>
                <div className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 transition-colors ${isActive ? 'bg-[#1D4ED8]' : 'bg-gray-100 group-hover:bg-gray-200'}`}>
                  <Icon size={14} className={isActive ? 'text-white' : 'text-gray-500'} />
                </div>
                <div className="flex-1 min-w-0">
                  <p className={`text-sm font-semibold leading-tight ${isActive ? 'text-[#1D4ED8]' : 'text-gray-700'}`}>{label}</p>
                  <p className="text-[10px] text-gray-400 truncate" style={{ fontFamily: "'Noto Sans JP', sans-serif" }}>{jpLabel}</p>
                </div>
                <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded-full shrink-0 ${isActive ? 'bg-[#1D4ED8] text-white' : 'bg-gray-100 text-gray-500'}`}>{count}</span>
              </button>
            );
          })}
        </div>

        <div className="mt-6">
          <p className="text-gray-400 text-[10px] font-bold uppercase tracking-widest px-2 mb-3">Quick Links</p>
          <div className="space-y-1">
            {[
              { label: 'Dashboard', icon: Home, path: '/' },
              { label: 'Practice Hub', icon: Target, path: '/practice-hub' },
              { label: 'Mock Test', icon: Shield, path: '/proctored-exam' },
              { label: 'Listening', icon: Headphones, path: '/listening' },
            ].map(({ label, icon: Icon, path }) => (
              <button key={label} onClick={() => navigate(path)}
                className="w-full flex items-center gap-3 px-3 py-2 rounded-xl hover:bg-gray-50 transition-colors text-left">
                <Icon size={13} className="text-gray-400 shrink-0" />
                <span className="text-gray-500 text-xs font-medium">{label}</span>
              </button>
            ))}
          </div>
        </div>
      </nav>

      <div className="px-3 py-3 border-t border-gray-100 bg-gray-50">
        <div className="grid grid-cols-3 gap-1.5">
          {stats.map(s => (
            <div key={s.label} className="bg-white rounded-xl p-2 text-center border border-gray-100 shadow-sm">
              <s.icon size={12} className="mx-auto mb-0.5" style={{ color: s.color }} />
              <p className="font-bold text-gray-800 text-xs">{s.value}</p>
              <p className="text-gray-400" style={{ fontSize: '9px' }}>{s.label}</p>
            </div>
          ))}
        </div>
        <div className="flex items-center gap-2 mt-3 px-1">
          <div className="w-7 h-7 rounded-full bg-gradient-to-br from-[#1D4ED8] to-[#60A5FA] flex items-center justify-center shadow-sm">
            <span className="text-white text-[10px] font-bold">SK</span>
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-gray-800 text-xs font-semibold truncate">Sarah K.</p>
            <p className="text-gray-400" style={{ fontSize: '9px' }}>JLPT N3 Learner</p>
          </div>
          <ChevronRight size={12} className="text-gray-400 shrink-0" />
        </div>
      </div>
    </aside>
  );
}

// ─── Scenario Card ─────────────────────────────────────────────────────────────
function ScenarioCard({ scenario, selected, onClick }: { scenario: Scenario; selected: boolean; onClick: () => void }) {
  return (
    <motion.button
      onClick={onClick}
      whileHover={{ y: -2, boxShadow: '0 8px 24px rgba(0,0,0,0.10)' }}
      whileTap={{ scale: 0.97 }}
      className={`flex-1 flex flex-col items-center gap-3 p-4 rounded-2xl border-2 transition-all text-center relative overflow-hidden ${selected ? 'border-current shadow-lg' : 'border-gray-200 bg-white hover:border-gray-300'}`}
      style={selected ? { borderColor: scenario.color, backgroundColor: scenario.bg } : {}}
    >
      {selected && (
        <motion.div
          layoutId="scenarioGlow"
          className="absolute inset-0 opacity-10 pointer-events-none"
          style={{ background: `radial-gradient(circle at center, ${scenario.color}, transparent 70%)` }}
        />
      )}
      <span className="text-3xl relative z-10">{scenario.emoji}</span>
      <div className="relative z-10">
        <p className={`text-sm font-bold leading-tight ${selected ? '' : 'text-gray-700'}`}
          style={selected ? { color: scenario.color } : {}}>
          {scenario.label}
        </p>
        <p className="text-[10px] text-gray-400 mt-0.5" style={{ fontFamily: "'Noto Sans JP', sans-serif" }}>
          {scenario.jpLabel}
        </p>
      </div>
      {selected && (
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          className="absolute top-2.5 right-2.5 w-4 h-4 rounded-full flex items-center justify-center"
          style={{ backgroundColor: scenario.color }}
        >
          <CheckCircle2 size={10} className="text-white" />
        </motion.div>
      )}
    </motion.button>
  );
}

// ─── Grammar Hint Panel ───────────────────────────────────────────────────────
function GrammarHintPanel({ scenario, onClose }: { scenario: Scenario; onClose: () => void }) {
  const hints = [
    { pattern: '〜いただけますか', meaning: 'Could you please ~?', example: 'ご確認いただけますか？', usage: 'Very polite request form using もらう→いただく' },
    { pattern: '〜ていただきます', meaning: 'I will humbly receive ~', example: '確認していただきます', usage: 'Humble expression for receiving an action from someone' },
    { pattern: '〜でございます', meaning: 'It is ~ (very formal)', example: 'こちらでございます', usage: 'Super-polite copula, used in formal/business contexts' },
    { pattern: 'よろしくお願いします', meaning: 'Please take care of this / Nice to meet you', example: 'よろしくお願いします', usage: 'Extremely versatile polite phrase for any request' },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 10 }}
      className="absolute bottom-full mb-3 left-0 right-0 bg-white border border-gray-200 rounded-2xl shadow-xl shadow-gray-200/60 z-50 overflow-hidden"
    >
      <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100 bg-amber-50">
        <div className="flex items-center gap-2">
          <Lightbulb size={14} className="text-amber-500" />
          <p className="text-amber-800 font-bold text-sm">Grammar Hints — {scenario.label}</p>
        </div>
        <button onClick={onClose} className="w-6 h-6 flex items-center justify-center rounded-full hover:bg-amber-100 transition-colors text-amber-600 text-sm">✕</button>
      </div>
      <div className="px-4 py-3 space-y-3 max-h-64 overflow-y-auto">
        {hints.map((h, i) => (
          <div key={i} className="flex gap-3">
            <div className="shrink-0 mt-0.5">
              <span className="text-[#1D4ED8] font-bold text-sm" style={{ fontFamily: "'Noto Sans JP', sans-serif" }}>{h.pattern}</span>
            </div>
            <div>
              <p className="text-gray-700 text-xs font-semibold">{h.meaning}</p>
              <p className="text-gray-400 text-[10px] mt-0.5 italic" style={{ fontFamily: "'Noto Sans JP', sans-serif" }}>{h.example}</p>
              <p className="text-gray-400 text-[10px] mt-0.5">{h.usage}</p>
            </div>
          </div>
        ))}
      </div>
    </motion.div>
  );
}

// ─── Feedback Modal ────────────────────────────────────────────────────────────
function FeedbackModal({ onClose, onRestart }: { onClose: () => void; onRestart: () => void }) {
  const score = FEEDBACK_REPORT.overallScore;
  const scoreColor = score >= 80 ? '#22C55E' : score >= 65 ? '#F59E0B' : '#EF4444';
  const verdict = score >= 80 ? 'Great job!' : score >= 65 ? 'Good effort!' : 'Keep practicing!';

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-6"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.92, y: 20 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.92, y: 20 }}
        onClick={e => e.stopPropagation()}
        className="bg-white rounded-3xl shadow-2xl w-full max-w-lg overflow-hidden"
      >
        {/* Header */}
        <div className="px-6 pt-6 pb-5 text-center"
          style={{ background: `linear-gradient(135deg, #EEF2FF, #F0FDF4)` }}>
          <div className="w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-3 border-4 border-white shadow-lg"
            style={{ background: `conic-gradient(${scoreColor} ${score}%, #E5E7EB ${score}%)` }}>
            <div className="w-14 h-14 bg-white rounded-full flex items-center justify-center">
              <span className="font-bold text-xl" style={{ color: scoreColor }}>{score}</span>
            </div>
          </div>
          <p className="font-bold text-gray-900 text-lg">{verdict}</p>
          <p className="text-gray-500 text-sm mt-1">Session complete — AI Feedback Report</p>
        </div>

        <div className="px-6 py-5 space-y-5 max-h-[60vh] overflow-y-auto">
          {/* Score breakdown */}
          <div>
            <p className="text-gray-500 text-[11px] font-bold uppercase tracking-wide mb-3">Score Breakdown</p>
            <div className="grid grid-cols-2 gap-2.5">
              {FEEDBACK_REPORT.breakdown.map(b => (
                <div key={b.label} className="p-3 bg-gray-50 border border-gray-100 rounded-2xl">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-gray-600 text-xs font-semibold flex items-center gap-1.5">
                      <span>{b.icon}</span>{b.label}
                    </span>
                    <span className="font-bold text-sm" style={{ color: b.color }}>{b.score}%</span>
                  </div>
                  <div className="h-1.5 bg-gray-200 rounded-full overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${b.score}%` }}
                      transition={{ duration: 0.6, delay: 0.2 }}
                      className="h-full rounded-full"
                      style={{ backgroundColor: b.color }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Corrections */}
          <div>
            <p className="text-gray-500 text-[11px] font-bold uppercase tracking-wide mb-3">Grammar Corrections</p>
            <div className="space-y-2">
              {FEEDBACK_REPORT.corrections.map((c, i) => (
                <div key={i} className="p-3 bg-red-50 border border-red-100 rounded-xl">
                  <div className="flex items-center gap-2 mb-1">
                    <XCircle size={12} className="text-red-400 shrink-0" />
                    <span className="line-through text-red-500 text-xs" style={{ fontFamily: "'Noto Sans JP', sans-serif" }}>{c.original}</span>
                    <span className="text-gray-400 text-xs">→</span>
                    <span className="text-green-700 font-semibold text-xs" style={{ fontFamily: "'Noto Sans JP', sans-serif" }}>{c.corrected}</span>
                  </div>
                  <p className="text-gray-500 text-[10px] ml-5">{c.note}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Good points */}
          <div>
            <p className="text-gray-500 text-[11px] font-bold uppercase tracking-wide mb-3">What You Did Well ✓</p>
            <ul className="space-y-2">
              {FEEDBACK_REPORT.goodPoints.map((p, i) => (
                <li key={i} className="flex items-start gap-2">
                  <CheckCircle2 size={13} className="text-green-500 shrink-0 mt-0.5" />
                  <span className="text-gray-600 text-xs">{p}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Next suggestion */}
          <div className="p-3.5 bg-blue-50 border border-blue-100 rounded-2xl flex items-center gap-3">
            <Sparkles size={16} className="text-[#1D4ED8] shrink-0" />
            <div>
              <p className="text-[#1D4ED8] text-xs font-bold">Next Recommendation</p>
              <p className="text-blue-600 text-[11px] mt-0.5">{FEEDBACK_REPORT.nextSuggestion}</p>
            </div>
          </div>
        </div>

        {/* Footer buttons */}
        <div className="px-6 pb-6 flex gap-3">
          <button onClick={onClose}
            className="flex-1 py-3 rounded-2xl font-bold text-sm text-gray-600 bg-gray-100 hover:bg-gray-200 transition-colors">
            Close
          </button>
          <motion.button
            onClick={onRestart}
            whileTap={{ scale: 0.97 }}
            className="flex-1 py-3 rounded-2xl font-bold text-sm text-white transition-all"
            style={{ background: 'linear-gradient(135deg,#1D4ED8,#4F46E5)', boxShadow: '0 4px 16px rgba(29,78,216,0.25)' }}>
            Try Again 🔄
          </motion.button>
        </div>
      </motion.div>
    </motion.div>
  );
}

// ─── Summarization Question Item ───────────────────────────────────────────────
function SummarizationItem({ ctx }: { ctx: typeof SUMMARIZATION_CONTEXTS[0] }) {
  const [showTranslation, setShowTranslation] = useState(false);
  const [writtenSummary, setWrittenSummary] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [recording, setRecording] = useState(false);
  const [showSample, setShowSample] = useState(false);
  const [voiceRecorded, setVoiceRecorded] = useState(false);
  const timerRef = useRef<number | null>(null);

  function handleRecord() {
    if (recording) {
      setRecording(false);
      setVoiceRecorded(true);
      if (timerRef.current) clearTimeout(timerRef.current);
    } else {
      setRecording(true);
      setVoiceRecorded(false);
      timerRef.current = window.setTimeout(() => { setRecording(false); setVoiceRecorded(true); }, 4000);
    }
  }

  useEffect(() => () => { if (timerRef.current) clearTimeout(timerRef.current); }, []);

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white border border-gray-200 rounded-2xl overflow-hidden shadow-sm"
    >
      {/* Header */}
      <div className="flex items-center gap-3 px-5 py-4 border-b border-gray-100"
        style={{ background: `linear-gradient(135deg, ${ctx.level === 'N2' ? '#F5F3FF' : ctx.level === 'N3' ? '#ECFDF5' : '#FFFBEB'}, white)` }}>
        <span className="text-3xl">{ctx.emoji}</span>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-0.5">
            <p className="font-bold text-gray-900 text-sm" style={{ fontFamily: "'Noto Sans JP', sans-serif" }}>{ctx.title}</p>
            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full"
              style={{ backgroundColor: ctx.level === 'N2' ? '#F5F3FF' : ctx.level === 'N3' ? '#ECFDF5' : '#FFFBEB', color: ctx.level === 'N2' ? '#7C3AED' : ctx.level === 'N3' ? '#059669' : '#D97706', border: '1px solid currentColor' }}>
              {ctx.level}
            </span>
          </div>
          <p className="text-gray-500 text-[11px]">{ctx.englishTitle}</p>
        </div>
      </div>

      <div className="px-5 py-4 space-y-4">
        {/* Context text */}
        <div className="p-4 bg-gray-50 border border-gray-100 rounded-2xl">
          <div className="flex items-center justify-between mb-2">
            <p className="text-gray-500 text-[10px] font-bold uppercase tracking-wide flex items-center gap-1.5">
              <BookOpen size={11} /> Source Text (読んでください)
            </p>
            <button onClick={() => setShowTranslation(t => !t)}
              className={`flex items-center gap-1 text-[10px] font-bold px-2 py-1 rounded-lg transition-colors ${showTranslation ? 'bg-blue-100 text-[#1D4ED8]' : 'bg-gray-200 text-gray-500 hover:bg-gray-300'}`}>
              <Languages size={10} /> {showTranslation ? 'Hide EN' : 'Show EN'}
            </button>
          </div>
          <p className="text-gray-800 text-sm leading-relaxed" style={{ fontFamily: "'Noto Sans JP', sans-serif" }}>
            {ctx.text}
          </p>
          <AnimatePresence>
            {showTranslation && (
              <motion.p
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="text-gray-400 text-[11px] mt-3 pt-3 border-t border-gray-200 italic leading-relaxed overflow-hidden"
              >
                {ctx.translation}
              </motion.p>
            )}
          </AnimatePresence>
        </div>

        {/* Prompt */}
        <div className="flex items-start gap-2 px-1">
          <Info size={13} className="text-[#1D4ED8] shrink-0 mt-0.5" />
          <p className="text-[#1D4ED8] text-xs font-semibold">{ctx.prompt}</p>
        </div>

        {/* Written summary */}
        <div>
          <label className="flex items-center gap-1.5 mb-2">
            <PenLine size={12} className="text-gray-400" />
            <span className="text-gray-500 text-[11px] font-bold uppercase tracking-wide">Written Summary (書き要約)</span>
          </label>
          <textarea
            value={writtenSummary}
            onChange={e => setWrittenSummary(e.target.value)}
            disabled={submitted}
            placeholder="ここに要約を書いてください…"
            className={`w-full h-28 px-4 py-3 rounded-2xl border-2 resize-none text-sm outline-none transition-all placeholder:text-gray-300 ${submitted ? 'bg-gray-50 border-gray-100 text-gray-600 cursor-not-allowed' : 'border-gray-200 focus:border-[#1D4ED8] focus:shadow-sm bg-white text-gray-900'}`}
            style={{ fontFamily: "'Noto Sans JP', sans-serif" }}
          />
          <div className="flex justify-end mt-1">
            <span className="text-gray-400 text-[10px] font-mono">{writtenSummary.length} chars</span>
          </div>
        </div>

        {/* Voice record */}
        <div className="flex items-center gap-3 p-3.5 bg-gray-50 border border-gray-100 rounded-2xl">
          <motion.button
            onClick={handleRecord}
            animate={recording ? { boxShadow: ['0 0 0 0 rgba(239,68,68,0.3)', '0 0 0 12px rgba(239,68,68,0)', '0 0 0 0 rgba(239,68,68,0)'] } : {}}
            transition={{ repeat: Infinity, duration: 1 }}
            className={`w-11 h-11 rounded-2xl flex items-center justify-center transition-all shrink-0 ${recording ? 'bg-red-500' : 'bg-gradient-to-br from-rose-500 to-pink-600 hover:shadow-lg'}`}
            style={{ boxShadow: recording ? '0 0 18px rgba(239,68,68,0.4)' : '0 4px 14px rgba(239,68,68,0.2)' }}>
            {recording ? <StopCircle size={18} className="text-white" /> : <Mic2 size={18} className="text-white" />}
          </motion.button>
          <div className="flex-1 min-w-0">
            <p className={`text-sm font-bold ${recording ? 'text-red-500' : voiceRecorded ? 'text-green-600' : 'text-gray-700'}`}>
              {recording ? '● Recording your summary…' : voiceRecorded ? '✓ Voice summary recorded' : 'Record Voice Summary (音読)'}
            </p>
            <p className="text-gray-400 text-[10px] mt-0.5">
              {recording ? 'Speak your summary aloud in Japanese' : 'Tap to start spoken summarization practice'}
            </p>
          </div>
          {recording && (
            <div className="flex items-center gap-0.5 shrink-0">
              {[10, 18, 14, 22, 12, 20, 16].map((h, i) => (
                <motion.div key={i}
                  animate={{ height: [`${h * 0.4}px`, `${h}px`, `${h * 0.6}px`] }}
                  transition={{ repeat: Infinity, duration: 0.6, delay: i * 0.07 }}
                  className="w-1 rounded-full bg-red-400"
                />
              ))}
            </div>
          )}
        </div>

        {/* Actions */}
        <div className="flex gap-2">
          {!submitted ? (
            <motion.button
              onClick={() => writtenSummary.trim() && setSubmitted(true)}
              whileTap={{ scale: 0.97 }}
              disabled={!writtenSummary.trim()}
              className="flex-1 py-3 rounded-2xl font-bold text-sm text-white disabled:opacity-40 disabled:cursor-not-allowed"
              style={{ background: 'linear-gradient(135deg,#1D4ED8,#4F46E5)', boxShadow: '0 4px 14px rgba(29,78,216,0.2)' }}>
              Submit Summary →
            </motion.button>
          ) : (
            <button onClick={() => { setSubmitted(false); setWrittenSummary(''); setShowSample(false); }}
              className="flex items-center gap-1.5 px-4 py-3 rounded-2xl font-bold text-sm text-gray-600 bg-gray-100 hover:bg-gray-200 transition-colors">
              <RotateCcw size={13} /> Retry
            </button>
          )}
          {(submitted || voiceRecorded) && (
            <motion.button
              initial={{ opacity: 0, x: 8 }}
              animate={{ opacity: 1, x: 0 }}
              onClick={() => setShowSample(s => !s)}
              className={`flex items-center gap-1.5 px-4 py-3 rounded-2xl font-bold text-sm transition-colors ${showSample ? 'bg-green-100 text-green-700' : 'bg-green-50 text-green-600 hover:bg-green-100'}`}>
              <Sparkles size={13} /> {showSample ? 'Hide' : 'Sample Answer'}
            </motion.button>
          )}
        </div>

        {/* Sample answer */}
        <AnimatePresence>
          {showSample && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="overflow-hidden"
            >
              <div className="p-4 bg-green-50 border border-green-200 rounded-2xl">
                <p className="text-green-700 text-[10px] font-bold uppercase mb-2 flex items-center gap-1.5">
                  <CheckCircle2 size={11} /> Sample Answer
                </p>
                <p className="text-green-900 text-sm leading-relaxed" style={{ fontFamily: "'Noto Sans JP', sans-serif" }}>
                  {ctx.sampleAnswer}
                </p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// MAIN COMPONENT
// ═══════════════════════════════════════════════════════════════════════════════
export function VoiceRoleplay() {
  // ── Tab ───────────────────────────────────────────────────────────────────────
  const [mainTab, setMainTab] = useState<MainTab>('conversation');

  // ── Scenario ─────────────────────────────────────────────────────────────────
  const [selectedScenarioId, setSelectedScenarioId] = useState<ScenarioId>('travel');
  const scenario = SCENARIOS.find(s => s.id === selectedScenarioId)!;

  // ── Roles ─────────────────────────────────────────────────────────────────────
  const [rolesSwapped, setRolesSwapped] = useState(false);
  const aiRole = rolesSwapped ? scenario.userRole : `${scenario.aiName} (${scenario.aiRole})`;
  const userRole = rolesSwapped ? `${scenario.aiName} (${scenario.aiRole})` : scenario.userRole;

  // ── App state ─────────────────────────────────────────────────────────────────
  const [appState, setAppState] = useState<AppState>('ai-speaking');
  const [isHolding, setIsHolding] = useState(false);
  const holdTimerRef = useRef<number | null>(null);

  // ── Transcript ────────────────────────────────────────────────────────────────
  const [transcript, setTranscript] = useState<TranscriptEntry[]>(scenario.sampleExchanges.slice(0, 1));
  const transcriptRef = useRef<HTMLDivElement>(null);

  // ── UI flags ──────────────────────────────────────────────────────────────────
  const [showGrammarHint, setShowGrammarHint] = useState(false);
  const [showTranslation, setShowTranslation] = useState(true);
  const [showFeedback, setShowFeedback] = useState(false);
  const [sessionEnded, setSessionEnded] = useState(false);
  const [sessionDuration, setSessionDuration] = useState(0);
  const sessionTimerRef = useRef<number | null>(null);

  // Auto scroll transcript
  useEffect(() => {
    transcriptRef.current?.scrollTo({ top: transcriptRef.current.scrollHeight, behavior: 'smooth' });
  }, [transcript]);

  // Session timer
  useEffect(() => {
    if (!sessionEnded) {
      sessionTimerRef.current = window.setInterval(() => setSessionDuration(s => s + 1), 1000);
    }
    return () => { if (sessionTimerRef.current) clearInterval(sessionTimerRef.current); };
  }, [sessionEnded]);

  // Opening AI line
  useEffect(() => {
    const t = setTimeout(() => setAppState('idle'), 2500);
    return () => clearTimeout(t);
  }, []);

  // Reset on scenario change
  function handleScenarioChange(id: ScenarioId) {
    setSelectedScenarioId(id);
    setTranscript(SCENARIOS.find(s => s.id === id)!.sampleExchanges.slice(0, 1));
    setAppState('ai-speaking');
    setSessionEnded(false);
    setRolesSwapped(false);
    setTimeout(() => setAppState('idle'), 2500);
  }

  function handleHoldStart() {
    if (appState !== 'idle' || sessionEnded) return;
    setIsHolding(true);
    setAppState('user-speaking');
    setShowGrammarHint(false);
  }

  function handleHoldEnd() {
    if (!isHolding) return;
    setIsHolding(false);
    setAppState('processing');

    holdTimerRef.current = window.setTimeout(async () => {
      // Simulate user response
      const userLines = [
        { jp: 'はい、よろしくお願いします。', translation: 'Yes, please take care of it.' },
        { jp: 'すみません、もう一度言っていただけますか？', translation: 'Excuse me, could you please say that again?' },
        { jp: 'ありがとうございます！とても助かります。', translation: 'Thank you very much! That\'s a great help.' },
      ];
      const userLine = userLines[transcript.length % userLines.length];
      const aiLines = [
        { jp: 'かしこまりました。何かご不明な点があればお知らせください。', translation: 'Understood. Please let me know if you have any questions.' },
        { jp: 'もちろんです。ゆっくり説明しますね。', translation: 'Of course. I\'ll explain slowly.' },
        { jp: 'お役に立てて光栄です！他にご質問はありますか？', translation: 'I\'m honored to help! Do you have any other questions?' },
      ];
      const aiLine = aiLines[transcript.length % aiLines.length];

      const turn = await getVoiceTurn(
        {
          userLine,
          aiLine: {
            ...aiLine,
            grammarNote: transcript.length % 2 === 0 ? 'かしこまりました = ultra-formal "understood", used in customer service' : undefined,
          },
        },
        {
          scenarioId: selectedScenarioId,
          transcriptLength: transcript.length,
        },
      );

      setTranscript(prev => [
        ...prev,
        { id: prev.length + 1, speaker: 'You', role: 'user', ...turn.userLine },
      ]);
      setAppState('ai-speaking');

      window.setTimeout(() => {
        setTranscript(prev => [
          ...prev,
          {
            id: prev.length + 1,
            speaker: scenario.aiName,
            role: 'ai',
            jp: turn.aiLine.jp,
            translation: turn.aiLine.translation,
            grammarNote: turn.aiLine.grammarNote,
          },
        ]);
        window.setTimeout(() => setAppState('idle'), 2000);
      }, 900);
    }, 700);
  }

  function handleEndSession() {
    setSessionEnded(true);
    setAppState('idle');
    setShowFeedback(true);
    if (sessionTimerRef.current) clearInterval(sessionTimerRef.current);
  }

  function handleRestart() {
    setShowFeedback(false);
    handleScenarioChange(selectedScenarioId);
    setSessionDuration(0);
  }

  const fmt = (s: number) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;

  const stateLabel: Record<AppState, string> = {
    idle: sessionEnded ? 'Session ended' : 'Hold mic to speak…',
    'ai-speaking': `${scenario.aiName} is speaking…`,
    'user-speaking': '🎙️ Listening — speak now…',
    processing: 'Processing your response…',
  };

  const stateColor: Record<AppState, string> = {
    idle: '#94A3B8',
    'ai-speaking': scenario.color,
    'user-speaking': '#DC2626',
    processing: '#7C3AED',
  };

  const waveColor = stateColor[appState];

  return (
    <div className="flex h-screen overflow-hidden bg-[#F8FAFC]" style={{ fontFamily: "'Inter', 'Noto Sans JP', sans-serif" }}>
      {/* Left Sidebar */}
      <LeftSidebar active="mock" />

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">

        {/* ── Page Header ─────────────────────────────────────────────────────── */}
        <div className="bg-white border-b border-gray-200 px-7 py-4 shrink-0">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="font-bold text-gray-900 text-lg flex items-center gap-2.5">
                <div className="w-8 h-8 bg-gradient-to-br from-rose-500 to-pink-600 rounded-xl flex items-center justify-center shadow-sm">
                  <Mic size={16} className="text-white" />
                </div>
                Speaking & AI Roleplay
              </h1>
              <p className="text-gray-400 text-xs mt-0.5 ml-10">スピーキング・AIロールプレイ</p>
            </div>
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-1.5 px-3 py-1.5 bg-green-50 border border-green-200 rounded-xl">
                <div className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse" />
                <span className="text-green-700 text-xs font-bold">AI Live</span>
              </div>
              <div className="flex items-center gap-1.5 px-3 py-1.5 bg-gray-100 rounded-xl">
                <Clock size={12} className="text-gray-500" />
                <span className="text-gray-600 text-xs font-mono font-bold">{fmt(sessionDuration)}</span>
              </div>
              <span className="px-3 py-1.5 bg-[#EEF2FF] border border-[#C7D2FE] text-[#1D4ED8] text-xs font-bold rounded-xl">🇯🇵 JLPT N3</span>
            </div>
          </div>

          {/* Main Tabs */}
          <div className="flex gap-2 mt-4">
            {([
              { id: 'conversation' as MainTab, label: '🗣️ AI Conversation', jpLabel: 'AI会話' },
              { id: 'summarization' as MainTab, label: '📝 Scenario Summarization', jpLabel: '要約練習' },
            ]).map(tab => (
              <button
                key={tab.id}
                onClick={() => setMainTab(tab.id)}
                className={`flex items-center gap-2 px-5 py-2.5 rounded-2xl font-bold text-sm transition-all border-2 ${mainTab === tab.id ? 'border-[#1D4ED8] bg-[#EEF2FF] text-[#1D4ED8]' : 'border-transparent bg-gray-100 text-gray-500 hover:bg-gray-200'}`}>
                {tab.label}
                <span className="text-[10px] opacity-60" style={{ fontFamily: "'Noto Sans JP', sans-serif" }}>{tab.jpLabel}</span>
              </button>
            ))}
          </div>
        </div>

        {/* ── Tab Content ─────────────────────────────────────────────────────── */}
        <div className="flex-1 overflow-hidden">
          <AnimatePresence mode="wait">

            {/* ─── AI Conversation Tab ──────────────────────────────────────────── */}
            {mainTab === 'conversation' && (
              <motion.div
                key="conversation"
                initial={{ opacity: 0, x: -8 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -8 }}
                className="h-full flex overflow-hidden"
              >
                {/* Left: Scenario + Voice Interface */}
                <div className="flex-1 flex flex-col overflow-hidden border-r border-gray-100">

                  {/* Scenario Selection */}
                  <div className="px-6 py-4 border-b border-gray-100 bg-white shrink-0">
                    <p className="text-gray-400 text-[10px] font-bold uppercase tracking-widest mb-3">Choose Scenario / シナリオ選択</p>
                    <div className="flex gap-3">
                      {SCENARIOS.map(s => (
                        <ScenarioCard
                          key={s.id}
                          scenario={s}
                          selected={selectedScenarioId === s.id}
                          onClick={() => handleScenarioChange(s.id)}
                        />
                      ))}
                    </div>
                  </div>

                  {/* Roles bar */}
                  <div className="px-6 py-3 bg-white border-b border-gray-100 shrink-0">
                    <div className="flex items-center gap-4">
                      {/* AI role */}
                      <div className="flex items-center gap-2.5 flex-1">
                        <div className="w-9 h-9 rounded-2xl flex items-center justify-center text-xl border-2 shadow-sm"
                          style={{ backgroundColor: scenario.bg, borderColor: scenario.borderColor }}>
                          {scenario.aiEmoji}
                        </div>
                        <div>
                          <p className="text-[10px] text-gray-400 uppercase font-bold tracking-wide">AI Persona</p>
                          <p className="text-gray-800 text-sm font-bold leading-tight">{aiRole}</p>
                        </div>
                      </div>

                      {/* Switch roles button */}
                      <motion.button
                        onClick={() => setRolesSwapped(r => !r)}
                        whileTap={{ rotate: 180, scale: 0.9 }}
                        transition={{ duration: 0.3 }}
                        className="w-9 h-9 rounded-2xl flex items-center justify-center bg-gray-100 hover:bg-gray-200 transition-colors shrink-0 border border-gray-200"
                        title="Switch Roles">
                        <ArrowLeftRight size={15} className="text-gray-500" />
                      </motion.button>

                      {/* User role */}
                      <div className="flex items-center gap-2.5 flex-1 justify-end text-right">
                        <div>
                          <p className="text-[10px] text-gray-400 uppercase font-bold tracking-wide">You</p>
                          <p className="text-gray-800 text-sm font-bold leading-tight">{userRole}</p>
                        </div>
                        <div className="w-9 h-9 rounded-2xl bg-gradient-to-br from-[#1D4ED8] to-[#60A5FA] flex items-center justify-center shadow-sm border-2 border-blue-200">
                          <span className="text-white text-sm font-bold">SK</span>
                        </div>
                      </div>
                    </div>
                    {rolesSwapped && (
                      <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                        className="text-center text-amber-600 text-[10px] font-bold mt-2 bg-amber-50 py-1 rounded-lg border border-amber-100">
                        ⚠ Roles switched — you are now playing {scenario.aiName}
                      </motion.p>
                    )}
                  </div>

                  {/* Voice Interface */}
                  <div className="flex-1 flex flex-col px-6 py-5 overflow-hidden">
                    {/* Waveform + Status */}
                    <div className="flex flex-col items-center py-6 bg-gradient-to-b from-gray-50 to-white rounded-3xl border border-gray-100 shadow-sm mb-4 shrink-0">
                      {/* AI avatar indicator */}
                      <AnimatePresence>
                        {appState === 'ai-speaking' && (
                          <motion.div
                            initial={{ opacity: 0, scale: 0.8 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.8 }}
                            className="mb-3 flex items-center gap-2 px-3 py-1.5 rounded-full border"
                            style={{ backgroundColor: scenario.bg, borderColor: scenario.borderColor }}>
                            <span className="text-base">{scenario.aiEmoji}</span>
                            <span className="text-xs font-bold" style={{ color: scenario.color }}>{scenario.aiName} is speaking…</span>
                            <motion.div
                              animate={{ opacity: [1, 0.3, 1] }}
                              transition={{ repeat: Infinity, duration: 0.8 }}
                              className="w-1.5 h-1.5 rounded-full"
                              style={{ backgroundColor: scenario.color }}
                            />
                          </motion.div>
                        )}
                      </AnimatePresence>

                      <WaveformBars state={appState} color={waveColor} />

                      <AnimatePresence mode="wait">
                        <motion.p
                          key={appState}
                          initial={{ opacity: 0, y: 4 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -4 }}
                          className="text-sm font-semibold mt-3"
                          style={{ color: stateColor[appState] }}>
                          {stateLabel[appState]}
                        </motion.p>
                      </AnimatePresence>

                      {appState === 'processing' && (
                        <div className="flex items-center gap-2 mt-2">
                          <Loader2 size={12} className="text-violet-500 animate-spin" />
                          <span className="text-violet-500 text-[11px]">AI thinking…</span>
                        </div>
                      )}
                    </div>

                    {/* Bottom Controls */}
                    <div className="relative">
                      <AnimatePresence>
                        {showGrammarHint && (
                          <GrammarHintPanel scenario={scenario} onClose={() => setShowGrammarHint(false)} />
                        )}
                      </AnimatePresence>

                      <div className="flex items-center gap-3">
                        {/* Grammar Hint */}
                        <motion.button
                          onClick={() => setShowGrammarHint(g => !g)}
                          whileTap={{ scale: 0.95 }}
                          className={`flex items-center gap-2 px-4 py-3 rounded-2xl font-bold text-sm border-2 transition-all ${showGrammarHint ? 'bg-amber-50 border-amber-300 text-amber-700' : 'bg-white border-gray-200 text-gray-500 hover:border-gray-300'}`}>
                          <Lightbulb size={15} className={showGrammarHint ? 'text-amber-500' : 'text-gray-400'} />
                          Grammar Hint
                        </motion.button>

                        {/* Mic button — center, large */}
                        <motion.button
                          onPointerDown={handleHoldStart}
                          onPointerUp={handleHoldEnd}
                          onPointerLeave={handleHoldEnd}
                          disabled={appState !== 'idle' || sessionEnded}
                          whileTap={{ scale: 0.93 }}
                          animate={isHolding ? {
                            boxShadow: ['0 0 0 0 rgba(220,38,38,0.4)', '0 0 0 20px rgba(220,38,38,0)', '0 0 0 0 rgba(220,38,38,0)'],
                          } : {}}
                          transition={{ repeat: Infinity, duration: 1 }}
                          className={`flex-1 flex flex-col items-center gap-1.5 py-4 rounded-3xl font-bold text-base text-white transition-all disabled:opacity-40 disabled:cursor-not-allowed select-none`}
                          style={{
                            background: isHolding ? 'linear-gradient(135deg,#B91C1C,#DC2626)' : 'linear-gradient(135deg,#DC2626,#EF4444)',
                            boxShadow: isHolding ? '0 0 28px rgba(220,38,38,0.5)' : '0 6px 24px rgba(220,38,38,0.25)',
                          }}>
                          <Mic size={22} className="text-white" />
                          <span className="text-xs opacity-80">{isHolding ? 'Release to Send' : '🎙️ Hold to Speak'}</span>
                        </motion.button>

                        {/* End session */}
                        <motion.button
                          onClick={handleEndSession}
                          disabled={sessionEnded}
                          whileTap={{ scale: 0.95 }}
                          className="flex items-center gap-2 px-4 py-3 rounded-2xl font-bold text-sm border-2 border-gray-200 bg-white text-gray-500 hover:border-red-200 hover:text-red-500 hover:bg-red-50 transition-all disabled:opacity-40 disabled:cursor-not-allowed">
                          <PhoneOff size={15} />
                          End &amp; Feedback
                        </motion.button>
                      </div>

                      {/* Translation toggle */}
                      <div className="flex justify-center mt-3">
                        <button onClick={() => setShowTranslation(t => !t)}
                          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-[11px] font-bold border transition-all ${showTranslation ? 'bg-blue-50 border-blue-200 text-blue-600' : 'bg-gray-100 border-gray-200 text-gray-400 hover:border-gray-300'}`}>
                          <Languages size={11} /> {showTranslation ? 'Hide Translations' : 'Show Translations'}
                        </button>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Right: Transcript */}
                <div className="w-[360px] shrink-0 flex flex-col overflow-hidden bg-white">
                  <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100 shrink-0">
                    <div className="flex items-center gap-2">
                      <MessageSquare size={14} className="text-gray-400" />
                      <p className="text-gray-700 font-bold text-sm">Live Transcript</p>
                      <span className="text-[10px] bg-gray-100 text-gray-500 font-bold px-2 py-0.5 rounded-full">{transcript.length} lines</span>
                    </div>
                    <button onClick={() => { setTranscript(scenario.sampleExchanges.slice(0, 1)); setAppState('ai-speaking'); setTimeout(() => setAppState('idle'), 2000); }}
                      className="flex items-center gap-1 text-gray-400 text-[11px] hover:text-gray-600 transition-colors">
                      <RotateCcw size={11} /> Clear
                    </button>
                  </div>

                  <div ref={transcriptRef} className="flex-1 overflow-y-auto px-4 py-3 space-y-3">
                    <AnimatePresence>
                      {transcript.map((entry) => (
                        <motion.div
                          key={entry.id}
                          initial={{ opacity: 0, y: 8, scale: 0.97 }}
                          animate={{ opacity: 1, y: 0, scale: 1 }}
                          className={`flex gap-2.5 ${entry.role === 'user' ? 'flex-row-reverse' : ''}`}
                        >
                          {/* Avatar */}
                          <div className={`w-8 h-8 rounded-2xl flex items-center justify-center text-base shrink-0 border-2 shadow-sm ${entry.role === 'ai' ? '' : 'bg-gradient-to-br from-[#1D4ED8] to-[#60A5FA] border-blue-200'}`}
                            style={entry.role === 'ai' ? { backgroundColor: scenario.bg, borderColor: scenario.borderColor } : {}}>
                            {entry.role === 'ai' ? scenario.aiEmoji : <span className="text-white text-[10px] font-bold">SK</span>}
                          </div>

                          <div className={`flex-1 ${entry.role === 'user' ? 'items-end' : 'items-start'} flex flex-col`}>
                            <p className="text-gray-400 text-[9px] font-bold uppercase mb-1 mx-1">{entry.speaker}</p>
                            <div className={`max-w-[90%] px-4 py-3 rounded-2xl shadow-sm ${entry.role === 'user' ? 'rounded-tr-sm text-white' : 'rounded-tl-sm bg-gray-50 border border-gray-100'}`}
                              style={entry.role === 'user' ? { background: 'linear-gradient(135deg,#1D4ED8,#4F46E5)' } : {}}>
                              <p className={`text-sm leading-relaxed ${entry.role === 'user' ? 'text-white' : 'text-gray-800'}`}
                                style={{ fontFamily: "'Noto Sans JP', sans-serif" }}>
                                {entry.jp}
                              </p>
                              {showTranslation && (
                                <p className={`text-[11px] mt-1.5 italic leading-snug ${entry.role === 'user' ? 'text-blue-200' : 'text-gray-400'}`}>
                                  {entry.translation}
                                </p>
                              )}
                            </div>
                            {/* Grammar note badge */}
                            {entry.grammarNote && (
                              <motion.div
                                initial={{ opacity: 0, y: 4 }}
                                animate={{ opacity: 1, y: 0 }}
                                className="flex items-start gap-1.5 mt-1.5 mx-1 px-3 py-2 bg-amber-50 border border-amber-100 rounded-xl max-w-[90%]"
                              >
                                <Lightbulb size={11} className="text-amber-500 shrink-0 mt-0.5" />
                                <p className="text-amber-700 text-[10px] leading-snug">{entry.grammarNote}</p>
                              </motion.div>
                            )}
                          </div>
                        </motion.div>
                      ))}
                    </AnimatePresence>

                    {/* Typing indicator */}
                    {appState === 'processing' && (
                      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex gap-2.5">
                        <div className="w-8 h-8 rounded-2xl flex items-center justify-center text-base border-2 shadow-sm"
                          style={{ backgroundColor: scenario.bg, borderColor: scenario.borderColor }}>
                          {scenario.aiEmoji}
                        </div>
                        <div className="px-4 py-3 bg-gray-50 border border-gray-100 rounded-2xl rounded-tl-sm flex items-center gap-1.5">
                          {[0, 0.2, 0.4].map((d, i) => (
                            <motion.div key={i}
                              animate={{ y: [0, -5, 0] }}
                              transition={{ repeat: Infinity, duration: 0.7, delay: d }}
                              className="w-2 h-2 bg-gray-400 rounded-full"
                            />
                          ))}
                        </div>
                      </motion.div>
                    )}
                  </div>

                  {/* Transcript footer stats */}
                  <div className="px-4 py-3 border-t border-gray-100 bg-gray-50 shrink-0">
                    <div className="grid grid-cols-3 gap-2">
                      {[
                        { label: 'Your turns', value: transcript.filter(t => t.role === 'user').length, color: '#1D4ED8' },
                        { label: 'AI turns', value: transcript.filter(t => t.role === 'ai').length, color: scenario.color },
                        { label: 'Session', value: fmt(sessionDuration), color: '#6B7280' },
                      ].map(s => (
                        <div key={s.label} className="text-center bg-white rounded-xl py-2 border border-gray-100">
                          <p className="font-bold text-sm" style={{ color: s.color }}>{s.value}</p>
                          <p className="text-gray-400 text-[9px] mt-0.5">{s.label}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {/* ─── Summarization Tab ───────────────────────────────────────────── */}
            {mainTab === 'summarization' && (
              <motion.div
                key="summarization"
                initial={{ opacity: 0, x: 8 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 8 }}
                className="h-full overflow-y-auto"
              >
                <div className="max-w-3xl mx-auto px-8 py-6">
                  {/* Tab description */}
                  <div className="flex items-center gap-3 p-4 bg-[#EEF2FF] border border-[#C7D2FE] rounded-2xl mb-6">
                    <div className="w-10 h-10 bg-[#1D4ED8] rounded-xl flex items-center justify-center shrink-0">
                      <AlignLeft size={18} className="text-white" />
                    </div>
                    <div>
                      <p className="text-[#1D4ED8] font-bold text-sm">Scenario Summarization Practice</p>
                      <p className="text-blue-500 text-xs mt-0.5">Read the passages below and write or record a summary in Japanese. Compare with the AI sample answer.</p>
                    </div>
                  </div>

                  {/* Context items */}
                  <div className="space-y-6">
                    {SUMMARIZATION_CONTEXTS.map(ctx => (
                      <SummarizationItem key={ctx.id} ctx={ctx} />
                    ))}
                  </div>
                </div>
              </motion.div>
            )}

          </AnimatePresence>
        </div>
      </div>

      {/* Feedback Modal */}
      <AnimatePresence>
        {showFeedback && (
          <FeedbackModal onClose={() => setShowFeedback(false)} onRestart={handleRestart} />
        )}
      </AnimatePresence>
    </div>
  );
}
