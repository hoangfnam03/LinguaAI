import { useState, useRef, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router';
import { motion, AnimatePresence } from 'motion/react';
import {
  Home, BookOpen, Shield, Mic, Globe, User, ChevronRight,
  CheckCircle2, Lock, Clock, Zap, Flame, Volume2, Eraser,
  RotateCcw, ChevronLeft, ChevronDown, Sparkles, PenLine,
  FileQuestion, CheckCheck, X, Star, Info, RefreshCcw,
  GraduationCap, Layers, BookMarked, Headphones, Trophy,
  BarChart3, ArrowRight, Menu
} from 'lucide-react';

// ─── Types ───────────────────────────────────────────────────────────────────
type Skill = 'kanji' | 'vocabulary' | 'grammar' | 'reading' | 'listening';
type ItemStatus = 'new' | 'review' | 'memorized';
type LessonStatus = 'completed' | 'in-progress' | 'locked';

interface Lesson {
  id: number; title: string; subtitle: string; subtitleJP: string;
  progress: number; status: LessonStatus;
  kanjiCount: number; vocabCount: number; grammarCount: number;
}
interface KanjiEntry {
  id: number; char: string; reading: string; meaning: string;
  strokes: number; status: ItemStatus; onyomi: string; kunyomi: string;
  example: string; exampleEN: string;
}
interface VocabEntry {
  id: number; word: string; reading: string; meaning: string;
  level: string; status: ItemStatus; partOfSpeech: string;
  example: string; exampleEN: string;
}
interface GrammarExample { jp: string; en: string; }
interface GrammarExercise { prompt: string; hint: string; answer: string; }
interface GrammarEntry {
  id: number; point: string; english: string;
  formula: string; formulaBreakdown: string; usage: string;
  examples: GrammarExample[]; exercise: GrammarExercise; status: ItemStatus;
}
interface MiniTestQuestion {
  id: number; type: 'mcq' | 'fill';
  question: string; options?: string[]; correctIndex?: number; correctAnswer?: string;
  explanation: string;
}

// ─── Data ────────────────────────────────────────────────────────────────────
const LESSONS: Lesson[] = [
  { id: 1, title: 'Lesson 1', subtitle: 'Introduction & Greetings', subtitleJP: '挨拶', progress: 100, status: 'completed', kanjiCount: 6, vocabCount: 18, grammarCount: 3 },
  { id: 2, title: 'Lesson 2', subtitle: 'Family', subtitleJP: '家族', progress: 65, status: 'in-progress', kanjiCount: 8, vocabCount: 20, grammarCount: 3 },
  { id: 3, title: 'Lesson 3', subtitle: 'Work & Business', subtitleJP: '仕事', progress: 20, status: 'in-progress', kanjiCount: 10, vocabCount: 22, grammarCount: 4 },
  { id: 4, title: 'Lesson 4', subtitle: 'Nature & Environment', subtitleJP: '自然', progress: 0, status: 'locked', kanjiCount: 9, vocabCount: 16, grammarCount: 3 },
  { id: 5, title: 'Lesson 5', subtitle: 'Food & Culture', subtitleJP: '食文化', progress: 0, status: 'locked', kanjiCount: 8, vocabCount: 20, grammarCount: 3 },
  { id: 6, title: 'Lesson 6', subtitle: 'Travel & Transport', subtitleJP: '交通', progress: 0, status: 'locked', kanjiCount: 12, vocabCount: 24, grammarCount: 4 },
];

const KANJI_BY_LESSON: Record<number, KanjiEntry[]> = {
  2: [
    { id: 1, char: '家', reading: 'か / いえ', meaning: 'House / Family', strokes: 10, status: 'memorized', onyomi: 'カ・ケ', kunyomi: 'いえ・や', example: '私の家は大きいです。', exampleEN: 'My house is big.' },
    { id: 2, char: '族', reading: 'ぞく', meaning: 'Family / Tribe', strokes: 11, status: 'review', onyomi: 'ゾク', kunyomi: '—', example: '家族で旅行しました。', exampleEN: 'I traveled with my family.' },
    { id: 3, char: '父', reading: 'ちち / ふ', meaning: 'Father', strokes: 4, status: 'new', onyomi: 'フ', kunyomi: 'ちち', example: '父は会社員です。', exampleEN: 'My father is a company employee.' },
    { id: 4, char: '母', reading: 'はは / ぼ', meaning: 'Mother', strokes: 5, status: 'memorized', onyomi: 'ボ', kunyomi: 'はは', example: '母は料理が上手です。', exampleEN: 'My mother is good at cooking.' },
    { id: 5, char: '兄', reading: 'あに / けい', meaning: 'Elder Brother', strokes: 5, status: 'review', onyomi: 'ケイ・キョウ', kunyomi: 'あに', example: '兄は大学生です。', exampleEN: 'My older brother is a university student.' },
    { id: 6, char: '姉', reading: 'あね / し', meaning: 'Elder Sister', strokes: 8, status: 'new', onyomi: 'シ', kunyomi: 'あね', example: '姉は東京に住んでいます。', exampleEN: 'My older sister lives in Tokyo.' },
    { id: 7, char: '弟', reading: 'おとうと / てい', meaning: 'Younger Brother', strokes: 7, status: 'new', onyomi: 'テイ・ダイ', kunyomi: 'おとうと', example: '弟はまだ子供です。', exampleEN: 'My younger brother is still a child.' },
    { id: 8, char: '妹', reading: 'いもうと / まい', meaning: 'Younger Sister', strokes: 8, status: 'new', onyomi: 'マイ', kunyomi: 'いもうと', example: '妹は高校生です。', exampleEN: 'My younger sister is a high school student.' },
  ],
  3: [
    { id: 1, char: '仕', reading: 'し / つか', meaning: 'Work / Serve', strokes: 5, status: 'new', onyomi: 'シ・ジ', kunyomi: 'つか(える)', example: '仕事は大変です。', exampleEN: 'Work is tough.' },
    { id: 2, char: '事', reading: 'じ / こと', meaning: 'Matter / Thing', strokes: 8, status: 'review', onyomi: 'ジ・ズ', kunyomi: 'こと', example: '大事なことを言います。', exampleEN: 'I will say something important.' },
    { id: 3, char: '会', reading: 'かい / あ', meaning: 'Meet / Society', strokes: 6, status: 'memorized', onyomi: 'カイ・エ', kunyomi: 'あ(う)', example: '明日会議があります。', exampleEN: 'There is a meeting tomorrow.' },
    { id: 4, char: '社', reading: 'しゃ', meaning: 'Company / Society', strokes: 7, status: 'new', onyomi: 'シャ', kunyomi: 'やしろ', example: '会社は駅の近くです。', exampleEN: 'The company is near the station.' },
  ],
};

const VOCAB_BY_LESSON: Record<number, VocabEntry[]> = {
  2: [
    { id: 1, word: '家族', reading: 'かぞく', meaning: 'Family', level: 'N4', status: 'memorized', partOfSpeech: 'Noun', example: '家族でピクニックをしました。', exampleEN: 'We had a picnic with the family.' },
    { id: 2, word: '両親', reading: 'りょうしん', meaning: 'Both parents', level: 'N3', status: 'review', partOfSpeech: 'Noun', example: '両親は元気です。', exampleEN: 'My parents are doing well.' },
    { id: 3, word: '親戚', reading: 'しんせき', meaning: 'Relatives', level: 'N3', status: 'new', partOfSpeech: 'Noun', example: '親戚が集まりました。', exampleEN: 'Relatives gathered together.' },
    { id: 4, word: '祖父', reading: 'そふ', meaning: 'Grandfather', level: 'N3', status: 'memorized', partOfSpeech: 'Noun', example: '祖父は八十歳です。', exampleEN: 'My grandfather is 80 years old.' },
    { id: 5, word: '祖母', reading: 'そぼ', meaning: 'Grandmother', level: 'N3', status: 'review', partOfSpeech: 'Noun', example: '祖母は料理が得意です。', exampleEN: 'My grandmother is skilled at cooking.' },
    { id: 6, word: '夫婦', reading: 'ふうふ', meaning: 'Married couple', level: 'N3', status: 'new', partOfSpeech: 'Noun', example: '仲のいい夫婦です。', exampleEN: 'They are a close couple.' },
    { id: 7, word: '育てる', reading: 'そだてる', meaning: 'To raise / nurture', level: 'N3', status: 'new', partOfSpeech: 'Verb (II)', example: '子供を育てるのは大変です。', exampleEN: 'Raising children is tough.' },
    { id: 8, word: '似る', reading: 'にる', meaning: 'To resemble', level: 'N3', status: 'new', partOfSpeech: 'Verb (I)', example: '父に似ています。', exampleEN: 'I resemble my father.' },
  ],
  3: [
    { id: 1, word: '仕事', reading: 'しごと', meaning: 'Work / Job', level: 'N5', status: 'memorized', partOfSpeech: 'Noun', example: '仕事が忙しいです。', exampleEN: 'Work is busy.' },
    { id: 2, word: '会議', reading: 'かいぎ', meaning: 'Meeting / Conference', level: 'N4', status: 'review', partOfSpeech: 'Noun', example: '午後に会議があります。', exampleEN: 'There is a meeting in the afternoon.' },
    { id: 3, word: '締め切り', reading: 'しめきり', meaning: 'Deadline', level: 'N3', status: 'new', partOfSpeech: 'Noun', example: '締め切りは明日です。', exampleEN: 'The deadline is tomorrow.' },
  ],
};

const GRAMMAR_BY_LESSON: Record<number, GrammarEntry[]> = {
  2: [
    {
      id: 1, point: '〜たことがある', english: 'Have done ~ before', status: 'review',
      formula: 'V-た + ことがある / ことがない',
      formulaBreakdown: '[Verb (past plain form)] + ことがある → affirmative | ことがない → negative',
      usage: 'Expresses a past experience. The speaker is saying they have (or have not) done something at least once. Often appears with frequency words like 一度 (once) or 何度も (many times). The verb must be in the plain past (た) form.',
      examples: [
        { jp: '日本に行ったことがある。', en: 'I have been to Japan (at least once).' },
        { jp: '寿司を食べたことがありません。', en: 'I have never eaten sushi before.' },
        { jp: '富士山に登ったことがありますか？', en: 'Have you ever climbed Mt. Fuji?' },
      ],
      exercise: { prompt: "Translate: 'I have never met his family before.'", hint: "会う → 会った + ことがない　／　彼の家族 (his family)", answer: '彼の家族に会ったことがない。' },
    },
    {
      id: 2, point: '〜ほうがいい', english: 'Should / Had better ~', status: 'new',
      formula: 'V-た + ほうがいい (positive advice) / V-ない + ほうがいい (negative advice)',
      formulaBreakdown: 'For advice TO do: [V past plain] + ほうがいい | For advice NOT to do: [V negative plain] + ほうがいい',
      usage: 'Used to give advice or recommendations to someone. Using the past form (〜た) carries a stronger nuance of recommendation. The negative form (〜ない) advises against doing something.',
      examples: [
        { jp: '早く寝たほうがいい。', en: 'You should go to bed early.' },
        { jp: 'お医者さんに行ったほうがいいですよ。', en: 'You had better go to the doctor.' },
        { jp: 'タバコを吸わないほうがいい。', en: "You shouldn't smoke." },
      ],
      exercise: { prompt: "Translate: 'You should study Japanese every day.'", hint: "毎日 (every day)　／　勉強する → 勉強した + ほうがいい", answer: '毎日日本語を勉強したほうがいい。' },
    },
    {
      id: 3, point: '〜てあげる・もらう・くれる', english: 'Giving & receiving actions', status: 'new',
      formula: 'V-て + あげる / もらう / くれる',
      formulaBreakdown: 'あげる = I/in-group gives to out-group | もらう = I/in-group receives from out-group | くれる = out-group gives to I/in-group',
      usage: 'These auxiliary verbs are attached to the て-form to express doing a favor. The choice depends on the direction of the action and who is viewed as "inside" vs. "outside" the speaker\'s group.',
      examples: [
        { jp: '友達に手紙を書いてあげた。', en: 'I wrote a letter for my friend.' },
        { jp: '先生に説明してもらった。', en: 'I had the teacher explain it to me.' },
        { jp: '母がケーキを作ってくれた。', en: 'My mother made cake for me.' },
      ],
      exercise: { prompt: "Translate: 'My older sister taught me Japanese.'", hint: "教える → 教えて + くれた　／　姉 (older sister)", answer: '姉が日本語を教えてくれた。' },
    },
  ],
  3: [
    {
      id: 1, point: '〜ながら', english: 'While doing ~', status: 'new',
      formula: 'V-stem (ます-form without ます) + ながら',
      formulaBreakdown: '[Verb stem] + ながら + [main action verb]',
      usage: 'Expresses two simultaneous actions performed by the same subject. The action after ながら is the main action, while the action before is secondary.',
      examples: [
        { jp: '音楽を聞きながら勉強します。', en: 'I study while listening to music.' },
        { jp: '歩きながら話しましょう。', en: "Let's talk while walking." },
        { jp: '働きながら日本語を学んでいます。', en: 'I am learning Japanese while working.' },
      ],
      exercise: { prompt: "Translate: 'He eats breakfast while watching TV.'", hint: "テレビを見る + ながら　／　朝ごはんを食べる", answer: 'テレビを見ながら朝ごはんを食べます。' },
    },
  ],
};

// ─── Mini-test questions ──────────────────────────────────────────────────────
function generateMiniTest(lessonId: number): MiniTestQuestion[] {
  const kanji = KANJI_BY_LESSON[lessonId] ?? [];
  const grammar = GRAMMAR_BY_LESSON[lessonId] ?? [];
  const vocab = VOCAB_BY_LESSON[lessonId] ?? [];
  const questions: MiniTestQuestion[] = [];

  if (kanji.length >= 2) {
    questions.push({
      id: 1, type: 'mcq',
      question: `What is the meaning of the kanji「${kanji[0].char}」?`,
      options: [kanji[0].meaning, 'Mountain / Peak', 'River / Stream', 'Sky / Heaven'],
      correctIndex: 0,
      explanation: `「${kanji[0].char}」reads as ${kanji[0].reading} and means "${kanji[0].meaning}".`,
    });
    questions.push({
      id: 2, type: 'mcq',
      question: `Which kanji means "${kanji[1].meaning}"?`,
      options: [kanji[1].char, '山', '川', '空'],
      correctIndex: 0,
      explanation: `「${kanji[1].char}」(${kanji[1].reading}) means "${kanji[1].meaning}".`,
    });
  }
  if (vocab.length >= 1) {
    questions.push({
      id: 3, type: 'mcq',
      question: `What does「${vocab[0].word}」(${vocab[0].reading}) mean?`,
      options: [vocab[0].meaning, 'Workplace', 'Neighbor', 'Stranger'],
      correctIndex: 0,
      explanation: `「${vocab[0].word}」means "${vocab[0].meaning}".`,
    });
  }
  if (grammar.length >= 1) {
    questions.push({
      id: 4, type: 'mcq',
      question: `"${grammar[0].english}" — which grammar pattern is this?`,
      options: [grammar[0].point, '〜てもいい', '〜なければならない', '〜だろう'],
      correctIndex: 0,
      explanation: `${grammar[0].point} (${grammar[0].formula}) expresses "${grammar[0].english}".`,
    });
  }
  if (grammar.length >= 1) {
    questions.push({
      id: 5, type: 'mcq',
      question: `Which sentence correctly uses「${grammar[0].point}」?`,
      options: [
        grammar[0].examples[0].jp,
        '日本語がとても難しいです。',
        '明日は休みます。',
        '友達と遊びました。',
      ],
      correctIndex: 0,
      explanation: `"${grammar[0].examples[0].jp}" — ${grammar[0].examples[0].en}`,
    });
  }
  return questions.slice(0, 5);
}

// ─── Status helpers ───────────────────────────────────────────────────────────
const STATUS_STYLES: Record<ItemStatus, { bg: string; text: string; border: string; label: string }> = {
  memorized: { bg: '#ECFDF5', text: '#059669', border: '#A7F3D0', label: 'Memorized' },
  review: { bg: '#FFF7ED', text: '#D97706', border: '#FDE68A', label: 'Review' },
  new: { bg: '#EEF2FF', text: '#1D4ED8', border: '#C7D2FE', label: 'New' },
};

// ─── Drawing Canvas Hook ────────────────────────────────────────────────�����─────
function useDrawingCanvas(char: string) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const lastPos = useRef<{ x: number; y: number } | null>(null);
  const isDrawing = useRef(false);

  const initCanvas = useCallback(() => {
    const canvas = canvasRef.current; if (!canvas) return;
    const ctx = canvas.getContext('2d'); if (!ctx) return;
    ctx.fillStyle = '#F8FAFC'; ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.save();
    ctx.strokeStyle = '#E2E8F0'; ctx.lineWidth = 0.8; ctx.setLineDash([5, 5]);
    const w = canvas.width; const h = canvas.height;
    ctx.beginPath(); ctx.moveTo(w / 2, 0); ctx.lineTo(w / 2, h);
    ctx.moveTo(0, h / 2); ctx.lineTo(w, h / 2); ctx.stroke();
    ctx.setLineDash([]); ctx.strokeStyle = '#CBD5E1'; ctx.lineWidth = 1;
    ctx.strokeRect(1, 1, w - 2, h - 2); ctx.restore();
    // Ghost character
    ctx.save(); ctx.globalAlpha = 0.06;
    ctx.font = `bold ${w * 0.7}px 'Noto Sans JP', serif`;
    ctx.fillStyle = '#1D4ED8'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(char, w / 2, h / 2); ctx.restore();
  }, [char]);

  useEffect(() => { initCanvas(); }, [initCanvas]);

  function getPos(e: React.MouseEvent | React.TouchEvent, canvas: HTMLCanvasElement) {
    const rect = canvas.getBoundingClientRect();
    const sx = canvas.width / rect.width; const sy = canvas.height / rect.height;
    if ('touches' in e) { const t = e.touches[0]; return { x: (t.clientX - rect.left) * sx, y: (t.clientY - rect.top) * sy }; }
    return { x: (e.clientX - rect.left) * sx, y: (e.clientY - rect.top) * sy };
  }
  function startDraw(e: React.MouseEvent | React.TouchEvent) {
    e.preventDefault(); isDrawing.current = true;
    lastPos.current = getPos(e, canvasRef.current!);
  }
  function draw(e: React.MouseEvent | React.TouchEvent) {
    e.preventDefault(); if (!isDrawing.current || !canvasRef.current) return;
    const ctx = canvasRef.current.getContext('2d')!;
    const pos = getPos(e, canvasRef.current);
    if (lastPos.current) {
      ctx.beginPath(); ctx.moveTo(lastPos.current.x, lastPos.current.y);
      ctx.lineTo(pos.x, pos.y); ctx.strokeStyle = '#1D4ED8';
      ctx.lineWidth = 5; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.stroke();
    }
    lastPos.current = pos;
  }
  function endDraw() { isDrawing.current = false; lastPos.current = null; }
  return { canvasRef, startDraw, draw, endDraw, clearCanvas: initCanvas };
}

// ═══════════════════════════════════════════════════════════════════════════════
//  SUB-COMPONENTS
// ═══════════════════════════════════════════════════════════════════════════════

// ─── Top Navigation ───────────────────────────────────────────────────────────
function TopNav({ onMobileMenu }: { onMobileMenu: () => void }) {
  const navigate = useNavigate();
  const navLinks = [
    { label: 'Dashboard', path: '/' },
    { label: 'Practice Hub', path: '/practice-hub', active: true },
    { label: 'Mock Test', path: '/mock-test' },
    { label: 'AI Voice', path: '/voice-roleplay' },
    { label: 'Admin', path: '/admin' },
  ];
  return (
    <header className="fixed top-0 left-0 right-0 z-50 h-14 bg-white border-b border-gray-200 flex items-center px-6 gap-5 shadow-sm">
      <button
        onClick={() => navigate('/')}
        className="flex items-center gap-2 shrink-0"
      >
        <div className="w-7 h-7 bg-gradient-to-br from-[#1D4ED8] to-[#60A5FA] rounded-lg flex items-center justify-center">
          <span className="text-white text-xs">🎓</span>
        </div>
        <span className="font-bold text-gray-900 text-sm hidden sm:block">LinguaAI</span>
      </button>

      <nav className="hidden md:flex items-center gap-1 flex-1">
        {navLinks.map(l => (
          <button
            key={l.label}
            onClick={() => navigate(l.path)}
            className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${l.active ? 'bg-[#EEF2FF] text-[#1D4ED8]' : 'text-gray-500 hover:text-gray-700 hover:bg-gray-50'}`}
          >
            {l.label}
          </button>
        ))}
      </nav>

      <div className="ml-auto flex items-center gap-2">
        <div className="hidden sm:flex items-center gap-1.5 bg-[#EEF2FF] border border-[#C7D2FE] px-3 py-1.5 rounded-full">
          <span className="text-sm">🇯🇵</span>
          <span className="text-xs font-semibold text-[#1D4ED8]">JLPT N3</span>
          <ChevronDown size={11} className="text-[#1D4ED8]" />
        </div>
        <div className="flex items-center gap-1.5 bg-orange-50 px-2.5 py-1.5 rounded-full border border-orange-100">
          <Flame size={13} className="text-orange-500 fill-orange-400" />
          <span className="text-orange-600 text-xs font-bold">12</span>
        </div>
        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[#1D4ED8] to-[#60A5FA] flex items-center justify-center shadow">
          <span className="text-white text-xs font-semibold">SK</span>
        </div>
        <button onClick={onMobileMenu} className="md:hidden p-1.5 rounded-lg hover:bg-gray-100">
          <Menu size={18} className="text-gray-600" />
        </button>
      </div>
    </header>
  );
}

// ─── Lesson Sidebar ───────────────────────────────────────────────────────────
function LessonSidebar({
  lessons, selected, onSelect, onGenerateTest
}: {
  lessons: Lesson[]; selected: number;
  onSelect: (id: number) => void;
  onGenerateTest: (id: number) => void;
}) {
  const statusIcon: Record<LessonStatus, React.ReactNode> = {
    completed: <CheckCircle2 size={14} className="text-[#059669]" />,
    'in-progress': <Clock size={14} className="text-[#D97706]" />,
    locked: <Lock size={14} className="text-gray-400" />,
  };
  return (
    <aside className="w-64 shrink-0 bg-white border-r border-gray-200 flex flex-col overflow-hidden">
      {/* Sidebar Header */}
      <div className="px-4 py-4 border-b border-gray-100">
        <div className="flex items-center gap-2 mb-3">
          <GraduationCap size={16} className="text-[#1D4ED8]" />
          <span className="font-semibold text-gray-800 text-sm">JLPT N3 Course</span>
        </div>
        {/* Overall progress */}
        <div className="bg-gray-50 rounded-xl p-3 border border-gray-100">
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-gray-500 text-xs">Overall Progress</span>
            <span className="text-[#1D4ED8] text-xs font-bold">42%</span>
          </div>
          <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
            <div className="h-full bg-gradient-to-r from-[#1D4ED8] to-[#60A5FA] rounded-full" style={{ width: '42%' }} />
          </div>
          <div className="flex items-center justify-between mt-2">
            <div className="flex items-center gap-1">
              <Zap size={10} className="text-yellow-500 fill-yellow-400" />
              <span className="text-gray-400 text-[10px]">1,240 XP earned</span>
            </div>
            <div className="flex items-center gap-1">
              <Trophy size={10} className="text-[#1D4ED8]" />
              <span className="text-gray-400 text-[10px]">2/6 done</span>
            </div>
          </div>
        </div>
      </div>

      {/* Lesson list */}
      <div className="flex-1 overflow-y-auto px-3 py-3 space-y-1.5">
        <p className="text-gray-400 text-[10px] font-semibold uppercase tracking-widest px-1 mb-2">Lessons</p>
        {lessons.map(lesson => {
          const isSelected = selected === lesson.id;
          const isLocked = lesson.status === 'locked';
          return (
            <div key={lesson.id} className="group">
              <button
                onClick={() => !isLocked && onSelect(lesson.id)}
                disabled={isLocked}
                className={`w-full text-left rounded-xl p-3 transition-all border ${
                  isSelected
                    ? 'bg-[#EEF2FF] border-[#C7D2FE] shadow-sm'
                    : isLocked
                    ? 'bg-gray-50 border-gray-100 opacity-60 cursor-not-allowed'
                    : 'border-transparent hover:bg-gray-50 hover:border-gray-100'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-1.5 mb-0.5">
                      {statusIcon[lesson.status]}
                      <span className={`text-xs font-semibold ${isSelected ? 'text-[#1D4ED8]' : 'text-gray-700'}`}>
                        {lesson.title}
                      </span>
                    </div>
                    <p className="text-gray-500 text-[11px] truncate">{lesson.subtitle}</p>
                    <p className="text-gray-400 text-[10px]" style={{ fontFamily: "'Noto Sans JP', sans-serif" }}>
                      {lesson.subtitleJP}
                    </p>
                  </div>
                </div>
                {!isLocked && (
                  <div className="mt-2">
                    <div className="flex items-center justify-between mb-0.5">
                      <span className="text-[9px] text-gray-400">{lesson.progress}%</span>
                    </div>
                    <div className="h-1.5 bg-gray-200 rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full ${lesson.progress === 100 ? 'bg-[#059669]' : 'bg-[#1D4ED8]'}`}
                        style={{ width: `${lesson.progress}%` }}
                      />
                    </div>
                    <div className="flex items-center gap-2 mt-1.5">
                      <span className="text-[9px] text-gray-400">K:{lesson.kanjiCount}</span>
                      <span className="text-[9px] text-gray-400">V:{lesson.vocabCount}</span>
                      <span className="text-[9px] text-gray-400">G:{lesson.grammarCount}</span>
                    </div>
                  </div>
                )}
              </button>

              {/* Generate Mini-Test */}
              {!isLocked && isSelected && (
                <motion.button
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  onClick={() => onGenerateTest(lesson.id)}
                  className="w-full mt-1 flex items-center justify-center gap-2 py-2 bg-gradient-to-r from-[#7C3AED] to-[#A855F7] text-white rounded-xl text-xs font-semibold hover:opacity-90 transition-opacity shadow-sm shadow-purple-200"
                >
                  <Sparkles size={12} />
                  Generate Mini-Test
                </motion.button>
              )}
            </div>
          );
        })}
      </div>

      {/* Daily stats */}
      <div className="px-4 py-3 border-t border-gray-100 bg-gray-50">
        <p className="text-gray-400 text-[10px] font-semibold uppercase tracking-widest mb-2">Today's Stats</p>
        <div className="grid grid-cols-3 gap-1.5">
          {[
            { icon: '🔥', val: '12', label: 'Streak' },
            { icon: '⚡', val: '68', label: 'XP' },
            { icon: '✅', val: '24', label: 'Cards' },
          ].map(s => (
            <div key={s.label} className="bg-white rounded-lg p-1.5 text-center border border-gray-100">
              <div className="text-sm">{s.icon}</div>
              <p className="text-gray-800 font-bold text-xs">{s.val}</p>
              <p className="text-gray-400 text-[9px]">{s.label}</p>
            </div>
          ))}
        </div>
      </div>
    </aside>
  );
}

// ─── Skill Panel ──────────────────────────────────────────────────────────────
const SKILLS: { id: Skill; label: string; jpLabel: string; icon: React.ReactNode }[] = [
  { id: 'kanji', label: 'Kanji', jpLabel: '漢字', icon: <PenLine size={14} /> },
  { id: 'vocabulary', label: 'Vocabulary', jpLabel: '語彙', icon: <BookMarked size={14} /> },
  { id: 'grammar', label: 'Grammar', jpLabel: '文法', icon: <Layers size={14} /> },
  { id: 'reading', label: 'Reading', jpLabel: '読解', icon: <BookOpen size={14} /> },
  { id: 'listening', label: 'Listening', jpLabel: '聴解', icon: <Headphones size={14} /> },
];

function SkillPanel({
  skill, onSkillChange, lessonId,
  selectedKanjiIdx, onSelectKanji,
  selectedVocabIdx, onSelectVocab,
  selectedGrammarIdx, onSelectGrammar,
  kanjiStatuses,
}: {
  skill: Skill; onSkillChange: (s: Skill) => void; lessonId: number;
  selectedKanjiIdx: number; onSelectKanji: (i: number) => void;
  selectedVocabIdx: number; onSelectVocab: (i: number) => void;
  selectedGrammarIdx: number; onSelectGrammar: (i: number) => void;
  kanjiStatuses: Record<number, ItemStatus>;
}) {
  const kanji = KANJI_BY_LESSON[lessonId] ?? [];
  const vocab = VOCAB_BY_LESSON[lessonId] ?? [];
  const grammar = GRAMMAR_BY_LESSON[lessonId] ?? [];

  const statusCounts = (items: { id: number; status: ItemStatus }[], overrides: Record<number, ItemStatus>) => {
    const counts = { memorized: 0, review: 0, new: 0 };
    items.forEach(it => {
      const s = overrides[it.id] ?? it.status;
      counts[s]++;
    });
    return counts;
  };

  return (
    <div className="w-[300px] shrink-0 bg-white border-r border-gray-200 flex flex-col overflow-hidden">
      {/* Skill Tabs */}
      <div className="px-3 pt-3 pb-0 border-b border-gray-100">
        <div className="flex gap-0.5 overflow-x-auto [&::-webkit-scrollbar]:hidden" style={{ scrollbarWidth: 'none' }}>
          {SKILLS.map(s => (
            <button
              key={s.id}
              onClick={() => onSkillChange(s.id)}
              className={`flex items-center gap-1.5 px-3 py-2 rounded-t-lg text-xs font-semibold whitespace-nowrap border-b-2 transition-all ${
                skill === s.id
                  ? 'border-[#1D4ED8] text-[#1D4ED8] bg-[#EEF2FF]'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-200'
              }`}
            >
              {s.icon}
              <span className="hidden lg:inline">{s.label}</span>
              <span className="text-[10px]" style={{ fontFamily: "'Noto Sans JP', sans-serif" }}>{s.jpLabel}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Content List */}
      <div className="flex-1 overflow-y-auto">
        {/* ── Kanji ── */}
        {skill === 'kanji' && (
          <div className="p-3">
            {kanji.length > 0 ? (
              <>
                {/* Status bar */}
                {(() => {
                  const counts = statusCounts(kanji, kanjiStatuses);
                  return (
                    <div className="flex items-center gap-2 mb-3 p-2.5 bg-gray-50 rounded-xl border border-gray-100">
                      {([['memorized', counts.memorized, '#059669'], ['review', counts.review, '#D97706'], ['new', counts.new, '#1D4ED8']] as const).map(([key, count, color]) => (
                        <div key={key} className="flex items-center gap-1">
                          <div className="w-2 h-2 rounded-full" style={{ backgroundColor: color }} />
                          <span className="text-[10px] text-gray-500 capitalize">{key}: <strong style={{ color }}>{count}</strong></span>
                        </div>
                      ))}
                    </div>
                  );
                })()}
                <div className="grid grid-cols-3 gap-2">
                  {kanji.map((k, i) => {
                    const s = kanjiStatuses[k.id] ?? k.status;
                    const st = STATUS_STYLES[s];
                    const isSelected = selectedKanjiIdx === i;
                    return (
                      <button
                        key={k.id}
                        onClick={() => onSelectKanji(i)}
                        className={`flex flex-col items-center p-2.5 rounded-xl border-2 transition-all ${
                          isSelected ? 'border-[#1D4ED8] bg-[#EEF2FF] shadow-md' : 'border-gray-100 bg-white hover:border-gray-200 hover:shadow-sm'
                        }`}
                      >
                        <span className="text-3xl font-bold text-gray-800" style={{ fontFamily: "'Noto Sans JP', serif" }}>{k.char}</span>
                        <span className="text-[9px] text-gray-400 mt-0.5 truncate w-full text-center">{k.meaning}</span>
                        <div className="mt-1 px-1.5 py-0.5 rounded-full text-[8px] font-semibold" style={{ backgroundColor: st.bg, color: st.text }}>
                          {st.label}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </>
            ) : (
              <div className="flex flex-col items-center justify-center py-12 text-center">
                <PenLine size={32} className="text-gray-200 mb-3" />
                <p className="text-gray-400 text-sm">No kanji for this lesson</p>
              </div>
            )}
          </div>
        )}

        {/* ── Vocabulary ── */}
        {skill === 'vocabulary' && (
          <div className="p-3 space-y-1.5">
            {vocab.length > 0 ? vocab.map((v, i) => {
              const isSelected = selectedVocabIdx === i;
              const st = STATUS_STYLES[v.status];
              return (
                <button
                  key={v.id}
                  onClick={() => onSelectVocab(i)}
                  className={`w-full text-left p-3 rounded-xl border-2 transition-all ${
                    isSelected ? 'border-[#1D4ED8] bg-[#EEF2FF]' : 'border-gray-100 bg-white hover:border-gray-200'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="font-bold text-gray-800 text-base" style={{ fontFamily: "'Noto Sans JP', sans-serif" }}>{v.word}</span>
                      <span className="text-gray-400 text-xs ml-2">({v.reading})</span>
                      <p className="text-gray-600 text-xs mt-0.5">{v.meaning}</p>
                    </div>
                    <div>
                      <span className="text-[9px] px-1.5 py-0.5 rounded-full font-semibold" style={{ backgroundColor: st.bg, color: st.text }}>{st.label}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 mt-1.5">
                    <span className="text-[9px] bg-blue-50 text-blue-600 px-1.5 py-0.5 rounded-full border border-blue-100">{v.level}</span>
                    <span className="text-[9px] text-gray-400">{v.partOfSpeech}</span>
                  </div>
                </button>
              );
            }) : (
              <div className="flex flex-col items-center justify-center py-12 text-center">
                <BookMarked size={32} className="text-gray-200 mb-3" />
                <p className="text-gray-400 text-sm">No vocabulary for this lesson</p>
              </div>
            )}
          </div>
        )}

        {/* ── Grammar ── */}
        {skill === 'grammar' && (
          <div className="p-3 space-y-2">
            {grammar.length > 0 ? grammar.map((g, i) => {
              const isSelected = selectedGrammarIdx === i;
              const st = STATUS_STYLES[g.status];
              return (
                <button
                  key={g.id}
                  onClick={() => onSelectGrammar(i)}
                  className={`w-full text-left p-3.5 rounded-xl border-2 transition-all ${
                    isSelected ? 'border-[#1D4ED8] bg-[#EEF2FF] shadow-sm' : 'border-gray-100 bg-white hover:border-gray-200'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="font-bold text-gray-800" style={{ fontFamily: "'Noto Sans JP', sans-serif", fontSize: '15px' }}>{g.point}</p>
                      <p className="text-gray-500 text-xs mt-0.5">{g.english}</p>
                    </div>
                    <span className="text-[9px] px-1.5 py-0.5 rounded-full font-semibold shrink-0" style={{ backgroundColor: st.bg, color: st.text }}>{st.label}</span>
                  </div>
                  <p className="text-gray-400 text-[10px] mt-2 font-mono bg-gray-50 px-2 py-1 rounded">{g.formula}</p>
                </button>
              );
            }) : (
              <div className="flex flex-col items-center justify-center py-12 text-center">
                <Layers size={32} className="text-gray-200 mb-3" />
                <p className="text-gray-400 text-sm">No grammar for this lesson</p>
              </div>
            )}
          </div>
        )}

        {/* ── Reading / Listening placeholders ── */}
        {(skill === 'reading' || skill === 'listening') && (
          <div className="flex flex-col items-center justify-center h-full py-16 px-6 text-center">
            <div className="w-14 h-14 bg-gray-100 rounded-2xl flex items-center justify-center mb-4">
              {skill === 'reading' ? <BookOpen size={24} className="text-gray-300" /> : <Headphones size={24} className="text-gray-300" />}
            </div>
            <p className="text-gray-700 font-semibold mb-1">{skill === 'reading' ? 'Reading Passages' : 'Listening Exercises'}</p>
            <p className="text-gray-400 text-sm">Complete Kanji and Vocabulary to unlock {skill} practice for this lesson.</p>
            <div className="mt-4 px-4 py-2 bg-[#EEF2FF] rounded-xl border border-[#C7D2FE]">
              <p className="text-[#1D4ED8] text-xs font-semibold">🔒 Requires 70% vocab completion</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// ─── Kanji Detail Panel ───────────────────────────────────────────────────────
function KanjiDetailPanel({
  entry, status, onMemorized, onReview, onPrev, onNext, hasPrev, hasNext,
}: {
  entry: KanjiEntry; status: ItemStatus;
  onMemorized: () => void; onReview: () => void;
  onPrev: () => void; onNext: () => void;
  hasPrev: boolean; hasNext: boolean;
}) {
  const { canvasRef, startDraw, draw, endDraw, clearCanvas } = useDrawingCanvas(entry.char);
  const [flipped, setFlipped] = useState(false);
  useEffect(() => { setFlipped(false); }, [entry.id]);
  const st = STATUS_STYLES[status];

  return (
    <div className="flex-1 overflow-y-auto bg-[#F8FAFC]">
      <div className="max-w-2xl mx-auto px-6 py-6">
        {/* Card Header */}
        <div className="flex items-center justify-between mb-5">
          <div className="flex items-center gap-2">
            <PenLine size={16} className="text-[#1D4ED8]" />
            <h2 className="font-bold text-gray-800">Kanji Flashcard</h2>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold border" style={{ backgroundColor: st.bg, color: st.text, borderColor: st.border }}>
              {st.label}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={onPrev} disabled={!hasPrev} className={`w-8 h-8 rounded-lg flex items-center justify-center transition-colors border ${hasPrev ? 'border-gray-200 bg-white hover:border-[#1D4ED8] hover:text-[#1D4ED8]' : 'border-gray-100 bg-gray-50 opacity-40 cursor-not-allowed'}`}>
              <ChevronLeft size={16} />
            </button>
            <button onClick={onNext} disabled={!hasNext} className={`w-8 h-8 rounded-lg flex items-center justify-center transition-colors border ${hasNext ? 'border-gray-200 bg-white hover:border-[#1D4ED8] hover:text-[#1D4ED8]' : 'border-gray-100 bg-gray-50 opacity-40 cursor-not-allowed'}`}>
              <ChevronRight size={16} />
            </button>
          </div>
        </div>

        {/* Main Flashcard */}
        <motion.div
          onClick={() => setFlipped(f => !f)}
          className="bg-white rounded-3xl border-2 border-gray-100 shadow-lg p-8 cursor-pointer mb-5 relative overflow-hidden"
          whileTap={{ scale: 0.99 }}
        >
          <div className="absolute inset-0 bg-gradient-to-br from-[#EEF2FF]/40 to-transparent pointer-events-none" />
          <p className="absolute top-4 right-5 text-gray-300 text-xs">Click to flip</p>

          <AnimatePresence mode="wait">
            {!flipped ? (
              <motion.div key="front" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                className="flex flex-col items-center gap-4">
                <div className="text-[110px] leading-none font-bold text-gray-900" style={{ fontFamily: "'Noto Sans JP', serif" }}>
                  {entry.char}
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-gray-500 text-lg" style={{ fontFamily: "'Noto Sans JP', sans-serif" }}>{entry.reading}</span>
                  <button onClick={e => e.stopPropagation()} className="w-8 h-8 rounded-full bg-[#EEF2FF] flex items-center justify-center hover:bg-[#DBEAFE] transition-colors">
                    <Volume2 size={14} className="text-[#1D4ED8]" />
                  </button>
                </div>
              </motion.div>
            ) : (
              <motion.div key="back" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                className="grid grid-cols-2 gap-6">
                <div className="flex flex-col items-center justify-center">
                  <div className="text-[80px] leading-none font-bold text-[#1D4ED8]" style={{ fontFamily: "'Noto Sans JP', serif" }}>
                    {entry.char}
                  </div>
                  <p className="text-gray-600 font-semibold text-lg mt-1">{entry.meaning}</p>
                </div>
                <div className="space-y-3">
                  <div className="bg-gray-50 rounded-xl p-3">
                    <p className="text-gray-400 text-[10px] font-semibold uppercase mb-1">音読み (On'yomi)</p>
                    <p className="text-gray-800 font-semibold" style={{ fontFamily: "'Noto Sans JP', sans-serif" }}>{entry.onyomi}</p>
                  </div>
                  <div className="bg-gray-50 rounded-xl p-3">
                    <p className="text-gray-400 text-[10px] font-semibold uppercase mb-1">訓読み (Kun'yomi)</p>
                    <p className="text-gray-800 font-semibold" style={{ fontFamily: "'Noto Sans JP', sans-serif" }}>{entry.kunyomi}</p>
                  </div>
                  <div className="bg-gray-50 rounded-xl p-3">
                    <p className="text-gray-400 text-[10px] font-semibold uppercase mb-1">Strokes</p>
                    <p className="text-gray-800 font-semibold">{entry.strokes} strokes</p>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>

        {/* Two Columns: Example + Canvas */}
        <div className="grid grid-cols-2 gap-4 mb-5">
          {/* Example Sentence */}
          <div className="bg-amber-50 rounded-2xl p-4 border border-amber-100">
            <div className="flex items-center gap-2 mb-3">
              <div className="w-1 h-4 bg-amber-400 rounded-full" />
              <p className="text-amber-700 text-xs font-semibold uppercase tracking-wide">Example</p>
            </div>
            <p className="text-gray-800 leading-relaxed mb-2" style={{ fontFamily: "'Noto Sans JP', sans-serif", fontSize: '14px' }}>
              {entry.example}
            </p>
            <p className="text-gray-500 text-xs italic">{entry.exampleEN}</p>
            <button className="mt-3 flex items-center gap-1.5 text-amber-600 hover:text-amber-700 transition-colors">
              <Volume2 size={13} />
              <span className="text-xs font-medium">Play audio</span>
            </button>
          </div>

          {/* Drawing Canvas */}
          <div className="bg-white rounded-2xl p-4 border border-gray-200">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <div className="w-1 h-4 bg-[#1D4ED8] rounded-full" />
                <p className="text-gray-700 text-xs font-semibold">Draw here</p>
              </div>
              <button onClick={clearCanvas} className="flex items-center gap-1 px-2 py-1 rounded-lg bg-gray-50 border border-gray-200 text-gray-400 hover:text-red-500 hover:border-red-200 transition-colors">
                <Eraser size={11} />
                <span className="text-[10px]">Clear</span>
              </button>
            </div>
            <canvas
              ref={canvasRef} width={200} height={150}
              className="rounded-xl w-full cursor-crosshair touch-none"
              style={{ touchAction: 'none' }}
              onMouseDown={startDraw} onMouseMove={draw} onMouseUp={endDraw} onMouseLeave={endDraw}
              onTouchStart={startDraw} onTouchMove={draw} onTouchEnd={endDraw}
            />
            <p className="text-gray-400 text-[9px] text-center mt-1">{entry.strokes} strokes</p>
          </div>
        </div>

        {/* ── Spaced Repetition Actions ── */}
        <div className="bg-white rounded-2xl border border-gray-200 p-5 shadow-sm">
          <div className="flex items-center gap-2 mb-4">
            <RefreshCcw size={14} className="text-[#7C3AED]" />
            <p className="text-gray-700 font-semibold text-sm">Spaced Repetition</p>
            <span className="ml-auto text-gray-400 text-xs">How well do you know this?</span>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <motion.button
              whileTap={{ scale: 0.97 }}
              onClick={onReview}
              className="flex items-center justify-center gap-2.5 py-3.5 rounded-xl border-2 border-orange-200 bg-orange-50 text-orange-600 font-semibold hover:bg-orange-100 transition-all"
            >
              <RotateCcw size={16} />
              <div className="text-left">
                <p className="text-sm font-semibold leading-tight">Keep in Review</p>
                <p className="text-[10px] text-orange-400">Practice again soon</p>
              </div>
            </motion.button>
            <motion.button
              whileTap={{ scale: 0.97 }}
              onClick={onMemorized}
              className="flex items-center justify-center gap-2.5 py-3.5 rounded-xl bg-gradient-to-r from-[#059669] to-[#10B981] text-white font-semibold shadow-md shadow-green-200 hover:shadow-lg transition-all"
            >
              <CheckCheck size={16} />
              <div className="text-left">
                <p className="text-sm font-semibold leading-tight">Moved to Memorized</p>
                <p className="text-[10px] text-green-200">Great job! 🎉</p>
              </div>
            </motion.button>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Grammar Detail Panel ─────────────────────────────────────────────────────
function GrammarDetailPanel({ entry }: { entry: GrammarEntry }) {
  const [answer, setAnswer] = useState('');
  const [checked, setChecked] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);

  useEffect(() => { setAnswer(''); setChecked(false); setIsCorrect(false); }, [entry.id]);

  function handleCheck() {
    const norm = (s: string) => s.trim().replace(/\s+/g, '').replace(/。/g, '').replace(/\./g, '');
    setIsCorrect(norm(answer) === norm(entry.exercise.answer));
    setChecked(true);
  }

  const st = STATUS_STYLES[entry.status];

  return (
    <div className="flex-1 overflow-y-auto bg-[#F8FAFC]">
      <div className="max-w-2xl mx-auto px-6 py-6 space-y-5">
        {/* Header */}
        <div className="flex items-start justify-between gap-3">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <Layers size={16} className="text-[#1D4ED8]" />
              <h2 className="font-bold text-gray-800">Grammar Point</h2>
              <span className="px-2 py-0.5 rounded-full text-xs font-semibold border" style={{ backgroundColor: st.bg, color: st.text, borderColor: st.border }}>
                {st.label}
              </span>
            </div>
            <h1 className="font-bold text-gray-900 text-2xl" style={{ fontFamily: "'Noto Sans JP', sans-serif" }}>{entry.point}</h1>
            <p className="text-gray-500 text-sm mt-0.5">{entry.english}</p>
          </div>
        </div>

        {/* Formula */}
        <div className="bg-white rounded-2xl border border-gray-200 p-5 shadow-sm">
          <div className="flex items-center gap-2 mb-3">
            <div className="w-1 h-5 bg-[#1D4ED8] rounded-full" />
            <p className="text-gray-700 font-semibold text-sm">Formula</p>
          </div>
          <div className="bg-[#EEF2FF] rounded-xl px-4 py-3 border border-[#C7D2FE] mb-3">
            <p className="text-[#1D4ED8] font-bold text-base" style={{ fontFamily: "'Noto Sans JP', monospace" }}>{entry.formula}</p>
          </div>
          <div className="bg-gray-50 rounded-xl px-4 py-3 border border-gray-100">
            <p className="text-gray-400 text-[10px] font-semibold uppercase tracking-wide mb-1">Breakdown</p>
            <p className="text-gray-600 text-sm">{entry.formulaBreakdown}</p>
          </div>
        </div>

        {/* Usage */}
        <div className="bg-white rounded-2xl border border-gray-200 p-5 shadow-sm">
          <div className="flex items-center gap-2 mb-3">
            <Info size={14} className="text-[#7C3AED]" />
            <p className="text-gray-700 font-semibold text-sm">Usage & Notes</p>
          </div>
          <p className="text-gray-600 text-sm leading-relaxed">{entry.usage}</p>
        </div>

        {/* Examples */}
        <div className="bg-white rounded-2xl border border-gray-200 p-5 shadow-sm">
          <div className="flex items-center gap-2 mb-4">
            <div className="w-1 h-5 bg-amber-400 rounded-full" />
            <p className="text-gray-700 font-semibold text-sm">Key Examples</p>
          </div>
          <div className="space-y-3">
            {entry.examples.map((ex, i) => (
              <div key={i} className="flex gap-3 p-3 bg-gray-50 rounded-xl border border-gray-100">
                <div className="w-5 h-5 bg-[#EEF2FF] rounded-full flex items-center justify-center text-[#1D4ED8] text-[10px] font-bold shrink-0 mt-0.5">
                  {i + 1}
                </div>
                <div>
                  <p className="text-gray-800 font-medium" style={{ fontFamily: "'Noto Sans JP', sans-serif", fontSize: '14px' }}>{ex.jp}</p>
                  <p className="text-gray-500 text-xs mt-0.5 italic">{ex.en}</p>
                </div>
                <button className="ml-auto shrink-0 w-7 h-7 rounded-full bg-white border border-gray-200 flex items-center justify-center hover:border-[#1D4ED8] transition-colors">
                  <Volume2 size={12} className="text-gray-400" />
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Practice Exercise */}
        <div className="bg-white rounded-2xl border-2 border-[#C7D2FE] p-5 shadow-sm shadow-blue-50">
          <div className="flex items-center gap-2 mb-4">
            <div className="w-6 h-6 bg-[#1D4ED8] rounded-lg flex items-center justify-center">
              <PenLine size={12} className="text-white" />
            </div>
            <p className="text-gray-800 font-semibold text-sm">Practice Exercise</p>
          </div>

          <div className="bg-[#EEF2FF] rounded-xl p-4 mb-4 border border-[#C7D2FE]">
            <p className="text-[#1D4ED8] font-semibold text-sm mb-1">📝 {entry.exercise.prompt}</p>
            <p className="text-[#1D4ED8]/70 text-xs">Hint: {entry.exercise.hint}</p>
          </div>

          <div className="relative mb-4">
            <input
              type="text"
              value={answer}
              onChange={e => { setAnswer(e.target.value); setChecked(false); }}
              placeholder="Write your answer in Japanese..."
              className="w-full px-4 py-3 bg-gray-50 border-2 border-gray-200 rounded-xl text-gray-800 outline-none focus:border-[#1D4ED8] transition-colors placeholder:text-gray-300"
              style={{ fontFamily: "'Noto Sans JP', sans-serif", fontSize: '15px' }}
              onKeyDown={e => e.key === 'Enter' && !checked && answer.trim() && handleCheck()}
              disabled={checked && isCorrect}
            />
          </div>

          <AnimatePresence>
            {checked && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                className={`mb-4 p-4 rounded-xl border ${isCorrect ? 'bg-green-50 border-green-200' : 'bg-red-50 border-red-200'}`}
              >
                <div className="flex items-center gap-2 mb-2">
                  {isCorrect
                    ? <CheckCircle2 size={16} className="text-green-600" />
                    : <X size={16} className="text-red-500" />
                  }
                  <p className={`font-semibold text-sm ${isCorrect ? 'text-green-700' : 'text-red-600'}`}>
                    {isCorrect ? 'Correct! 🎉' : 'Not quite — check below'}
                  </p>
                </div>
                {!isCorrect && (
                  <div>
                    <p className="text-gray-500 text-xs mb-1">Correct answer:</p>
                    <p className="text-gray-800 font-semibold" style={{ fontFamily: "'Noto Sans JP', sans-serif" }}>{entry.exercise.answer}</p>
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>

          <div className="flex items-center gap-2">
            {(!checked || !isCorrect) && (
              <motion.button
                whileTap={{ scale: 0.97 }}
                onClick={handleCheck}
                disabled={!answer.trim()}
                className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl font-semibold text-sm transition-all ${
                  answer.trim()
                    ? 'bg-[#1D4ED8] text-white hover:bg-[#1E40AF] shadow-md shadow-blue-200'
                    : 'bg-gray-100 text-gray-400 cursor-not-allowed'
                }`}
              >
                <CheckCheck size={16} />
                Submit & Check
              </motion.button>
            )}
            {checked && (
              <button
                onClick={() => { setAnswer(''); setChecked(false); setIsCorrect(false); }}
                className="flex items-center gap-2 px-4 py-3 rounded-xl border border-gray-200 text-gray-600 hover:bg-gray-50 text-sm font-medium transition-colors"
              >
                <RefreshCcw size={14} />
                Try Again
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Vocabulary Detail Panel ──────────────────────────────────────────────────
function VocabDetailPanel({ entry }: { entry: VocabEntry }) {
  const st = STATUS_STYLES[entry.status];
  return (
    <div className="flex-1 overflow-y-auto bg-[#F8FAFC]">
      <div className="max-w-2xl mx-auto px-6 py-6 space-y-5">
        <div className="flex items-center gap-2 mb-1">
          <BookMarked size={16} className="text-[#1D4ED8]" />
          <h2 className="font-bold text-gray-800">Vocabulary Detail</h2>
          <span className="px-2 py-0.5 rounded-full text-xs font-semibold border" style={{ backgroundColor: st.bg, color: st.text, borderColor: st.border }}>{st.label}</span>
        </div>
        <div className="bg-white rounded-3xl border border-gray-200 p-8 shadow-sm flex flex-col items-center text-center">
          <p className="text-5xl font-bold text-gray-900 mb-2" style={{ fontFamily: "'Noto Sans JP', sans-serif" }}>{entry.word}</p>
          <p className="text-gray-500 text-lg mb-1" style={{ fontFamily: "'Noto Sans JP', sans-serif" }}>{entry.reading}</p>
          <p className="text-gray-700 font-semibold">{entry.meaning}</p>
          <div className="flex items-center gap-2 mt-4">
            <span className="px-2.5 py-1 bg-blue-50 text-blue-700 text-xs font-semibold rounded-full border border-blue-100">{entry.level}</span>
            <span className="px-2.5 py-1 bg-gray-50 text-gray-600 text-xs font-medium rounded-full border border-gray-100">{entry.partOfSpeech}</span>
            <button className="w-8 h-8 rounded-full bg-[#EEF2FF] flex items-center justify-center hover:bg-[#DBEAFE] transition-colors ml-2">
              <Volume2 size={14} className="text-[#1D4ED8]" />
            </button>
          </div>
        </div>
        <div className="bg-amber-50 rounded-2xl p-5 border border-amber-100">
          <p className="text-amber-700 text-xs font-semibold uppercase mb-3">Example Sentence</p>
          <p className="text-gray-800 text-base leading-relaxed mb-2" style={{ fontFamily: "'Noto Sans JP', sans-serif" }}>{entry.example}</p>
          <p className="text-gray-500 text-sm italic">{entry.exampleEN}</p>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <motion.button whileTap={{ scale: 0.97 }} className="flex items-center justify-center gap-2 py-3.5 rounded-xl border-2 border-orange-200 bg-orange-50 text-orange-600 font-semibold hover:bg-orange-100 transition-all">
            <RotateCcw size={16} /> Keep in Review
          </motion.button>
          <motion.button whileTap={{ scale: 0.97 }} className="flex items-center justify-center gap-2 py-3.5 rounded-xl bg-gradient-to-r from-[#059669] to-[#10B981] text-white font-semibold shadow-md shadow-green-200 transition-all">
            <CheckCheck size={16} /> Memorized ✓
          </motion.button>
        </div>
      </div>
    </div>
  );
}

// ─── Mini Test Modal ──────────────────────────────────────────────────────────
function MiniTestModal({ lessonId, onClose }: { lessonId: number; onClose: () => void }) {
  const [questions] = useState(() => generateMiniTest(lessonId));
  const [current, setCurrent] = useState(0);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [showResult, setShowResult] = useState(false);
  const [showExplanation, setShowExplanation] = useState(false);

  const q = questions[current];
  const answered = answers[current] !== undefined;
  const isCorrect = answers[current] === q?.correctIndex;
  const score = questions.filter((q, i) => answers[i] === q.correctIndex).length;

  function handleAnswer(optIdx: number) {
    if (answered) return;
    setAnswers(prev => ({ ...prev, [current]: optIdx }));
    setShowExplanation(true);
  }

  function handleNext() {
    setShowExplanation(false);
    if (current + 1 >= questions.length) { setShowResult(true); }
    else { setCurrent(c => c + 1); }
  }

  const lesson = LESSONS.find(l => l.id === lessonId);

  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.9, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.9, y: 20 }}
        className="bg-white rounded-3xl shadow-2xl w-full max-w-lg overflow-hidden"
      >
        {/* Header */}
        <div className="bg-gradient-to-r from-[#7C3AED] to-[#A855F7] px-6 py-5">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <FileQuestion size={18} className="text-white" />
              <div>
                <p className="text-white font-bold text-sm">Mini-Test</p>
                <p className="text-purple-200 text-xs">{lesson?.title}: {lesson?.subtitle}</p>
              </div>
            </div>
            <button onClick={onClose} className="w-7 h-7 bg-white/20 rounded-full flex items-center justify-center hover:bg-white/30 transition-colors">
              <X size={14} className="text-white" />
            </button>
          </div>
          {!showResult && (
            <div>
              <div className="flex items-center justify-between mb-1">
                <span className="text-purple-200 text-xs">{current + 1} / {questions.length}</span>
                <span className="text-purple-200 text-xs">{Math.round(((current) / questions.length) * 100)}%</span>
              </div>
              <div className="h-1.5 bg-white/20 rounded-full overflow-hidden">
                <motion.div
                  className="h-full bg-white rounded-full"
                  animate={{ width: `${((current) / questions.length) * 100}%` }}
                  transition={{ duration: 0.3 }}
                />
              </div>
            </div>
          )}
        </div>

        <div className="p-6">
          <AnimatePresence mode="wait">
            {showResult ? (
              <motion.div key="result" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center">
                <div className="w-20 h-20 mx-auto rounded-full flex items-center justify-center mb-4" style={{ background: score >= 4 ? 'linear-gradient(135deg,#059669,#10B981)' : 'linear-gradient(135deg,#D97706,#F59E0B)' }}>
                  <Trophy size={36} className="text-white" />
                </div>
                <h3 className="text-gray-900 font-bold text-xl mb-1">Test Complete!</h3>
                <p className="text-gray-500 text-sm mb-4">You scored {score}/{questions.length}</p>
                <div className="text-5xl font-bold mb-2" style={{ color: score >= 4 ? '#059669' : '#D97706' }}>
                  {Math.round((score / questions.length) * 100)}%
                </div>
                <p className="text-gray-400 text-sm mb-6">{score >= 4 ? '🎉 Excellent! Ready for the next lesson.' : '📚 Keep practicing to strengthen your knowledge.'}</p>
                <div className="grid grid-cols-3 gap-3 mb-6">
                  <div className="bg-green-50 rounded-xl p-3 border border-green-100">
                    <p className="text-green-700 font-bold text-xl">{score}</p>
                    <p className="text-green-600 text-xs">Correct</p>
                  </div>
                  <div className="bg-red-50 rounded-xl p-3 border border-red-100">
                    <p className="text-red-600 font-bold text-xl">{questions.length - score}</p>
                    <p className="text-red-500 text-xs">Wrong</p>
                  </div>
                  <div className="bg-blue-50 rounded-xl p-3 border border-blue-100">
                    <p className="text-[#1D4ED8] font-bold text-xl">{score * 10}</p>
                    <p className="text-[#1D4ED8] text-xs">XP Earned</p>
                  </div>
                </div>
                <div className="flex gap-2">
                  <button onClick={onClose} className="flex-1 py-3 border border-gray-200 rounded-xl text-gray-600 font-semibold hover:bg-gray-50 transition-colors">
                    Back to Practice
                  </button>
                  <button onClick={() => { setCurrent(0); setAnswers({}); setShowResult(false); setShowExplanation(false); }}
                    className="flex-1 py-3 bg-[#7C3AED] text-white rounded-xl font-semibold hover:bg-[#6D28D9] transition-colors">
                    Try Again
                  </button>
                </div>
              </motion.div>
            ) : (
              <motion.div key={current} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
                <p className="text-gray-800 font-semibold text-base mb-5 leading-relaxed">{q.question}</p>
                <div className="space-y-2.5 mb-4">
                  {q.options?.map((opt, oi) => {
                    let style = 'border-gray-200 bg-gray-50 text-gray-700 hover:border-[#7C3AED] hover:bg-purple-50';
                    if (answered) {
                      if (oi === q.correctIndex) style = 'border-green-400 bg-green-50 text-green-700';
                      else if (oi === answers[current]) style = 'border-red-300 bg-red-50 text-red-600';
                      else style = 'border-gray-100 bg-gray-50 text-gray-400 opacity-60';
                    }
                    return (
                      <button
                        key={oi}
                        onClick={() => handleAnswer(oi)}
                        className={`w-full text-left px-4 py-3 rounded-xl border-2 transition-all font-medium text-sm flex items-center gap-3 ${style}`}
                      >
                        <span className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold shrink-0 ${answered && oi === q.correctIndex ? 'bg-green-500 text-white' : answered && oi === answers[current] ? 'bg-red-400 text-white' : 'bg-gray-200 text-gray-600'}`}>
                          {['A', 'B', 'C', 'D'][oi]}
                        </span>
                        <span style={{ fontFamily: "'Noto Sans JP', sans-serif" }}>{opt}</span>
                      </button>
                    );
                  })}
                </div>

                <AnimatePresence>
                  {showExplanation && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }}
                      className={`mb-4 p-3.5 rounded-xl border text-sm ${isCorrect ? 'bg-green-50 border-green-200 text-green-700' : 'bg-amber-50 border-amber-200 text-amber-700'}`}
                    >
                      <p className="font-semibold mb-1">{isCorrect ? '✓ Correct!' : '✗ Explanation'}</p>
                      <p className="text-xs">{q.explanation}</p>
                    </motion.div>
                  )}
                </AnimatePresence>

                {answered && (
                  <button
                    onClick={handleNext}
                    className="w-full py-3 bg-[#7C3AED] text-white rounded-xl font-semibold hover:bg-[#6D28D9] transition-colors flex items-center justify-center gap-2"
                  >
                    {current + 1 >= questions.length ? 'See Results' : 'Next Question'}
                    <ArrowRight size={16} />
                  </button>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.div>
    </div>
  );
}

// ─── Web Footer ───────────────────────────────────────────────────────────────
function WebFooter() {
  const navigate = useNavigate();
  return (
    <footer className="bg-white border-t border-gray-200 px-8 py-4">
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-5 h-5 bg-gradient-to-br from-[#1D4ED8] to-[#60A5FA] rounded-md flex items-center justify-center">
            <span className="text-white text-[9px]">🎓</span>
          </div>
          <span className="text-gray-400 text-xs">© 2026 LinguaAI — JLPT & HSK Learning Platform</span>
        </div>
        <nav className="flex items-center gap-1">
          {[
            { label: 'Dashboard', path: '/', icon: Home },
            { label: 'Practice Hub', path: '/practice-hub', icon: BookOpen },
            { label: 'Mock Test', path: '/mock-test', icon: Shield },
            { label: 'AI Voice', path: '/voice-roleplay', icon: Mic },
            { label: 'Kanji/Vocab', path: '/kanji-vocab', icon: Globe },
            { label: 'Grammar', path: '/grammar', icon: Globe },
            { label: 'Admin', path: '/admin', icon: User },
          ].map(({ label, path, icon: Icon }) => (
            <button
              key={label}
              onClick={() => navigate(path)}
              className="flex items-center gap-1.5 px-3 py-1.5 text-gray-400 hover:text-[#1D4ED8] hover:bg-[#EEF2FF] rounded-lg text-xs font-medium transition-colors"
            >
              <Icon size={12} />
              {label}
            </button>
          ))}
        </nav>
        <div className="flex items-center gap-3">
          <span className="text-gray-300 text-xs">Terms</span>
          <span className="text-gray-300 text-xs">Privacy</span>
          <span className="text-gray-300 text-xs">Help</span>
        </div>
      </div>
    </footer>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
//  MAIN PAGE
// ═══════════════════════════════════════════════════════════════════════════════
export function PracticeHub() {
  const [selectedLesson, setSelectedLesson] = useState(2);
  const [selectedSkill, setSelectedSkill] = useState<Skill>('kanji');
  const [selectedKanjiIdx, setSelectedKanjiIdx] = useState(0);
  const [selectedVocabIdx, setSelectedVocabIdx] = useState(0);
  const [selectedGrammarIdx, setSelectedGrammarIdx] = useState(0);
  const [kanjiStatuses, setKanjiStatuses] = useState<Record<number, ItemStatus>>({});
  const [showMiniTest, setShowMiniTest] = useState(false);
  const [miniTestLesson, setMiniTestLesson] = useState<number>(2);
  const [toast, setToast] = useState<{ msg: string; type: 'success' | 'info' } | null>(null);

  const kanjiList = KANJI_BY_LESSON[selectedLesson] ?? [];
  const vocabList = VOCAB_BY_LESSON[selectedLesson] ?? [];
  const grammarList = GRAMMAR_BY_LESSON[selectedLesson] ?? [];

  function showToast(msg: string, type: 'success' | 'info' = 'success') {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 2500);
  }

  function handleMemorized() {
    const kanji = kanjiList[selectedKanjiIdx];
    if (!kanji) return;
    setKanjiStatuses(prev => ({ ...prev, [kanji.id]: 'memorized' }));
    showToast(`「${kanji.char}」moved to Memorized! +5 XP 🎉`, 'success');
    if (selectedKanjiIdx < kanjiList.length - 1) setSelectedKanjiIdx(i => i + 1);
  }

  function handleReview() {
    const kanji = kanjiList[selectedKanjiIdx];
    if (!kanji) return;
    setKanjiStatuses(prev => ({ ...prev, [kanji.id]: 'review' }));
    showToast(`「${kanji.char}」kept in Review. Keep practicing!`, 'info');
    if (selectedKanjiIdx < kanjiList.length - 1) setSelectedKanjiIdx(i => i + 1);
  }

  function handleGenerateTest(lessonId: number) {
    setMiniTestLesson(lessonId);
    setShowMiniTest(true);
  }

  const currentKanji = kanjiList[selectedKanjiIdx];
  const currentVocab = vocabList[selectedVocabIdx];
  const currentGrammar = grammarList[selectedGrammarIdx];

  function renderDetailPanel() {
    if (selectedSkill === 'kanji') {
      return currentKanji ? (
        <KanjiDetailPanel
          entry={currentKanji}
          status={kanjiStatuses[currentKanji.id] ?? currentKanji.status}
          onMemorized={handleMemorized}
          onReview={handleReview}
          onPrev={() => setSelectedKanjiIdx(i => Math.max(0, i - 1))}
          onNext={() => setSelectedKanjiIdx(i => Math.min(kanjiList.length - 1, i + 1))}
          hasPrev={selectedKanjiIdx > 0}
          hasNext={selectedKanjiIdx < kanjiList.length - 1}
        />
      ) : (
        <EmptyDetail icon={<PenLine size={32} className="text-gray-200" />} text="Select a kanji from the list" />
      );
    }
    if (selectedSkill === 'vocabulary') {
      return currentVocab ? <VocabDetailPanel entry={currentVocab} /> : (
        <EmptyDetail icon={<BookMarked size={32} className="text-gray-200" />} text="Select a vocabulary word" />
      );
    }
    if (selectedSkill === 'grammar') {
      return currentGrammar ? <GrammarDetailPanel entry={currentGrammar} /> : (
        <EmptyDetail icon={<Layers size={32} className="text-gray-200" />} text="Select a grammar point" />
      );
    }
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-8 text-center bg-[#F8FAFC]">
        <div className="w-16 h-16 bg-gray-100 rounded-2xl flex items-center justify-center mb-4">
          {selectedSkill === 'reading' ? <BookOpen size={28} className="text-gray-300" /> : <Headphones size={28} className="text-gray-300" />}
        </div>
        <p className="text-gray-600 font-semibold mb-2">Complete Kanji & Vocabulary first</p>
        <p className="text-gray-400 text-sm max-w-xs">Build your foundation before unlocking {selectedSkill} exercises for this lesson.</p>
        <button onClick={() => setSelectedSkill('kanji')} className="mt-5 flex items-center gap-2 px-5 py-2.5 bg-[#1D4ED8] text-white rounded-xl text-sm font-semibold hover:bg-[#1E40AF] transition-colors">
          <PenLine size={14} /> Start with Kanji
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex flex-col" style={{ fontFamily: "'Inter', 'Noto Sans JP', sans-serif" }}>
      <TopNav onMobileMenu={() => {}} />

      {/* Main layout */}
      <div className="flex flex-col flex-1 pt-14" style={{ height: '100vh' }}>
        <div className="flex flex-1 overflow-hidden" style={{ height: 'calc(100vh - 56px - 53px)' }}>
          {/* Lesson Sidebar */}
          <LessonSidebar
            lessons={LESSONS}
            selected={selectedLesson}
            onSelect={id => { setSelectedLesson(id); setSelectedKanjiIdx(0); setSelectedVocabIdx(0); setSelectedGrammarIdx(0); }}
            onGenerateTest={handleGenerateTest}
          />

          {/* Skill Panel */}
          <SkillPanel
            skill={selectedSkill}
            onSkillChange={s => { setSelectedSkill(s); setSelectedKanjiIdx(0); setSelectedVocabIdx(0); setSelectedGrammarIdx(0); }}
            lessonId={selectedLesson}
            selectedKanjiIdx={selectedKanjiIdx}
            onSelectKanji={setSelectedKanjiIdx}
            selectedVocabIdx={selectedVocabIdx}
            onSelectVocab={setSelectedVocabIdx}
            selectedGrammarIdx={selectedGrammarIdx}
            onSelectGrammar={setSelectedGrammarIdx}
            kanjiStatuses={kanjiStatuses}
          />

          {/* Detail Panel */}
          {renderDetailPanel()}
        </div>

        {/* Footer */}
        <WebFooter />
      </div>

      {/* Toast */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 20, x: '-50%' }}
            animate={{ opacity: 1, y: 0, x: '-50%' }}
            exit={{ opacity: 0, y: 20, x: '-50%' }}
            className="fixed bottom-16 left-1/2 z-[300] flex items-center gap-2 px-5 py-3 rounded-2xl shadow-xl text-sm font-semibold"
            style={{ backgroundColor: toast.type === 'success' ? '#059669' : '#1D4ED8', color: 'white' }}
          >
            {toast.type === 'success' ? <CheckCircle2 size={16} /> : <Info size={16} />}
            {toast.msg}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Mini Test Modal */}
      <AnimatePresence>
        {showMiniTest && (
          <MiniTestModal lessonId={miniTestLesson} onClose={() => setShowMiniTest(false)} />
        )}
      </AnimatePresence>
    </div>
  );
}

function EmptyDetail({ icon, text }: { icon: React.ReactNode; text: string }) {
  return (
    <div className="flex-1 flex flex-col items-center justify-center bg-[#F8FAFC] text-center p-8">
      <div className="mb-3">{icon}</div>
      <p className="text-gray-400 text-sm">{text}</p>
    </div>
  );
}
