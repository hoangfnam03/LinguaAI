import { useState, useRef, useCallback, useEffect } from 'react';
import { useNavigate } from 'react-router';
import { motion, AnimatePresence } from 'motion/react';
import { DndProvider, useDrag, useDrop } from 'react-dnd';
import { HTML5Backend } from 'react-dnd-html5-backend';
import {
  Hash, BookMarked, Layers, Headphones, FileText, Trophy,
  Home, Target, Mic, Shield, GraduationCap, ChevronRight,
  Flame, Zap, Award, Sparkles, Loader2,
  CheckCircle2, XCircle, Volume2, RotateCcw, Eye, EyeOff,
  BookOpen, Info, ArrowRight, Clock,
  Link2, X, CircleCheck, AlertCircle, GripVertical,
  Star, PenLine, ListOrdered, LayoutList, Circle,
  Lightbulb, Languages, Minus, Plus, MessageSquare
} from 'lucide-react';
import { getReadingPassage } from '../services/mainScreensService';

// ─── Types ────────────────────────────────────────────────────────────────────
type ActiveNav = 'kanji' | 'vocabulary' | 'grammar' | 'reading' | 'listening' | 'mock';
type ExerciseTab = 'mc' | 'fill' | 'reorder';
type MCResult = Record<number, { chosen: number; submitted: boolean }>;
type FillResult = Record<number, { value: string; submitted: boolean }>;

interface VocabGloss {
  word: string;
  reading: string;
  meaning: string;
}

interface PassageSegment {
  text: string;
  ruby?: string;   // furigana
  vocab?: VocabGloss;
}

interface Passage {
  id: string;
  title: string;
  titleReading: string;
  jlpt: 'N5' | 'N4' | 'N3' | 'N2' | 'N1';
  source: string;
  wordCount: number;
  difficulty: number; // 1-5
  topic: string;
  estimatedMinutes: number;
  paragraphs: PassageSegment[][];
}

interface MCQuestion {
  id: number;
  question: string;
  options: string[];
  correct: number;
  explanation: string;
  lineRef?: string;
}

interface FillQuestion {
  id: number;
  before: string;
  after: string;
  answer: string[];
  hint: string;
  explanation: string;
}

interface SentenceBlock {
  id: string;
  order: number; // correct order
  text: string;
  textReading?: string;
  hint?: string;
}

// ─── Mock Data ────────────────────────────────────────────────────────────────
const PASSAGES: Passage[] = [
  {
    id: 'p1',
    title: '日本の四季と自然',
    titleReading: 'にほんのしきとしぜん',
    jlpt: 'N3',
    source: 'AI Generated · JLPT N3 Practice',
    wordCount: 287,
    difficulty: 3,
    topic: '自然・季節',
    estimatedMinutes: 6,
    paragraphs: [
      [
        { text: '日本', ruby: 'にほん', vocab: { word: '日本', reading: 'にほん', meaning: 'Nhật Bản / Japan' } },
        { text: 'は' },
        { text: '四季', ruby: 'しき', vocab: { word: '四季', reading: 'しき', meaning: 'Bốn mùa / Four seasons' } },
        { text: 'が' },
        { text: 'はっきりして' },
        { text: 'いる' },
        { text: '国', ruby: 'くに', vocab: { word: '国', reading: 'くに', meaning: 'Đất nước / Country' } },
        { text: 'として、' },
        { text: '世界', ruby: 'せかい' },
        { text: 'に' },
        { text: '知られて', ruby: 'しられて' },
        { text: 'います。' },
        { text: '春', ruby: 'はる', vocab: { word: '春', reading: 'はる', meaning: 'Mùa xuân / Spring' } },
        { text: 'には' },
        { text: '桜', ruby: 'さくら', vocab: { word: '桜', reading: 'さくら', meaning: 'Hoa anh đào / Cherry blossom' } },
        { text: 'が' },
        { text: '咲き', ruby: 'さき', vocab: { word: '咲く', reading: 'さく', meaning: 'Nở (hoa) / To bloom' } },
        { text: '、' },
        { text: '夏', ruby: 'なつ', vocab: { word: '夏', reading: 'なつ', meaning: 'Mùa hè / Summer' } },
        { text: 'には' },
        { text: '花火', ruby: 'はなび', vocab: { word: '花火', reading: 'はなび', meaning: 'Pháo hoa / Fireworks' } },
        { text: 'や' },
        { text: '祭り', ruby: 'まつり', vocab: { word: '祭り', reading: 'まつり', meaning: 'Lễ hội / Festival' } },
        { text: 'が' },
        { text: '行われます', ruby: 'おこなわれます' },
        { text: '。' },
      ],
      [
        { text: '秋', ruby: 'あき', vocab: { word: '秋', reading: 'あき', meaning: 'Mùa thu / Autumn' } },
        { text: 'に' },
        { text: 'なると' },
        { text: '、' },
        { text: '山', ruby: 'やま' },
        { text: 'の' },
        { text: '木々', ruby: 'きぎ', vocab: { word: '木々', reading: 'きぎ', meaning: 'Những cây cối / Trees' } },
        { text: 'は' },
        { text: '赤や黄色', ruby: 'あかやきいろ' },
        { text: 'に' },
        { text: '色づき', ruby: 'いろづき', vocab: { word: '色づく', reading: 'いろづく', meaning: 'Đổi màu sắc / To change color' } },
        { text: '、' },
        { text: '紅葉', ruby: 'こうよう', vocab: { word: '紅葉', reading: 'こうよう', meaning: 'Lá đỏ mùa thu / Autumn foliage' } },
        { text: 'を' },
        { text: '楽しむ', ruby: 'たのしむ' },
        { text: '人々', ruby: 'ひとびと' },
        { text: 'が' },
        { text: '増えます', ruby: 'ふえます' },
        { text: '。' },
        { text: '冬', ruby: 'ふゆ', vocab: { word: '冬', reading: 'ふゆ', meaning: 'Mùa đông / Winter' } },
        { text: 'には' },
        { text: '雪', ruby: 'ゆき', vocab: { word: '雪', reading: 'ゆき', meaning: 'Tuyết / Snow' } },
        { text: 'が' },
        { text: '降り', ruby: 'ふり' },
        { text: '、' },
        { text: '北海道', ruby: 'ほっかいどう', vocab: { word: '北海道', reading: 'ほっかいどう', meaning: 'Hokkaido (đảo phía bắc Nhật)' } },
        { text: 'などでは' },
        { text: '美しい', ruby: 'うつくしい' },
        { text: '雪景色', ruby: 'ゆきげしき', vocab: { word: '雪景色', reading: 'ゆきげしき', meaning: 'Cảnh tuyết rơi / Snow landscape' } },
        { text: 'が' },
        { text: '見られます', ruby: 'みられます' },
        { text: '。' },
      ],
      [
        { text: 'また' },
        { text: '、' },
        { text: '日本の' },
        { text: '自然', ruby: 'しぜん', vocab: { word: '自然', reading: 'しぜん', meaning: 'Thiên nhiên / Nature' } },
        { text: 'は' },
        { text: '地域', ruby: 'ちいき', vocab: { word: '地域', reading: 'ちいき', meaning: 'Vùng / Region' } },
        { text: 'によって' },
        { text: '大きく' },
        { text: '異なります', ruby: 'ことなります', vocab: { word: '異なる', reading: 'ことなる', meaning: 'Khác nhau / To differ' } },
        { text: '。' },
        { text: '南', ruby: 'みなみ' },
        { text: 'の' },
        { text: '沖縄', ruby: 'おきなわ', vocab: { word: '沖縄', reading: 'おきなわ', meaning: 'Okinawa' } },
        { text: 'では' },
        { text: '亜熱帯', ruby: 'あねったい', vocab: { word: '亜熱帯', reading: 'あねったい', meaning: 'Cận nhiệt đới / Subtropical' } },
        { text: 'の' },
        { text: '気候', ruby: 'きこう', vocab: { word: '気候', reading: 'きこう', meaning: 'Khí hậu / Climate' } },
        { text: 'が' },
        { text: '見られる' },
        { text: '一方で' },
        { text: '、' },
        { text: '北', ruby: 'きた' },
        { text: 'の' },
        { text: '北海道' },
        { text: 'では' },
        { text: '寒冷な', ruby: 'かんれいな', vocab: { word: '寒冷', reading: 'かんれい', meaning: 'Lạnh giá / Cold' } },
        { text: '気候' },
        { text: 'が' },
        { text: '続きます', ruby: 'つづきます' },
        { text: '。' },
        { text: 'こうした' },
        { text: '多様な', ruby: 'たような', vocab: { word: '多様', reading: 'たよう', meaning: 'Đa dạng / Diverse' } },
        { text: '自然環境', ruby: 'しぜんかんきょう' },
        { text: 'が' },
        { text: '、' },
        { text: '日本' },
        { text: 'を' },
        { text: '豊かな', ruby: 'ゆたかな' },
        { text: '国' },
        { text: 'にしています。' },
      ],
    ],
  },
];

const MC_QUESTIONS: MCQuestion[] = [
  {
    id: 1,
    question: '日本の春には何が有名ですか？',
    options: ['雪景色', '桜と花見', '紅葉', 'お祭りと花火'],
    correct: 1,
    explanation: '第一段落に「春には桜が咲き」と書いてあります。桜（さくら）は春の象徴です。',
    lineRef: '第1段落',
  },
  {
    id: 2,
    question: '秋になると山の木々はどうなりますか？',
    options: ['雪が降る', '桜が咲く', '赤や黄色に色づく', '祭りが行われる'],
    correct: 2,
    explanation: '第二段落に「山の木々は赤や黄色に色づき、紅葉を楽しむ」と書いてあります。',
    lineRef: '第2段落',
  },
  {
    id: 3,
    question: '北海道の気候はどのように説明されていますか？',
    options: ['亜熱帯の気候', '温暖で過ごしやすい', '寒冷な気候', '四季がない'],
    correct: 2,
    explanation: '第三段落に「北の北海道では寒冷な気候が続きます」と書いてあります。',
    lineRef: '第3段落',
  },
  {
    id: 4,
    question: 'この文章の主なテーマは何ですか？',
    options: ['日本の食文化', '日本の四季と地域の自然の多様性', '日本の祭りの歴史', '沖縄の観光地'],
    correct: 1,
    explanation: 'タイトル「日本の四季と自然」の通り、四季の特徴と地域による自然の違いが主なテーマです。',
    lineRef: 'タイトル',
  },
];

const FILL_QUESTIONS: FillQuestion[] = [
  {
    id: 1,
    before: '日本は四季が',
    after: 'している国として知られています。',
    answer: ['はっきり'],
    hint: 'V-て形 → 「はっきりして」',
    explanation: '「はっきり」は「明確に / clearly」という意味の副詞。「はっきりしている」で「明確である」。',
  },
  {
    id: 2,
    before: '秋になると、山の木々は赤や黄色に',
    after: '、紅葉を楽しむ人々が増えます。',
    answer: ['色づき', '色づいて'],
    hint: '色づく → 連用形 (ます形の語幹)',
    explanation: '「色づく」(いろづく) = 「色がつく / to take on color」。連用形「色づき」で前の文と接続。',
  },
  {
    id: 3,
    before: '南の沖縄では亜熱帯の気候が見られる',
    after: '、北の北海道では寒冷な気候が続きます。',
    answer: ['一方で', '一方、'],
    hint: 'A 一方で B = On the other hand / Meanwhile',
    explanation: '「一方で」は「〜する一方で、〜」のように対比を表す表現。逆接・対比に使う接続表現。',
  },
];

const SENTENCE_BLOCKS_CORRECT: SentenceBlock[] = [
  { id: 's1', order: 1, text: '日本には春・夏・秋・冬の四つの季節があります。', textReading: 'にほんにははる・なつ・あき・ふゆのよっつのきせつがあります。', hint: 'Introduction — sets the main topic' },
  { id: 's2', order: 2, text: 'それぞれの季節に美しい自然の景色が楽しめます。', textReading: 'それぞれのきせつにうつくしいしぜんのけしきがたのしめます。', hint: 'Continues the main idea: each season has beauty' },
  { id: 's3', order: 3, text: 'たとえば、春には桜が咲き、秋には紅葉が見られます。', textReading: 'たとえば、はるにはさくらがさき、あきにはこうようがみられます。', hint: '"For example" — gives specific details' },
  { id: 's4', order: 4, text: 'また、地域によって気候が大きく異なるのも特徴の一つです。', textReading: 'また、ちいきによってきこうがおおきくことなるのもとくちょうのひとつです。', hint: '"Also" — adds another point' },
  { id: 's5', order: 5, text: 'このような豊かな自然が、日本を魅力的な国にしています。', textReading: 'このようなゆたかなしぜんが、にほんをみりょくてきなくににしています。', hint: 'Conclusion — wraps up the topic' },
];

// ─── Left Sidebar ─────────────────────────────────────────────────────────────
function LeftSidebar({ active, onNav }: { active: ActiveNav; onNav: (n: ActiveNav) => void }) {
  const navigate = useNavigate();
  const NAV = [
    { id: 'kanji' as ActiveNav, label: 'Kanji', jpLabel: '漢字', icon: Hash, count: 342 },
    { id: 'vocabulary' as ActiveNav, label: 'Vocabulary', jpLabel: '語彙', icon: BookMarked, count: 890 },
    { id: 'grammar' as ActiveNav, label: 'Grammar', jpLabel: '文法', icon: Layers, count: 84 },
    { id: 'reading' as ActiveNav, label: 'Reading', jpLabel: '読解', icon: FileText, count: 24 },
    { id: 'listening' as ActiveNav, label: 'Listening', jpLabel: '聴解', icon: Headphones, count: 36 },
    { id: 'mock' as ActiveNav, label: 'Mock Exams', jpLabel: '模擬試験', icon: Trophy, count: 8 },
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
          {NAV.map(({ id, label, jpLabel, icon: Icon, count }) => {
            const isActive = active === id;
            return (
              <button key={id} onClick={() => {
                onNav(id);
                if (id === 'kanji') navigate('/kanji-vocab');
                if (id === 'grammar') navigate('/grammar');
                if (id === 'reading') navigate('/reading');
                if (id === 'listening') navigate('/listening');
                if (id === 'mock') navigate('/proctored-exam');
              }}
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
              { label: 'Mock Test', icon: Shield, path: '/mock-test' },
              { label: 'AI Voice', icon: Mic, path: '/voice-roleplay' },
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

// ─── Action Bar ───────────────────────────────────────────────────────────────
function ActionBar({ onGenerate, isLoading }: { onGenerate: () => void; isLoading: boolean }) {
  const [url, setUrl] = useState('');
  const [focused, setFocused] = useState(false);

  const suggestions = [
    'NHK Web Easy', 'Wikipedia 日本語', 'Asahi Shimbun', 'Custom text…'
  ];

  return (
    <div className="bg-white border-b border-gray-200 px-7 py-4 shrink-0">
      <div className="flex items-center gap-3">
        {/* URL input */}
        <div className={`flex-1 relative flex items-center border-2 rounded-2xl transition-all overflow-hidden ${focused ? 'border-[#1D4ED8] bg-white shadow-md shadow-blue-50' : 'border-gray-200 bg-gray-50'}`}>
          <div className="pl-4 pr-2 shrink-0">
            <Link2 size={15} className={focused ? 'text-[#1D4ED8]' : 'text-gray-400'} />
          </div>
          <input
            type="text"
            placeholder="Paste article URL or type Japanese text here…"
            value={url}
            onChange={e => setUrl(e.target.value)}
            onFocus={() => setFocused(true)}
            onBlur={() => setFocused(false)}
            className="flex-1 py-3 pr-4 bg-transparent outline-none text-sm text-gray-700 placeholder:text-gray-400 min-w-0"
          />
          {url && (
            <button onClick={() => setUrl('')} className="pr-3">
              <X size={13} className="text-gray-400 hover:text-gray-600" />
            </button>
          )}
        </div>

        {/* Quick source pills */}
        <div className="hidden lg:flex items-center gap-1.5">
          {suggestions.slice(0, 3).map(s => (
            <button key={s} onClick={() => setUrl(s === 'NHK Web Easy' ? 'https://www3.nhk.or.jp/news/easy/' : '')}
              className="px-3 py-2 text-xs font-semibold text-gray-500 bg-gray-100 rounded-xl hover:bg-gray-200 hover:text-gray-700 transition-colors whitespace-nowrap border border-transparent hover:border-gray-200">
              {s}
            </button>
          ))}
        </div>

        <div className="w-px h-7 bg-gray-200 shrink-0" />

        {/* Generate button */}
        <motion.button
          onClick={onGenerate}
          disabled={isLoading}
          whileTap={{ scale: 0.97 }}
          className="flex items-center gap-2.5 px-5 py-3 rounded-2xl font-bold text-sm text-white whitespace-nowrap disabled:opacity-80 transition-all relative overflow-hidden"
          style={{ background: 'linear-gradient(135deg, #1D4ED8 0%, #7C3AED 100%)', boxShadow: '0 4px 16px rgba(29,78,216,0.35)' }}
        >
          {/* Shimmer effect */}
          {!isLoading && (
            <motion.div
              className="absolute inset-0 opacity-20"
              style={{ background: 'linear-gradient(90deg, transparent, white, transparent)' }}
              animate={{ x: ['-100%', '200%'] }}
              transition={{ repeat: Infinity, duration: 2.5, ease: 'easeInOut' }}
            />
          )}
          {isLoading ? (
            <>
              <Loader2 size={15} className="animate-spin" />
              <span>Generating…</span>
            </>
          ) : (
            <>
              <Sparkles size={15} />
              <span>✨ AI Generate Exercise</span>
            </>
          )}
        </motion.button>
      </div>

      {/* Tags / info row */}
      <div className="flex items-center gap-3 mt-3">
        <span className="text-gray-400 text-xs font-medium">Try:</span>
        {['JLPT N3 passage', '短い日記', '環境問題', '科学技術', '文化紹介'].map(tag => (
          <button key={tag} onClick={() => setUrl(tag)}
            className="px-2.5 py-1 bg-gray-100 hover:bg-[#EEF2FF] hover:text-[#1D4ED8] text-gray-500 text-[11px] font-semibold rounded-lg transition-colors">
            {tag}
          </button>
        ))}
        <div className="ml-auto flex items-center gap-1.5 text-gray-400 text-xs">
          <Sparkles size={11} className="text-[#7C3AED]" />
          <span>AI-powered · GPT-4o</span>
        </div>
      </div>
    </div>
  );
}

// ─── Vocab Tooltip ────────────────────────────────────────────────────────────
function VocabTooltip({ vocab, children }: { vocab: VocabGloss; children: React.ReactNode }) {
  const [show, setShow] = useState(false);
  return (
    <span className="relative inline-block">
      <span
        className="underline decoration-dotted decoration-[#1D4ED8] underline-offset-2 cursor-help hover:bg-[#EEF2FF] hover:text-[#1D4ED8] rounded px-0.5 transition-colors"
        onMouseEnter={() => setShow(true)}
        onMouseLeave={() => setShow(false)}
      >
        {children}
      </span>
      <AnimatePresence>
        {show && (
          <motion.span
            initial={{ opacity: 0, y: 6, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 6, scale: 0.95 }}
            transition={{ duration: 0.15 }}
            style={{ display: 'block', position: 'absolute', bottom: '100%', left: '50%', transform: 'translateX(-50%)', marginBottom: '8px', zIndex: 50, pointerEvents: 'none' }}
          >
            <span style={{ display: 'block' }} className="bg-gray-900 text-white px-3 py-2 rounded-xl shadow-xl text-xs whitespace-nowrap min-w-[140px] text-center">
              <span style={{ display: 'block', fontFamily: "'Noto Sans JP', sans-serif" }} className="font-bold">{vocab.word}</span>
              <span style={{ display: 'block' }} className="text-gray-300 text-[10px]">{vocab.reading}</span>
              <span style={{ display: 'block' }} className="border-t border-gray-700 mt-1.5 pt-1.5 text-blue-300 font-medium">{vocab.meaning}</span>
            </span>
          </motion.span>
        )}
      </AnimatePresence>
    </span>
  );
}

// ─── Reading Passage Panel ────────────────────────────────────────────────────
function PassagePanel({ passage, fontSize, showFurigana, onToggleFurigana, onFontSize }:
  { passage: Passage; fontSize: number; showFurigana: boolean; onToggleFurigana: () => void; onFontSize: (d: number) => void }) {
  const passageRef = useRef<HTMLDivElement>(null);
  const [scrollPct, setScrollPct] = useState(0);
  const [readTime, setReadTime] = useState(0);

  useEffect(() => {
    const el = passageRef.current;
    if (!el) return;
    const handler = () => {
      const { scrollTop, scrollHeight, clientHeight } = el;
      setScrollPct(Math.min(100, Math.round((scrollTop / (scrollHeight - clientHeight)) * 100)));
    };
    el.addEventListener('scroll', handler);
    return () => el.removeEventListener('scroll', handler);
  }, []);

  useEffect(() => {
    const t = setInterval(() => setReadTime(p => p + 1), 1000);
    return () => clearInterval(t);
  }, []);

  const formatTime = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

  return (
    <div className="flex flex-col h-full overflow-hidden">
      {/* Passage header */}
      <div className="px-6 py-4 border-b border-gray-100 bg-white shrink-0">
        <div className="flex items-start justify-between gap-3 mb-3">
          <div>
            <div className="flex items-center gap-2 mb-1.5">
              <span className="px-2.5 py-0.5 text-[10px] font-bold rounded-full bg-[#EEF2FF] text-[#1D4ED8] border border-[#C7D2FE]">{passage.jlpt}</span>
              <span className="px-2.5 py-0.5 text-[10px] font-semibold rounded-full bg-gray-100 text-gray-500">{passage.topic}</span>
              <div className="flex items-center gap-1">
                {Array.from({ length: 5 }, (_, i) => (
                  <Star key={i} size={10} className={i < passage.difficulty ? 'text-amber-400' : 'text-gray-200'} fill={i < passage.difficulty ? '#FBBF24' : 'transparent'} />
                ))}
              </div>
            </div>
            <h2 className="font-bold text-gray-900 text-base leading-tight" style={{ fontFamily: "'Noto Sans JP', sans-serif" }}>
              {passage.title}
            </h2>
            <p className="text-gray-400 text-xs mt-0.5" style={{ fontFamily: "'Noto Sans JP', sans-serif" }}>{passage.titleReading}</p>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            {/* Font size */}
            <button onClick={() => onFontSize(-1)} className="w-7 h-7 rounded-lg bg-gray-100 hover:bg-gray-200 flex items-center justify-center transition-colors">
              <Minus size={12} className="text-gray-500" />
            </button>
            <span className="text-[10px] font-bold text-gray-400 w-6 text-center">{fontSize}</span>
            <button onClick={() => onFontSize(1)} className="w-7 h-7 rounded-lg bg-gray-100 hover:bg-gray-200 flex items-center justify-center transition-colors">
              <Plus size={12} className="text-gray-500" />
            </button>
            <div className="w-px h-5 bg-gray-200 mx-1" />
            {/* Furigana toggle */}
            <button onClick={onToggleFurigana}
              className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-[11px] font-bold transition-all ${showFurigana ? 'bg-[#1D4ED8] text-white' : 'bg-gray-100 text-gray-500 hover:bg-gray-200'}`}>
              <Languages size={12} />
              <span>ふりがな</span>
            </button>
          </div>
        </div>

        {/* Stats row */}
        <div className="flex items-center gap-4">
          {[
            { icon: BookOpen, label: `${passage.wordCount} words`, color: '#6B7280' },
            { icon: Clock, label: `~${passage.estimatedMinutes} min`, color: '#6B7280' },
            { icon: Clock, label: formatTime(readTime), color: '#1D4ED8', highlight: true },
          ].map((s, i) => (
            <div key={i} className={`flex items-center gap-1.5 ${s.highlight ? 'bg-[#EEF2FF] px-2.5 py-1 rounded-lg' : ''}`}>
              <s.icon size={11} style={{ color: s.color }} />
              <span className="text-xs font-semibold" style={{ color: s.color }}>{s.label}</span>
            </div>
          ))}
          <div className="ml-auto flex items-center gap-2 text-xs text-gray-400">
            <span className="font-semibold">{scrollPct}%</span>
            <span>read</span>
          </div>
        </div>

        {/* Scroll progress */}
        <div className="mt-2 h-1 bg-gray-100 rounded-full overflow-hidden">
          <motion.div
            className="h-full rounded-full bg-gradient-to-r from-[#1D4ED8] to-[#7C3AED]"
            animate={{ width: `${scrollPct}%` }}
            transition={{ duration: 0.2 }}
          />
        </div>
      </div>

      {/* Source */}
      <div className="px-6 py-2 bg-amber-50 border-b border-amber-100 shrink-0 flex items-center gap-2">
        <Info size={11} className="text-amber-500 shrink-0" />
        <p className="text-amber-700 text-[11px] font-semibold">{passage.source}</p>
        <span className="ml-auto text-amber-500 text-[10px]">Hover underlined words for definitions</span>
      </div>

      {/* Passage text */}
      <div ref={passageRef} className="flex-1 overflow-y-auto px-6 py-6">
        <div className="space-y-6 max-w-none">
          {passage.paragraphs.map((para, pi) => (
            <div key={pi} className="leading-loose text-gray-800"
              style={{ fontSize: `${fontSize}px`, lineHeight: showFurigana ? '2.6' : '1.9', fontFamily: "'Noto Sans JP', sans-serif" }}>
              {para.map((seg, si) => {
                const inner = showFurigana && seg.ruby
                  ? <ruby key={si}>{seg.text}<rt className="text-[10px] text-gray-400 font-normal">{seg.ruby}</rt></ruby>
                  : <span key={si}>{seg.text}</span>;
                if (seg.vocab) {
                  return <VocabTooltip key={si} vocab={seg.vocab}>{inner}</VocabTooltip>;
                }
                return inner;
              })}
            </div>
          ))}
        </div>

        {/* Passage end card */}
        <div className="mt-8 p-5 bg-gradient-to-br from-[#EEF2FF] to-white border border-[#C7D2FE] rounded-3xl text-center">
          <div className="w-10 h-10 bg-[#1D4ED8] rounded-2xl flex items-center justify-center mx-auto mb-3">
            <CheckCircle2 size={20} className="text-white" />
          </div>
          <p className="font-bold text-gray-800 text-sm mb-1">You've finished reading!</p>
          <p className="text-gray-400 text-xs">Now try the exercises on the right →</p>
        </div>
      </div>
    </div>
  );
}

// ─── Multiple Choice Exercise ─────────────────────────────────────────────────
function MultipleChoiceExercise() {
  const [results, setResults] = useState<MCResult>({});
  const [currentQ, setCurrentQ] = useState(0);
  const [score, setScore] = useState<number | null>(null);

  const q = MC_QUESTIONS[currentQ];

  function choose(qId: number, optIdx: number) {
    if (results[qId]?.submitted) return;
    setResults(prev => ({ ...prev, [qId]: { chosen: optIdx, submitted: false } }));
  }

  function submit() {
    const current = results[q.id];
    if (!current || current.submitted) return;
    setResults(prev => ({ ...prev, [q.id]: { ...current, submitted: true } }));
  }

  function finalScore() {
    let correct = 0;
    MC_QUESTIONS.forEach(q => {
      if (results[q.id]?.submitted && results[q.id]?.chosen === q.correct) correct++;
    });
    setScore(correct);
  }

  const allSubmitted = MC_QUESTIONS.every(q => results[q.id]?.submitted);
  const currentResult = results[q.id];
  const isCorrect = currentResult?.submitted && currentResult?.chosen === q.correct;
  const isWrong = currentResult?.submitted && currentResult?.chosen !== q.correct;

  return (
    <div className="h-full flex flex-col overflow-hidden">
      {/* Question navigation */}
      <div className="px-5 py-3 border-b border-gray-100 flex items-center gap-2 shrink-0">
        {MC_QUESTIONS.map((mq, i) => {
          const r = results[mq.id];
          const done = r?.submitted;
          const correct = done && r?.chosen === mq.correct;
          return (
            <button key={mq.id} onClick={() => setCurrentQ(i)}
              className={`w-8 h-8 rounded-xl text-xs font-bold transition-all ${i === currentQ ? 'scale-110 shadow-md' : ''} ${done ? (correct ? 'bg-green-100 text-green-700 border-2 border-green-200' : 'bg-red-100 text-red-600 border-2 border-red-200') : (i === currentQ ? 'bg-[#1D4ED8] text-white' : 'bg-gray-100 text-gray-500 hover:bg-gray-200')}`}>
              {done ? (correct ? '✓' : '✗') : i + 1}
            </button>
          );
        })}
        <div className="ml-auto flex items-center gap-2">
          {allSubmitted && score === null && (
            <button onClick={finalScore}
              className="px-4 py-2 bg-gradient-to-r from-[#059669] to-[#10B981] text-white rounded-xl text-xs font-bold shadow-md shadow-green-200 hover:shadow-lg transition-all">
              View Score
            </button>
          )}
        </div>
      </div>

      {/* Score card */}
      <AnimatePresence>
        {score !== null && (
          <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}
            className="mx-5 mt-4 p-4 bg-gradient-to-br from-[#ECFDF5] to-white border-2 border-green-200 rounded-2xl flex items-center gap-4 shrink-0">
            <div className="w-14 h-14 rounded-2xl bg-green-100 flex items-center justify-center shrink-0">
              <span className="text-2xl font-bold text-green-700">{score}/{MC_QUESTIONS.length}</span>
            </div>
            <div>
              <p className="font-bold text-green-800">{score === MC_QUESTIONS.length ? '完璧！All correct! 🎉' : score >= 3 ? 'よくできました！Great job!' : 'もう少し！Keep practicing!'}</p>
              <p className="text-green-600 text-xs mt-0.5">{Math.round((score / MC_QUESTIONS.length) * 100)}% accuracy · JLPT N3 Reading</p>
            </div>
            <button onClick={() => { setResults({}); setScore(null); setCurrentQ(0); }} className="ml-auto flex items-center gap-1.5 px-3 py-2 bg-white border border-green-200 rounded-xl text-green-700 text-xs font-bold hover:bg-green-50 transition-colors">
              <RotateCcw size={12} /> Retry
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Question */}
      <div className="flex-1 overflow-y-auto px-5 py-4">
        <AnimatePresence mode="wait">
          <motion.div key={q.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}>
            {/* Ref label */}
            {q.lineRef && (
              <div className="flex items-center gap-1.5 mb-3">
                <div className="w-1 h-4 bg-[#1D4ED8] rounded-full" />
                <span className="text-[#1D4ED8] text-[10px] font-bold uppercase">{q.lineRef}</span>
              </div>
            )}

            {/* Question text */}
            <div className="bg-[#EEF2FF] rounded-2xl px-5 py-4 mb-5 border border-[#C7D2FE]">
              <div className="flex items-start gap-3">
                <div className="w-7 h-7 bg-[#1D4ED8] rounded-xl flex items-center justify-center shrink-0 mt-0.5">
                  <span className="text-white text-xs font-bold">{currentQ + 1}</span>
                </div>
                <p className="font-bold text-gray-800 leading-relaxed" style={{ fontFamily: "'Noto Sans JP', sans-serif" }}>
                  {q.question}
                </p>
              </div>
            </div>

            {/* Options */}
            <div className="space-y-2.5 mb-4">
              {q.options.map((opt, i) => {
                const chosen = currentResult?.chosen === i;
                const submitted = currentResult?.submitted;
                const correct = i === q.correct;
                let bg = 'bg-white border-gray-200 hover:border-gray-300 hover:bg-gray-50';
                let icon = null;
                if (submitted) {
                  if (correct) { bg = 'bg-green-50 border-green-300'; icon = <CircleCheck size={16} className="text-green-500 shrink-0" />; }
                  else if (chosen) { bg = 'bg-red-50 border-red-300'; icon = <XCircle size={16} className="text-red-400 shrink-0" />; }
                  else { bg = 'bg-white border-gray-100 opacity-60'; }
                } else if (chosen) {
                  bg = 'bg-[#EEF2FF] border-[#1D4ED8] shadow-md shadow-blue-50';
                }
                return (
                  <motion.button key={i} onClick={() => choose(q.id, i)} whileTap={{ scale: 0.99 }}
                    className={`w-full text-left px-4 py-3.5 rounded-2xl border-2 transition-all flex items-center gap-3 ${bg} ${submitted ? 'cursor-default' : 'cursor-pointer'}`}>
                    <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center shrink-0 font-bold text-xs transition-all ${submitted && correct ? 'bg-green-500 border-green-500 text-white' : submitted && chosen ? 'bg-red-400 border-red-400 text-white' : chosen ? 'bg-[#1D4ED8] border-[#1D4ED8] text-white' : 'border-gray-300 text-gray-400'}`}>
                      {String.fromCharCode(65 + i)}
                    </div>
                    <span className={`text-sm flex-1 ${submitted && correct ? 'font-bold text-green-700' : submitted && chosen && !correct ? 'text-red-500' : 'text-gray-700'}`}
                      style={{ fontFamily: "'Noto Sans JP', sans-serif" }}>
                      {opt}
                    </span>
                    {icon}
                  </motion.button>
                );
              })}
            </div>

            {/* Explanation */}
            <AnimatePresence>
              {currentResult?.submitted && (
                <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                  className={`rounded-2xl px-4 py-3.5 border-2 mb-4 ${isCorrect ? 'bg-green-50 border-green-200' : 'bg-red-50 border-red-200'}`}>
                  <div className="flex items-start gap-2">
                    {isCorrect ? <CircleCheck size={15} className="text-green-500 mt-0.5 shrink-0" /> : <AlertCircle size={15} className="text-red-400 mt-0.5 shrink-0" />}
                    <div>
                      <p className={`text-xs font-bold mb-1 ${isCorrect ? 'text-green-700' : 'text-red-600'}`}>
                        {isCorrect ? '正解！Correct!' : '不正解。Incorrect.'}
                      </p>
                      <p className="text-gray-600 text-xs leading-relaxed" style={{ fontFamily: "'Noto Sans JP', sans-serif" }}>{q.explanation}</p>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Controls */}
            <div className="flex items-center gap-2">
              {!currentResult?.submitted && (
                <motion.button onClick={submit} disabled={currentResult?.chosen === undefined} whileTap={{ scale: 0.97 }}
                  className="flex-1 py-3.5 rounded-2xl font-bold text-sm text-white disabled:opacity-50 transition-all"
                  style={{ background: 'linear-gradient(135deg, #1D4ED8, #4F46E5)', boxShadow: '0 4px 12px rgba(29,78,216,0.25)' }}>
                  Submit Answer
                </motion.button>
              )}
              {currentResult?.submitted && currentQ < MC_QUESTIONS.length - 1 && (
                <button onClick={() => setCurrentQ(q => q + 1)}
                  className="flex-1 flex items-center justify-center gap-2 py-3.5 rounded-2xl font-bold text-sm bg-gray-800 text-white hover:bg-gray-900 transition-colors">
                  Next Question <ArrowRight size={15} />
                </button>
              )}
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}

// ─── Fill in Blanks Exercise ──────────────────────────────────────────────────
function FillBlanksExercise() {
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [results, setResults] = useState<FillResult>({});
  const [hints, setHints] = useState<Set<number>>(new Set());
  const [allDone, setAllDone] = useState(false);

  function handleInput(id: number, value: string) {
    if (results[id]?.submitted) return;
    setAnswers(prev => ({ ...prev, [id]: value }));
    setResults(prev => ({ ...prev, [id]: { value, submitted: false } }));
  }

  function submitOne(q: FillQuestion) {
    const val = answers[q.id]?.trim() || '';
    const norm = (s: string) => s.replace(/[、。\s]/g, '').trim();
    const isCorrect = q.answer.some(a => norm(a) === norm(val) || norm(a).includes(norm(val)));
    setResults(prev => ({ ...prev, [q.id]: { value: val, submitted: true } }));
  }

  function submitAll() {
    FILL_QUESTIONS.forEach(q => {
      if (!results[q.id]?.submitted) submitOne(q);
    });
    setAllDone(true);
  }

  const score = FILL_QUESTIONS.filter(q => {
    const r = results[q.id];
    if (!r?.submitted) return false;
    const norm = (s: string) => s.replace(/[、。\s]/g, '').trim();
    return q.answer.some(a => norm(a) === norm(r.value) || norm(a).includes(norm(r.value)));
  }).length;

  return (
    <div className="h-full flex flex-col overflow-hidden">
      <div className="px-5 py-3 border-b border-gray-100 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-2">
          <PenLine size={14} className="text-[#1D4ED8]" />
          <span className="font-bold text-gray-700 text-sm">Fill in the Blanks</span>
          <span className="text-[10px] bg-[#EEF2FF] text-[#1D4ED8] px-2 py-0.5 rounded-full font-bold">{FILL_QUESTIONS.length} items</span>
        </div>
        {allDone && (
          <div className="flex items-center gap-2">
            <span className="font-bold text-sm" style={{ color: score === FILL_QUESTIONS.length ? '#059669' : '#D97706' }}>
              {score}/{FILL_QUESTIONS.length}
            </span>
            <button onClick={() => { setAnswers({}); setResults({}); setHints(new Set()); setAllDone(false); }}
              className="flex items-center gap-1 px-3 py-1.5 bg-gray-100 rounded-xl text-gray-600 text-xs font-bold hover:bg-gray-200 transition-colors">
              <RotateCcw size={11} /> Reset
            </button>
          </div>
        )}
      </div>

      <div className="flex-1 overflow-y-auto px-5 py-5 space-y-5">
        {FILL_QUESTIONS.map((q, i) => {
          const r = results[q.id];
          const submitted = r?.submitted;
          const norm = (s: string) => s.replace(/[、。\s]/g, '').trim();
          const correct = submitted && q.answer.some(a => norm(a) === norm(r.value) || norm(a).includes(norm(r.value)));
          const showHint = hints.has(q.id);

          return (
            <motion.div key={q.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.08 }}
              className={`rounded-3xl border-2 p-5 transition-all ${submitted ? (correct ? 'border-green-200 bg-green-50/40' : 'border-red-200 bg-red-50/40') : 'border-gray-200 bg-white hover:border-gray-300'}`}>
              {/* Q number */}
              <div className="flex items-center gap-2 mb-4">
                <div className={`w-7 h-7 rounded-xl flex items-center justify-center text-xs font-bold ${submitted ? (correct ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-600') : 'bg-[#EEF2FF] text-[#1D4ED8]'}`}>
                  {submitted ? (correct ? '✓' : '✗') : i + 1}
                </div>
                <span className="text-gray-400 text-[10px] font-bold uppercase">Fill in the blank</span>
                {submitted && correct && <span className="ml-auto text-green-600 text-xs font-bold">+10 XP</span>}
              </div>

              {/* Sentence with blank */}
              <div className="bg-gray-50 rounded-2xl px-4 py-3.5 mb-4 border border-gray-100">
                <p className="text-gray-700 leading-loose" style={{ fontFamily: "'Noto Sans JP', sans-serif", fontSize: '15px' }}>
                  <span>{q.before}</span>
                  <span className="inline-flex items-center mx-1.5 align-middle">
                    <span className={`inline-block px-3 py-0.5 rounded-xl border-2 border-dashed font-bold text-sm transition-all ${submitted ? (correct ? 'border-green-400 bg-green-100 text-green-700' : 'border-red-400 bg-red-50 text-red-500') : 'border-[#1D4ED8] bg-white text-[#1D4ED8]'}`}>
                      {submitted ? (correct ? (r?.value || q.answer[0]) : r?.value || '？') : (answers[q.id] || '＿＿＿')}
                    </span>
                  </span>
                  <span>{q.after}</span>
                </p>
              </div>

              {/* Answer input */}
              <div className="flex items-center gap-2 mb-3">
                <div className="relative flex-1">
                  <input
                    type="text"
                    placeholder="答えを入力してください…"
                    value={answers[q.id] || ''}
                    onChange={e => handleInput(q.id, e.target.value)}
                    onKeyDown={e => e.key === 'Enter' && !submitted && submitOne(q)}
                    disabled={submitted}
                    className="w-full px-4 py-3 rounded-xl border-2 outline-none text-sm transition-all placeholder:text-gray-300"
                    style={{
                      fontFamily: "'Noto Sans JP', sans-serif",
                      borderColor: submitted ? (correct ? '#86EFAC' : '#FCA5A5') : '#E5E7EB',
                      backgroundColor: submitted ? (correct ? '#F0FDF4' : '#FEF2F2') : 'white',
                    }}
                  />
                </div>
                {!submitted && (
                  <button onClick={() => submitOne(q)} disabled={!answers[q.id]?.trim()}
                    className="px-4 py-3 rounded-xl font-bold text-sm text-white disabled:opacity-50 transition-all shrink-0"
                    style={{ background: 'linear-gradient(135deg, #1D4ED8, #4F46E5)' }}>
                    Check
                  </button>
                )}
              </div>

              {/* Hint toggle */}
              {!submitted && (
                <button onClick={() => setHints(prev => { const n = new Set(prev); n.has(q.id) ? n.delete(q.id) : n.add(q.id); return n; })}
                  className="flex items-center gap-1.5 text-[11px] text-amber-600 font-semibold hover:text-amber-700 transition-colors">
                  <Lightbulb size={12} /> {showHint ? 'Hide hint' : 'Show hint'}
                </button>
              )}
              <AnimatePresence>
                {showHint && !submitted && (
                  <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}
                    className="mt-2 bg-amber-50 border border-amber-200 rounded-xl px-3 py-2">
                    <p className="text-amber-700 text-xs font-medium">{q.hint}</p>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Explanation after submit */}
              <AnimatePresence>
                {submitted && (
                  <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                    className={`mt-3 rounded-xl px-4 py-3 border ${correct ? 'bg-green-50 border-green-200' : 'bg-red-50 border-red-200'}`}>
                    {!correct && (
                      <div className="mb-2">
                        <span className="text-red-500 text-xs font-bold">正解: </span>
                        <span className="text-red-700 font-bold text-sm" style={{ fontFamily: "'Noto Sans JP', sans-serif" }}>
                          {q.answer[0]}
                        </span>
                      </div>
                    )}
                    <p className="text-gray-600 text-xs leading-relaxed">{q.explanation}</p>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          );
        })}

        {/* Submit all */}
        {!allDone && (
          <motion.button onClick={submitAll} whileTap={{ scale: 0.97 }}
            className="w-full py-4 rounded-2xl font-bold text-sm text-white transition-all"
            style={{ background: 'linear-gradient(135deg, #059669, #10B981)', boxShadow: '0 4px 16px rgba(5,150,105,0.25)' }}>
            Submit All & Check
          </motion.button>
        )}
      </div>
    </div>
  );
}

// ─── Draggable Sentence Block ─────────────────────────────────────────────────
const DRAG_TYPE = 'SENTENCE';

function DraggableSentence({ block, index, isDone }: { block: SentenceBlock; index: number; isDone: boolean }) {
  const [{ isDragging }, dragRef] = useDrag(() => ({
    type: DRAG_TYPE,
    item: { id: block.id, index },
    collect: m => ({ isDragging: m.isDragging() }),
    canDrag: !isDone,
  }), [block.id, index, isDone]);

  return (
    <motion.div
      ref={(node) => {
        dragRef(node);
      }}
      layout
      initial={{ opacity: 0, x: -10 }}
      animate={{ opacity: isDragging ? 0.4 : 1, x: 0, scale: isDragging ? 0.97 : 1 }}
      transition={{ layout: { duration: 0.2 } }}
      className={`group flex items-start gap-3 p-4 bg-white border-2 rounded-2xl transition-all select-none ${isDone ? 'cursor-default opacity-70' : 'cursor-grab active:cursor-grabbing hover:border-[#1D4ED8] hover:shadow-md hover:shadow-blue-50'} ${isDragging ? 'opacity-40' : 'border-gray-200'}`}
    >
      <div className={`flex flex-col items-center gap-1 shrink-0 mt-0.5 transition-colors ${isDone ? 'text-gray-200' : 'text-gray-300 group-hover:text-[#1D4ED8]'}`}>
        <GripVertical size={16} />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-gray-800 text-sm leading-relaxed" style={{ fontFamily: "'Noto Sans JP', sans-serif" }}>
          {block.text}
        </p>
        {block.textReading && (
          <p className="text-gray-400 text-[11px] mt-1" style={{ fontFamily: "'Noto Sans JP', sans-serif" }}>
            {block.textReading}
          </p>
        )}
      </div>
      <div className="shrink-0 w-6 h-6 bg-gray-100 group-hover:bg-[#EEF2FF] rounded-lg flex items-center justify-center transition-colors">
        <span className="text-gray-400 text-[10px] font-bold">≡</span>
      </div>
    </motion.div>
  );
}

// ─── Drop Zone ────────────────────────────────────────────────────────────────
function DropZoneSlot({ onDrop, index, children, isDone }: {
  onDrop: (id: string, slotIdx: number) => void;
  index: number;
  children?: React.ReactNode;
  isDone: boolean;
}) {
  const [{ isOver, canDrop }, drop] = useDrop(() => ({
    accept: DRAG_TYPE,
    drop: (item: { id: string }) => onDrop(item.id, index),
    collect: m => ({ isOver: m.isOver(), canDrop: m.canDrop() }),
    canDrop: () => !isDone,
  }), [index, onDrop, isDone]);

  return (
    <div ref={(node) => {
      drop(node);
    }}
      className={`rounded-2xl border-2 border-dashed transition-all min-h-[60px] flex items-center ${isOver && canDrop ? 'border-[#1D4ED8] bg-[#EEF2FF] scale-[1.01]' : children ? 'border-gray-200 bg-white' : 'border-gray-200 bg-gray-50'}`}>
      {children || (
        <div className="flex-1 flex items-center justify-center py-4 text-gray-300 text-sm">
          <span className="text-[10px] font-semibold uppercase tracking-wide">{isOver ? 'Drop here' : `Slot ${index + 1}`}</span>
        </div>
      )}
    </div>
  );
}

// ─── Sentence Reordering Exercise ─────────────────────────────────────────────
function ReorderingExercise() {
  // Shuffle on mount
  const [bank, setBank] = useState<SentenceBlock[]>(() => {
    const shuffled = [...SENTENCE_BLOCKS_CORRECT];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled;
  });
  const [slots, setSlots] = useState<(SentenceBlock | null)[]>(Array(SENTENCE_BLOCKS_CORRECT.length).fill(null));
  const [checked, setChecked] = useState(false);
  const [showHints, setShowHints] = useState(false);

  const dropToSlot = useCallback((id: string, slotIdx: number) => {
    setBank(prev => {
      const block = prev.find(b => b.id === id);
      if (!block) return prev;
      return prev.filter(b => b.id !== id);
    });
    setSlots(prev => {
      const existing = prev[slotIdx];
      const block = bank.find(b => b.id === id) || slots.find(b => b?.id === id);
      if (!block) return prev;
      const newSlots = [...prev];
      // If slot occupied, return existing block to bank
      if (existing) {
        setBank(b => [...b, existing]);
      }
      newSlots[slotIdx] = block;
      return newSlots;
    });
    // Remove from slots if came from another slot
    setSlots(prev => {
      const newSlots = [...prev];
      const fromSlot = prev.findIndex(b => b?.id === id);
      if (fromSlot !== -1 && fromSlot !== slotIdx) {
        newSlots[fromSlot] = null;
      }
      return newSlots;
    });
  }, [bank, slots]);

  function returnToBank(slotIdx: number) {
    if (checked) return;
    const block = slots[slotIdx];
    if (!block) return;
    setSlots(prev => { const n = [...prev]; n[slotIdx] = null; return n; });
    setBank(prev => [...prev, block]);
  }

  function reset() {
    const shuffled = [...SENTENCE_BLOCKS_CORRECT];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    setBank(shuffled);
    setSlots(Array(SENTENCE_BLOCKS_CORRECT.length).fill(null));
    setChecked(false);
    setShowHints(false);
  }

  const slotResults = checked ? slots.map((s, i) => s?.order === i + 1) : slots.map(() => null);
  const correctCount = checked ? slotResults.filter(Boolean).length : 0;
  const allFilled = slots.every(s => s !== null);

  return (
    <div className="h-full flex flex-col overflow-hidden">
      <div className="px-5 py-3 border-b border-gray-100 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-2">
          <ListOrdered size={14} className="text-[#1D4ED8]" />
          <span className="font-bold text-gray-700 text-sm">Sentence Reordering</span>
        </div>
        <div className="flex items-center gap-2">
          {checked && (
            <span className="font-bold text-sm" style={{ color: correctCount === slots.length ? '#059669' : '#D97706' }}>
              {correctCount}/{slots.length} correct
            </span>
          )}
          <button onClick={() => setShowHints(h => !h)}
            className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-[11px] font-bold transition-all ${showHints ? 'bg-amber-100 text-amber-700' : 'bg-gray-100 text-gray-500 hover:bg-gray-200'}`}>
            <Lightbulb size={11} /> Hints
          </button>
          <button onClick={reset}
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-[11px] font-bold bg-gray-100 text-gray-500 hover:bg-gray-200 transition-all">
            <RotateCcw size={11} /> Reset
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-5 py-4 space-y-4">
        {/* Score banner */}
        <AnimatePresence>
          {checked && (
            <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
              className={`p-4 rounded-2xl border-2 flex items-center gap-4 ${correctCount === slots.length ? 'bg-green-50 border-green-200' : 'bg-amber-50 border-amber-200'}`}>
              <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-lg font-bold shrink-0 ${correctCount === slots.length ? 'bg-green-100 text-green-700' : 'bg-amber-100 text-amber-700'}`}>
                {correctCount}/{slots.length}
              </div>
              <div>
                <p className={`font-bold text-sm ${correctCount === slots.length ? 'text-green-800' : 'text-amber-800'}`}>
                  {correctCount === slots.length ? '完璧！Perfect order! 🎉' : 'もう少し！Some positions are wrong.'}
                </p>
                <p className={`text-xs mt-0.5 ${correctCount === slots.length ? 'text-green-600' : 'text-amber-600'}`}>
                  {correctCount === slots.length ? 'All sentences in the correct order!' : `${slots.length - correctCount} sentence(s) need repositioning.`}
                </p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Sentence Bank */}
        <div>
          <div className="flex items-center gap-2 mb-3">
            <div className="flex items-center gap-1.5">
              <LayoutList size={13} className="text-gray-400" />
              <p className="text-gray-500 text-xs font-bold uppercase tracking-wide">Sentence Bank</p>
            </div>
            <span className="text-[10px] bg-gray-100 text-gray-400 px-2 py-0.5 rounded-full font-bold">{bank.length} remaining</span>
          </div>
          <div className={`min-h-[80px] p-3 bg-gray-50 rounded-2xl border-2 border-dashed border-gray-200 space-y-2 transition-all ${bank.length === 0 ? 'border-dashed border-green-200 bg-green-50/30' : ''}`}>
            {bank.length === 0 ? (
              <div className="flex items-center justify-center py-4 text-green-500 text-xs font-semibold gap-2">
                <CheckCircle2 size={14} /> All sentences placed!
              </div>
            ) : (
              bank.map((block, i) => (
                <DraggableSentence key={block.id} block={block} index={i} isDone={checked} />
              ))
            )}
          </div>
        </div>

        {/* Drop Zone */}
        <div>
          <div className="flex items-center gap-2 mb-3">
            <div className="flex items-center gap-1.5">
              <ListOrdered size={13} className="text-[#1D4ED8]" />
              <p className="text-[#1D4ED8] text-xs font-bold uppercase tracking-wide">Arrange Here</p>
            </div>
            <div className="flex-1 h-px bg-[#EEF2FF]" />
            <span className="text-[10px] text-[#1D4ED8] bg-[#EEF2FF] px-2 py-0.5 rounded-full font-bold">Drag & Drop</span>
          </div>
          <div className="space-y-2.5">
            {slots.map((slot, i) => (
              <div key={i} className="flex items-start gap-2">
                {/* Slot label */}
                <div className={`w-7 h-7 rounded-xl flex items-center justify-center text-xs font-bold shrink-0 mt-1 border-2 transition-all ${checked ? (slotResults[i] ? 'bg-green-100 text-green-700 border-green-200' : 'bg-red-100 text-red-500 border-red-200') : 'bg-[#EEF2FF] text-[#1D4ED8] border-[#C7D2FE]'}`}>
                  {checked ? (slotResults[i] ? '✓' : '✗') : i + 1}
                </div>
                {/* Drop zone */}
                <div className="flex-1">
                  <DropZoneSlot onDrop={dropToSlot} index={i} isDone={checked}>
                    {slot ? (
                      <div className={`flex items-start gap-3 p-3.5 w-full rounded-[14px] transition-all ${checked ? (slotResults[i] ? 'bg-green-50 border-green-200' : 'bg-red-50 border-red-200') : 'bg-white'}`}>
                        <div className="flex-1 min-w-0">
                          <p className="text-gray-800 text-sm leading-relaxed" style={{ fontFamily: "'Noto Sans JP', sans-serif" }}>
                            {slot.text}
                          </p>
                          {showHints && slot.hint && (
                            <p className="text-amber-600 text-[10px] mt-1 italic">💡 {slot.hint}</p>
                          )}
                        </div>
                        {!checked && (
                          <button onClick={() => returnToBank(i)} className="shrink-0 w-6 h-6 bg-gray-100 rounded-lg flex items-center justify-center hover:bg-red-100 hover:text-red-500 text-gray-400 transition-colors mt-0.5">
                            <X size={12} />
                          </button>
                        )}
                        {checked && (
                          <div className="shrink-0">
                            {slotResults[i]
                              ? <CircleCheck size={16} className="text-green-500" />
                              : <XCircle size={16} className="text-red-400" />}
                          </div>
                        )}
                      </div>
                    ) : null}
                  </DropZoneSlot>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Correct answer reveal on check */}
        <AnimatePresence>
          {checked && correctCount < slots.length && (
            <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
              className="bg-blue-50 border-2 border-blue-200 rounded-2xl p-4">
              <p className="font-bold text-[#1D4ED8] text-xs mb-3 flex items-center gap-2"><Info size={13} /> Correct Order:</p>
              <div className="space-y-2">
                {SENTENCE_BLOCKS_CORRECT.sort((a, b) => a.order - b.order).map((b, i) => (
                  <div key={b.id} className="flex items-start gap-2">
                    <span className="w-5 h-5 bg-[#1D4ED8] text-white rounded-lg flex items-center justify-center text-[10px] font-bold shrink-0 mt-0.5">{i + 1}</span>
                    <p className="text-gray-700 text-xs leading-relaxed" style={{ fontFamily: "'Noto Sans JP', sans-serif" }}>{b.text}</p>
                  </div>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Submit / Check buttons */}
        {!checked ? (
          <motion.button onClick={() => setChecked(true)} disabled={!allFilled} whileTap={{ scale: 0.97 }}
            className="w-full py-4 rounded-2xl font-bold text-sm text-white disabled:opacity-50 transition-all"
            style={{ background: 'linear-gradient(135deg, #1D4ED8, #7C3AED)', boxShadow: '0 4px 16px rgba(29,78,216,0.25)' }}>
            {allFilled ? '✓ Check Order' : `Fill all ${slots.filter(s => !s).length} remaining slots to check`}
          </motion.button>
        ) : (
          <button onClick={reset}
            className="w-full py-4 rounded-2xl font-bold text-sm text-white transition-all"
            style={{ background: 'linear-gradient(135deg, #374151, #1F2937)' }}>
            <span className="flex items-center justify-center gap-2"><RotateCcw size={14} /> Try Again with New Shuffle</span>
          </button>
        )}
      </div>
    </div>
  );
}

// ─── Exercise Panel (with tabs) ───────────────────────────────────────────────
function ExercisePanel() {
  const [tab, setTab] = useState<ExerciseTab>('mc');

  const TABS: { id: ExerciseTab; label: string; icon: React.ReactNode; badge: string }[] = [
    { id: 'mc', label: 'Multiple Choice', icon: <Circle size={13} />, badge: `${MC_QUESTIONS.length}Q` },
    { id: 'fill', label: 'Fill in Blanks', icon: <PenLine size={13} />, badge: `${FILL_QUESTIONS.length}Q` },
    { id: 'reorder', label: 'Reordering', icon: <ListOrdered size={13} />, badge: `${SENTENCE_BLOCKS_CORRECT.length}S` },
  ];

  return (
    <div className="flex flex-col h-full overflow-hidden">
      {/* Tab Bar */}
      <div className="px-4 pt-4 pb-0 border-b border-gray-100 bg-white shrink-0">
        <div className="flex gap-1">
          {TABS.map(t => (
            <button key={t.id} onClick={() => setTab(t.id)}
              className={`flex items-center gap-1.5 px-3.5 py-2.5 rounded-t-xl text-xs font-bold border-b-2 transition-all relative ${tab === t.id ? 'border-[#1D4ED8] text-[#1D4ED8] bg-[#EEF2FF]' : 'border-transparent text-gray-500 hover:text-gray-700 hover:bg-gray-50'}`}>
              {t.icon}
              <span className="hidden sm:inline">{t.label}</span>
              <span className="sm:hidden">{t.label.split(' ')[0]}</span>
              <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded-full ${tab === t.id ? 'bg-[#1D4ED8] text-white' : 'bg-gray-100 text-gray-400'}`}>
                {t.badge}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Tab content */}
      <div className="flex-1 overflow-hidden bg-gray-50/50">
        <AnimatePresence mode="wait">
          <motion.div key={tab}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.18 }}
            className="h-full">
            {tab === 'mc' && <MultipleChoiceExercise />}
            {tab === 'fill' && <FillBlanksExercise />}
            {tab === 'reorder' && <ReorderingExercise />}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// MAIN PAGE
// ═══════════════════════════════════════════════════════════════════════════════
export function ReadingPractice() {
  const [navActive, setNavActive] = useState<ActiveNav>('reading');
  const [isLoading, setIsLoading] = useState(false);
  const [generated, setGenerated] = useState(true); // start with demo content
  const [fontSize, setFontSize] = useState(15);
  const [showFurigana, setShowFurigana] = useState(true);
  const [passage, setPassage] = useState<Passage>(PASSAGES[0]);

  useEffect(() => {
    void (async () => {
      const loaded = await getReadingPassage(PASSAGES[0]);
      setPassage(loaded);
    })();
  }, []);

  async function handleGenerate() {
    setIsLoading(true);
    setGenerated(false);
    try {
      const loaded = await getReadingPassage(PASSAGES[0]);
      setPassage(loaded);
      setGenerated(true);
    } finally {
      setIsLoading(false);
    }
  }

  function handleFontSize(delta: number) {
    setFontSize(p => Math.max(12, Math.min(22, p + delta)));
  }

  return (
    <DndProvider backend={HTML5Backend}>
      <div className="flex h-screen overflow-hidden bg-[#F8FAFC]" style={{ fontFamily: "'Inter', 'Noto Sans JP', sans-serif" }}>
        {/* Sidebar */}
        <LeftSidebar active={navActive} onNav={setNavActive} />

        {/* Main area */}
        <div className="flex-1 flex flex-col overflow-hidden">
          {/* Top header */}
          <header className="bg-white border-b border-gray-200 px-7 py-4 flex items-center justify-between gap-4 shrink-0">
            <div>
              <div className="flex items-center gap-2 mb-0.5">
                <FileText size={16} className="text-[#1D4ED8]" />
                <h1 className="font-bold text-gray-900 text-xl">Reading Comprehension</h1>
                <span className="px-2 py-0.5 bg-[#EEF2FF] text-[#1D4ED8] text-[10px] font-bold rounded-full border border-[#C7D2FE]">読解</span>
              </div>
              <p className="text-gray-400 text-sm">24 passages · AI-generated exercises · N5–N1</p>
            </div>
            <div className="flex items-center gap-3">
              {[
                { label: 'Read Today', value: '3', color: '#059669', bg: '#ECFDF5', border: '#A7F3D0' },
                { label: 'Accuracy', value: '81%', color: '#D97706', bg: '#FFF7ED', border: '#FDE68A' },
                { label: 'Streak', value: '12d', color: '#1D4ED8', bg: '#EEF2FF', border: '#C7D2FE' },
              ].map(s => (
                <div key={s.label} className="flex items-center gap-1.5 px-3 py-2 rounded-xl border"
                  style={{ backgroundColor: s.bg, borderColor: s.border }}>
                  <span className="font-bold text-sm" style={{ color: s.color }}>{s.value}</span>
                  <span className="text-xs font-medium" style={{ color: s.color }}>{s.label}</span>
                </div>
              ))}
            </div>
          </header>

          {/* Action bar */}
          <ActionBar onGenerate={handleGenerate} isLoading={isLoading} />

          {/* Split screen */}
          <div className="flex-1 flex overflow-hidden">
            {/* Loading overlay */}
            <AnimatePresence>
              {isLoading && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="absolute inset-0 bg-white/70 backdrop-blur-sm z-50 flex flex-col items-center justify-center gap-4"
                >
                  <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ repeat: Infinity, duration: 1.2, ease: 'linear' }}
                    className="w-12 h-12 border-4 border-[#EEF2FF] border-t-[#1D4ED8] rounded-full"
                  />
                  <div className="text-center">
                    <p className="font-bold text-gray-800 text-sm mb-1">✨ AI is generating your exercise…</p>
                    <p className="text-gray-400 text-xs">Analyzing passage · Creating questions · Checking JLPT level</p>
                  </div>
                  <div className="flex gap-2 mt-2">
                    {['Extracting key vocabulary', 'Building comprehension Qs', 'Setting up fill-in-blanks', 'Preparing reordering exercise'].map((step, i) => (
                      <motion.div key={step}
                        initial={{ opacity: 0, scale: 0.8 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: i * 0.3 }}
                        className="px-3 py-1.5 bg-[#EEF2FF] text-[#1D4ED8] text-[10px] font-semibold rounded-xl">
                        {step}
                      </motion.div>
                    ))}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {generated ? (
              <>
                {/* Left: Passage */}
                <div className="w-[48%] shrink-0 border-r border-gray-200 bg-white flex flex-col overflow-hidden">
                  <PassagePanel
                    passage={passage}
                    fontSize={fontSize}
                    showFurigana={showFurigana}
                    onToggleFurigana={() => setShowFurigana(p => !p)}
                    onFontSize={handleFontSize}
                  />
                </div>

                {/* Right: Exercises */}
                <div className="flex-1 flex flex-col overflow-hidden bg-white">
                  <ExercisePanel />
                </div>
              </>
            ) : (
              /* Empty state */
              <div className="flex-1 flex flex-col items-center justify-center gap-6 p-12">
                <motion.div
                  animate={{ y: [-6, 6, -6] }}
                  transition={{ repeat: Infinity, duration: 3.5, ease: 'easeInOut' }}
                  className="w-24 h-24 bg-gradient-to-br from-[#EEF2FF] to-[#F0F9FF] rounded-3xl flex items-center justify-center shadow-sm"
                >
                  <FileText size={40} className="text-[#1D4ED8]" />
                </motion.div>
                <div className="text-center max-w-md">
                  <h3 className="font-bold text-gray-900 text-xl mb-2">Ready to Read?</h3>
                  <p className="text-gray-400 text-sm leading-relaxed">
                    Paste a Japanese article URL or type a topic above, then click<br />
                    <strong className="text-[#1D4ED8]">✨ AI Generate Exercise</strong> to create your personalized reading lesson.
                  </p>
                </div>
                <div className="grid grid-cols-3 gap-4 mt-2">
                  {[
                    { icon: BookOpen, label: 'Reading Passage', desc: 'With furigana & vocab glossary', color: '#1D4ED8' },
                    { icon: MessageSquare, label: 'Comprehension Qs', desc: 'Multiple choice, fill blanks', color: '#7C3AED' },
                    { icon: ListOrdered, label: 'Sentence Reordering', desc: 'Drag & drop to arrange', color: '#059669' },
                  ].map(f => (
                    <div key={f.label} className="text-center p-4 bg-white border border-gray-200 rounded-2xl hover:border-gray-300 hover:shadow-sm transition-all">
                      <div className="w-10 h-10 rounded-2xl flex items-center justify-center mx-auto mb-3" style={{ backgroundColor: `${f.color}15` }}>
                        <f.icon size={20} style={{ color: f.color }} />
                      </div>
                      <p className="font-bold text-gray-700 text-sm mb-1">{f.label}</p>
                      <p className="text-gray-400 text-[11px]">{f.desc}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </DndProvider>
  );
}
