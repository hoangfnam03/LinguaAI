import { useState, useRef, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router';
import { motion, AnimatePresence } from 'motion/react';
import {
  BookOpen, Layers, Headphones, FileText, Trophy, Home,
  Search, Upload, Sparkles, ChevronRight, Volume2, X,
  CheckCircle2, RotateCcw, Star, BarChart3, Flame,
  Filter, Plus, Download, Eye, Trash2, Edit3, Grid3X3,
  List, BookMarked, ChevronLeft, ChevronDown, Mic,
  Shield, User, Check, GraduationCap, Info, Clock,
  ArrowLeft, ArrowRight, Zap, Bookmark, RefreshCcw,
  FileSpreadsheet, Wand2, Target, TrendingUp, Award,
  PenLine, Hash
} from 'lucide-react';
import {
  createMyKanjiFlashcard,
  createMyKanjiWordList,
  getKanjiDashboardData,
  getKanjiImportTemplate,
  getMyKanjiData,
  importMyKanjiFlashcards,
} from '../services/mainScreensService';

// ─── Types ────────────────────────────────────────────────────────────────────
type ActiveNav = 'kanji' | 'vocabulary' | 'grammar' | 'reading' | 'listening' | 'mock';
type ActiveTab = 'dictionary' | 'flashcards' | 'wordlists';
type KanjiStatus = 'new' | 'learning' | 'mastered';
type ViewMode = 'grid' | 'list';

interface KanjiEntry {
  id: number;
  userWordListId?: number;
  wordListName?: string;
  char: string;
  hanViet: string;
  meaning: string;
  onyomi: string;
  kunyomi: string;
  strokes: number;
  jlpt: 'N5' | 'N4' | 'N3' | 'N2' | 'N1';
  status: KanjiStatus;
  tags: string[];
  examples: { jp: string; reading: string; en: string }[];
  mnemonic: string;
  source?: string;
}

interface WordList {
  id: number;
  name: string;
  description: string;
  category?: string;
  count: number;
  color: string;
  lastStudied: string;
  progress: number;
}

// ─── Mock Data ────────────────────────────────────────────────────────────────
const KANJI_DATA: KanjiEntry[] = [
  {
    id: 1, char: '愛', hanViet: 'Ái', meaning: 'Love / Affection',
    onyomi: 'アイ', kunyomi: 'いと(しい)', strokes: 13, jlpt: 'N3', status: 'mastered',
    tags: ['emotion', 'common'],
    examples: [
      { jp: '愛情を持って育てる。', reading: 'あいじょうをもってそだてる。', en: 'To raise (a child) with love.' },
      { jp: '彼女への愛は永遠だ。', reading: 'かのじょへのあいはえいえんだ。', en: 'My love for her is eternal.' },
      { jp: '愛犬と散歩する。', reading: 'あいけんとさんぽする。', en: 'Walk with my beloved dog.' },
    ],
    mnemonic: 'A heart (心) sheltered by a roof, claw and walking legs — love requires protection and action.',
  },
  {
    id: 2, char: '変', hanViet: 'Biến', meaning: 'Change / Strange',
    onyomi: 'ヘン', kunyomi: 'か(わる)', strokes: 9, jlpt: 'N3', status: 'learning',
    tags: ['state', 'common'],
    examples: [
      { jp: '天気が変わった。', reading: 'てんきがかわった。', en: 'The weather changed.' },
      { jp: '変な人がいる。', reading: 'へんなひとがいる。', en: 'There is a strange person.' },
      { jp: '状況が変化した。', reading: 'じょうきょうがへんかした。', en: 'The situation changed.' },
    ],
    mnemonic: 'Thread (糸) twisted by a folded hand — things that change get twisted.',
  },
  {
    id: 3, char: '関', hanViet: 'Quan', meaning: 'Barrier / Related',
    onyomi: 'カン', kunyomi: 'せき・かか(わる)', strokes: 14, jlpt: 'N3', status: 'new',
    tags: ['structure', 'formal'],
    examples: [
      { jp: '関係ありません。', reading: 'かんけいありません。', en: 'It is not related.' },
      { jp: '税関を通る。', reading: 'ぜいかんをとおる。', en: 'Pass through customs.' },
      { jp: '関心を持つ。', reading: 'かんしんをもつ。', en: 'Have interest/concern.' },
    ],
    mnemonic: 'Gate (門) with something inside and thread — a barrier that connects things.',
  },
  {
    id: 4, char: '経', hanViet: 'Kinh', meaning: 'Pass through / Longitude',
    onyomi: 'ケイ・キョウ', kunyomi: 'へ(る)・た(つ)', strokes: 11, jlpt: 'N3', status: 'mastered',
    tags: ['movement', 'time'],
    examples: [
      { jp: '経験を積む。', reading: 'けいけんをつむ。', en: 'Gain experience.' },
      { jp: '時間が経った。', reading: 'じかんがたった。', en: 'Time passed.' },
      { jp: '経済が成長した。', reading: 'けいざいがせいちょうした。', en: 'The economy grew.' },
    ],
    mnemonic: 'Thread (糸) running through loom channels — a passage, like longitude lines on a map.',
  },
  {
    id: 5, char: '決', hanViet: 'Quyết', meaning: 'Decide / Certainly',
    onyomi: 'ケツ', kunyomi: 'き(める)・き(まる)', strokes: 7, jlpt: 'N3', status: 'learning',
    tags: ['decision', 'common'],
    examples: [
      { jp: '決めた！行こう。', reading: 'きめた！いこう。', en: "Decided! Let's go." },
      { jp: '会議で決定した。', reading: 'かいぎできていした。', en: 'The meeting decided.' },
      { jp: '解決策を探す。', reading: 'かいけつさくをさがす。', en: 'Look for a solution.' },
    ],
    mnemonic: 'Water (氵) + lacking (欠) — a decisive flood breaks through a dam.',
  },
  {
    id: 6, char: '種', hanViet: 'Chủng', meaning: 'Seed / Species / Type',
    onyomi: 'シュ', kunyomi: 'たね', strokes: 14, jlpt: 'N3', status: 'new',
    tags: ['nature', 'classification'],
    examples: [
      { jp: '種を植える。', reading: 'たねをうえる。', en: 'Plant a seed.' },
      { jp: '様々な種類がある。', reading: 'さまざまなしゅるいがある。', en: 'There are various types.' },
      { jp: '新種が発見された。', reading: 'しんしゅがはっけんされた。', en: 'A new species was discovered.' },
    ],
    mnemonic: 'Grain (禾) + heavy (重) — a seed is a small but heavy potential.',
  },
  {
    id: 7, char: '残', hanViet: 'Tàn', meaning: 'Remain / Leftover / Cruel',
    onyomi: 'ザン', kunyomi: 'のこ(る)・のこ(す)', strokes: 10, jlpt: 'N3', status: 'mastered',
    tags: ['state', 'common'],
    examples: [
      { jp: '残り時間は少ない。', reading: 'のこりじかんはすくない。', en: 'Remaining time is little.' },
      { jp: '食べ残しは捨てる。', reading: 'たべのこしはすてる。', en: 'Throw away leftovers.' },
      { jp: '残念ながら…', reading: 'ざんねんながら…', en: 'Unfortunately…' },
    ],
    mnemonic: 'Bone/列 + spear — bones left behind after a battle, cruel remainders.',
  },
  {
    id: 8, char: '達', hanViet: 'Đạt', meaning: 'Reach / Attain / Plural (people)',
    onyomi: 'タツ・ダチ', kunyomi: 'たち', strokes: 12, jlpt: 'N4', status: 'mastered',
    tags: ['movement', 'social'],
    examples: [
      { jp: '目標を達成した。', reading: 'もくひょうをたっせいした。', en: 'Achieved the goal.' },
      { jp: '友達に会う。', reading: 'ともだちにあう。', en: 'Meet friends.' },
      { jp: '伝達する。', reading: 'でんたつする。', en: 'Communicate / convey.' },
    ],
    mnemonic: 'Road (辻) + large (大) — reaching a destination on a big road.',
  },
  {
    id: 9, char: '働', hanViet: 'Động', meaning: 'Work / Labor',
    onyomi: 'ドウ', kunyomi: 'はたら(く)', strokes: 13, jlpt: 'N4', status: 'learning',
    tags: ['activity', 'work'],
    examples: [
      { jp: '毎日働いています。', reading: 'まいにちはたらいています。', en: 'I work every day.' },
      { jp: '労働条件を改善する。', reading: 'ろうどうじょうけんをかいぜんする。', en: 'Improve working conditions.' },
      { jp: '一生懸命働く。', reading: 'いっしょうけんめいはたらく。', en: 'Work very hard.' },
    ],
    mnemonic: 'Person (亻) + move (動) — a person in motion is working.',
  },
  {
    id: 10, char: '以', hanViet: 'Dĩ', meaning: 'By means of / Since / Through',
    onyomi: 'イ', kunyomi: '—', strokes: 5, jlpt: 'N4', status: 'mastered',
    tags: ['grammar', 'formal'],
    examples: [
      { jp: '以上です。', reading: 'いじょうです。', en: "That's all / Above." },
      { jp: '三時間以内に。', reading: 'さんじかんいないに。', en: 'Within three hours.' },
      { jp: '以前と変わった。', reading: 'いぜんとかわった。', en: 'Changed compared to before.' },
    ],
    mnemonic: 'A person turning — "by means of" turning or using something.',
  },
  {
    id: 11, char: '感', hanViet: 'Cảm', meaning: 'Feel / Sense / Emotion',
    onyomi: 'カン', kunyomi: 'かん(じる)', strokes: 13, jlpt: 'N4', status: 'new',
    tags: ['emotion', 'common'],
    examples: [
      { jp: '感謝しています。', reading: 'かんしゃしています。', en: 'I am grateful.' },
      { jp: '感動した映画だ。', reading: 'かんどうしたえいがだ。', en: 'It was a moving film.' },
      { jp: '不思議な感じがする。', reading: 'ふしぎなかんじがする。', en: 'I feel something mysterious.' },
    ],
    mnemonic: 'Cut (咸) + heart (心) — something that cuts through to your heart makes you feel.',
  },
  {
    id: 12, char: '続', hanViet: 'Tục', meaning: 'Continue / Sequel',
    onyomi: 'ゾク・ショク', kunyomi: 'つづ(く)', strokes: 13, jlpt: 'N3', status: 'learning',
    tags: ['time', 'common'],
    examples: [
      { jp: '雨が続いている。', reading: 'あめがつづいている。', en: 'The rain continues.' },
      { jp: '続きはまた今度。', reading: 'つづきはまたこんど。', en: "The rest (sequel) will be next time." },
      { jp: '手続きが必要です。', reading: 'てつづきがひつようです。', en: 'Procedures are necessary.' },
    ],
    mnemonic: 'Thread (糸) + sell (売) — a continuous thread of transactions.',
  },
  {
    id: 13, char: '的', hanViet: 'Đích', meaning: 'Target / ~tic / ~al',
    onyomi: 'テキ', kunyomi: 'まと', strokes: 8, jlpt: 'N4', status: 'mastered',
    tags: ['grammar', 'suffix'],
    examples: [
      { jp: '目的を持つ。', reading: 'もくてきをもつ。', en: 'Have a purpose.' },
      { jp: '具体的に言う。', reading: 'ぐたいてきにいう。', en: 'Say specifically.' },
      { jp: '的を射た答え。', reading: 'まとをいたこたえ。', en: 'An answer that hits the mark.' },
    ],
    mnemonic: 'White (白) + spoon — a white target on a field.',
  },
  {
    id: 14, char: '様', hanViet: 'Dạng', meaning: 'Appearance / Manner / -sama (honorific)',
    onyomi: 'ヨウ', kunyomi: 'さま・さん', strokes: 14, jlpt: 'N3', status: 'new',
    tags: ['social', 'honorific'],
    examples: [
      { jp: 'お客様、いらっしゃいませ。', reading: 'おきゃくさま、いらっしゃいませ。', en: 'Welcome, dear customer.' },
      { jp: '様子を見る。', reading: 'ようすをみる。', en: 'Watch the situation.' },
      { jp: '同様な問題がある。', reading: 'どうようなもんだいがある。', en: 'There is a similar problem.' },
    ],
    mnemonic: 'Tree (木) + sun (日) + water (水) + sheep (羊) — the majestic appearance of a pastoral scene.',
  },
  {
    id: 15, char: '期', hanViet: 'Kỳ', meaning: 'Period / Term / Expect',
    onyomi: 'キ・ゴ', kunyomi: 'ご', strokes: 12, jlpt: 'N3', status: 'learning',
    tags: ['time', 'formal'],
    examples: [
      { jp: '期待している。', reading: 'きたいしている。', en: 'I am expecting / looking forward to it.' },
      { jp: '今学期が始まった。', reading: 'こんがっきがはじまった。', en: 'This semester started.' },
      { jp: '期限を守る。', reading: 'きげんをまもる。', en: 'Keep the deadline.' },
    ],
    mnemonic: 'Moon (月) + spoon + period squares — the moon marks time periods.',
  },
  {
    id: 16, char: '要', hanViet: 'Yếu', meaning: 'Need / Important / Summary',
    onyomi: 'ヨウ', kunyomi: 'い(る)・かなめ', strokes: 9, jlpt: 'N4', status: 'mastered',
    tags: ['common', 'grammar'],
    examples: [
      { jp: '必要なものを買う。', reading: 'ひつようなものをかう。', en: 'Buy necessary things.' },
      { jp: '要するに…', reading: 'ようするに…', en: 'In summary… / Essentially…' },
      { jp: '要件を確認する。', reading: 'ようけんをかくにんする。', en: 'Confirm the requirements.' },
    ],
    mnemonic: 'West (西) + woman (女) — a woman from the west is the key/waist requirement.',
  },
];

const WORD_LISTS: WordList[] = [
  { id: 1, name: '⭐ JLPT N3 Core 600', description: 'Essential kanji for N3 certification', count: 124, color: '#1D4ED8', lastStudied: '2h ago', progress: 68 },
  { id: 2, name: '🏢 Business Japanese', description: 'Office and workplace vocabulary', count: 87, color: '#7C3AED', lastStudied: 'Yesterday', progress: 42 },
  { id: 3, name: '🍱 Daily Life', description: 'Everyday situations and activities', count: 203, color: '#059669', lastStudied: '3d ago', progress: 91 },
  { id: 4, name: '📰 News & Media', description: 'Advanced reading comprehension', count: 56, color: '#DC2626', lastStudied: '1w ago', progress: 23 },
  { id: 5, name: '✈️ Travel & Culture', description: 'Tourism, food, and cultural terms', count: 72, color: '#D97706', lastStudied: '5d ago', progress: 55 },
];

// ─── Utility ──────────────────────────────────────────────────────────────────
const STATUS_CFG: Record<KanjiStatus, { bg: string; text: string; border: string; label: string; dot: string }> = {
  mastered: { bg: '#ECFDF5', text: '#059669', border: '#A7F3D0', label: 'Mastered', dot: '#059669' },
  learning: { bg: '#FFF7ED', text: '#D97706', border: '#FDE68A', label: 'Learning', dot: '#D97706' },
  new: { bg: '#EEF2FF', text: '#1D4ED8', border: '#C7D2FE', label: 'New', dot: '#1D4ED8' },
};

const JLPT_COLORS: Record<string, string> = {
  N1: '#DC2626', N2: '#EA580C', N3: '#1D4ED8', N4: '#7C3AED', N5: '#059669',
};

// ─── Drawing canvas ────────────────────────────────────────────────────────────
function useDrawCanvas(char: string) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const drawing = useRef(false);
  const last = useRef<{ x: number; y: number } | null>(null);
  const init = useCallback(() => {
    const c = canvasRef.current; if (!c) return;
    const ctx = c.getContext('2d')!;
    ctx.fillStyle = '#FAFAFA'; ctx.fillRect(0, 0, c.width, c.height);
    ctx.save(); ctx.globalAlpha = 0.05;
    ctx.font = `bold ${c.width * 0.75}px 'Noto Sans JP', serif`;
    ctx.fillStyle = '#1D4ED8'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(char, c.width / 2, c.height / 2); ctx.restore();
    ctx.save(); ctx.strokeStyle = '#E2E8F0'; ctx.lineWidth = 0.5; ctx.setLineDash([4, 4]);
    ctx.beginPath(); ctx.moveTo(c.width / 2, 0); ctx.lineTo(c.width / 2, c.height);
    ctx.moveTo(0, c.height / 2); ctx.lineTo(c.width, c.height / 2); ctx.stroke();
    ctx.setLineDash([]); ctx.strokeStyle = '#CBD5E1'; ctx.lineWidth = 1;
    ctx.strokeRect(1, 1, c.width - 2, c.height - 2); ctx.restore();
  }, [char]);
  useEffect(() => { init(); }, [init]);
  const pos = (e: React.MouseEvent | React.TouchEvent, c: HTMLCanvasElement) => {
    const r = c.getBoundingClientRect();
    const sx = c.width / r.width; const sy = c.height / r.height;
    if ('touches' in e) { const t = e.touches[0]; return { x: (t.clientX - r.left) * sx, y: (t.clientY - r.top) * sy }; }
    return { x: (e.clientX - r.left) * sx, y: (e.clientY - r.top) * sy };
  };
  const down = (e: React.MouseEvent | React.TouchEvent) => { e.preventDefault(); drawing.current = true; last.current = pos(e, canvasRef.current!); };
  const move = (e: React.MouseEvent | React.TouchEvent) => {
    e.preventDefault(); if (!drawing.current || !canvasRef.current) return;
    const ctx = canvasRef.current.getContext('2d')!;
    const p = pos(e, canvasRef.current);
    if (last.current) {
      ctx.beginPath(); ctx.moveTo(last.current.x, last.current.y);
      ctx.lineTo(p.x, p.y); ctx.strokeStyle = '#1D4ED8'; ctx.lineWidth = 4;
      ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.stroke();
    }
    last.current = p;
  };
  const up = () => { drawing.current = false; last.current = null; };
  return { canvasRef, down, move, up, clear: init };
}

// ═══════════════════════════════════════════════════════════════════════════════
// COMPONENTS
// ═══════════════════════════════════════════════════════════════════════════════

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
    { label: 'XP Today', value: '280', icon: Zap, color: '#EAB308' },
    { label: 'Mastered', value: '68%', icon: Award, color: '#059669' },
  ];

  return (
    <aside className="w-[220px] shrink-0 flex flex-col bg-white border-r border-gray-200 overflow-hidden" style={{ height: '100vh' }}>
      {/* Brand */}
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

      {/* Main Nav */}
      <nav className="flex-1 overflow-y-auto px-3 py-4">
        <p className="text-gray-400 text-[10px] font-bold uppercase tracking-widest px-2 mb-3">Study Modules</p>
        <div className="space-y-1">
          {NAV.map(({ id, label, jpLabel, icon: Icon, count }) => {
            const isActive = active === id;
            return (
              <button
                key={id}
                onClick={() => { onNav(id); if (id === 'kanji') navigate('/kanji-vocab'); if (id === 'grammar') navigate('/grammar'); if (id === 'reading') navigate('/reading'); }}
                className={`group w-full flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all text-left ${
                  isActive
                    ? 'bg-[#EEF2FF] border border-[#C7D2FE] shadow-sm'
                    : 'hover:bg-gray-50 border border-transparent'
                }`}
              >
                <div className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 transition-colors ${isActive ? 'bg-[#1D4ED8]' : 'bg-gray-100 group-hover:bg-gray-200'}`}>
                  <Icon size={14} className={isActive ? 'text-white' : 'text-gray-500'} />
                </div>
                <div className="flex-1 min-w-0">
                  <p className={`text-sm font-semibold leading-tight ${isActive ? 'text-[#1D4ED8]' : 'text-gray-700'}`}>{label}</p>
                  <p className="text-[10px] text-gray-400 truncate" style={{ fontFamily: "'Noto Sans JP', sans-serif" }}>{jpLabel}</p>
                </div>
                <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded-full shrink-0 ${isActive ? 'bg-[#1D4ED8] text-white' : 'bg-gray-100 text-gray-500'}`}>
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Quick Links */}
        <div className="mt-6">
          <p className="text-gray-400 text-[10px] font-bold uppercase tracking-widest px-2 mb-3">Quick Links</p>
          <div className="space-y-1">
            {[
              { label: 'Dashboard', icon: Home, path: '/' },
              { label: 'Practice Hub', icon: Target, path: '/practice-hub' },
              { label: 'Mock Test', icon: Shield, path: '/mock-test' },
              { label: 'AI Voice', icon: Mic, path: '/voice-roleplay' },
            ].map(({ label, icon: Icon, path }) => (
              <button
                key={label}
                onClick={() => navigate(path)}
                className="w-full flex items-center gap-3 px-3 py-2 rounded-xl hover:bg-gray-50 transition-colors text-left"
              >
                <Icon size={13} className="text-gray-400 shrink-0" />
                <span className="text-gray-500 text-xs font-medium">{label}</span>
              </button>
            ))}
          </div>
        </div>
      </nav>

      {/* Stats */}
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
        {/* User row */}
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

// ─── Kanji Card (Grid) ─────────────────────────────────────────────────────────
function KanjiCard({ entry, isSelected, onClick, viewMode }: {
  entry: KanjiEntry; isSelected: boolean; onClick: () => void; viewMode: ViewMode;
}) {
  const st = STATUS_CFG[entry.status];
  const jc = JLPT_COLORS[entry.jlpt];

  if (viewMode === 'list') {
    return (
      <motion.button
        layout
        onClick={onClick}
        whileHover={{ x: 2 }}
        className={`w-full flex items-center gap-4 px-5 py-3.5 border-b border-gray-100 text-left transition-all ${isSelected ? 'bg-[#EEF2FF]' : 'bg-white hover:bg-gray-50'}`}
      >
        <div className={`w-10 h-10 rounded-xl flex items-center justify-center font-bold text-2xl shrink-0 ${isSelected ? 'bg-[#1D4ED8]/10' : 'bg-gray-50'}`}
          style={{ fontFamily: "'Noto Sans JP', serif", color: isSelected ? '#1D4ED8' : '#1F2937' }}>
          {entry.char}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <span className="font-semibold text-gray-800 text-sm">{entry.meaning}</span>
            <span className="text-gray-400 text-xs" style={{ fontFamily: "'Noto Sans JP', sans-serif" }}>{entry.hanViet}</span>
          </div>
          <div className="flex items-center gap-2 mt-0.5">
            <span className="text-gray-400 text-xs" style={{ fontFamily: "'Noto Sans JP', sans-serif" }}>{entry.onyomi} / {entry.kunyomi}</span>
            <span className="text-gray-300">·</span>
            <span className="text-gray-400 text-xs">{entry.strokes} strokes</span>
          </div>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full" style={{ backgroundColor: `${jc}15`, color: jc }}>{entry.jlpt}</span>
          <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full" style={{ backgroundColor: st.bg, color: st.text, border: `1px solid ${st.border}` }}>{st.label}</span>
          <ChevronRight size={14} className={isSelected ? 'text-[#1D4ED8]' : 'text-gray-300'} />
        </div>
      </motion.button>
    );
  }

  return (
    <motion.button
      layout
      onClick={onClick}
      whileHover={{ y: -3, boxShadow: '0 8px 24px rgba(29,78,216,0.12)' }}
      whileTap={{ scale: 0.98 }}
      className={`relative flex flex-col items-center p-4 rounded-2xl border-2 transition-all cursor-pointer text-center ${
        isSelected
          ? 'border-[#1D4ED8] bg-gradient-to-b from-[#EEF2FF] to-white shadow-lg shadow-blue-100'
          : 'border-gray-100 bg-white hover:border-gray-200 shadow-sm'
      }`}
    >
      {/* JLPT badge */}
      <span className="absolute top-2.5 right-2.5 text-[9px] font-bold px-1.5 py-0.5 rounded-full" style={{ backgroundColor: `${jc}15`, color: jc }}>
        {entry.jlpt}
      </span>

      {/* Status dot */}
      <div className="absolute top-2.5 left-2.5 w-2 h-2 rounded-full" style={{ backgroundColor: st.dot }} />

      <div
        className={`text-5xl font-bold mb-2 leading-none transition-colors ${isSelected ? 'text-[#1D4ED8]' : 'text-gray-800'}`}
        style={{ fontFamily: "'Noto Sans JP', serif" }}
      >
        {entry.char}
      </div>

      <p className="text-gray-500 text-xs font-medium truncate w-full">{entry.meaning}</p>
      <p className="text-gray-400 text-[10px]" style={{ fontFamily: "'Noto Sans JP', sans-serif" }}>{entry.hanViet}</p>

      <div className="mt-2 flex items-center gap-1.5">
        <span className="text-[10px] text-gray-400">{entry.strokes}画</span>
        <span className="text-gray-200">·</span>
        <span className="text-[10px] font-semibold" style={{ color: st.text }}>{st.label}</span>
      </div>
    </motion.button>
  );
}

// ─── Detail Slide-Out Panel ───────────────────────────────────────────────────
function DetailPanel({ entry, onClose, onStatus }: {
  entry: KanjiEntry; onClose: () => void;
  onStatus: (id: number, s: KanjiStatus) => void;
}) {
  const [activeEx, setActiveEx] = useState(0);
  const { canvasRef, down, move, up, clear } = useDrawCanvas(entry.char);
  const st = STATUS_CFG[entry.status];
  const jc = JLPT_COLORS[entry.jlpt];

  return (
    <motion.div
      initial={{ x: '100%', opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      exit={{ x: '100%', opacity: 0 }}
      transition={{ type: 'spring', damping: 28, stiffness: 320 }}
      className="w-[400px] shrink-0 bg-white border-l border-gray-200 flex flex-col overflow-hidden"
      style={{ height: '100%' }}
    >
      {/* Panel Header */}
      <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100 shrink-0">
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 bg-[#EEF2FF] rounded-lg flex items-center justify-center">
            <Info size={13} className="text-[#1D4ED8]" />
          </div>
          <span className="font-semibold text-gray-800 text-sm">Kanji Detail</span>
        </div>
        <button onClick={onClose} className="w-7 h-7 rounded-lg bg-gray-100 flex items-center justify-center hover:bg-gray-200 transition-colors">
          <X size={14} className="text-gray-500" />
        </button>
      </div>

      {/* Scrollable content */}
      <div className="flex-1 overflow-y-auto">
        {/* Hero */}
        <div className="bg-gradient-to-br from-[#EEF2FF] to-white px-5 pt-6 pb-5 border-b border-gray-100">
          <div className="flex items-start gap-5">
            {/* Large Char */}
            <div className="w-28 h-28 bg-white rounded-2xl border-2 border-[#C7D2FE] flex items-center justify-center shadow-md shrink-0">
              <span className="text-7xl font-bold text-[#1D4ED8] leading-none" style={{ fontFamily: "'Noto Sans JP', serif" }}>
                {entry.char}
              </span>
            </div>
            {/* Meta */}
            <div className="flex-1 min-w-0 pt-1">
              <div className="flex items-center gap-2 mb-1.5 flex-wrap">
                <span className="text-xs font-bold px-2 py-0.5 rounded-full" style={{ backgroundColor: `${jc}15`, color: jc }}>{entry.jlpt}</span>
                <span className="text-xs font-semibold px-2 py-0.5 rounded-full border" style={{ backgroundColor: st.bg, color: st.text, borderColor: st.border }}>{st.label}</span>
              </div>
              <h2 className="font-bold text-gray-900 text-lg leading-tight">{entry.meaning}</h2>

              {/* Hán Việt */}
              <div className="mt-2 flex items-center gap-2">
                <span className="text-[10px] text-gray-400 font-semibold uppercase tracking-wide">Hán Việt:</span>
                <span className="font-bold text-[#1D4ED8] text-base" style={{ fontFamily: "'Noto Sans JP', sans-serif" }}>{entry.hanViet}</span>
              </div>

              {/* Readings */}
              <div className="mt-2 space-y-1">
                <div className="flex items-center gap-2">
                  <span className="text-[10px] text-gray-400 w-14">音読み</span>
                  <span className="font-semibold text-gray-700 text-sm" style={{ fontFamily: "'Noto Sans JP', sans-serif" }}>{entry.onyomi}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-[10px] text-gray-400 w-14">訓読み</span>
                  <span className="font-semibold text-gray-700 text-sm" style={{ fontFamily: "'Noto Sans JP', sans-serif" }}>{entry.kunyomi === '—' ? '—' : entry.kunyomi}</span>
                </div>
              </div>

              <div className="flex items-center gap-1.5 mt-2">
                <PenLine size={11} className="text-gray-400" />
                <span className="text-gray-400 text-xs">{entry.strokes} strokes</span>
              </div>
            </div>
          </div>

          {/* Tags */}
          <div className="flex flex-wrap gap-1.5 mt-3">
            {entry.tags.map(tag => (
              <span key={tag} className="px-2 py-0.5 bg-white border border-gray-200 rounded-full text-gray-500 text-[10px] font-medium">#{tag}</span>
            ))}
          </div>
        </div>

        {/* Stroke Order Placeholder */}
        <div className="px-5 py-4 border-b border-gray-100">
          <p className="text-gray-500 text-xs font-semibold uppercase tracking-wide mb-3">Stroke Order</p>
          <div className="flex items-center gap-2 mb-3">
            {[1, 2, 3, 4].map(step => (
              <div key={step} className="flex flex-col items-center gap-1.5 flex-1">
                <div className="w-full aspect-square bg-gray-50 border border-gray-200 rounded-xl flex items-center justify-center relative overflow-hidden">
                  <span className="text-2xl font-bold text-gray-700" style={{ fontFamily: "'Noto Sans JP', serif", opacity: step / 4 }}>
                    {entry.char}
                  </span>
                  <span className="absolute bottom-1 right-1.5 text-[8px] font-bold text-[#1D4ED8] bg-[#EEF2FF] px-1 rounded">
                    {Math.ceil((entry.strokes / 4) * step)}
                  </span>
                </div>
                <span className="text-[9px] text-gray-400">Step {step}</span>
              </div>
            ))}
          </div>
          {/* Practice canvas */}
          <div className="bg-gray-50 rounded-xl p-3 border border-gray-100">
            <div className="flex items-center justify-between mb-2">
              <span className="text-gray-500 text-xs font-semibold">Practice writing</span>
              <button onClick={clear} className="flex items-center gap-1 text-[10px] text-gray-400 hover:text-red-500 transition-colors">
                <RefreshCcw size={10} /> Clear
              </button>
            </div>
            <canvas
              ref={canvasRef} width={320} height={110}
              className="w-full rounded-lg cursor-crosshair" style={{ touchAction: 'none' }}
              onMouseDown={down} onMouseMove={move} onMouseUp={up} onMouseLeave={up}
              onTouchStart={down} onTouchMove={move} onTouchEnd={up}
            />
          </div>
        </div>

        {/* Mnemonic */}
        <div className="px-5 py-4 border-b border-gray-100">
          <div className="flex items-center gap-2 mb-2">
            <Wand2 size={13} className="text-[#7C3AED]" />
            <p className="text-gray-500 text-xs font-semibold uppercase tracking-wide">Memory Tip</p>
          </div>
          <div className="bg-purple-50 rounded-xl px-4 py-3 border border-purple-100">
            <p className="text-gray-700 text-sm leading-relaxed italic">"{entry.mnemonic}"</p>
          </div>
        </div>

        {/* Example Sentences */}
        <div className="px-5 py-4">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <BookOpen size={13} className="text-amber-500" />
              <p className="text-gray-500 text-xs font-semibold uppercase tracking-wide">Example Sentences</p>
            </div>
            <div className="flex items-center gap-1">
              {entry.examples.map((_, i) => (
                <button key={i} onClick={() => setActiveEx(i)}
                  className={`w-5 h-1.5 rounded-full transition-colors ${i === activeEx ? 'bg-[#1D4ED8]' : 'bg-gray-200 hover:bg-gray-300'}`}
                />
              ))}
            </div>
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={activeEx}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              className="bg-amber-50 rounded-2xl p-4 border border-amber-100"
            >
              <div className="flex items-center justify-between mb-2">
                <span className="text-amber-500 text-[10px] font-bold uppercase">Example {activeEx + 1}</span>
                <button className="w-6 h-6 rounded-full bg-amber-100 flex items-center justify-center hover:bg-amber-200 transition-colors">
                  <Volume2 size={11} className="text-amber-600" />
                </button>
              </div>
              <p className="text-gray-800 font-semibold leading-relaxed mb-1" style={{ fontFamily: "'Noto Sans JP', sans-serif", fontSize: '15px' }}>
                {entry.examples[activeEx].jp}
              </p>
              <p className="text-gray-500 text-xs mb-2" style={{ fontFamily: "'Noto Sans JP', sans-serif" }}>
                {entry.examples[activeEx].reading}
              </p>
              <p className="text-gray-400 text-xs italic">{entry.examples[activeEx].en}</p>
            </motion.div>
          </AnimatePresence>

          {/* Navigate examples */}
          <div className="flex items-center gap-2 mt-3">
            <button onClick={() => setActiveEx(i => Math.max(0, i - 1))} disabled={activeEx === 0}
              className={`flex-1 flex items-center justify-center gap-1.5 py-2 rounded-xl border text-xs font-semibold transition-colors ${activeEx === 0 ? 'border-gray-100 text-gray-300 cursor-not-allowed' : 'border-gray-200 text-gray-500 hover:border-gray-300 hover:bg-gray-50'}`}>
              <ChevronLeft size={13} /> Prev
            </button>
            <button onClick={() => setActiveEx(i => Math.min(entry.examples.length - 1, i + 1))} disabled={activeEx === entry.examples.length - 1}
              className={`flex-1 flex items-center justify-center gap-1.5 py-2 rounded-xl border text-xs font-semibold transition-colors ${activeEx === entry.examples.length - 1 ? 'border-gray-100 text-gray-300 cursor-not-allowed' : 'border-gray-200 text-gray-500 hover:border-gray-300 hover:bg-gray-50'}`}>
              Next <ChevronRight size={13} />
            </button>
          </div>
        </div>
      </div>

      {/* Status Action Footer */}
      <div className="shrink-0 px-5 py-4 border-t border-gray-100 bg-gray-50">
        <p className="text-gray-400 text-[10px] font-semibold uppercase tracking-wide mb-3 text-center">Mark as</p>
        <div className="grid grid-cols-3 gap-2">
          {(Object.entries(STATUS_CFG) as [KanjiStatus, typeof STATUS_CFG[KanjiStatus]][]).map(([key, cfg]) => (
            <button
              key={key}
              onClick={() => onStatus(entry.id, key)}
              className={`py-2.5 rounded-xl border-2 text-xs font-bold transition-all ${
                entry.status === key ? 'shadow-md scale-[1.02]' : 'opacity-60 hover:opacity-100 hover:scale-[1.01]'
              }`}
              style={{
                backgroundColor: entry.status === key ? cfg.bg : 'white',
                borderColor: entry.status === key ? cfg.border : '#E5E7EB',
                color: cfg.text,
              }}
            >
              {key === 'new' ? '🔵 New' : key === 'learning' ? '🟠 Learning' : '🟢 Mastered'}
            </button>
          ))}
        </div>
      </div>
    </motion.div>
  );
}

// ─── Flashcard View ───────────────────────────────────────────────────────────
function FlashcardView({ kanji, statuses, onStatus, sourceLabel, onChangeSource }: {
  kanji: KanjiEntry[];
  statuses: Record<number, KanjiStatus>;
  onStatus: (id: number, s: KanjiStatus) => void;
  sourceLabel?: string;
  onChangeSource?: () => void;
}) {
  const [idx, setIdx] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [sessionStats, setSessionStats] = useState({ mastered: 0, learning: 0, total: 0 });
  const [filterMode, setFilterMode] = useState<'all' | 'learning' | 'new'>('all');
  const [toast, setToast] = useState<{ msg: string; color: string } | null>(null);

  const queue = kanji.filter(k => {
    const s = statuses[k.id] ?? k.status;
    if (filterMode === 'all') return true;
    return s === filterMode;
  });

  const current = queue[idx % Math.max(1, queue.length)];

  useEffect(() => { setFlipped(false); }, [idx]);

  function showToast(msg: string, color: string) {
    setToast({ msg, color });
    setTimeout(() => setToast(null), 1800);
  }

  function handleMastered() {
    if (!current) return;
    onStatus(current.id, 'mastered');
    setSessionStats(s => ({ ...s, mastered: s.mastered + 1, total: s.total + 1 }));
    showToast('✅ Mastered! +10 XP', '#059669');
    setIdx(i => i + 1);
    setFlipped(false);
  }

  function handleLearning() {
    if (!current) return;
    onStatus(current.id, 'learning');
    setSessionStats(s => ({ ...s, learning: s.learning + 1, total: s.total + 1 }));
    showToast('🔄 Kept for review', '#D97706');
    setIdx(i => i + 1);
    setFlipped(false);
  }

  const progress = queue.length > 0 ? Math.min(100, (idx / queue.length) * 100) : 0;
  const jc = current ? JLPT_COLORS[current.jlpt] : '#1D4ED8';

  if (queue.length === 0) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-12 text-center">
        <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mb-6">
          <Trophy size={36} className="text-green-500" />
        </div>
        <h3 className="font-bold text-gray-900 text-2xl mb-2">All Done! 🎉</h3>
        <p className="text-gray-500 mb-6">No cards in this filter. Try switching to "All" mode.</p>
        <button onClick={() => { setFilterMode('all'); setIdx(0); }}
          className="px-6 py-3 bg-[#1D4ED8] text-white rounded-xl font-semibold hover:bg-[#1E40AF] transition-colors">
          Study All Cards
        </button>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col items-center justify-start py-6 px-8 overflow-y-auto bg-[#F8FAFC]">
      {/* Controls */}
      <div className="w-full max-w-2xl mb-6 flex items-center justify-between">
        <div className="flex items-center gap-2">
          {sourceLabel && (
            <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-[#EEF2FF] text-[#1D4ED8] border border-[#C7D2FE]">
              Source: {sourceLabel}
            </span>
          )}
          <span className="text-gray-500 text-sm font-semibold">Filter:</span>
          {(['all', 'learning', 'new'] as const).map(m => (
            <button key={m} onClick={() => { setFilterMode(m); setIdx(0); }}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold capitalize transition-colors ${filterMode === m ? 'bg-[#1D4ED8] text-white' : 'bg-white border border-gray-200 text-gray-600 hover:border-gray-300'}`}>
              {m === 'all' ? `All (${kanji.length})` : m === 'learning' ? `Learning (${kanji.filter(k => (statuses[k.id] ?? k.status) === 'learning').length})` : `New (${kanji.filter(k => (statuses[k.id] ?? k.status) === 'new').length})`}
            </button>
          ))}
        </div>
        {/* Session stats */}
        <div className="flex items-center gap-3">
          {onChangeSource && (
            <button
              onClick={onChangeSource}
              className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-white border border-gray-200 text-gray-600 hover:bg-gray-50"
            >
              Change Source
            </button>
          )}
          <div className="flex items-center gap-1.5 bg-green-50 border border-green-100 px-3 py-1.5 rounded-full">
            <CheckCircle2 size={12} className="text-green-500" />
            <span className="text-green-700 text-xs font-bold">{sessionStats.mastered}</span>
          </div>
          <div className="flex items-center gap-1.5 bg-orange-50 border border-orange-100 px-3 py-1.5 rounded-full">
            <RotateCcw size={12} className="text-orange-500" />
            <span className="text-orange-700 text-xs font-bold">{sessionStats.learning}</span>
          </div>
        </div>
      </div>

      {/* Progress bar */}
      <div className="w-full max-w-2xl mb-6">
        <div className="flex items-center justify-between mb-2">
          <span className="text-gray-500 text-xs font-semibold">Progress</span>
          <span className="text-[#1D4ED8] text-xs font-bold">{Math.min(idx, queue.length)} / {queue.length}</span>
        </div>
        <div className="h-2.5 bg-gray-200 rounded-full overflow-hidden">
          <motion.div
            className="h-full bg-gradient-to-r from-[#1D4ED8] to-[#60A5FA] rounded-full"
            animate={{ width: `${progress}%` }}
            transition={{ duration: 0.3 }}
          />
        </div>
      </div>

      {/* Flashcard */}
      <div className="w-full max-w-2xl perspective-1000 mb-6">
        <motion.div
          onClick={() => setFlipped(f => !f)}
          className="relative w-full cursor-pointer"
          style={{ transformStyle: 'preserve-3d' }}
          whileTap={{ scale: 0.99 }}
        >
          <AnimatePresence mode="wait">
            {!flipped ? (
              /* Front */
              <motion.div
                key="front"
                initial={{ rotateY: -90 }}
                animate={{ rotateY: 0 }}
                exit={{ rotateY: 90 }}
                transition={{ duration: 0.25 }}
                className="bg-white rounded-3xl border-2 border-gray-100 shadow-xl p-10 flex flex-col items-center justify-center min-h-[320px]"
                style={{ boxShadow: `0 20px 60px ${jc}20` }}
              >
                <div className="absolute top-4 right-5 text-gray-300 text-xs">Click to reveal</div>
                <div className="absolute top-4 left-4">
                  <span className="text-xs font-bold px-2.5 py-1 rounded-full" style={{ backgroundColor: `${jc}15`, color: jc }}>
                    {current.jlpt}
                  </span>
                </div>

                <div className="text-[120px] leading-none font-bold mb-4" style={{ fontFamily: "'Noto Sans JP', serif", color: '#1F2937' }}>
                  {current.char}
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-gray-400 text-sm" style={{ fontFamily: "'Noto Sans JP', sans-serif" }}>
                    {current.onyomi}
                  </span>
                  <div className="w-1 h-1 bg-gray-300 rounded-full" />
                  <span className="text-gray-400 text-sm" style={{ fontFamily: "'Noto Sans JP', sans-serif" }}>
                    {current.kunyomi}
                  </span>
                  <button onClick={e => e.stopPropagation()} className="w-8 h-8 rounded-full bg-[#EEF2FF] flex items-center justify-center hover:bg-[#DBEAFE] transition-colors ml-1">
                    <Volume2 size={14} className="text-[#1D4ED8]" />
                  </button>
                </div>

                {/* Flip indicator */}
                <div className="absolute bottom-5 flex items-center gap-2 text-gray-300">
                  <RotateCcw size={12} />
                  <span className="text-xs">Flip for meaning</span>
                </div>
              </motion.div>
            ) : (
              /* Back */
              <motion.div
                key="back"
                initial={{ rotateY: 90 }}
                animate={{ rotateY: 0 }}
                exit={{ rotateY: -90 }}
                transition={{ duration: 0.25 }}
                className="bg-gradient-to-br from-[#EEF2FF] to-white rounded-3xl border-2 border-[#C7D2FE] shadow-xl p-8 min-h-[320px]"
                style={{ boxShadow: `0 20px 60px ${jc}25` }}
              >
                <div className="absolute top-4 right-5 text-[#1D4ED8]/40 text-xs">Click to flip back</div>

                <div className="grid grid-cols-2 gap-6 h-full">
                  {/* Left: character + reading */}
                  <div className="flex flex-col items-center justify-center">
                    <div className="text-7xl font-bold text-[#1D4ED8] mb-3" style={{ fontFamily: "'Noto Sans JP', serif" }}>
                      {current.char}
                    </div>
                    <p className="text-[#1D4ED8] font-bold text-xl mb-1">{current.meaning}</p>
                    <p className="text-gray-500 text-sm font-semibold">{current.hanViet}</p>
                    <div className="flex items-center gap-2 mt-3">
                      <span className="px-3 py-1 bg-white border border-[#C7D2FE] rounded-full text-[#1D4ED8] text-xs font-semibold" style={{ fontFamily: "'Noto Sans JP', sans-serif" }}>
                        音: {current.onyomi}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 mt-1.5">
                      <span className="px-3 py-1 bg-white border border-[#C7D2FE] rounded-full text-[#1D4ED8] text-xs font-semibold" style={{ fontFamily: "'Noto Sans JP', sans-serif" }}>
                        訓: {current.kunyomi}
                      </span>
                    </div>
                  </div>

                  {/* Right: example */}
                  <div className="flex flex-col justify-center gap-3">
                    <div className="bg-amber-50 rounded-2xl p-4 border border-amber-100">
                      <p className="text-amber-500 text-[10px] font-semibold uppercase mb-2">Example</p>
                      <p className="text-gray-800 leading-relaxed text-sm font-medium" style={{ fontFamily: "'Noto Sans JP', sans-serif" }}>
                        {current.examples[0].jp}
                      </p>
                      <p className="text-gray-400 text-xs mt-1 italic">{current.examples[0].en}</p>
                    </div>
                    <div className="bg-purple-50 rounded-xl px-4 py-3 border border-purple-100">
                      <p className="text-gray-500 text-[10px] font-semibold uppercase mb-1">Memory Tip</p>
                      <p className="text-gray-600 text-xs italic leading-relaxed">{current.mnemonic.slice(0, 80)}…</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <PenLine size={12} className="text-gray-400" />
                      <span className="text-gray-400 text-xs">{current.strokes} strokes</span>
                      <span className="text-gray-300">·</span>
                      <span className="text-xs font-bold" style={{ backgroundColor: `${jc}15`, color: jc }} >{current.jlpt}</span>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </div>

      {/* Action buttons */}
      <div className="w-full max-w-2xl grid grid-cols-2 gap-4 mb-6">
        <motion.button
          whileTap={{ scale: 0.97 }}
          onClick={handleLearning}
          className="flex items-center justify-center gap-3 py-5 rounded-2xl bg-white border-2 border-orange-200 shadow-sm hover:shadow-md hover:bg-orange-50 transition-all"
        >
          <div className="w-10 h-10 bg-red-50 rounded-xl flex items-center justify-center text-2xl">❌</div>
          <div className="text-left">
            <p className="font-bold text-gray-800">Still Learning</p>
            <p className="text-gray-400 text-xs">Review again later</p>
          </div>
          <kbd className="text-gray-300 text-xs border border-gray-200 px-1.5 py-0.5 rounded font-mono">←</kbd>
        </motion.button>

        <motion.button
          whileTap={{ scale: 0.97 }}
          onClick={handleMastered}
          className="flex items-center justify-center gap-3 py-5 rounded-2xl bg-gradient-to-r from-[#059669] to-[#10B981] text-white shadow-lg shadow-green-200 hover:shadow-xl transition-all"
        >
          <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center text-2xl">✅</div>
          <div className="text-left">
            <p className="font-bold">Mastered!</p>
            <p className="text-green-200 text-xs">+10 XP · Great job</p>
          </div>
          <kbd className="text-white/60 text-xs border border-white/30 px-1.5 py-0.5 rounded font-mono">→</kbd>
        </motion.button>
      </div>

      {/* Skip */}
      <button onClick={() => { setIdx(i => i + 1); setFlipped(false); }}
        className="flex items-center gap-2 text-gray-400 hover:text-gray-600 text-sm transition-colors">
        <ArrowRight size={14} /> Skip this card
      </button>

      {/* Toast */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 30 }}
            className="fixed bottom-8 left-1/2 -translate-x-1/2 px-6 py-3 rounded-2xl text-white font-bold text-sm shadow-xl z-50"
            style={{ backgroundColor: toast.color }}
          >
            {toast.msg}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// ─── My Word Lists ─────────────────────────────────────────────────────────────
function MyWordLists({
  lists,
  cards,
  onCreateList,
  onCreateCard,
}: {
  lists: WordList[];
  cards: KanjiEntry[];
  onCreateList: (payload: { name: string; description: string; category: string; color: string }) => Promise<void>;
  onCreateCard: (payload: {
    userWordListId: number;
    char: string;
    hanViet: string;
    meaning: string;
    onyomi: string;
    kunyomi: string;
    strokes: number;
    jlpt: string;
    tags: string[];
    mnemonic: string;
  }) => Promise<void>;
}) {
  const [showCreate, setShowCreate] = useState(false);
  const [showManualCard, setShowManualCard] = useState(false);
  const [busy, setBusy] = useState(false);
  const [createForm, setCreateForm] = useState({ name: '', description: '', category: 'communication', color: '#1D4ED8' });
  const [cardForm, setCardForm] = useState({
    userWordListId: 0,
    char: '',
    hanViet: '',
    meaning: '',
    onyomi: '',
    kunyomi: '',
    strokes: 8,
    jlpt: 'N3',
    tags: '',
    mnemonic: '',
  });

  useEffect(() => {
    if (lists.length > 0 && cardForm.userWordListId === 0) {
      setCardForm(prev => ({ ...prev, userWordListId: lists[0].id }));
    }
  }, [lists, cardForm.userWordListId]);

  async function handleCreateList() {
    if (!createForm.name.trim()) {
      return;
    }

    setBusy(true);
    try {
      await onCreateList({
        name: createForm.name,
        description: createForm.description,
        category: createForm.category,
        color: createForm.color,
      });
      setShowCreate(false);
      setCreateForm({ name: '', description: '', category: 'communication', color: '#1D4ED8' });
    } finally {
      setBusy(false);
    }
  }

  async function handleCreateCard() {
    if (!cardForm.char.trim() || !cardForm.meaning.trim() || !cardForm.userWordListId) {
      return;
    }

    setBusy(true);
    try {
      await onCreateCard({
        userWordListId: cardForm.userWordListId,
        char: cardForm.char,
        hanViet: cardForm.hanViet,
        meaning: cardForm.meaning,
        onyomi: cardForm.onyomi,
        kunyomi: cardForm.kunyomi,
        strokes: cardForm.strokes,
        jlpt: cardForm.jlpt,
        tags: cardForm.tags.split(',').map(x => x.trim()).filter(Boolean),
        mnemonic: cardForm.mnemonic,
      });
      setShowManualCard(false);
      setCardForm({ userWordListId: lists[0]?.id ?? 0, char: '', hanViet: '', meaning: '', onyomi: '', kunyomi: '', strokes: 8, jlpt: 'N3', tags: '', mnemonic: '' });
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex-1 overflow-y-auto p-6 bg-[#F8FAFC]">
      <div className="max-w-3xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="font-bold text-gray-900 text-lg">My Word Lists</h2>
            <p className="text-gray-500 text-sm mt-0.5">Organize your study material into custom sets</p>
          </div>
          <div className="flex items-center gap-2">
            <motion.button
              whileTap={{ scale: 0.97 }}
              onClick={() => setShowManualCard(true)}
              className="flex items-center gap-2 px-4 py-2.5 border-2 border-gray-200 bg-white rounded-xl text-sm font-semibold hover:border-gray-300 hover:bg-gray-50 transition-all"
            >
              <Plus size={15} /> Add Flashcard
            </motion.button>
            <motion.button
              whileTap={{ scale: 0.97 }}
              onClick={() => setShowCreate(true)}
              className="flex items-center gap-2 px-4 py-2.5 bg-[#1D4ED8] text-white rounded-xl text-sm font-semibold hover:bg-[#1E40AF] transition-colors shadow-sm shadow-blue-200"
            >
              <Plus size={15} /> Create New List
            </motion.button>
          </div>
        </div>

        {/* Lists */}
        <div className="grid grid-cols-1 gap-4">
          {lists.map((list, i) => (
            <motion.div
              key={list.id}
              initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.07 }}
              className="bg-white rounded-2xl border border-gray-200 p-5 shadow-sm hover:shadow-md transition-all group cursor-pointer"
            >
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-2xl flex items-center justify-center shrink-0" style={{ backgroundColor: `${list.color}15` }}>
                  <span className="text-2xl">{list.name.slice(0, 2)}</span>
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h3 className="font-bold text-gray-800 text-base">{list.name}</h3>
                      <p className="text-gray-500 text-sm mt-0.5">{list.description}</p>
                      <p className="text-gray-400 text-xs mt-1">Category: {list.category ?? 'general'}</p>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button className="w-7 h-7 rounded-lg bg-gray-50 flex items-center justify-center hover:bg-gray-100 transition-colors opacity-0 group-hover:opacity-100">
                        <Edit3 size={13} className="text-gray-400" />
                      </button>
                      <button className="w-7 h-7 rounded-lg bg-gray-50 flex items-center justify-center hover:bg-red-50 transition-colors opacity-0 group-hover:opacity-100">
                        <Trash2 size={13} className="text-gray-400 hover:text-red-500" />
                      </button>
                    </div>
                  </div>

                  <div className="mt-3">
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="text-gray-400 text-xs">{Math.round(list.count * list.progress / 100)} / {list.count} mastered</span>
                      <span className="font-bold text-xs" style={{ color: list.color }}>{list.progress}%</span>
                    </div>
                    <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                      <motion.div
                        className="h-full rounded-full"
                        style={{ backgroundColor: list.color }}
                        initial={{ width: 0 }}
                        animate={{ width: `${list.progress}%` }}
                        transition={{ duration: 0.8, delay: i * 0.1 }}
                      />
                    </div>
                  </div>

                  <div className="flex items-center gap-4 mt-3">
                    <div className="flex items-center gap-1.5">
                      <BookMarked size={12} className="text-gray-400" />
                      <span className="text-gray-500 text-xs">{list.count} cards</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Clock size={12} className="text-gray-400" />
                      <span className="text-gray-500 text-xs">Studied {list.lastStudied}</span>
                    </div>
                    <button className="ml-auto flex items-center gap-1.5 px-3 py-1.5 bg-gray-50 border border-gray-200 rounded-lg text-xs font-semibold text-gray-600 hover:bg-[#EEF2FF] hover:border-[#C7D2FE] hover:text-[#1D4ED8] transition-all">
                      Study Now <ChevronRight size={12} />
                    </button>
                  </div>
                </div>
              </div>

              <div className="mt-4 grid grid-cols-1 gap-2">
                {cards.filter(c => c.userWordListId === list.id).slice(0, 3).map(card => (
                  <div key={card.id} className="flex items-center gap-3 px-3 py-2 bg-gray-50 rounded-xl border border-gray-100">
                    <span className="text-xl font-bold text-[#1D4ED8]" style={{ fontFamily: "'Noto Sans JP', serif" }}>{card.char}</span>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-gray-700 truncate">{card.meaning}</p>
                      <p className="text-xs text-gray-400 truncate">{card.hanViet} · {card.jlpt} · {card.source ?? 'manual'}</p>
                    </div>
                  </div>
                ))}
                {cards.filter(c => c.userWordListId === list.id).length === 0 && (
                  <div className="text-xs text-gray-400 px-2 py-1">No flashcards yet in this list.</div>
                )}
              </div>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Create Modal */}
      <AnimatePresence>
        {showCreate && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.92 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.92 }}
              className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-6 mx-4"
            >
              <div className="flex items-center justify-between mb-5">
                <h3 className="font-bold text-gray-800 text-lg">Create New List</h3>
                <button onClick={() => setShowCreate(false)} className="w-7 h-7 bg-gray-100 rounded-full flex items-center justify-center hover:bg-gray-200 transition-colors">
                  <X size={14} className="text-gray-500" />
                </button>
              </div>
              <div className="space-y-4">
                <div>
                  <label className="block text-gray-600 text-xs font-semibold mb-1.5">List Name *</label>
                  <input type="text" value={createForm.name} onChange={e => setCreateForm(prev => ({ ...prev, name: e.target.value }))} placeholder="e.g. JLPT N2 Kanji" className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl outline-none focus:border-[#1D4ED8] transition-colors text-sm" />
                </div>
                <div>
                  <label className="block text-gray-600 text-xs font-semibold mb-1.5">Description</label>
                  <textarea value={createForm.description} onChange={e => setCreateForm(prev => ({ ...prev, description: e.target.value }))} placeholder="Short description of this word list..." rows={2} className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl outline-none focus:border-[#1D4ED8] transition-colors text-sm resize-none" />
                </div>
                <div>
                  <label className="block text-gray-600 text-xs font-semibold mb-1.5">Category</label>
                  <select value={createForm.category} onChange={e => setCreateForm(prev => ({ ...prev, category: e.target.value }))} className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl outline-none focus:border-[#1D4ED8] transition-colors text-sm">
                    <option value="communication">Giao tiep</option>
                    <option value="exam">On thi</option>
                    <option value="work">Cong viec</option>
                    <option value="general">Khac</option>
                  </select>
                </div>
                <div>
                  <label className="block text-gray-600 text-xs font-semibold mb-2">Color Theme</label>
                  <div className="flex items-center gap-2">
                    {['#1D4ED8', '#7C3AED', '#059669', '#DC2626', '#D97706', '#0891B2'].map(c => (
                      <button key={c} onClick={() => setCreateForm(prev => ({ ...prev, color: c }))} className={`w-7 h-7 rounded-full border-2 shadow hover:scale-110 transition-transform ${createForm.color === c ? 'border-gray-800' : 'border-white'}`} style={{ backgroundColor: c }} />
                    ))}
                  </div>
                </div>
                <div className="flex items-center gap-3 pt-2">
                  <button onClick={() => setShowCreate(false)} className="flex-1 py-3 border-2 border-gray-200 rounded-xl text-gray-600 font-semibold hover:bg-gray-50 transition-colors text-sm">
                    Cancel
                  </button>
                  <button disabled={busy} onClick={handleCreateList} className="flex-1 py-3 bg-[#1D4ED8] text-white rounded-xl font-semibold hover:bg-[#1E40AF] transition-colors text-sm shadow-sm disabled:opacity-60">
                    Create List
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showManualCard && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
            <motion.div initial={{ opacity: 0, scale: 0.92 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.92 }} className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl p-6">
              <div className="flex items-center justify-between mb-5">
                <h3 className="font-bold text-gray-800 text-lg">Add Manual Flashcard</h3>
                <button onClick={() => setShowManualCard(false)} className="w-7 h-7 bg-gray-100 rounded-full flex items-center justify-center hover:bg-gray-200 transition-colors">
                  <X size={14} className="text-gray-500" />
                </button>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <input value={cardForm.char} onChange={e => setCardForm(prev => ({ ...prev, char: e.target.value }))} placeholder="Kanji (e.g. 会)" className="px-3 py-2.5 border-2 border-gray-200 rounded-xl outline-none focus:border-[#1D4ED8] text-sm" />
                <input value={cardForm.hanViet} onChange={e => setCardForm(prev => ({ ...prev, hanViet: e.target.value }))} placeholder="Han Viet" className="px-3 py-2.5 border-2 border-gray-200 rounded-xl outline-none focus:border-[#1D4ED8] text-sm" />
                <input value={cardForm.meaning} onChange={e => setCardForm(prev => ({ ...prev, meaning: e.target.value }))} placeholder="Meaning" className="px-3 py-2.5 border-2 border-gray-200 rounded-xl outline-none focus:border-[#1D4ED8] text-sm" />
                <input value={cardForm.jlpt} onChange={e => setCardForm(prev => ({ ...prev, jlpt: e.target.value }))} placeholder="JLPT (N5..N1)" className="px-3 py-2.5 border-2 border-gray-200 rounded-xl outline-none focus:border-[#1D4ED8] text-sm" />
                <input value={cardForm.onyomi} onChange={e => setCardForm(prev => ({ ...prev, onyomi: e.target.value }))} placeholder="Onyomi" className="px-3 py-2.5 border-2 border-gray-200 rounded-xl outline-none focus:border-[#1D4ED8] text-sm" />
                <input value={cardForm.kunyomi} onChange={e => setCardForm(prev => ({ ...prev, kunyomi: e.target.value }))} placeholder="Kunyomi" className="px-3 py-2.5 border-2 border-gray-200 rounded-xl outline-none focus:border-[#1D4ED8] text-sm" />
                <input type="number" min={1} value={cardForm.strokes} onChange={e => setCardForm(prev => ({ ...prev, strokes: Number(e.target.value) || 0 }))} placeholder="Strokes" className="px-3 py-2.5 border-2 border-gray-200 rounded-xl outline-none focus:border-[#1D4ED8] text-sm" />
                <input value={cardForm.tags} onChange={e => setCardForm(prev => ({ ...prev, tags: e.target.value }))} placeholder="Tags (comma-separated)" className="px-3 py-2.5 border-2 border-gray-200 rounded-xl outline-none focus:border-[#1D4ED8] text-sm" />
                <select value={cardForm.userWordListId} onChange={e => setCardForm(prev => ({ ...prev, userWordListId: Number(e.target.value) }))} className="col-span-2 px-3 py-2.5 border-2 border-gray-200 rounded-xl outline-none focus:border-[#1D4ED8] text-sm">
                  {lists.map(list => (
                    <option key={list.id} value={list.id}>{list.name} ({list.category ?? 'general'})</option>
                  ))}
                </select>
                <textarea value={cardForm.mnemonic} onChange={e => setCardForm(prev => ({ ...prev, mnemonic: e.target.value }))} rows={2} placeholder="Mnemonic" className="col-span-2 px-3 py-2.5 border-2 border-gray-200 rounded-xl outline-none focus:border-[#1D4ED8] text-sm resize-none" />
              </div>

              <div className="flex items-center gap-3 pt-4">
                <button onClick={() => setShowManualCard(false)} className="flex-1 py-3 border-2 border-gray-200 rounded-xl text-gray-600 font-semibold hover:bg-gray-50 transition-colors text-sm">Cancel</button>
                <button disabled={busy} onClick={handleCreateCard} className="flex-1 py-3 bg-[#1D4ED8] text-white rounded-xl font-semibold hover:bg-[#1E40AF] transition-colors text-sm shadow-sm disabled:opacity-60">Save Flashcard</button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

// ─── Import Excel Modal ────────────────────────────────────────────────────────
function ImportExcelModal({
  onClose,
  lists,
  onImport,
  onDownloadTemplate,
}: {
  onClose: () => void;
  lists: WordList[];
  onImport: (payload: { userWordListId: number; rows: Array<{ char: string; hanViet: string; meaning: string; onyomi: string; kunyomi: string; jlpt: string; strokes: number; tag: string; mnemonic: string }> }) => Promise<{ imported: number; duplicates: number; errors: string[] }>;
  onDownloadTemplate: () => Promise<void>;
}) {
  const [step, setStep] = useState<'upload' | 'preview' | 'done'>('upload');
  const [dragging, setDragging] = useState(false);
  const [fileName, setFileName] = useState('');
  const [rows, setRows] = useState<Array<{ char: string; hanViet: string; meaning: string; onyomi: string; kunyomi: string; jlpt: string; strokes: number; tag: string; mnemonic: string }>>([]);
  const [result, setResult] = useState<{ imported: number; duplicates: number; errors: string[] }>({ imported: 0, duplicates: 0, errors: [] });
  const [targetListId, setTargetListId] = useState<number>(lists[0]?.id ?? 0);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!targetListId && lists.length > 0) {
      setTargetListId(lists[0].id);
    }
  }, [lists, targetListId]);

  const REQUIRED_COLUMNS = ['char', 'hanViet', 'meaning', 'onyomi', 'kunyomi', 'jlpt', 'strokes', 'tag', 'mnemonic'];

  function parseCsv(text: string) {
    const lines = text.replace(/\r/g, '').split('\n').filter(line => line.trim().length > 0);
    if (lines.length < 2) {
      throw new Error('File must include header and at least one data row.');
    }

    const headers = lines[0].split(',').map(x => x.trim());
    const validHeader = REQUIRED_COLUMNS.every((col, idx) => headers[idx] === col);
    if (!validHeader) {
      throw new Error(`Invalid header format. Required: ${REQUIRED_COLUMNS.join(', ')}`);
    }

    const parsedRows = lines.slice(1).map(line => {
      const cols = line.split(',').map(x => x.trim());
      return {
        char: cols[0] ?? '',
        hanViet: cols[1] ?? '',
        meaning: cols[2] ?? '',
        onyomi: cols[3] ?? '',
        kunyomi: cols[4] ?? '',
        jlpt: cols[5] ?? 'N5',
        strokes: Number(cols[6] ?? 0),
        tag: cols[7] ?? '',
        mnemonic: cols[8] ?? '',
      };
    });

    setRows(parsedRows);
  }

  async function handleFile(file: File) {
    setError('');
    setFileName(file.name);

    if (!file.name.toLowerCase().endsWith('.csv')) {
      setError('Current import supports .csv template only. Open template in Excel, then save as CSV UTF-8.');
      return;
    }

    const text = await file.text();
    try {
      parseCsv(text);
      setStep('preview');
    } catch (parseError) {
      setError(parseError instanceof Error ? parseError.message : 'Cannot parse CSV file.');
    }
  }

  async function handleImport() {
    if (targetListId <= 0 || rows.length === 0) {
      return;
    }

    const importResult = await onImport({ userWordListId: targetListId, rows });
    setResult(importResult);
    setStep('done');
  }

  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.9, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.9, y: 20 }}
        className="bg-white rounded-3xl shadow-2xl w-full max-w-2xl overflow-hidden"
      >
        {/* Modal Header */}
        <div className="flex items-center justify-between px-6 py-5 border-b border-gray-100">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 bg-green-100 rounded-xl flex items-center justify-center">
              <FileSpreadsheet size={18} className="text-green-600" />
            </div>
            <div>
              <h3 className="font-bold text-gray-800">Import Kanji List</h3>
              <p className="text-gray-400 text-xs">Upload Excel or CSV file to bulk-import</p>
            </div>
          </div>
          <button onClick={onClose} className="w-8 h-8 bg-gray-100 rounded-full flex items-center justify-center hover:bg-gray-200 transition-colors">
            <X size={15} className="text-gray-500" />
          </button>
        </div>

        <div className="p-6">
          {/* Step indicator */}
          <div className="flex items-center gap-2 mb-6">
            {[['upload', 'Upload File'], ['preview', 'Preview'], ['done', 'Import']].map(([s, label], i) => (
              <div key={s} className="flex items-center gap-2">
                <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold transition-colors ${step === s ? 'bg-[#1D4ED8] text-white' : ['upload','preview','done'].indexOf(step) > i ? 'bg-green-500 text-white' : 'bg-gray-100 text-gray-400'}`}>
                  {['upload','preview','done'].indexOf(step) > i ? <Check size={12} /> : i + 1}
                </div>
                <span className={`text-xs font-semibold ${step === s ? 'text-[#1D4ED8]' : 'text-gray-400'}`}>{label}</span>
                {i < 2 && <div className="w-8 h-px bg-gray-200 mx-1" />}
              </div>
            ))}
          </div>

          <AnimatePresence mode="wait">
            {step === 'upload' && (
              <motion.div key="upload" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                {/* Drop zone */}
                <div
                  onDragOver={e => { e.preventDefault(); setDragging(true); }}
                  onDragLeave={() => setDragging(false)}
                  onDrop={e => { e.preventDefault(); setDragging(false); const f = e.dataTransfer.files[0]; if (f) { void handleFile(f); } }}
                  className={`border-2 border-dashed rounded-2xl p-10 text-center transition-all mb-4 ${dragging ? 'border-[#1D4ED8] bg-[#EEF2FF]' : 'border-gray-200 hover:border-gray-300 bg-gray-50 hover:bg-gray-100'}`}
                >
                  <div className="w-14 h-14 mx-auto bg-white rounded-2xl border border-gray-200 shadow-sm flex items-center justify-center mb-4">
                    <Upload size={24} className="text-gray-400" />
                  </div>
                  <p className="text-gray-700 font-semibold mb-1">Drop your file here</p>
                  <p className="text-gray-400 text-sm mb-4">Use CSV template (openable in Excel) for strict import validation</p>
                  <label className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#1D4ED8] text-white rounded-xl cursor-pointer hover:bg-[#1E40AF] transition-colors text-sm font-semibold shadow-sm">
                    <Upload size={14} /> Browse File
                    <input type="file" className="hidden" accept=".csv" onChange={e => { const f = e.target.files?.[0]; if (f) { void handleFile(f); } }} />
                  </label>
                </div>

                {error && (
                  <div className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
                    {error}
                  </div>
                )}

                {/* Template download */}
                <div className="bg-amber-50 border border-amber-100 rounded-xl p-4 flex items-center gap-3">
                  <div className="w-8 h-8 bg-amber-100 rounded-lg flex items-center justify-center shrink-0">
                    <Download size={15} className="text-amber-600" />
                  </div>
                  <div className="flex-1">
                    <p className="text-amber-800 text-sm font-semibold">Download Template</p>
                    <p className="text-amber-600 text-xs">Use our template for correct column formatting</p>
                  </div>
                  <button onClick={() => { void onDownloadTemplate(); }} className="px-3 py-1.5 bg-amber-200 text-amber-800 rounded-lg text-xs font-semibold hover:bg-amber-300 transition-colors flex items-center gap-1.5">
                    <Download size={12} /> .xlsx
                  </button>
                </div>

                {/* Expected columns */}
                <div className="mt-4 bg-gray-50 rounded-xl p-4 border border-gray-100">
                  <p className="text-gray-500 text-xs font-semibold uppercase mb-2">Expected Columns</p>
                  <div className="flex flex-wrap gap-2">
                    {['char', 'hanViet', 'meaning', 'onyomi', 'kunyomi', 'jlpt', 'strokes', 'tag', 'mnemonic'].map(col => (
                      <span key={col} className="px-2.5 py-1 bg-white border border-gray-200 rounded-lg text-gray-600 text-[11px] font-mono">{col}</span>
                    ))}
                  </div>
                </div>
              </motion.div>
            )}

            {step === 'preview' && (
              <motion.div key="preview" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                <div className="flex items-center gap-3 mb-4 p-3 bg-green-50 rounded-xl border border-green-100">
                  <CheckCircle2 size={16} className="text-green-500" />
                  <div>
                    <p className="text-green-700 font-semibold text-sm">File parsed successfully</p>
                    <p className="text-green-600 text-xs">{fileName || 'kanji_import_template.csv'} — {rows.length} rows detected</p>
                  </div>
                </div>

                <div className="mb-4">
                  <label className="block text-gray-600 text-xs font-semibold mb-1.5">Import to Word List</label>
                  <select value={targetListId} onChange={e => setTargetListId(Number(e.target.value))} className="w-full px-3 py-2.5 border-2 border-gray-200 rounded-xl text-sm outline-none focus:border-[#1D4ED8]">
                    {lists.map(list => (
                      <option key={list.id} value={list.id}>{list.name} ({list.category ?? 'general'})</option>
                    ))}
                  </select>
                </div>

                <div className="rounded-xl border border-gray-200 overflow-hidden mb-4">
                  <table className="w-full text-sm">
                    <thead className="bg-gray-50 border-b border-gray-200">
                      <tr>
                        {['Kanji', 'Hán Việt', 'Meaning', 'Onyomi', 'Kunyomi', 'JLPT', ''].map(h => (
                          <th key={h} className="px-3 py-2.5 text-left text-gray-500 text-xs font-semibold">{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {rows.slice(0, 5).map((row, i) => (
                        <tr key={i} className={i % 2 === 0 ? 'bg-white' : 'bg-gray-50'}>
                          <td className="px-3 py-2.5 font-bold text-gray-800" style={{ fontFamily: "'Noto Sans JP', serif", fontSize: '18px' }}>{row.char}</td>
                          <td className="px-3 py-2.5 text-[#1D4ED8] font-semibold text-xs">{row.hanViet}</td>
                          <td className="px-3 py-2.5 text-gray-700 text-xs">{row.meaning}</td>
                          <td className="px-3 py-2.5 text-gray-500 text-xs" style={{ fontFamily: "'Noto Sans JP', sans-serif" }}>{row.onyomi}</td>
                          <td className="px-3 py-2.5 text-gray-500 text-xs" style={{ fontFamily: "'Noto Sans JP', sans-serif" }}>{row.kunyomi}</td>
                          <td className="px-3 py-2.5"><span className="text-[10px] font-bold px-2 py-0.5 rounded-full" style={{ backgroundColor: `${JLPT_COLORS[row.jlpt] ?? '#1D4ED8'}15`, color: JLPT_COLORS[row.jlpt] ?? '#1D4ED8' }}>{row.jlpt}</span></td>
                          <td className="px-3 py-2.5 text-green-500">✓</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div className="flex items-center gap-3">
                  <button onClick={() => setStep('upload')} className="px-4 py-2.5 border border-gray-200 rounded-xl text-gray-600 text-sm font-semibold hover:bg-gray-50 transition-colors">
                    ← Back
                  </button>
                  <button onClick={() => { void handleImport(); }} className="flex-1 py-2.5 bg-[#1D4ED8] text-white rounded-xl text-sm font-semibold hover:bg-[#1E40AF] transition-colors shadow-sm flex items-center justify-center gap-2">
                    <Upload size={15} /> Import {rows.length} Kanji
                  </button>
                </div>
              </motion.div>
            )}

            {step === 'done' && (
              <motion.div key="done" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="text-center py-6">
                <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <CheckCircle2 size={32} className="text-green-500" />
                </div>
                <h3 className="font-bold text-gray-900 text-xl mb-2">Import Successful!</h3>
                <p className="text-gray-500 mb-1">Imported cards have been added to your selected list</p>
                <p className="text-gray-400 text-sm mb-6">They've been marked as "New" and added to your study queue.</p>
                <div className="grid grid-cols-3 gap-3 mb-6">
                  <div className="bg-blue-50 rounded-xl p-3 border border-blue-100">
                    <p className="font-bold text-[#1D4ED8] text-2xl">{result.imported}</p>
                    <p className="text-[#1D4ED8] text-xs">Imported</p>
                  </div>
                  <div className="bg-green-50 rounded-xl p-3 border border-green-100">
                    <p className="font-bold text-green-600 text-2xl">{result.duplicates}</p>
                    <p className="text-green-600 text-xs">Duplicates</p>
                  </div>
                  <div className="bg-gray-50 rounded-xl p-3 border border-gray-100">
                    <p className="font-bold text-gray-700 text-2xl">{result.errors.length}</p>
                    <p className="text-gray-500 text-xs">Errors</p>
                  </div>
                </div>
                {result.errors.length > 0 && (
                  <div className="mb-5 max-h-24 overflow-y-auto rounded-xl border border-red-100 bg-red-50 p-3 text-left">
                    {result.errors.map(err => (
                      <p key={err} className="text-xs text-red-600">- {err}</p>
                    ))}
                  </div>
                )}
                <button onClick={onClose} className="w-full py-3 bg-[#1D4ED8] text-white rounded-xl font-semibold hover:bg-[#1E40AF] transition-colors">
                  Done
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.div>
    </div>
  );
}

// ─── AI Generate Quiz Modal ────────────────────────────────────────────────────
function AIQuizModal({ onClose }: { onClose: () => void }) {
  const [level, setLevel] = useState('N3');
  const [count, setCount] = useState(10);
  const [types, setTypes] = useState<string[]>(['reading', 'meaning']);
  const [generating, setGenerating] = useState(false);
  const [done, setDone] = useState(false);

  const QUIZ_TYPES = [
    { id: 'reading', label: 'Reading (音読み)', icon: '🔊' },
    { id: 'meaning', label: 'Meaning (意味)', icon: '📖' },
    { id: 'stroke', label: 'Stroke Order (画数)', icon: '✏️' },
    { id: 'example', label: 'Fill-in Example', icon: '📝' },
    { id: 'hanviet', label: 'Hán Việt Matching', icon: '🇻🇳' },
  ];

  function toggleType(id: string) {
    setTypes(prev => prev.includes(id) ? prev.filter(t => t !== id) : [...prev, id]);
  }

  function handleGenerate() {
    setGenerating(true);
    setTimeout(() => { setGenerating(false); setDone(true); }, 2200);
  }

  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.9, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.9, y: 20 }}
        className="bg-white rounded-3xl shadow-2xl w-full max-w-lg overflow-hidden"
      >
        {/* Header */}
        <div className="bg-gradient-to-r from-[#1D4ED8] via-[#4F46E5] to-[#7C3AED] px-6 py-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 bg-white/20 rounded-xl flex items-center justify-center">
                <Sparkles size={18} className="text-white" />
              </div>
              <div>
                <p className="text-white font-bold">AI Quiz Generator</p>
                <p className="text-blue-200 text-xs">Powered by LinguaAI</p>
              </div>
            </div>
            <button onClick={onClose} className="w-8 h-8 bg-white/20 rounded-full flex items-center justify-center hover:bg-white/30 transition-colors">
              <X size={14} className="text-white" />
            </button>
          </div>
        </div>

        <div className="p-6">
          {!done ? (
            <div className="space-y-5">
              {/* JLPT Level */}
              <div>
                <label className="block text-gray-700 text-sm font-semibold mb-2">JLPT Level</label>
                <div className="flex gap-2">
                  {['N5', 'N4', 'N3', 'N2', 'N1'].map(l => (
                    <button key={l} onClick={() => setLevel(l)}
                      className={`flex-1 py-2.5 rounded-xl text-sm font-bold border-2 transition-all ${level === l ? 'text-white border-transparent shadow-md' : 'border-gray-200 text-gray-500 hover:border-gray-300'}`}
                      style={{ backgroundColor: level === l ? JLPT_COLORS[l] : undefined }}>
                      {l}
                    </button>
                  ))}
                </div>
              </div>

              {/* Question count */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="text-gray-700 text-sm font-semibold">Number of Questions</label>
                  <span className="font-bold text-[#1D4ED8] text-lg">{count}</span>
                </div>
                <input type="range" min={5} max={30} step={5} value={count} onChange={e => setCount(+e.target.value)}
                  className="w-full accent-[#1D4ED8]" />
                <div className="flex justify-between mt-1">
                  {[5, 10, 15, 20, 25, 30].map(n => (
                    <span key={n} className="text-gray-300 text-[10px]">{n}</span>
                  ))}
                </div>
              </div>

              {/* Quiz Types */}
              <div>
                <label className="block text-gray-700 text-sm font-semibold mb-2">Question Types</label>
                <div className="grid grid-cols-1 gap-2">
                  {QUIZ_TYPES.map(({ id, label, icon }) => (
                    <button key={id} onClick={() => toggleType(id)}
                      className={`flex items-center gap-3 px-4 py-3 rounded-xl border-2 transition-all text-left ${types.includes(id) ? 'border-[#1D4ED8] bg-[#EEF2FF]' : 'border-gray-100 hover:border-gray-200 bg-gray-50'}`}>
                      <span className="text-xl">{icon}</span>
                      <span className={`text-sm font-semibold flex-1 ${types.includes(id) ? 'text-[#1D4ED8]' : 'text-gray-600'}`}>{label}</span>
                      <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center transition-colors ${types.includes(id) ? 'border-[#1D4ED8] bg-[#1D4ED8]' : 'border-gray-200'}`}>
                        {types.includes(id) && <Check size={11} className="text-white" />}
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex gap-3 pt-1">
                <button onClick={onClose} className="px-5 py-3 border border-gray-200 rounded-xl text-gray-600 font-semibold hover:bg-gray-50 transition-colors text-sm">
                  Cancel
                </button>
                <button
                  onClick={handleGenerate}
                  disabled={types.length === 0 || generating}
                  className="flex-1 flex items-center justify-center gap-2 py-3 rounded-xl font-semibold text-sm transition-all disabled:opacity-50"
                  style={{ background: 'linear-gradient(135deg, #1D4ED8, #7C3AED)', color: 'white' }}
                >
                  {generating ? (
                    <>
                      <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1, ease: 'linear' }}>
                        <RefreshCcw size={15} />
                      </motion.div>
                      Generating…
                    </>
                  ) : (
                    <><Sparkles size={15} /> Generate {count} Questions</>
                  )}
                </button>
              </div>
            </div>
          ) : (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center py-4">
              <div className="w-16 h-16 mx-auto rounded-full flex items-center justify-center mb-4" style={{ background: 'linear-gradient(135deg, #1D4ED8, #7C3AED)' }}>
                <Sparkles size={28} className="text-white" />
              </div>
              <h3 className="font-bold text-gray-900 text-xl mb-2">Quiz Generated! ✨</h3>
              <p className="text-gray-500 mb-1">{count} questions · JLPT {level}</p>
              <p className="text-gray-400 text-sm mb-6">Types: {types.join(', ')}</p>
              <div className="grid grid-cols-2 gap-3 mb-6">
                <div className="bg-[#EEF2FF] rounded-xl p-3 border border-[#C7D2FE]">
                  <p className="font-bold text-[#1D4ED8] text-xl">{count}</p>
                  <p className="text-[#1D4ED8] text-xs">Questions</p>
                </div>
                <div className="bg-purple-50 rounded-xl p-3 border border-purple-100">
                  <p className="font-bold text-purple-600 text-xl">{types.length}</p>
                  <p className="text-purple-500 text-xs">Types</p>
                </div>
              </div>
              <div className="flex gap-3">
                <button onClick={onClose} className="flex-1 py-3 border border-gray-200 rounded-xl text-gray-600 font-semibold hover:bg-gray-50 transition-colors text-sm">
                  Later
                </button>
                <button onClick={onClose} className="flex-1 py-3 rounded-xl font-semibold text-white text-sm transition-colors" style={{ background: 'linear-gradient(135deg, #1D4ED8, #7C3AED)' }}>
                  Start Quiz →
                </button>
              </div>
            </motion.div>
          )}
        </div>
      </motion.div>
    </div>
  );
}

// ─── Dictionary View ───────────────────────────────────────────────────────────
function DictionaryView({ kanji, statuses, onStatus }: {
  kanji: KanjiEntry[];
  statuses: Record<number, KanjiStatus>;
  onStatus: (id: number, s: KanjiStatus) => void;
}) {
  const [search, setSearch] = useState('');
  const [filterJLPT, setFilterJLPT] = useState<string>('all');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [viewMode, setViewMode] = useState<ViewMode>('grid');

  const filtered = kanji.filter(k => {
    const s = statuses[k.id] ?? k.status;
    const q = search.toLowerCase();
    const matchSearch = !q || k.char.includes(q) || k.meaning.toLowerCase().includes(q) || k.hanViet.toLowerCase().includes(q) || k.onyomi.toLowerCase().includes(q) || k.kunyomi.toLowerCase().includes(q);
    const matchJLPT = filterJLPT === 'all' || k.jlpt === filterJLPT;
    const matchStatus = filterStatus === 'all' || s === filterStatus;
    return matchSearch && matchJLPT && matchStatus;
  });

  const selected = kanji.find(k => k.id === selectedId);
  const selectedWithStatus = selected ? { ...selected, status: statuses[selected.id] ?? selected.status } : null;

  const counts = {
    mastered: kanji.filter(k => (statuses[k.id] ?? k.status) === 'mastered').length,
    learning: kanji.filter(k => (statuses[k.id] ?? k.status) === 'learning').length,
    new: kanji.filter(k => (statuses[k.id] ?? k.status) === 'new').length,
  };

  return (
    <div className="flex flex-1 overflow-hidden">
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Stats bar */}
        <div className="px-6 py-3 bg-white border-b border-gray-100 flex items-center gap-5 shrink-0">
          {[
            { label: 'Total', value: kanji.length, color: '#1D4ED8', bg: '#EEF2FF' },
            { label: 'Mastered', value: counts.mastered, color: '#059669', bg: '#ECFDF5' },
            { label: 'Learning', value: counts.learning, color: '#D97706', bg: '#FFF7ED' },
            { label: 'New', value: counts.new, color: '#6B7280', bg: '#F3F4F6' },
          ].map(s => (
            <div key={s.label} className="flex items-center gap-2 px-3 py-1.5 rounded-xl border" style={{ backgroundColor: s.bg, borderColor: s.bg }}>
              <span className="font-bold text-base" style={{ color: s.color }}>{s.value}</span>
              <span className="text-xs font-medium" style={{ color: s.color }}>{s.label}</span>
            </div>
          ))}

          <div className="ml-auto flex items-center gap-3">
            {/* Overall progress bar */}
            <div className="hidden lg:flex items-center gap-2">
              <span className="text-gray-400 text-xs">Overall:</span>
              <div className="w-32 h-2 bg-gray-100 rounded-full overflow-hidden">
                <div className="h-full bg-gradient-to-r from-[#059669] to-[#10B981] rounded-full transition-all" style={{ width: `${Math.round((counts.mastered / kanji.length) * 100)}%` }} />
              </div>
              <span className="text-gray-500 text-xs font-semibold">{Math.round((counts.mastered / kanji.length) * 100)}%</span>
            </div>
            <TrendingUp size={14} className="text-gray-300" />
          </div>
        </div>

        {/* Search & Filter bar */}
        <div className="px-6 py-3 bg-white border-b border-gray-100 flex items-center gap-3 shrink-0">
          <div className="relative flex-1 max-w-sm">
            <Search size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Search kanji, meaning, Hán Việt…"
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="w-full pl-9 pr-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm outline-none focus:border-[#1D4ED8] focus:bg-white transition-all placeholder:text-gray-300"
            />
          </div>

          {/* JLPT filter */}
          <div className="flex items-center gap-1.5 bg-gray-50 border border-gray-200 rounded-xl px-2 py-1">
            {['all', 'N3', 'N4', 'N5'].map(l => (
              <button key={l} onClick={() => setFilterJLPT(l)}
                className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all ${filterJLPT === l ? (l === 'all' ? 'bg-gray-700 text-white' : '') : 'text-gray-400 hover:text-gray-600'}`}
                style={{ backgroundColor: filterJLPT === l && l !== 'all' ? JLPT_COLORS[l] : undefined, color: filterJLPT === l && l !== 'all' ? 'white' : undefined }}>
                {l === 'all' ? 'All' : l}
              </button>
            ))}
          </div>

          {/* Status filter */}
          <select
            value={filterStatus}
            onChange={e => setFilterStatus(e.target.value)}
            className="pl-3 pr-8 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-xs font-semibold text-gray-600 outline-none focus:border-[#1D4ED8] cursor-pointer"
          >
            <option value="all">All Status</option>
            <option value="new">New</option>
            <option value="learning">Learning</option>
            <option value="mastered">Mastered</option>
          </select>

          {/* View mode */}
          <div className="flex items-center bg-gray-50 border border-gray-200 rounded-xl p-1 gap-0.5">
            <button onClick={() => setViewMode('grid')} className={`p-1.5 rounded-lg transition-colors ${viewMode === 'grid' ? 'bg-white shadow-sm' : 'hover:bg-gray-100'}`}>
              <Grid3X3 size={14} className={viewMode === 'grid' ? 'text-[#1D4ED8]' : 'text-gray-400'} />
            </button>
            <button onClick={() => setViewMode('list')} className={`p-1.5 rounded-lg transition-colors ${viewMode === 'list' ? 'bg-white shadow-sm' : 'hover:bg-gray-100'}`}>
              <List size={14} className={viewMode === 'list' ? 'text-[#1D4ED8]' : 'text-gray-400'} />
            </button>
          </div>

          <span className="text-gray-400 text-xs shrink-0">{filtered.length} results</span>
        </div>

        {/* Kanji Grid / List */}
        <div className="flex-1 overflow-y-auto">
          {viewMode === 'grid' ? (
            <div className="p-5 grid gap-3" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(120px, 1fr))' }}>
              <AnimatePresence>
                {filtered.map(k => (
                  <KanjiCard
                    key={k.id}
                    entry={{ ...k, status: statuses[k.id] ?? k.status }}
                    isSelected={selectedId === k.id}
                    onClick={() => setSelectedId(selectedId === k.id ? null : k.id)}
                    viewMode="grid"
                  />
                ))}
              </AnimatePresence>
              {filtered.length === 0 && (
                <div className="col-span-full flex flex-col items-center justify-center py-20 text-center">
                  <Search size={32} className="text-gray-200 mb-3" />
                  <p className="text-gray-500 font-semibold">No kanji found</p>
                  <p className="text-gray-400 text-sm mt-1">Try adjusting your search or filters</p>
                </div>
              )}
            </div>
          ) : (
            <div className="overflow-hidden">
              {filtered.map(k => (
                <KanjiCard
                  key={k.id}
                  entry={{ ...k, status: statuses[k.id] ?? k.status }}
                  isSelected={selectedId === k.id}
                  onClick={() => setSelectedId(selectedId === k.id ? null : k.id)}
                  viewMode="list"
                />
              ))}
              {filtered.length === 0 && (
                <div className="flex flex-col items-center justify-center py-20 text-center">
                  <Search size={32} className="text-gray-200 mb-3" />
                  <p className="text-gray-500 font-semibold">No kanji found</p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Slide-out detail panel */}
      <AnimatePresence>
        {selectedWithStatus && (
          <DetailPanel
            entry={selectedWithStatus}
            onClose={() => setSelectedId(null)}
            onStatus={(id, s) => onStatus(id, s)}
          />
        )}
      </AnimatePresence>
    </div>
  );
}

type FlashcardSourceChoice =
  | { kind: 'system' }
  | { kind: 'wordlist'; id: number };

function FlashcardSourcePicker({
  systemCount,
  lists,
  userCards,
  onSelect,
}: {
  systemCount: number;
  lists: WordList[];
  userCards: KanjiEntry[];
  onSelect: (choice: FlashcardSourceChoice) => void;
}) {
  return (
    <div className="flex-1 overflow-y-auto p-6 bg-[#F8FAFC]">
      <div className="max-w-3xl mx-auto">
        <div className="mb-6">
          <h2 className="text-gray-900 font-bold text-xl">Choose Flashcard Source</h2>
          <p className="text-gray-500 text-sm mt-1">Select where you want to study from before starting the flashcard session.</p>
        </div>

        <div className="grid grid-cols-1 gap-4 mb-6">
          <button
            onClick={() => onSelect({ kind: 'system' })}
            className="text-left bg-white rounded-2xl border border-gray-200 shadow-sm p-5 hover:shadow-md hover:border-[#C7D2FE] transition-all"
          >
            <div className="flex items-start gap-4">
              <div className="w-11 h-11 rounded-2xl bg-[#EEF2FF] text-[#1D4ED8] flex items-center justify-center">
                <BookOpen size={18} />
              </div>
              <div className="flex-1">
                <h3 className="font-bold text-gray-800">System Kanji Library</h3>
                <p className="text-gray-500 text-sm mt-0.5">Official kanji set managed by admin.</p>
              </div>
              <span className="text-xs font-bold px-2 py-1 rounded-lg bg-[#EEF2FF] text-[#1D4ED8]">{systemCount} cards</span>
            </div>
          </button>
        </div>

        <div className="mb-3 flex items-center gap-2">
          <Bookmark size={14} className="text-gray-400" />
          <p className="text-gray-500 text-xs font-bold uppercase tracking-wide">Your Word Lists</p>
        </div>
        <div className="grid grid-cols-1 gap-3">
          {lists.map(list => {
            const count = userCards.filter(x => x.userWordListId === list.id).length;
            return (
              <button
                key={list.id}
                onClick={() => onSelect({ kind: 'wordlist', id: list.id })}
                className="text-left bg-white rounded-2xl border border-gray-200 p-4 hover:bg-gray-50 hover:border-gray-300 transition-all"
              >
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl shrink-0" style={{ backgroundColor: `${list.color}20` }} />
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-gray-800 truncate">{list.name}</p>
                    <p className="text-xs text-gray-400 truncate">{list.category ?? 'general'} · {list.description}</p>
                  </div>
                  <span className="text-xs font-bold px-2 py-1 rounded-lg bg-gray-100 text-gray-600">{count} cards</span>
                </div>
              </button>
            );
          })}
          {lists.length === 0 && (
            <div className="bg-white rounded-2xl border border-gray-200 p-6 text-center text-sm text-gray-400">
              No personal word list yet. Create one in "My Word Lists" first.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// MAIN PAGE
// ═══════════════════════════════════════════════════════════════════════════════
export function KanjiVocabDashboard() {
  const [kanjiData, setKanjiData] = useState(KANJI_DATA);
  const [wordLists, setWordLists] = useState(WORD_LISTS);
  const [userCards, setUserCards] = useState<KanjiEntry[]>([]);
  const [activeNav, setActiveNav] = useState<ActiveNav>('kanji');
  const [activeTab, setActiveTab] = useState<ActiveTab>('dictionary');
  const [statuses, setStatuses] = useState<Record<number, KanjiStatus>>({});
  const [showImport, setShowImport] = useState(false);
  const [showAIQuiz, setShowAIQuiz] = useState(false);
  const [flashcardSource, setFlashcardSource] = useState<FlashcardSourceChoice | null>(null);

  useEffect(() => {
    void (async () => {
      const loaded = await getKanjiDashboardData(KANJI_DATA, WORD_LISTS);
      setKanjiData(loaded.kanji);
      setWordLists(loaded.wordLists);

      try {
        const myData = await getMyKanjiData<WordList, {
          id: number;
          userWordListId: number;
          wordListName: string;
          char: string;
          hanViet: string;
          meaning: string;
          onyomi: string;
          kunyomi: string;
          strokes: number;
          jlpt: 'N5' | 'N4' | 'N3' | 'N2' | 'N1';
          tags: string[];
          mnemonic: string;
          source: string;
        }>();

        setWordLists(myData.wordLists);
        setUserCards(myData.flashcards.map(card => ({
          id: card.id,
          userWordListId: card.userWordListId,
          wordListName: card.wordListName,
          char: card.char,
          hanViet: card.hanViet,
          meaning: card.meaning,
          onyomi: card.onyomi,
          kunyomi: card.kunyomi,
          strokes: card.strokes,
          jlpt: card.jlpt,
          status: 'new',
          tags: card.tags,
          examples: [
            { jp: `${card.char} を覚えましょう。`, reading: `${card.char} をおぼえましょう。`, en: `Let's remember ${card.char}.` },
          ],
          mnemonic: card.mnemonic,
          source: card.source,
        })));
      } catch {
        // Keep fallback data for unauthenticated users.
      }
    })();
  }, []);

  function handleStatus(id: number, s: KanjiStatus) {
    setStatuses(prev => ({ ...prev, [id]: s }));
  }

  async function handleCreateList(payload: { name: string; description: string; category: string; color: string }) {
    const created = await createMyKanjiWordList<WordList>(payload);
    setWordLists(prev => [created, ...prev]);
  }

  async function handleCreateCard(payload: {
    userWordListId: number;
    char: string;
    hanViet: string;
    meaning: string;
    onyomi: string;
    kunyomi: string;
    strokes: number;
    jlpt: string;
    tags: string[];
    mnemonic: string;
  }) {
    const created = await createMyKanjiFlashcard<{
      id: number;
      userWordListId: number;
      wordListName: string;
      char: string;
      hanViet: string;
      meaning: string;
      onyomi: string;
      kunyomi: string;
      strokes: number;
      jlpt: 'N5' | 'N4' | 'N3' | 'N2' | 'N1';
      tags: string[];
      mnemonic: string;
      source: string;
    }>(payload);

    setUserCards(prev => [
      {
        id: created.id,
        userWordListId: created.userWordListId,
        wordListName: created.wordListName,
        char: created.char,
        hanViet: created.hanViet,
        meaning: created.meaning,
        onyomi: created.onyomi,
        kunyomi: created.kunyomi,
        strokes: created.strokes,
        jlpt: created.jlpt,
        status: 'new',
        tags: created.tags,
        examples: [{ jp: `${created.char} を覚えましょう。`, reading: `${created.char} をおぼえましょう。`, en: `Let's remember ${created.char}.` }],
        mnemonic: created.mnemonic,
        source: created.source,
      },
      ...prev,
    ]);

    setWordLists(prev => prev.map(list => list.id === created.userWordListId ? { ...list, count: list.count + 1 } : list));
  }

  async function handleImport(payload: { userWordListId: number; rows: Array<{ char: string; hanViet: string; meaning: string; onyomi: string; kunyomi: string; jlpt: string; strokes: number; tag: string; mnemonic: string }> }) {
    const result = await importMyKanjiFlashcards(payload);

    try {
      const myData = await getMyKanjiData<WordList, {
        id: number;
        userWordListId: number;
        wordListName: string;
        char: string;
        hanViet: string;
        meaning: string;
        onyomi: string;
        kunyomi: string;
        strokes: number;
        jlpt: 'N5' | 'N4' | 'N3' | 'N2' | 'N1';
        tags: string[];
        mnemonic: string;
        source: string;
      }>();

      setWordLists(myData.wordLists);
      setUserCards(myData.flashcards.map(card => ({
        id: card.id,
        userWordListId: card.userWordListId,
        wordListName: card.wordListName,
        char: card.char,
        hanViet: card.hanViet,
        meaning: card.meaning,
        onyomi: card.onyomi,
        kunyomi: card.kunyomi,
        strokes: card.strokes,
        jlpt: card.jlpt,
        status: 'new',
        tags: card.tags,
        examples: [{ jp: `${card.char} を覚えましょう。`, reading: `${card.char} をおぼえましょう。`, en: `Let's remember ${card.char}.` }],
        mnemonic: card.mnemonic,
        source: card.source,
      })));
    } catch {
      // keep old state on refresh errors
    }

    return result;
  }

  async function handleDownloadTemplate() {
    const template = await getKanjiImportTemplate();
    const blob = new Blob([template.csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = template.fileName;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }

  const TABS: { id: ActiveTab; label: string; icon: React.ReactNode }[] = [
    { id: 'dictionary', label: 'Dictionary View', icon: <Eye size={14} /> },
    { id: 'flashcards', label: 'Flashcards', icon: <BookOpen size={14} /> },
    { id: 'wordlists', label: 'My Word Lists', icon: <Bookmark size={14} /> },
  ];

  const flashcardItems = flashcardSource?.kind === 'wordlist'
    ? userCards.filter(card => card.userWordListId === flashcardSource.id)
    : kanjiData;

  const flashcardSourceLabel = flashcardSource?.kind === 'wordlist'
    ? (wordLists.find(x => x.id === flashcardSource.id)?.name ?? 'My Word List')
    : 'System Kanji Library';

  return (
    <div className="flex h-screen overflow-hidden bg-[#F8FAFC]" style={{ fontFamily: "'Inter', 'Noto Sans JP', sans-serif" }}>
      {/* Left Sidebar */}
      <LeftSidebar active={activeNav} onNav={setActiveNav} />

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Top Header */}
        <header className="bg-white border-b border-gray-200 px-7 py-4 flex items-center justify-between gap-4 shrink-0">
          <div>
            <div className="flex items-center gap-2 mb-0.5">
              <Hash size={16} className="text-[#1D4ED8]" />
              <h1 className="font-bold text-gray-900 text-xl">Kanji Mastery</h1>
              <span className="px-2 py-0.5 bg-[#EEF2FF] text-[#1D4ED8] text-[10px] font-bold rounded-full border border-[#C7D2FE]">JLPT N3</span>
            </div>
            <p className="text-gray-400 text-sm">Master 342 kanji · Track your spaced repetition progress</p>
          </div>

          <div className="flex items-center gap-2.5">
            {/* Import Excel */}
            <motion.button
              whileTap={{ scale: 0.97 }}
              onClick={() => setShowImport(true)}
              className="flex items-center gap-2 px-4 py-2.5 border-2 border-gray-200 bg-white rounded-xl text-gray-700 text-sm font-semibold hover:border-gray-300 hover:bg-gray-50 transition-all"
            >
              <div className="w-5 h-5 bg-green-100 rounded-md flex items-center justify-center">
                <FileSpreadsheet size={12} className="text-green-600" />
              </div>
              📥 Import Excel
            </motion.button>

            {/* AI Generate Quiz */}
            <motion.button
              whileTap={{ scale: 0.97 }}
              onClick={() => setShowAIQuiz(true)}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-white text-sm font-semibold shadow-md shadow-blue-200 hover:shadow-lg transition-all"
              style={{ background: 'linear-gradient(135deg, #1D4ED8 0%, #7C3AED 100%)' }}
            >
              <Sparkles size={14} />
              ✨ AI Generate Quiz
            </motion.button>
          </div>
        </header>

        {/* Tab navigation */}
        <div className="bg-white border-b border-gray-200 px-7 flex items-end gap-0 shrink-0">
          {TABS.map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-5 py-3.5 border-b-2 text-sm font-semibold transition-all mr-1 ${
                activeTab === tab.id
                  ? 'border-[#1D4ED8] text-[#1D4ED8]'
                  : 'border-transparent text-gray-400 hover:text-gray-600 hover:border-gray-200'
              }`}
            >
              {tab.icon}
              {tab.label}
              {tab.id === 'dictionary' && (
                <span className={`text-[10px] px-1.5 py-0.5 rounded-full font-bold ml-0.5 ${activeTab === 'dictionary' ? 'bg-[#EEF2FF] text-[#1D4ED8]' : 'bg-gray-100 text-gray-400'}`}>
                  {kanjiData.length}
                </span>
              )}
            </button>
          ))}
        </div>

        {/* Tab Content */}
        <div className="flex-1 overflow-hidden flex">
          <AnimatePresence mode="wait">
            {activeTab === 'dictionary' && (
              <motion.div key="dictionary" className="flex flex-1 overflow-hidden" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                <DictionaryView kanji={kanjiData} statuses={statuses} onStatus={handleStatus} />
              </motion.div>
            )}
            {activeTab === 'flashcards' && (
              <motion.div key="flashcards" className="flex flex-1 overflow-hidden" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                {flashcardSource ? (
                  <FlashcardView
                    kanji={flashcardItems}
                    statuses={statuses}
                    onStatus={handleStatus}
                    sourceLabel={flashcardSourceLabel}
                    onChangeSource={() => setFlashcardSource(null)}
                  />
                ) : (
                  <FlashcardSourcePicker
                    systemCount={kanjiData.length}
                    lists={wordLists}
                    userCards={userCards}
                    onSelect={setFlashcardSource}
                  />
                )}
              </motion.div>
            )}
            {activeTab === 'wordlists' && (
              <motion.div key="wordlists" className="flex flex-1 overflow-hidden" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                <MyWordLists lists={wordLists} cards={userCards} onCreateList={handleCreateList} onCreateCard={handleCreateCard} />
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Modals */}
      <AnimatePresence>
        {showImport && <ImportExcelModal onClose={() => setShowImport(false)} lists={wordLists} onImport={handleImport} onDownloadTemplate={handleDownloadTemplate} />}
      </AnimatePresence>
      <AnimatePresence>
        {showAIQuiz && <AIQuizModal onClose={() => setShowAIQuiz(false)} />}
      </AnimatePresence>
    </div>
  );
}
