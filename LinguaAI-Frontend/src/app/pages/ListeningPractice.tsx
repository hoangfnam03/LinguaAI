import { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router';
import { motion, AnimatePresence } from 'motion/react';
import {
  Hash, BookMarked, Layers, Headphones, FileText, Trophy,
  Home, Target, Mic, Shield, GraduationCap, ChevronRight,
  Flame, Zap, Award, Sparkles, Loader2, CheckCircle2, XCircle,
  Volume2, RotateCcw, Play, Pause, SkipBack, SkipForward,
  Repeat, Repeat1, Youtube, Link2, Search, Languages,
  ChevronDown, ChevronUp, Star, BookOpen, Info,
  MicOff, RefreshCw, ClipboardCheck, EyeOff, Eye,
  ArrowRight, Radio, Wand2, Download, Copy, Check,
  BarChart2, AlignLeft, Lightbulb, MessageSquare,
  StepForward, StepBack, Timer, Gauge, Rewind, FastForward,
} from 'lucide-react';
import { getListeningVideoId } from '../services/mainScreensService';

// ─── Types ────────────────────────────────────────────────────────────────────
type ActiveNav = 'kanji' | 'vocabulary' | 'grammar' | 'reading' | 'listening' | 'mock';
type ActiveMode = 'dictation' | 'shadowing' | 'comprehension';
type Speed = 0.5 | 0.75 | 1 | 1.25 | 1.5;

interface TranscriptLine {
  id: number;
  start: number; // seconds
  end: number;
  jp: string;
  romaji: string;
  translation: string;
  vocabHighlights: { word: string; reading: string; meaning: string }[];
}

interface VideoMeta {
  id: string;
  title: string;
  channel: string;
  duration: string; // mm:ss
  durationSeconds: number;
  jlptLevel: 'N5' | 'N4' | 'N3' | 'N2' | 'N1';
  topic: string;
}

interface DictationResult {
  lineId: number;
  typed: string;
  comparison: { char: string; correct: boolean }[];
  accuracy: number;
}

// ─── Data ─────────────────────────────────────────────────────────────────────
const DEFAULT_VIDEO: VideoMeta = {
  id: 'y1bH2pjebjE',
  title: 'JLPT N3 Listening Practice — 日本の交通と生活',
  channel: 'NHK World Japanese',
  duration: '4:15',
  durationSeconds: 255,
  jlptLevel: 'N3',
  topic: '交通・日常生活',
};

const TRANSCRIPT: TranscriptLine[] = [
  {
    id: 1, start: 0, end: 8,
    jp: 'こんにちは。今日は日本の交通について話します。',
    romaji: 'Konnichiwa. Kyō wa Nihon no kōtsū ni tsuite hanashimasu.',
    translation: 'Hello. Today we will talk about transportation in Japan.',
    vocabHighlights: [
      { word: '交通', reading: 'こうつう', meaning: 'Transportation' },
    ],
  },
  {
    id: 2, start: 8, end: 17,
    jp: '日本の電車は世界で最も時間通りに運行することで有名です。',
    romaji: 'Nihon no densha wa sekai de mottomo jikan-dōri ni unkō suru koto de yūmei desu.',
    translation: 'Japanese trains are famous for running on time, the most punctual in the world.',
    vocabHighlights: [
      { word: '電車', reading: 'でんしゃ', meaning: 'Train' },
      { word: '有名', reading: 'ゆうめい', meaning: 'Famous' },
      { word: '運行', reading: 'うんこう', meaning: 'Operation/service' },
    ],
  },
  {
    id: 3, start: 17, end: 26,
    jp: '東京の地下鉄は非常に複雑ですが、外国人にも使いやすいです。',
    romaji: 'Tōkyō no chikatetsu wa hijō ni fukuzatsu desu ga, gaikokujin ni mo tsukai-yasui desu.',
    translation: 'The Tokyo subway is very complex, but it is easy for foreigners to use too.',
    vocabHighlights: [
      { word: '地下鉄', reading: 'ちかてつ', meaning: 'Subway' },
      { word: '複雑', reading: 'ふくざつ', meaning: 'Complex' },
      { word: '外国人', reading: 'がいこくじん', meaning: 'Foreigner' },
    ],
  },
  {
    id: 4, start: 26, end: 34,
    jp: '新幹線は時速三百キロ以上で走ることができます。',
    romaji: 'Shinkansen wa jisoku sanbyaku kiro ijō de hashiru koto ga dekimasu.',
    translation: 'The Shinkansen can travel at speeds of over 300 km per hour.',
    vocabHighlights: [
      { word: '新幹線', reading: 'しんかんせん', meaning: 'Bullet train' },
      { word: '時速', reading: 'じそく', meaning: 'Speed per hour' },
    ],
  },
  {
    id: 5, start: 34, end: 43,
    jp: '日本人は普段、自転車や徒歩で最寄り駅まで移動します。',
    romaji: 'Nihonjin wa fudan, jitensha ya toho de moyori eki made idō shimasu.',
    translation: 'Japanese people usually travel to the nearest station by bicycle or on foot.',
    vocabHighlights: [
      { word: '自転車', reading: 'じてんしゃ', meaning: 'Bicycle' },
      { word: '徒歩', reading: 'とほ', meaning: 'On foot' },
      { word: '最寄り駅', reading: 'もよりえき', meaning: 'Nearest station' },
    ],
  },
  {
    id: 6, start: 43, end: 52,
    jp: 'バスも利用されていますが、地方では本数が少ない場合があります。',
    romaji: 'Basu mo riyō sarete imasu ga, chihō dewa honsū ga sukunai baai ga arimasu.',
    translation: 'Buses are also used, but in rural areas the frequency can be low.',
    vocabHighlights: [
      { word: '地方', reading: 'ちほう', meaning: 'Rural area / Region' },
      { word: '本数', reading: 'ほんすう', meaning: 'Frequency of service' },
    ],
  },
  {
    id: 7, start: 52, end: 62,
    jp: '近年では、電動自転車やシェアサイクルも普及しています。',
    romaji: 'Kinnen dewa, dendō jitensha ya shea saikuru mo fukyū shite imasu.',
    translation: 'In recent years, electric bicycles and bike-sharing have also become widespread.',
    vocabHighlights: [
      { word: '電動自転車', reading: 'でんどうじてんしゃ', meaning: 'Electric bicycle' },
      { word: '普及', reading: 'ふきゅう', meaning: 'Widespread / Popularization' },
    ],
  },
  {
    id: 8, start: 62, end: 72,
    jp: '日本の交通機関は、環境への配慮から二酸化炭素の削減に取り組んでいます。',
    romaji: 'Nihon no kōtsū kikan wa, kankyō e no hairyo kara nisanka-tanso no sakugen ni torikunde imasu.',
    translation: 'Japanese transportation is working on reducing CO₂ emissions out of environmental consideration.',
    vocabHighlights: [
      { word: '環境', reading: 'かんきょう', meaning: 'Environment' },
      { word: '削減', reading: 'さくげん', meaning: 'Reduction' },
    ],
  },
];

const AI_SUMMARY = {
  overview:
    'このビデオはJLPT N3レベルの日本の交通システムについてのリスニング教材です。電車・地下鉄・新幹線・バス・自転車など多様な交通手段が紹介されています。',
  keyPoints: [
    '日本の電車は世界最高の定時運行率を誇る',
    '東京地下鉄は複雑だが外国語表示が充実',
    '新幹線は時速300km以上で日本全国を結ぶ',
    '最寄り駅への移動には自転車・徒歩が一般的',
    '環境対策としてCO₂削減に積極的に取り組む',
  ],
  grammarPoints: [
    { pattern: '〜で有名です', meaning: 'Famous for ~', example: '新幹線の速さで有名です' },
    { pattern: '〜ことができます', meaning: 'Can / Is able to ~', example: '時速300kmで走ることができます' },
    { pattern: '〜に取り組む', meaning: 'To work on ~', example: '削減に取り組んでいます' },
  ],
};

const SPEED_OPTIONS: Speed[] = [0.5, 0.75, 1, 1.25, 1.5];

// ─── Util: Character-level diff ───────────────────────────────────────────────
function buildDiff(typed: string, reference: string): { char: string; correct: boolean }[] {
  const ref = reference.replace(/\s+/g, '');
  return typed.split('').map((char, i) => ({
    char,
    correct: char === (ref[i] ?? ''),
  }));
}

function calcAccuracy(typed: string, reference: string): number {
  const ref = reference.replace(/\s+/g, '');
  if (!typed.length) return 0;
  const correct = typed.split('').filter((c, i) => c === (ref[i] ?? '')).length;
  return Math.round((correct / Math.max(typed.length, ref.length)) * 100);
}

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
              { label: 'Mock Test', icon: Shield, path: '/proctored-exam' },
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

// ─── Waveform Visualizer ──────────────────────────────────────────────────────
function WaveformBar({ playing, height, delay }: { playing: boolean; height: number; delay: number }) {
  return (
    <motion.div
      className="w-1 rounded-full bg-gradient-to-t from-[#1D4ED8] to-[#60A5FA] opacity-80"
      animate={playing ? {
        height: [`${height * 0.4}px`, `${height}px`, `${height * 0.55}px`, `${height * 0.9}px`, `${height * 0.4}px`],
      } : { height: `${height * 0.15}px` }}
      transition={{ repeat: Infinity, duration: 1.2, delay, ease: 'easeInOut' }}
    />
  );
}

function Waveform({ playing, bars = 28 }: { playing: boolean; bars?: number }) {
  const heights = Array.from({ length: bars }, (_, i) =>
    8 + Math.abs(Math.sin(i * 0.7)) * 20 + Math.abs(Math.cos(i * 1.1)) * 10
  );
  return (
    <div className="flex items-center gap-0.5 h-10">
      {heights.map((h, i) => (
        <WaveformBar key={i} playing={playing} height={h} delay={i * 0.04} />
      ))}
    </div>
  );
}

// ─── Audio Controls Bar ────────────────────────────────────────────────────────
function AudioControlsBar({
  playing, speed, loopMode, currentTime, duration, activeLine,
  onPlayPause, onSpeedChange, onLoopToggle, onSeek, onRewind, onForward,
}: {
  playing: boolean;
  speed: Speed;
  loopMode: 'none' | 'line' | 'all';
  currentTime: number;
  duration: number;
  activeLine: TranscriptLine | null;
  onPlayPause: () => void;
  onSpeedChange: (s: Speed) => void;
  onLoopToggle: () => void;
  onSeek: (t: number) => void;
  onRewind: () => void;
  onForward: () => void;
}) {
  const pct = duration > 0 ? (currentTime / duration) * 100 : 0;
  const fmt = (s: number) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

  const loopLabels = { none: 'No Loop', line: 'Loop Line', all: 'Loop All' };
  const loopColors = { none: 'text-gray-400', line: 'text-[#1D4ED8]', all: 'text-emerald-500' };

  return (
    <div className="bg-gray-950 border-t border-gray-800 px-5 py-3 shrink-0">
      {/* Seek bar */}
      <div className="flex items-center gap-3 mb-3">
        <span className="text-gray-500 text-[11px] font-mono tabular-nums w-10 shrink-0">{fmt(currentTime)}</span>
        <div className="flex-1 relative group">
          <div className="h-1.5 bg-gray-700 rounded-full overflow-hidden cursor-pointer"
            onClick={e => {
              const rect = e.currentTarget.getBoundingClientRect();
              const ratio = (e.clientX - rect.left) / rect.width;
              onSeek(ratio * duration);
            }}>
            <motion.div
              className="h-full rounded-full bg-gradient-to-r from-[#1D4ED8] to-[#60A5FA]"
              style={{ width: `${pct}%` }}
            />
          </div>
          {/* Active line range indicator */}
          {activeLine && (
            <div className="absolute top-0 h-1.5 rounded-full bg-blue-400/20 pointer-events-none"
              style={{
                left: `${(activeLine.start / duration) * 100}%`,
                width: `${((activeLine.end - activeLine.start) / duration) * 100}%`,
              }} />
          )}
        </div>
        <span className="text-gray-500 text-[11px] font-mono tabular-nums w-10 shrink-0 text-right">{fmt(duration)}</span>
      </div>

      {/* Controls row */}
      <div className="flex items-center gap-2">
        {/* Playback controls */}
        <div className="flex items-center gap-2 shrink-0">
          <button onClick={onRewind}
            className="w-8 h-8 flex items-center justify-center text-gray-400 hover:text-white transition-colors rounded-lg hover:bg-gray-800">
            <Rewind size={15} />
          </button>
          <motion.button
            onClick={onPlayPause}
            whileTap={{ scale: 0.93 }}
            className="w-10 h-10 flex items-center justify-center rounded-2xl text-white transition-all"
            style={{ background: playing ? 'linear-gradient(135deg,#1D4ED8,#4F46E5)' : 'linear-gradient(135deg,#1D4ED8,#4F46E5)', boxShadow: playing ? '0 0 18px rgba(29,78,216,0.4)' : 'none' }}>
            {playing ? <Pause size={17} fill="white" /> : <Play size={17} fill="white" style={{ marginLeft: '2px' }} />}
          </motion.button>
          <button onClick={onForward}
            className="w-8 h-8 flex items-center justify-center text-gray-400 hover:text-white transition-colors rounded-lg hover:bg-gray-800">
            <FastForward size={15} />
          </button>
        </div>

        {/* Waveform */}
        <div className="flex-1 flex justify-center">
          <Waveform playing={playing} bars={24} />
        </div>

        {/* Speed */}
        <div className="flex items-center gap-1 shrink-0">
          <Gauge size={13} className="text-gray-500" />
          <div className="flex gap-1">
            {SPEED_OPTIONS.map(s => (
              <motion.button
                key={s}
                onClick={() => onSpeedChange(s)}
                whileTap={{ scale: 0.9 }}
                className={`px-2 py-1 rounded-lg text-[11px] font-bold transition-all ${speed === s ? 'bg-[#1D4ED8] text-white' : 'bg-gray-800 text-gray-400 hover:bg-gray-700'}`}>
                {s}x
              </motion.button>
            ))}
          </div>
        </div>

        {/* Loop */}
        <button onClick={onLoopToggle}
          className={`flex items-center gap-1.5 px-3 py-2 rounded-xl border text-[11px] font-bold transition-all shrink-0 ${loopMode === 'none' ? 'bg-gray-800 border-gray-700 text-gray-400' : loopMode === 'line' ? 'bg-blue-950 border-blue-700 text-blue-300' : 'bg-emerald-950 border-emerald-700 text-emerald-300'}`}>
          {loopMode === 'line' ? <Repeat1 size={13} /> : <Repeat size={13} />}
          <span className="hidden lg:inline">{loopLabels[loopMode]}</span>
        </button>
      </div>
    </div>
  );
}

// ─── Dictation Panel ──────────────────────────────────────────────────────────
function DictationPanel({
  activeLine, dictationResults, onSubmit, onClear,
}: {
  activeLine: TranscriptLine | null;
  dictationResults: Map<number, DictationResult>;
  onSubmit: (lineId: number, typed: string) => void;
  onClear: (lineId: number) => void;
}) {
  const [input, setInput] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [revealed, setRevealed] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (!activeLine) return;
    const existing = dictationResults.get(activeLine.id);
    if (existing) {
      setInput(existing.typed);
      setSubmitted(true);
    } else {
      setInput('');
      setSubmitted(false);
    }
    setRevealed(false);
    textareaRef.current?.focus();
  }, [activeLine?.id]);

  function handleSubmit() {
    if (!activeLine || !input.trim()) return;
    onSubmit(activeLine.id, input);
    setSubmitted(true);
  }

  function handleClear() {
    if (!activeLine) return;
    onClear(activeLine.id);
    setInput('');
    setSubmitted(false);
    setRevealed(false);
  }

  const result = activeLine ? dictationResults.get(activeLine.id) : null;
  const accuracy = result?.accuracy ?? 0;

  const AccuracyColor = accuracy >= 80 ? '#22C55E' : accuracy >= 60 ? '#F59E0B' : '#EF4444';

  return (
    <div className="flex flex-col h-full overflow-hidden">
      {/* Header */}
      <div className="flex items-center gap-3 px-5 py-4 border-b border-gray-100 shrink-0">
        <div className="w-8 h-8 bg-purple-100 rounded-xl flex items-center justify-center">
          <ClipboardCheck size={15} className="text-purple-600" />
        </div>
        <div>
          <p className="text-gray-900 font-bold text-sm leading-tight">Dictation Mode</p>
          <p className="text-gray-400 text-[10px]">Type exactly what you hear • 書き取り練習</p>
        </div>
        {result && (
          <div className="ml-auto flex items-center gap-2">
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border"
              style={{ backgroundColor: `${AccuracyColor}18`, borderColor: `${AccuracyColor}40`, color: AccuracyColor }}>
              <BarChart2 size={11} />
              <span className="text-[11px] font-bold">{accuracy}%</span>
            </div>
          </div>
        )}
      </div>

      <div className="flex-1 overflow-y-auto">
        {/* Line reference indicator */}
        {activeLine && (
          <div className="mx-4 mt-4 flex items-center gap-3 p-3 bg-blue-50 border border-blue-100 rounded-2xl">
            <div className="w-6 h-6 bg-[#1D4ED8] rounded-lg flex items-center justify-center shrink-0">
              <span className="text-white text-[10px] font-bold">{activeLine.id}</span>
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-[#1D4ED8] text-[11px] font-bold">Current line selected</p>
              <p className="text-blue-400 text-[10px] truncate font-mono">
                {String(Math.floor(activeLine.start / 60)).padStart(2, '0')}:{String(activeLine.start % 60).padStart(2, '0')} – {String(Math.floor(activeLine.end / 60)).padStart(2, '0')}:{String(activeLine.end % 60).padStart(2, '0')}
              </p>
            </div>
          </div>
        )}

        {/* Input area */}
        <div className="mx-4 mt-4">
          <label className="flex items-center gap-2 mb-2">
            <AlignLeft size={12} className="text-gray-400" />
            <span className="text-gray-500 text-[11px] font-bold uppercase tracking-wide">Type What You Hear</span>
          </label>
          <textarea
            ref={textareaRef}
            value={input}
            onChange={e => setInput(e.target.value)}
            disabled={submitted}
            placeholder={activeLine ? 'ここに聞こえた内容を入力してください…' : 'Select a line from the transcript to start'}
            onKeyDown={e => {
              if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSubmit(); }
            }}
            className={`w-full h-28 px-4 py-3.5 rounded-2xl border-2 resize-none text-sm outline-none transition-all placeholder:text-gray-300 ${submitted ? 'bg-gray-50 border-gray-100 text-gray-700 cursor-not-allowed' : 'border-gray-200 focus:border-[#1D4ED8] focus:shadow-md focus:shadow-blue-50 bg-white text-gray-900'}`}
            style={{ fontFamily: "'Noto Sans JP', sans-serif" }}
          />
          <div className="flex items-center justify-between mt-2">
            <p className="text-gray-400 text-[10px]">
              {submitted ? '✓ Submitted — see comparison below' : 'Press Enter or click Check'}
            </p>
            <span className="text-gray-400 text-[10px] font-mono">{input.length} chars</span>
          </div>
        </div>

        {/* Action buttons */}
        {!submitted ? (
          <div className="mx-4 mt-3 flex gap-2">
            <motion.button
              onClick={handleSubmit}
              disabled={!activeLine || !input.trim()}
              whileTap={{ scale: 0.97 }}
              className="flex-1 py-3 rounded-2xl font-bold text-sm text-white disabled:opacity-40 disabled:cursor-not-allowed transition-all"
              style={{ background: 'linear-gradient(135deg,#7C3AED,#6D28D9)', boxShadow: '0 4px 16px rgba(124,58,237,0.25)' }}>
              Check Dictation →
            </motion.button>
          </div>
        ) : (
          <div className="mx-4 mt-3 flex gap-2">
            <button onClick={handleClear}
              className="flex items-center gap-1.5 px-4 py-3 rounded-2xl font-bold text-sm text-gray-600 bg-gray-100 hover:bg-gray-200 transition-colors">
              <RotateCcw size={13} /> Retry
            </button>
            <button onClick={() => setRevealed(r => !r)}
              className="flex items-center gap-1.5 px-4 py-3 rounded-2xl font-bold text-sm text-blue-600 bg-blue-50 hover:bg-blue-100 transition-colors">
              {revealed ? <EyeOff size={13} /> : <Eye size={13} />}
              {revealed ? 'Hide Answer' : 'Show Answer'}
            </button>
          </div>
        )}

        {/* Comparison Result */}
        {submitted && result && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mx-4 mt-4"
          >
            {/* Accuracy meter */}
            <div className="p-4 bg-gray-50 border border-gray-100 rounded-2xl mb-3">
              <div className="flex items-center justify-between mb-2">
                <p className="text-gray-700 text-xs font-bold">Accuracy</p>
                <p className="font-bold text-lg" style={{ color: AccuracyColor }}>{accuracy}%</p>
              </div>
              <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${accuracy}%` }}
                  transition={{ duration: 0.6, ease: 'easeOut' }}
                  className="h-full rounded-full"
                  style={{ backgroundColor: AccuracyColor }}
                />
              </div>
              <div className="flex gap-4 mt-2">
                <div className="flex items-center gap-1.5">
                  <div className="w-2.5 h-2.5 rounded-sm bg-green-400" />
                  <span className="text-gray-500 text-[10px]">Correct: {result.comparison.filter(c => c.correct).length}</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <div className="w-2.5 h-2.5 rounded-sm bg-red-400" />
                  <span className="text-gray-500 text-[10px]">Wrong: {result.comparison.filter(c => !c.correct).length}</span>
                </div>
              </div>
            </div>

            {/* Character-by-character comparison */}
            <div className="p-4 bg-white border-2 border-gray-100 rounded-2xl mb-3">
              <p className="text-gray-500 text-[11px] font-bold uppercase mb-3 flex items-center gap-1.5">
                <CheckCircle2 size={12} className="text-gray-400" />
                Your Answer (character comparison)
              </p>
              <div className="flex flex-wrap gap-0.5 leading-loose" style={{ fontFamily: "'Noto Sans JP', sans-serif" }}>
                {result.comparison.map((item, i) => (
                  <span
                    key={i}
                    className={`inline-block px-0.5 py-0.5 rounded text-sm font-medium ${item.correct ? 'text-green-700 bg-green-50' : 'text-red-700 bg-red-50 underline decoration-red-400 decoration-wavy'}`}
                  >
                    {item.char}
                  </span>
                ))}
              </div>
            </div>

            {/* Correct answer revealed */}
            <AnimatePresence>
              {revealed && activeLine && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className="overflow-hidden"
                >
                  <div className="p-4 bg-green-50 border border-green-200 rounded-2xl">
                    <p className="text-green-700 text-[11px] font-bold uppercase mb-2 flex items-center gap-1.5">
                      <CheckCircle2 size={12} /> Correct Answer
                    </p>
                    <p className="text-green-900 text-sm leading-relaxed" style={{ fontFamily: "'Noto Sans JP', sans-serif" }}>
                      {activeLine.jp}
                    </p>
                    <p className="text-green-600 text-[11px] mt-2 italic">{activeLine.translation}</p>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        )}

        {/* Global stats */}
        {dictationResults.size > 0 && (
          <div className="mx-4 mt-4 mb-6 p-4 bg-purple-50 border border-purple-100 rounded-2xl">
            <p className="text-purple-700 text-[11px] font-bold uppercase mb-3 flex items-center gap-1.5">
              <BarChart2 size={12} /> Session Stats
            </p>
            <div className="grid grid-cols-3 gap-2">
              {[
                { label: 'Lines Done', value: dictationResults.size, color: '#7C3AED' },
                {
                  label: 'Avg Accuracy',
                  value: `${Math.round(Array.from(dictationResults.values()).reduce((a, r) => a + r.accuracy, 0) / dictationResults.size)}%`,
                  color: '#059669',
                },
                {
                  label: 'Perfect',
                  value: Array.from(dictationResults.values()).filter(r => r.accuracy === 100).length,
                  color: '#F59E0B',
                },
              ].map(s => (
                <div key={s.label} className="bg-white rounded-xl p-2 text-center border border-purple-100">
                  <p className="font-bold text-base" style={{ color: s.color }}>{s.value}</p>
                  <p className="text-gray-400 text-[9px] mt-0.5">{s.label}</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// ���── Shadowing Panel ──────────────────────────────────────────────────────────
function ShadowingPanel({ activeLine, playing }: { activeLine: TranscriptLine | null; playing: boolean }) {
  const [recording, setRecording] = useState(false);
  const [recorded, setRecorded] = useState(false);
  const [showPhonetics, setShowPhonetics] = useState(true);

  function handleRecord() {
    if (recording) {
      setRecording(false);
      setRecorded(true);
    } else {
      setRecording(true);
      setRecorded(false);
      setTimeout(() => { setRecording(false); setRecorded(true); }, 3500);
    }
  }

  const tips = [
    'Shadow immediately after hearing each phrase',
    'Focus on natural rhythm and pitch accent',
    'Don\'t worry about perfect pronunciation at first',
    'Repeat difficult phrases 3–5 times',
  ];

  return (
    <div className="flex flex-col h-full overflow-hidden">
      <div className="flex items-center gap-3 px-5 py-4 border-b border-gray-100 shrink-0">
        <div className="w-8 h-8 bg-rose-100 rounded-xl flex items-center justify-center">
          <Mic size={15} className="text-rose-600" />
        </div>
        <div>
          <p className="text-gray-900 font-bold text-sm leading-tight">Shadowing Mode</p>
          <p className="text-gray-400 text-[10px]">Repeat after the audio • シャドーイング</p>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-5 py-4">
        {/* Current line to shadow */}
        {activeLine ? (
          <div className="mb-5">
            <p className="text-gray-400 text-[10px] font-bold uppercase mb-2">Shadow This Line →</p>
            <div className="p-5 bg-gradient-to-br from-rose-50 to-pink-50 border-2 border-rose-200 rounded-2xl">
              <p className="text-gray-900 text-lg leading-relaxed mb-3"
                style={{ fontFamily: "'Noto Sans JP', sans-serif" }}>
                {activeLine.jp}
              </p>
              {showPhonetics && (
                <motion.div initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }}>
                  <p className="text-rose-500 text-xs mb-1 italic leading-relaxed">{activeLine.romaji}</p>
                  <p className="text-gray-500 text-xs">{activeLine.translation}</p>
                </motion.div>
              )}
              <button onClick={() => setShowPhonetics(p => !p)}
                className="flex items-center gap-1 mt-3 text-rose-400 text-[11px] hover:text-rose-600 transition-colors">
                {showPhonetics ? <EyeOff size={11} /> : <Eye size={11} />}
                {showPhonetics ? 'Hide phonetics' : 'Show phonetics'}
              </button>
            </div>
          </div>
        ) : (
          <div className="p-5 bg-gray-50 border border-dashed border-gray-200 rounded-2xl text-center mb-5">
            <Mic size={20} className="text-gray-300 mx-auto mb-2" />
            <p className="text-gray-400 text-sm">Select a line from the transcript to shadow</p>
          </div>
        )}

        {/* Record button */}
        <div className="flex flex-col items-center gap-3 mb-6">
          <motion.button
            onClick={handleRecord}
            disabled={!activeLine}
            whileTap={{ scale: 0.95 }}
            animate={recording ? { boxShadow: ['0 0 0 0 rgba(239,68,68,0)', '0 0 0 16px rgba(239,68,68,0)', '0 0 0 0 rgba(239,68,68,0)'] } : {}}
            transition={{ repeat: Infinity, duration: 1.2 }}
            className={`w-16 h-16 rounded-full flex items-center justify-center transition-all disabled:opacity-40 disabled:cursor-not-allowed ${recording ? 'bg-red-500' : 'bg-gradient-to-br from-rose-500 to-pink-600'}`}
            style={{ boxShadow: recording ? '0 0 24px rgba(239,68,68,0.5)' : '0 4px 20px rgba(239,68,68,0.25)' }}>
            {recording ? <Radio size={24} className="text-white" /> : <Mic size={24} className="text-white" />}
          </motion.button>
          <div className="text-center">
            <p className={`text-sm font-bold ${recording ? 'text-red-500' : 'text-gray-600'}`}>
              {recording ? '● Recording…' : recorded ? '✓ Recorded — try again?' : 'Tap to record'}
            </p>
            {recording && (
              <motion.p
                animate={{ opacity: [1, 0.4, 1] }}
                transition={{ repeat: Infinity, duration: 0.8 }}
                className="text-red-400 text-[10px] mt-0.5">
                Speak now
              </motion.p>
            )}
          </div>
        </div>

        {/* Shadowing waveform feedback */}
        {recording && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex justify-center mb-5"
          >
            <Waveform playing={true} bars={32} />
          </motion.div>
        )}

        {/* Feedback (after recording) */}
        {recorded && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-5 p-4 bg-amber-50 border border-amber-200 rounded-2xl"
          >
            <p className="text-amber-700 text-xs font-bold mb-2">🎵 AI Pronunciation Feedback</p>
            <div className="space-y-2">
              {[
                { label: 'Rhythm', value: 78, color: '#F59E0B' },
                { label: 'Pitch Accent', value: 65, color: '#EF4444' },
                { label: 'Speed Match', value: 90, color: '#22C55E' },
              ].map(s => (
                <div key={s.label} className="flex items-center gap-3">
                  <p className="text-gray-600 text-[11px] w-24 shrink-0">{s.label}</p>
                  <div className="flex-1 h-2 bg-amber-100 rounded-full overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${s.value}%` }}
                      transition={{ duration: 0.5, delay: 0.1 }}
                      className="h-full rounded-full"
                      style={{ backgroundColor: s.color }}
                    />
                  </div>
                  <span className="text-[11px] font-bold w-8 text-right" style={{ color: s.color }}>{s.value}%</span>
                </div>
              ))}
            </div>
            <p className="text-amber-600 text-[10px] mt-3 italic">
              ※ Simulated feedback — real AI analysis coming soon
            </p>
          </motion.div>
        )}

        {/* Shadowing tips */}
        <div className="p-4 bg-gray-50 border border-gray-100 rounded-2xl">
          <p className="text-gray-500 text-[11px] font-bold uppercase mb-3 flex items-center gap-1.5">
            <Lightbulb size={12} className="text-amber-400" /> Shadowing Tips
          </p>
          <ul className="space-y-2">
            {tips.map((t, i) => (
              <li key={i} className="flex items-start gap-2">
                <span className="text-[#1D4ED8] text-[10px] font-bold shrink-0 mt-0.5">{i + 1}.</span>
                <span className="text-gray-500 text-[11px] leading-relaxed">{t}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}

// ─── Transcript Panel ──────────────────────────────────────────────────────────
function TranscriptPanel({
  activeLineId, showRomaji, showTranslation, dictationResults, mode, onLineClick,
}: {
  activeLineId: number;
  showRomaji: boolean;
  showTranslation: boolean;
  dictationResults: Map<number, DictationResult>;
  mode: ActiveMode;
  onLineClick: (line: TranscriptLine) => void;
}) {
  const activeRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    activeRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }, [activeLineId]);

  return (
    <div className="space-y-2">
      {TRANSCRIPT.map(line => {
        const isActive = line.id === activeLineId;
        const result = dictationResults.get(line.id);
        const hasDone = !!result;
        const lineAccuracy = result?.accuracy ?? 0;
        const lineAccColor = lineAccuracy >= 80 ? '#22C55E' : lineAccuracy >= 60 ? '#F59E0B' : '#EF4444';

        return (
          <motion.div
            key={line.id}
            ref={isActive ? activeRef : undefined}
            onClick={() => onLineClick(line)}
            animate={isActive ? { x: 0 } : { x: 0 }}
            className={`relative cursor-pointer rounded-2xl border-2 transition-all px-4 py-3.5 ${isActive ? 'border-[#1D4ED8] bg-blue-50 shadow-md shadow-blue-100' : 'border-transparent bg-white hover:bg-gray-50 hover:border-gray-200'}`}
          >
            {/* Active indicator bar */}
            {isActive && (
              <motion.div
                layoutId="activeBar"
                className="absolute left-0 top-3 bottom-3 w-1 bg-[#1D4ED8] rounded-full"
              />
            )}

            <div className="flex items-start gap-3 pl-1">
              {/* Line number + timestamp */}
              <div className="shrink-0 text-center pt-0.5">
                <div className={`w-5 h-5 rounded-lg flex items-center justify-center text-[10px] font-bold mb-1 ${isActive ? 'bg-[#1D4ED8] text-white' : 'bg-gray-100 text-gray-400'}`}>
                  {line.id}
                </div>
                <p className={`text-[9px] font-mono ${isActive ? 'text-[#1D4ED8]' : 'text-gray-300'}`}>
                  {String(Math.floor(line.start / 60)).padStart(2, '0')}:{String(line.start % 60).padStart(2, '0')}
                </p>
              </div>

              <div className="flex-1 min-w-0">
                {/* Japanese text — hidden in dictation mode for current line */}
                {mode === 'dictation' && isActive ? (
                  <div className="flex items-center gap-2">
                    <p className="text-[#1D4ED8] text-xs font-bold">🎧 Listen and type below →</p>
                  </div>
                ) : (
                  <p className={`leading-relaxed text-sm ${isActive ? 'text-gray-900' : 'text-gray-700'}`}
                    style={{ fontFamily: "'Noto Sans JP', sans-serif" }}>
                    {line.jp}
                  </p>
                )}

                {/* Romaji */}
                {showRomaji && (
                  <p className="text-gray-400 text-[10px] italic mt-1 leading-relaxed">{line.romaji}</p>
                )}

                {/* Translation */}
                {showTranslation && (
                  <p className="text-gray-500 text-[11px] mt-1 leading-relaxed">{line.translation}</p>
                )}

                {/* Vocab highlights (on active line) */}
                {isActive && line.vocabHighlights.length > 0 && (
                  <div className="flex flex-wrap gap-1 mt-2">
                    {line.vocabHighlights.map(v => (
                      <span key={v.word}
                        className="inline-flex items-center gap-1 px-2 py-1 bg-white border border-blue-200 rounded-lg text-[10px]">
                        <span className="text-[#1D4ED8] font-bold" style={{ fontFamily: "'Noto Sans JP', sans-serif" }}>{v.word}</span>
                        <span className="text-blue-400">{v.reading}</span>
                        <span className="text-gray-400">·</span>
                        <span className="text-gray-500">{v.meaning}</span>
                      </span>
                    ))}
                  </div>
                )}

                {/* Dictation result badge */}
                {hasDone && (
                  <div className="flex items-center gap-2 mt-2">
                    <div className="h-1.5 flex-1 bg-gray-200 rounded-full overflow-hidden max-w-24">
                      <div className="h-full rounded-full" style={{ width: `${lineAccuracy}%`, backgroundColor: lineAccColor }} />
                    </div>
                    <span className="text-[10px] font-bold" style={{ color: lineAccColor }}>{lineAccuracy}%</span>
                  </div>
                )}
              </div>

              {/* Done checkmark */}
              {hasDone && (
                <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} className="shrink-0 pt-0.5">
                  <CheckCircle2 size={14} style={{ color: lineAccColor }} />
                </motion.div>
              )}
            </div>
          </motion.div>
        );
      })}
    </div>
  );
}

// ─── AI Summary Panel ─────────────────────────────────────────────────────────
function AISummaryPanel({ expanded, onToggle }: { expanded: boolean; onToggle: () => void }) {
  return (
    <div className="border-b border-gray-100 bg-white shrink-0">
      <button onClick={onToggle}
        className="w-full flex items-center justify-between px-5 py-3.5 hover:bg-gray-50 transition-colors">
        <div className="flex items-center gap-2.5">
          <div className="w-6 h-6 bg-gradient-to-br from-violet-500 to-purple-600 rounded-lg flex items-center justify-center">
            <Sparkles size={12} className="text-white" />
          </div>
          <span className="text-gray-800 font-bold text-sm">AI Summary & Grammar</span>
          <span className="text-[10px] bg-violet-100 text-violet-600 font-bold px-2 py-0.5 rounded-full">AI Generated</span>
        </div>
        {expanded ? <ChevronUp size={15} className="text-gray-400" /> : <ChevronDown size={15} className="text-gray-400" />}
      </button>

      <AnimatePresence>
        {expanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="overflow-hidden"
          >
            <div className="px-5 pb-5 space-y-4">
              {/* Overview */}
              <div className="p-3.5 bg-violet-50 border border-violet-100 rounded-2xl">
                <p className="text-violet-800 text-xs leading-relaxed" style={{ fontFamily: "'Noto Sans JP', sans-serif" }}>
                  {AI_SUMMARY.overview}
                </p>
              </div>

              {/* Key points */}
              <div>
                <p className="text-gray-500 text-[10px] font-bold uppercase tracking-wide mb-2">Key Points</p>
                <ul className="space-y-1.5">
                  {AI_SUMMARY.keyPoints.map((p, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <span className="text-violet-400 text-[10px] font-bold shrink-0 mt-0.5">•</span>
                      <span className="text-gray-600 text-xs leading-relaxed" style={{ fontFamily: "'Noto Sans JP', sans-serif" }}>{p}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Grammar patterns */}
              <div>
                <p className="text-gray-500 text-[10px] font-bold uppercase tracking-wide mb-2">Grammar Patterns</p>
                <div className="space-y-2">
                  {AI_SUMMARY.grammarPoints.map((g, i) => (
                    <div key={i} className="flex items-start gap-3 p-3 bg-gray-50 rounded-xl border border-gray-100">
                      <div className="shrink-0">
                        <span className="text-[#1D4ED8] font-bold text-xs" style={{ fontFamily: "'Noto Sans JP', sans-serif" }}>{g.pattern}</span>
                        <p className="text-gray-400 text-[10px]">{g.meaning}</p>
                      </div>
                      <ArrowRight size={12} className="text-gray-300 shrink-0 mt-1" />
                      <span className="text-gray-600 text-[11px] italic" style={{ fontFamily: "'Noto Sans JP', sans-serif" }}>{g.example}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// ─── Comprehension Question (own component to obey Rules of Hooks) ────────────
const COMPREHENSION_QS = [
  { q: '日本の電車はどんなことで有名ですか？', a: '時間通りに運行すること', options: ['速さ', '時間通りに運行すること', '安さ', '豪華さ'] },
  { q: '新幹線はどのくらいの速さで走りますか？', a: '時速300km以上', options: ['時速100km以上', '時速200km以上', '時速300km以上', '時速400km以上'] },
  { q: '日本人は最寄り駅までどのように移動しますか？', a: '自転車や徒歩', options: ['タクシー', '自家用車', '自転車や徒歩', 'バス'] },
];

function ComprehensionQuestion({ q, qi }: { q: typeof COMPREHENSION_QS[0]; qi: number }) {
  const [chosen, setChosen] = useState<number | null>(null);
  const correctIdx = q.options.indexOf(q.a);
  const submitted = chosen !== null;
  return (
    <div className="p-4 bg-gray-50 border border-gray-100 rounded-2xl">
      <p className="text-gray-800 text-sm font-semibold mb-3 leading-relaxed" style={{ fontFamily: "'Noto Sans JP', sans-serif" }}>
        Q{qi + 1}. {q.q}
      </p>
      <div className="space-y-2">
        {q.options.map((opt, oi) => {
          const isCorrect = oi === correctIdx;
          const isChosen = chosen === oi;
          let bg = 'bg-white border-gray-200 text-gray-700';
          if (submitted && isCorrect) bg = 'bg-green-50 border-green-400 text-green-800';
          else if (submitted && isChosen && !isCorrect) bg = 'bg-red-50 border-red-400 text-red-800';
          return (
            <button
              key={oi}
              onClick={() => !submitted && setChosen(oi)}
              className={`w-full text-left flex items-center gap-3 px-3 py-2.5 rounded-xl border-2 text-sm transition-all ${bg} ${!submitted ? 'hover:border-gray-300 cursor-pointer' : 'cursor-default'}`}
              style={{ fontFamily: "'Noto Sans JP', sans-serif" }}
            >
              <span className={`w-5 h-5 rounded-full border-2 flex items-center justify-center text-[10px] font-bold shrink-0 ${submitted && isCorrect ? 'bg-green-500 border-green-500 text-white' : submitted && isChosen ? 'bg-red-500 border-red-500 text-white' : 'border-gray-300'}`}>
                {submitted && isCorrect ? '✓' : submitted && isChosen ? '✗' : String.fromCharCode(65 + oi)}
              </span>
              {opt}
            </button>
          );
        })}
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// MAIN COMPONENT
// ═══════════════════════════════════════════════════════════════════════════════
export function ListeningPractice() {
  const navigate = useNavigate();

  // ── Sidebar ──────────────────────────────────────────────────────────────────
  const [navActive] = useState<ActiveNav>('listening');

  // ── Video ─────────────────────────────────────────────────────────────────────
  const [videoMeta] = useState<VideoMeta>(DEFAULT_VIDEO);
  const [urlInput, setUrlInput] = useState('');
  const [urlFocused, setUrlFocused] = useState(false);
  const iframeRef = useRef<HTMLIFrameElement>(null);

  // ── Playback state ────────────────────────────────────────────────────────────
  const [playing, setPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [speed, setSpeed] = useState<Speed>(1);
  const [loopMode, setLoopMode] = useState<'none' | 'line' | 'all'>('none');

  // ── Active line ───────────────────────────────────────────────────────────────
  const [selectedLineId, setSelectedLineId] = useState(1);
  const activeLine = TRANSCRIPT.find(l => l.id === selectedLineId) ?? TRANSCRIPT[0];

  // Auto-advance transcript line with playhead
  useEffect(() => {
    const line = TRANSCRIPT.find(l => currentTime >= l.start && currentTime < l.end);
    if (line) setSelectedLineId(line.id);
  }, [currentTime]);

  // ── Timer simulation ──────────────────────────────────────────────────────────
  const timerRef = useRef<number | null>(null);
  useEffect(() => {
    if (playing) {
      timerRef.current = window.setInterval(() => {
        setCurrentTime(prev => {
          const next = prev + speed * 0.25;
          if (loopMode === 'line' && activeLine && next >= activeLine.end) {
            return activeLine.start;
          }
          if (next >= videoMeta.durationSeconds) {
            if (loopMode === 'all') return 0;
            setPlaying(false);
            return videoMeta.durationSeconds;
          }
          return next;
        });
      }, 250);
    }
    return () => { if (timerRef.current) clearInterval(timerRef.current); };
  }, [playing, speed, loopMode, activeLine, videoMeta.durationSeconds]);

  // ── YT iframe control via postMessage ─────────────────────────────────────────
  function sendYT(func: string, args?: unknown) {
    iframeRef.current?.contentWindow?.postMessage(
      JSON.stringify({ event: 'command', func, args: args ?? '' }), '*'
    );
  }

  function handlePlayPause() {
    if (playing) {
      sendYT('pauseVideo');
    } else {
      sendYT('playVideo');
      sendYT('setPlaybackRate', [speed]);
    }
    setPlaying(p => !p);
  }

  function handleSpeedChange(s: Speed) {
    setSpeed(s);
    sendYT('setPlaybackRate', [s]);
  }

  function handleLoopToggle() {
    setLoopMode(m => m === 'none' ? 'line' : m === 'line' ? 'all' : 'none');
  }

  function handleSeek(t: number) {
    setCurrentTime(t);
    sendYT('seekTo', [t, true]);
  }

  function handleRewind() {
    if (activeLine) handleSeek(activeLine.start);
  }

  function handleForward() {
    const idx = TRANSCRIPT.findIndex(l => l.id === selectedLineId);
    const next = TRANSCRIPT[idx + 1];
    if (next) { setSelectedLineId(next.id); handleSeek(next.start); }
  }

  function handleLineClick(line: TranscriptLine) {
    setSelectedLineId(line.id);
    handleSeek(line.start);
  }

  // ── Mode ──────────────────────────────────────────────────────────────────────
  const [mode, setMode] = useState<ActiveMode>('dictation');

  // ── Transcript display options ────────────────────────────────────────────────
  const [showRomaji, setShowRomaji] = useState(false);
  const [showTranslation, setShowTranslation] = useState(true);
  const [summaryExpanded, setSummaryExpanded] = useState(true);

  // ── Dictation ─────────────────────────────────────────────────────────────────
  const [dictationResults, setDictationResults] = useState<Map<number, DictationResult>>(new Map());

  function handleDictationSubmit(lineId: number, typed: string) {
    const line = TRANSCRIPT.find(l => l.id === lineId);
    if (!line) return;
    const comparison = buildDiff(typed, line.jp);
    const accuracy = calcAccuracy(typed, line.jp);
    setDictationResults(prev => new Map(prev).set(lineId, { lineId, typed, comparison, accuracy }));
  }

  function handleDictationClear(lineId: number) {
    setDictationResults(prev => {
      const n = new Map(prev);
      n.delete(lineId);
      return n;
    });
  }

  // ── URL input handling ────────────────────────────────────────────────────────
  function extractVideoId(url: string): string | null {
    const patterns = [
      /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([^&\n?#]+)/,
    ];
    for (const p of patterns) {
      const m = url.match(p);
      if (m) return m[1];
    }
    return null;
  }

  const [activeVideoId, setActiveVideoId] = useState(DEFAULT_VIDEO.id);
  const [loadingVideo, setLoadingVideo] = useState(false);
  const [urlError, setUrlError] = useState('');

  async function handleLoadVideo() {
    setUrlError('');
    const vid = extractVideoId(urlInput);
    if (!vid) { setUrlError('Invalid YouTube URL. Try: https://www.youtube.com/watch?v=...'); return; }
    setLoadingVideo(true);
    try {
      const resolved = await getListeningVideoId(urlInput, vid);
      setActiveVideoId(resolved);
      setPlaying(false);
      setCurrentTime(0);
    } finally {
      setLoadingVideo(false);
    }
  }

  const EMBED_URL = `https://www.youtube.com/embed/${activeVideoId}?enablejsapi=1&autoplay=0&rel=0&modestbranding=1`;

  const MODE_TABS: { id: ActiveMode; label: string; jpLabel: string; icon: React.ReactNode; color: string }[] = [
    { id: 'dictation', label: 'Dictation', jpLabel: '書き取り', icon: <ClipboardCheck size={13} />, color: '#7C3AED' },
    { id: 'shadowing', label: 'Shadowing', jpLabel: 'シャドーイング', icon: <Mic size={13} />, color: '#EF4444' },
    { id: 'comprehension', label: 'Comprehension', jpLabel: '内容理解', icon: <MessageSquare size={13} />, color: '#059669' },
  ];

  return (
    <div className="flex h-screen overflow-hidden bg-[#F8FAFC]" style={{ fontFamily: "'Inter', 'Noto Sans JP', sans-serif" }}>
      {/* Left Sidebar */}
      <LeftSidebar active={navActive} onNav={() => {}} />

      {/* Main content */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">

        {/* ── Action Bar ──────────────────────────────────────────────────────── */}
        <div className="bg-white border-b border-gray-200 px-6 py-3.5 shrink-0">
          <div className="flex items-center gap-3">
            {/* YouTube icon */}
            <div className="w-9 h-9 bg-red-600 rounded-xl flex items-center justify-center shrink-0 shadow-sm">
              <Youtube size={18} className="text-white" />
            </div>

            {/* URL input */}
            <div className={`flex-1 flex items-center border-2 rounded-2xl transition-all overflow-hidden ${urlFocused ? 'border-red-400 shadow-sm shadow-red-50' : 'border-gray-200 bg-gray-50'}`}>
              <div className="pl-4 pr-2 shrink-0">
                <Link2 size={14} className={urlFocused ? 'text-red-500' : 'text-gray-400'} />
              </div>
              <input
                type="text"
                placeholder="Paste YouTube URL (e.g. https://www.youtube.com/watch?v=…)"
                value={urlInput}
                onChange={e => { setUrlInput(e.target.value); setUrlError(''); }}
                onFocus={() => setUrlFocused(true)}
                onBlur={() => setUrlFocused(false)}
                onKeyDown={e => e.key === 'Enter' && handleLoadVideo()}
                className="flex-1 py-2.5 pr-4 bg-transparent outline-none text-sm text-gray-700 placeholder:text-gray-400"
              />
              {urlInput && (
                <button onClick={() => setUrlInput('')} className="pr-3 text-gray-300 hover:text-gray-500 transition-colors">
                  ✕
                </button>
              )}
            </div>

            {/* Load button */}
            <motion.button
              onClick={handleLoadVideo}
              whileTap={{ scale: 0.96 }}
              disabled={loadingVideo || !urlInput}
              className="flex items-center gap-2 px-4 py-2.5 rounded-2xl font-bold text-sm text-white disabled:opacity-40 disabled:cursor-not-allowed shrink-0 transition-all"
              style={{ background: 'linear-gradient(135deg,#DC2626,#B91C1C)', boxShadow: '0 4px 16px rgba(220,38,38,0.2)' }}>
              {loadingVideo ? <Loader2 size={14} className="animate-spin" /> : <Play size={14} />}
              Load
            </motion.button>

            {/* Divider */}
            <div className="w-px h-8 bg-gray-200 shrink-0" />

            {/* JLPT level badge */}
            <div className="flex items-center gap-2 shrink-0">
              <span className="px-2.5 py-1.5 bg-[#EEF2FF] border border-[#C7D2FE] text-[#1D4ED8] text-[11px] font-bold rounded-xl">
                JLPT {videoMeta.jlptLevel}
              </span>
              <span className="text-gray-400 text-[11px]" style={{ fontFamily: "'Noto Sans JP', sans-serif" }}>
                {videoMeta.topic}
              </span>
            </div>

            {/* Transcript toggles */}
            <div className="flex items-center gap-1.5 shrink-0">
              <button onClick={() => setShowRomaji(r => !r)}
                className={`px-3 py-1.5 rounded-xl text-[11px] font-bold border transition-all ${showRomaji ? 'bg-blue-50 border-blue-200 text-blue-600' : 'bg-gray-50 border-gray-200 text-gray-400 hover:border-gray-300'}`}>
                ローマ字
              </button>
              <button onClick={() => setShowTranslation(t => !t)}
                className={`px-3 py-1.5 rounded-xl text-[11px] font-bold border transition-all ${showTranslation ? 'bg-green-50 border-green-200 text-green-600' : 'bg-gray-50 border-gray-200 text-gray-400 hover:border-gray-300'}`}>
                訳文
              </button>
            </div>
          </div>

          {/* URL error */}
          {urlError && (
            <motion.p initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }}
              className="text-red-500 text-[11px] mt-2 ml-12">
              ⚠ {urlError}
            </motion.p>
          )}
        </div>

        {/* ── Top Half: Player ─────────────────────────────────────────────────── */}
        <div className="bg-gray-950 shrink-0" style={{ height: '280px' }}>
          <div className="flex h-full">
            {/* YouTube iframe */}
            <div className="flex-1 relative">
              <iframe
                ref={iframeRef}
                src={EMBED_URL}
                title="YouTube video player"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
                className="w-full h-full"
                style={{ border: 'none' }}
              />
              {/* Loading overlay */}
              <AnimatePresence>
                {loadingVideo && (
                  <motion.div
                    initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                    className="absolute inset-0 bg-gray-950/80 flex items-center justify-center">
                    <Loader2 size={28} className="text-white animate-spin" />
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Side info panel (video details + vocab) */}
            <div className="w-72 flex flex-col border-l border-gray-800 shrink-0">
              {/* Video info */}
              <div className="px-4 py-4 border-b border-gray-800">
                <div className="flex items-start gap-2 mb-3">
                  <div className="w-6 h-6 bg-red-700 rounded-lg flex items-center justify-center shrink-0 mt-0.5">
                    <Youtube size={12} className="text-white" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-white text-xs font-bold leading-snug line-clamp-2">{videoMeta.title}</p>
                    <p className="text-gray-500 text-[10px] mt-0.5">{videoMeta.channel} · {videoMeta.duration}</p>
                  </div>
                </div>
                <div className="flex gap-2">
                  <span className="px-2 py-1 bg-[#1D4ED8]/20 border border-[#1D4ED8]/30 text-[#60A5FA] text-[10px] font-bold rounded-lg">
                    {videoMeta.jlptLevel}
                  </span>
                  <span className="px-2 py-1 bg-gray-800 border border-gray-700 text-gray-400 text-[10px] rounded-lg" style={{ fontFamily: "'Noto Sans JP', sans-serif" }}>
                    {videoMeta.topic}
                  </span>
                </div>
              </div>

              {/* Active line vocab */}
              <div className="flex-1 overflow-y-auto px-4 py-3">
                <p className="text-gray-500 text-[10px] font-bold uppercase mb-2.5 flex items-center gap-1.5">
                  <BookOpen size={11} /> Line {selectedLineId} Vocabulary
                </p>
                <AnimatePresence mode="popLayout">
                  {activeLine.vocabHighlights.map((v, i) => (
                    <motion.div
                      key={`${activeLine.id}-${i}`}
                      initial={{ opacity: 0, x: 10 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -10 }}
                      transition={{ delay: i * 0.05 }}
                      className="flex items-start gap-3 p-2.5 bg-gray-900 border border-gray-800 rounded-xl mb-2"
                    >
                      <div className="flex-1 min-w-0">
                        <p className="text-white text-sm font-bold" style={{ fontFamily: "'Noto Sans JP', sans-serif" }}>{v.word}</p>
                        <p className="text-blue-400 text-[10px]">{v.reading}</p>
                        <p className="text-gray-400 text-[10px] mt-0.5">{v.meaning}</p>
                      </div>
                      <button className="w-6 h-6 bg-amber-900/50 rounded-lg flex items-center justify-center shrink-0 hover:bg-amber-800 transition-colors">
                        <Star size={10} className="text-amber-400" />
                      </button>
                    </motion.div>
                  ))}
                </AnimatePresence>

                {/* Progress indicator */}
                <div className="mt-3 p-3 bg-gray-900 border border-gray-800 rounded-xl">
                  <p className="text-gray-500 text-[9px] uppercase font-bold mb-2">Dictation Progress</p>
                  <div className="flex gap-1 flex-wrap">
                    {TRANSCRIPT.map(l => {
                      const done = dictationResults.has(l.id);
                      const acc = dictationResults.get(l.id)?.accuracy ?? 0;
                      const color = done ? (acc >= 80 ? '#22C55E' : acc >= 60 ? '#F59E0B' : '#EF4444') : '#374151';
                      return (
                        <div key={l.id}
                          style={{ backgroundColor: color }}
                          className="w-4 h-4 rounded flex items-center justify-center text-[8px] font-bold text-white cursor-pointer"
                          title={`Line ${l.id}${done ? `: ${acc}%` : ''}`}
                          onClick={() => setSelectedLineId(l.id)}
                        >{l.id}</div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* ── Audio Controls ───────────────────────────────────────────────────── */}
        <AudioControlsBar
          playing={playing}
          speed={speed}
          loopMode={loopMode}
          currentTime={currentTime}
          duration={videoMeta.durationSeconds}
          activeLine={activeLine}
          onPlayPause={handlePlayPause}
          onSpeedChange={handleSpeedChange}
          onLoopToggle={handleLoopToggle}
          onSeek={handleSeek}
          onRewind={handleRewind}
          onForward={handleForward}
        />

        {/* ── Bottom Half: Split View ──────────────────────────────────────────── */}
        <div className="flex-1 flex min-h-0 overflow-hidden border-t border-gray-200">

          {/* LEFT: AI Summary + Transcript */}
          <div className="flex-1 flex flex-col min-w-0 overflow-hidden border-r border-gray-200 bg-white">
            {/* Summary (collapsible) */}
            <AISummaryPanel expanded={summaryExpanded} onToggle={() => setSummaryExpanded(e => !e)} />

            {/* Transcript header */}
            <div className="flex items-center justify-between px-5 py-2.5 bg-white border-b border-gray-100 shrink-0">
              <div className="flex items-center gap-2">
                <AlignLeft size={13} className="text-gray-400" />
                <span className="text-gray-700 font-bold text-sm">Interactive Transcript</span>
                <span className="text-[10px] bg-gray-100 text-gray-500 font-bold px-2 py-0.5 rounded-full">
                  {TRANSCRIPT.length} lines
                </span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="text-gray-400 text-[10px]">Click a line to jump</span>
                <ChevronRight size={12} className="text-gray-300" />
              </div>
            </div>

            {/* Transcript scrollable list */}
            <div className="flex-1 overflow-y-auto px-4 py-3">
              <TranscriptPanel
                activeLineId={selectedLineId}
                showRomaji={showRomaji}
                showTranslation={showTranslation}
                dictationResults={dictationResults}
                mode={mode}
                onLineClick={handleLineClick}
              />
            </div>
          </div>

          {/* RIGHT: Mode panel */}
          <div className="w-[400px] shrink-0 flex flex-col overflow-hidden bg-white">
            {/* Mode tabs */}
            <div className="flex border-b border-gray-100 shrink-0">
              {MODE_TABS.map(tab => {
                const isActive = mode === tab.id;
                return (
                  <button key={tab.id} onClick={() => setMode(tab.id)}
                    className={`flex-1 flex flex-col items-center gap-0.5 py-3 text-[11px] font-bold transition-all border-b-2 ${isActive ? 'border-current' : 'border-transparent text-gray-400 hover:text-gray-600 hover:bg-gray-50'}`}
                    style={isActive ? { color: tab.color, borderColor: tab.color, backgroundColor: `${tab.color}08` } : {}}>
                    <span style={isActive ? { color: tab.color } : {}}>{tab.icon}</span>
                    <span>{tab.label}</span>
                    <span className="text-[9px] opacity-70" style={{ fontFamily: "'Noto Sans JP', sans-serif" }}>{tab.jpLabel}</span>
                  </button>
                );
              })}
            </div>

            {/* Mode content */}
            <div className="flex-1 overflow-hidden">
              <AnimatePresence mode="wait">
                {mode === 'dictation' && (
                  <motion.div key="dictation" initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -10 }} className="h-full">
                    <DictationPanel
                      activeLine={activeLine}
                      dictationResults={dictationResults}
                      onSubmit={handleDictationSubmit}
                      onClear={handleDictationClear}
                    />
                  </motion.div>
                )}
                {mode === 'shadowing' && (
                  <motion.div key="shadowing" initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -10 }} className="h-full">
                    <ShadowingPanel activeLine={activeLine} playing={playing} />
                  </motion.div>
                )}
                {mode === 'comprehension' && (
                  <motion.div key="comprehension" initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -10 }} className="h-full overflow-y-auto">
                    <div className="px-5 py-4 border-b border-gray-100 flex items-center gap-3 shrink-0">
                      <div className="w-8 h-8 bg-green-100 rounded-xl flex items-center justify-center">
                        <MessageSquare size={15} className="text-green-600" />
                      </div>
                      <div>
                        <p className="text-gray-900 font-bold text-sm">Comprehension Check</p>
                        <p className="text-gray-400 text-[10px]">内容理解の練習</p>
                      </div>
                    </div>
                    <div className="px-5 py-4 space-y-4">
                      {COMPREHENSION_QS.map((q, qi) => (
                        <ComprehensionQuestion key={qi} q={q} qi={qi} />
                      ))}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
