import { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router';
import { motion, AnimatePresence } from 'motion/react';
import {
  Clock, AlertTriangle, CheckCircle, ChevronRight, ChevronLeft,
  Flag, Eye, EyeOff, Shield, Wifi, WifiOff, Camera, CameraOff,
  Send, X, RotateCcw, BookOpen, Headphones, FileText,
  AlertCircle, CheckCircle2, Circle, Maximize, Minimize,
  LogOut, ZoomIn, Volume2, Star, BarChart2, Award,
  ChevronUp, ChevronDown, Info, Mic, MicOff, Radio,
} from 'lucide-react';
import { startExamSession, submitExamSession } from '../services/mainScreensService';

// ─── Types ────────────────────────────────────────────────────────────────────
type SectionId = 'vocab' | 'reading' | 'listening';
type AnswerMap = Record<number, number>; // questionId → optionIndex
type FlagSet = Set<number>;

interface Option {
  label: string;
  text: string;
}

interface Question {
  id: number;
  section: SectionId;
  passageId?: number;
  type: 'mc';
  jpText: string;
  enText?: string;
  options: Option[];
  correct: number; // index
  points: number;
  audioDesc?: string; // for listening
}

interface Passage {
  id: number;
  section: SectionId;
  title: string;
  content: string;
}

interface ViolationEvent {
  id: number;
  time: string;
  type: 'tab_switch' | 'face_missing' | 'multiple_faces' | 'noise' | 'phone';
  message: string;
  severity: 'warning' | 'critical';
}

// ─── Exam Data ────────────────────────────────────────────────────────────────
const TOTAL_SECONDS = 105 * 60; // 105 minutes

const PASSAGES: Passage[] = [
  {
    id: 1,
    section: 'reading',
    title: '現代人とスマートフォン',
    content:
      '　現代社会において、スマートフォンは私たちの生活に欠かせない道具となっています。朝起きてから夜寝るまで、多くの人がスマートフォンを手放せない状況です。\n\n　調査によると、日本人の約85%が毎日スマートフォンを使用しており、その平均使用時間は1日あたり約4時間にのぼります。特に若い世代では、友人とのコミュニケーションや情報収集のためにスマートフォンを活用しています。\n\n　一方で、スマートフォンの過度な使用は様々な問題を引き起こしています。睡眠不足、視力の低下、そして「スマホ依存症」と呼ばれる状態になる人も増えています。また、食事中や歩行中にスマートフォンを使用することによるマナーや安全上の問題も社会的な課題となっています。\n\n　このような状況を受けて、「デジタルデトックス」という考え方が注目されています。これは、一定期間スマートフォンやコンピュータの使用を控え、デジタル機器から離れることで心身のリフレッシュを図るものです。',
  },
  {
    id: 2,
    section: 'reading',
    title: '日本の伝統文化',
    content:
      '　日本には、世界に誇る豊かな伝統文化が存在します。茶道、華道、剣道などの「道」のつく芸術や武道は、単なる技術の習得にとどまらず、精神的な鍛錬を重視する点が特徴です。\n\n　また、能や歌舞伎といった伝統芸能は、ユネスコの無形文化遺産に登録されており、国際的にも高い評価を受けています。これらの芸能は、何百年もの歴史を持ち、その時代の美意識や価値観を現代に伝える重要な役割を担っています。\n\n　近年では、これらの伝統文化を学ぶ外国人が増加しており、文化交流の観点からも注目されています。日本政府も伝統文化の普及と保護に積極的に取り組んでいます。',
  },
];

const QUESTIONS: Question[] = [
  // ── Section 1: Vocabulary (言語知識・語彙) ────────────────────────────────
  {
    id: 1, section: 'vocab', type: 'mc', points: 2,
    jpText: '彼女は仕事で大きな（　　）を果たした。',
    enText: 'She fulfilled a great ___ at work.',
    options: [
      { label: 'A', text: '役割（やくわり）' },
      { label: 'B', text: '場所（ばしょ）' },
      { label: 'C', text: '時間（じかん）' },
      { label: 'D', text: '言葉（ことば）' },
    ],
    correct: 0,
  },
  {
    id: 2, section: 'vocab', type: 'mc', points: 2,
    jpText: '彼はいつも（　　）な態度で人に接する。',
    enText: 'He always approaches people with a ___ attitude.',
    options: [
      { label: 'A', text: '丁寧（ていねい）' },
      { label: 'B', text: '危険（きけん）' },
      { label: 'C', text: '複雑（ふくざつ）' },
      { label: 'D', text: '不便（ふべん）' },
    ],
    correct: 0,
  },
  {
    id: 3, section: 'vocab', type: 'mc', points: 2,
    jpText: '台風の影響で電車が（　　）している。',
    enText: 'Trains are ___ due to the typhoon.',
    options: [
      { label: 'A', text: '発達（はったつ）' },
      { label: 'B', text: '運休（うんきゅう）' },
      { label: 'C', text: '出発（しゅっぱつ）' },
      { label: 'D', text: '増加（ぞうか）' },
    ],
    correct: 1,
  },
  {
    id: 4, section: 'vocab', type: 'mc', points: 2,
    jpText: '先生の話を（　　）聞いてください。',
    enText: 'Please listen ___ to what the teacher says.',
    options: [
      { label: 'A', text: 'ゆっくり' },
      { label: 'B', text: 'きちんと' },
      { label: 'C', text: 'すっかり' },
      { label: 'D', text: 'どんどん' },
    ],
    correct: 1,
  },
  {
    id: 5, section: 'vocab', type: 'mc', points: 2,
    jpText: '彼女はピアノを（　　）が上手だ。',
    enText: 'She is good at ___ the piano.',
    options: [
      { label: 'A', text: '演じる（えんじる）' },
      { label: 'B', text: '弾く（ひく）' },
      { label: 'C', text: '吹く（ふく）' },
      { label: 'D', text: '描く（えがく）' },
    ],
    correct: 1,
  },
  // ── Section 2: Reading (読解) ─────────────────────────────────────────────
  {
    id: 6, section: 'reading', passageId: 1, type: 'mc', points: 3,
    jpText: '「デジタルデトックス」とはどのような考え方ですか？',
    options: [
      { label: 'A', text: 'スマートフォンの新機能を活用する方法' },
      { label: 'B', text: 'デジタル機器から一時的に離れて心身を回復させること' },
      { label: 'C', text: 'インターネットを使って健康管理をすること' },
      { label: 'D', text: 'スマートフォンを全て捨てること' },
    ],
    correct: 1,
  },
  {
    id: 7, section: 'reading', passageId: 1, type: 'mc', points: 3,
    jpText: '日本人のスマートフォン平均使用時間はどのくらいですか？',
    options: [
      { label: 'A', text: '1日あたり約2時間' },
      { label: 'B', text: '1日あたり約4時間' },
      { label: 'C', text: '1日あたり約6時間' },
      { label: 'D', text: '1日あたり約8時間' },
    ],
    correct: 1,
  },
  {
    id: 8, section: 'reading', passageId: 1, type: 'mc', points: 3,
    jpText: 'スマートフォンの過度な使用が引き起こす問題として、文章に挙げられていないものはどれですか？',
    options: [
      { label: 'A', text: '睡眠不足' },
      { label: 'B', text: '視力の低下' },
      { label: 'C', text: '経済的な問題' },
      { label: 'D', text: 'スマホ依存症' },
    ],
    correct: 2,
  },
  {
    id: 9, section: 'reading', passageId: 2, type: 'mc', points: 3,
    jpText: 'ユネスコの無形文化遺産に登録されている日本の伝統芸能はどれですか？',
    options: [
      { label: 'A', text: '茶道と華道' },
      { label: 'B', text: '剣道と柔道' },
      { label: 'C', text: '能と歌舞伎' },
      { label: 'D', text: '相撲と弓道' },
    ],
    correct: 2,
  },
  {
    id: 10, section: 'reading', passageId: 2, type: 'mc', points: 3,
    jpText: '「道」のつく芸術や武道の特徴として正しいものはどれですか？',
    options: [
      { label: 'A', text: '技術の習得だけを目的としている' },
      { label: 'B', text: '外国人には理解できない内容である' },
      { label: 'C', text: '精神的な鍛錬を重視している' },
      { label: 'D', text: '近年になって作られた文化である' },
    ],
    correct: 2,
  },
  // ── Section 3: Listening (聴解) ───────────────────────────────────────────
  {
    id: 11, section: 'listening', type: 'mc', points: 3,
    jpText: '会話を聞いて、質問に答えてください。\n\n男性：すみません、図書館はどこですか？\n女性：駅を出て右に曲がって、二つ目の信号を左に曲がるとあります。\n男性：ありがとうございます。\n\n質問：図書館はどこにありますか？',
    audioDesc: '🎧 Track 11 — 道案内の会話',
    options: [
      { label: 'A', text: '駅を出て左に曲がり、最初の信号を右' },
      { label: 'B', text: '駅を出て右に曲がり、二つ目の信号を左' },
      { label: 'C', text: '駅を出て直進し、三つ目の交差点を右' },
      { label: 'D', text: '駅の目の前にある' },
    ],
    correct: 1,
  },
  {
    id: 12, section: 'listening', type: 'mc', points: 3,
    jpText: '会話を聞いて、質問に答えてください。\n\n女性：明日の会議、何時からでしたっけ？\n男性：午前10時からですが、9時45分までに来てください。\n女性：わかりました。準備してきます。\n\n質問：会議は何時からですか？',
    audioDesc: '🎧 Track 12 — オフィスの会話',
    options: [
      { label: 'A', text: '9時から' },
      { label: 'B', text: '9時45分から' },
      { label: 'C', text: '10時から' },
      { label: 'D', text: '10時30分から' },
    ],
    correct: 2,
  },
  {
    id: 13, section: 'listening', type: 'mc', points: 3,
    jpText: '会話を聞いて、質問に答えてください。\n\n男性：このレストラン、何の料理が一番おいしいですか？\n女性：ここはイタリア料理のお店で、パスタが特に人気ですよ。\n男性：じゃあ、パスタを注文します。\n\n質問：このレストランはどんな料理のお店ですか？',
    audioDesc: '🎧 Track 13 — レストランでの会話',
    options: [
      { label: 'A', text: '日本料理のお店' },
      { label: 'B', text: 'フランス料理のお店' },
      { label: 'C', text: 'イタリア料理のお店' },
      { label: 'D', text: '中華料理のお店' },
    ],
    correct: 2,
  },
  {
    id: 14, section: 'listening', type: 'mc', points: 3,
    jpText: '会話を聞いて、質問に答えてください。\n\n女性：田中さん、今日の宿題、終わりましたか？\n男性：まだです。今夜やるつもりです。明日の朝までに出せばいいんですよね？\n女性：いいえ、今日の5時までに提出してください。\n男性：えっ、本当ですか！急いでやります。\n\n質問：宿題の締め切りはいつですか？',
    audioDesc: '🎧 Track 14 — 学校での会話',
    options: [
      { label: 'A', text: '今日の夜' },
      { label: 'B', text: '今日の5時' },
      { label: 'C', text: '明日の朝' },
      { label: 'D', text: '明日の5時' },
    ],
    correct: 1,
  },
  {
    id: 15, section: 'listening', type: 'mc', points: 3,
    jpText: '会話を聞いて、質問に答えてください。\n\n男性：先週末、どこかに行きましたか？\n女性：はい、友達と映画を見に行きました。\n男性：どんな映画でしたか？\n女性：アクション映画で、とても面白かったです。また見たいくらいです。\n\n質問：女性はどんな映画を見ましたか？',
    audioDesc: '🎧 Track 15 — 週末の会話',
    options: [
      { label: 'A', text: 'ラブストーリー' },
      { label: 'B', text: 'ホラー映画' },
      { label: 'C', text: 'アクション映画' },
      { label: 'D', text: 'アニメ映画' },
    ],
    correct: 2,
  },
];

const SECTIONS: { id: SectionId; label: string; jpLabel: string; icon: React.ReactNode; color: string; bg: string; border: string; qIds: number[] }[] = [
  {
    id: 'vocab', label: '言語知識・語彙', jpLabel: 'Vocabulary',
    icon: <BookOpen size={14} />, color: '#7C3AED', bg: '#F5F3FF', border: '#DDD6FE',
    qIds: [1, 2, 3, 4, 5],
  },
  {
    id: 'reading', label: '読解', jpLabel: 'Reading Comprehension',
    icon: <FileText size={14} />, color: '#1D4ED8', bg: '#EEF2FF', border: '#C7D2FE',
    qIds: [6, 7, 8, 9, 10],
  },
  {
    id: 'listening', label: '聴解', jpLabel: 'Listening Comprehension',
    icon: <Headphones size={14} />, color: '#059669', bg: '#ECFDF5', border: '#A7F3D0',
    qIds: [11, 12, 13, 14, 15],
  },
];

// ─── Webcam Canvas (simulated feed) ──────────────────────────────────────────
function WebcamCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const frameRef = useRef(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let raf: number;
    let t = 0;

    // Simple animated "face" silhouette on dark background
    function draw() {
      t += 0.025;
      const { width: w, height: h } = canvas!;

      // Background noise
      ctx!.fillStyle = '#0a0a0f';
      ctx!.fillRect(0, 0, w, h);

      // Subtle scan line
      const scanY = ((t * 30) % h);
      const grad = ctx!.createLinearGradient(0, scanY - 4, 0, scanY + 4);
      grad.addColorStop(0, 'rgba(0,255,120,0)');
      grad.addColorStop(0.5, 'rgba(0,255,120,0.08)');
      grad.addColorStop(1, 'rgba(0,255,120,0)');
      ctx!.fillStyle = grad;
      ctx!.fillRect(0, scanY - 4, w, 8);

      // Face oval (silhouette)
      const cx = w / 2 + Math.sin(t * 0.4) * 3;
      const cy = h / 2 - 4 + Math.cos(t * 0.3) * 2;

      ctx!.save();
      ctx!.shadowColor = 'rgba(0,255,100,0.25)';
      ctx!.shadowBlur = 12;
      ctx!.beginPath();
      ctx!.ellipse(cx, cy, 22, 28, 0, 0, Math.PI * 2);
      ctx!.fillStyle = 'rgba(40,60,40,0.85)';
      ctx!.fill();

      // Eyes
      ctx!.beginPath();
      ctx!.ellipse(cx - 8, cy - 5, 3.5, 2.5, 0, 0, Math.PI * 2);
      ctx!.ellipse(cx + 8, cy - 5, 3.5, 2.5, 0, 0, Math.PI * 2);
      ctx!.fillStyle = 'rgba(0,255,100,0.5)';
      ctx!.fill();
      ctx!.restore();

      // Green corner brackets
      const bx = 8; const by = 8; const bl = 10;
      ctx!.strokeStyle = 'rgba(0,255,100,0.7)';
      ctx!.lineWidth = 1.5;
      // TL
      ctx!.beginPath(); ctx!.moveTo(bx + bl, by); ctx!.lineTo(bx, by); ctx!.lineTo(bx, by + bl); ctx!.stroke();
      // TR
      ctx!.beginPath(); ctx!.moveTo(w - bx - bl, by); ctx!.lineTo(w - bx, by); ctx!.lineTo(w - bx, by + bl); ctx!.stroke();
      // BL
      ctx!.beginPath(); ctx!.moveTo(bx + bl, h - by); ctx!.lineTo(bx, h - by); ctx!.lineTo(bx, h - by - bl); ctx!.stroke();
      // BR
      ctx!.beginPath(); ctx!.moveTo(w - bx - bl, h - by); ctx!.lineTo(w - bx, h - by); ctx!.lineTo(w - bx, h - by - bl); ctx!.stroke();

      // Face tracking box
      ctx!.strokeStyle = `rgba(0,255,100,${0.4 + Math.sin(t * 2) * 0.2})`;
      ctx!.lineWidth = 1;
      ctx!.strokeRect(cx - 28, cy - 36, 56, 64);

      // Pulse dot
      const pulseAlpha = 0.6 + Math.sin(t * 4) * 0.4;
      ctx!.beginPath();
      ctx!.arc(w - 12, 12, 4, 0, Math.PI * 2);
      ctx!.fillStyle = `rgba(255,70,70,${pulseAlpha})`;
      ctx!.fill();

      raf = requestAnimationFrame(draw);
    }

    draw();
    return () => cancelAnimationFrame(raf);
  }, []);

  return <canvas ref={canvasRef} width={160} height={120} className="w-full h-full rounded-xl object-cover" />;
}

// ─── Top Bar ──────────────────────────────────────────────────────────────────
function TopBar({
  timeLeft, onSubmit, currentSection, currentQ, totalQ, violations,
}: {
  timeLeft: number;
  onSubmit: () => void;
  currentSection: SectionId;
  currentQ: number;
  totalQ: number;
  violations: number;
}) {
  const mins = Math.floor(timeLeft / 60);
  const secs = timeLeft % 60;
  const isUrgent = timeLeft < 600; // < 10 min
  const isWarning = timeLeft < 1800; // < 30 min

  const section = SECTIONS.find(s => s.id === currentSection)!;

  return (
    <div className="fixed top-0 left-0 right-0 z-40 bg-gray-950 border-b border-gray-800 shadow-xl">
      <div className="flex items-center gap-4 px-5 py-3">
        {/* Brand */}
        <div className="flex items-center gap-2.5 shrink-0">
          <div className="w-8 h-8 bg-gradient-to-br from-[#1D4ED8] to-[#60A5FA] rounded-xl flex items-center justify-center">
            <Shield size={15} className="text-white" />
          </div>
          <div>
            <p className="text-white font-bold text-sm leading-tight">JLPT N3</p>
            <p className="text-gray-400 text-[10px]">Mock Exam · Full Test</p>
          </div>
        </div>

        <div className="w-px h-8 bg-gray-700 shrink-0" />

        {/* Current section */}
        <div className="flex items-center gap-2 shrink-0">
          <span className="px-2.5 py-1 rounded-lg text-[11px] font-bold border"
            style={{ backgroundColor: section.bg, color: section.color, borderColor: section.border }}>
            {section.label}
          </span>
          <span className="text-gray-500 text-xs font-medium">Q{currentQ} / {totalQ}</span>
        </div>

        {/* Progress bar */}
        <div className="flex-1 max-w-xs mx-4">
          <div className="h-1.5 bg-gray-800 rounded-full overflow-hidden">
            <motion.div
              className="h-full rounded-full bg-gradient-to-r from-[#1D4ED8] to-[#60A5FA]"
              animate={{ width: `${(currentQ / totalQ) * 100}%` }}
              transition={{ duration: 0.4 }}
            />
          </div>
          <div className="flex justify-between mt-0.5">
            <span className="text-gray-600 text-[9px]">0</span>
            <span className="text-gray-600 text-[9px]">{totalQ} questions</span>
          </div>
        </div>

        {/* Violations */}
        {violations > 0 && (
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="flex items-center gap-2 px-3 py-2 bg-red-950 border border-red-800 rounded-xl shrink-0">
            <AlertTriangle size={13} className="text-red-400" />
            <span className="text-red-300 text-[11px] font-bold">{violations} violation{violations > 1 ? 's' : ''}</span>
          </motion.div>
        )}

        <div className="flex-1" />

        {/* Proctor status */}
        <div className="flex items-center gap-1.5 px-3 py-1.5 bg-green-950/60 border border-green-800/50 rounded-xl shrink-0">
          <motion.div
            animate={{ opacity: [1, 0.3, 1] }}
            transition={{ repeat: Infinity, duration: 1.5 }}
            className="w-2 h-2 bg-green-400 rounded-full"
          />
          <Eye size={11} className="text-green-400" />
          <span className="text-green-300 text-[10px] font-bold hidden sm:inline">AI Proctor Active</span>
        </div>

        {/* Countdown */}
        <motion.div
          animate={isUrgent ? { scale: [1, 1.03, 1] } : {}}
          transition={{ repeat: Infinity, duration: 0.8 }}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl border shrink-0 ${isUrgent ? 'bg-red-950 border-red-700' : isWarning ? 'bg-amber-950/60 border-amber-700/50' : 'bg-gray-900 border-gray-700'}`}>
          <Clock size={14} className={isUrgent ? 'text-red-400' : isWarning ? 'text-amber-400' : 'text-gray-400'} />
          <span className={`font-mono font-bold text-lg tabular-nums ${isUrgent ? 'text-red-400' : isWarning ? 'text-amber-400' : 'text-white'}`}>
            {String(mins).padStart(2, '0')}:{String(secs).padStart(2, '0')}
          </span>
        </motion.div>

        {/* Submit */}
        <motion.button
          onClick={onSubmit}
          whileTap={{ scale: 0.96 }}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl font-bold text-sm text-white shrink-0 transition-all"
          style={{ background: 'linear-gradient(135deg, #DC2626, #B91C1C)', boxShadow: '0 0 20px rgba(220,38,38,0.3)' }}>
          <Send size={13} />
          <span className="hidden sm:inline">Submit Exam</span>
          <span className="sm:hidden">Submit</span>
        </motion.button>
      </div>
    </div>
  );
}

// ─── Question Navigator ───────────────────────────────────────────────────────
function QuestionNavigator({
  answers, flags, currentQId, onSelect, violations, elapsedLog,
}: {
  answers: AnswerMap;
  flags: FlagSet;
  currentQId: number;
  onSelect: (id: number) => void;
  violations: number;
  elapsedLog: ViolationEvent[];
}) {
  const [collapsed, setCollapsed] = useState(false);

  const answeredCount = Object.keys(answers).length;
  const flaggedCount = flags.size;

  return (
    <aside className={`fixed left-0 top-[61px] bottom-0 z-30 flex flex-col bg-gray-950 border-r border-gray-800 transition-all duration-300 ${collapsed ? 'w-14' : 'w-56'}`}>
      {/* Collapse toggle */}
      <button
        onClick={() => setCollapsed(c => !c)}
        className="absolute -right-3 top-6 w-6 h-6 bg-gray-800 border border-gray-700 rounded-full flex items-center justify-center text-gray-400 hover:text-white hover:bg-gray-700 transition-all z-10">
        {collapsed ? <ChevronRight size={12} /> : <ChevronLeft size={12} />}
      </button>

      {!collapsed && (
        <div className="flex flex-col h-full overflow-hidden">
          {/* Stats */}
          <div className="px-4 py-4 border-b border-gray-800">
            <p className="text-gray-400 text-[10px] font-bold uppercase tracking-widest mb-3">Exam Progress</p>
            <div className="grid grid-cols-3 gap-2 mb-3">
              {[
                { label: 'Answered', value: answeredCount, color: '#22C55E', bg: '#052E16' },
                { label: 'Remaining', value: QUESTIONS.length - answeredCount, color: '#6B7280', bg: '#111827' },
                { label: 'Flagged', value: flaggedCount, color: '#F59E0B', bg: '#1C1917' },
              ].map(s => (
                <div key={s.label} className="rounded-xl p-2 text-center" style={{ backgroundColor: s.bg }}>
                  <p className="font-bold text-sm" style={{ color: s.color }}>{s.value}</p>
                  <p className="text-gray-500 text-[9px] mt-0.5">{s.label}</p>
                </div>
              ))}
            </div>
            <div className="h-1.5 bg-gray-800 rounded-full overflow-hidden">
              <motion.div
                className="h-full rounded-full bg-gradient-to-r from-green-600 to-green-400"
                animate={{ width: `${(answeredCount / QUESTIONS.length) * 100}%` }}
                transition={{ duration: 0.3 }}
              />
            </div>
          </div>

          {/* Q grid by section */}
          <div className="flex-1 overflow-y-auto px-4 py-3 space-y-4">
            {SECTIONS.map(section => (
              <div key={section.id}>
                <div className="flex items-center gap-1.5 mb-2">
                  <span style={{ color: section.color }}>{section.icon}</span>
                  <p className="text-[10px] font-bold uppercase tracking-wide" style={{ color: section.color }}>
                    {section.jpLabel}
                  </p>
                </div>
                <div className="grid grid-cols-5 gap-1.5">
                  {section.qIds.map(qId => {
                    const answered = answers[qId] !== undefined;
                    const flagged = flags.has(qId);
                    const isCurrent = qId === currentQId;
                    return (
                      <motion.button
                        key={qId}
                        onClick={() => onSelect(qId)}
                        whileTap={{ scale: 0.9 }}
                        className={`w-full aspect-square rounded-lg text-[11px] font-bold transition-all relative ${isCurrent ? 'ring-2 ring-white ring-offset-1 ring-offset-gray-950' : ''} ${answered ? 'bg-green-800 text-green-200' : 'bg-gray-800 text-gray-400 hover:bg-gray-700'}`}>
                        {qId}
                        {flagged && (
                          <span className="absolute -top-0.5 -right-0.5 w-2 h-2 bg-amber-400 rounded-full" />
                        )}
                      </motion.button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>

          {/* Legend */}
          <div className="px-4 py-3 border-t border-gray-800 space-y-2">
            {[
              { color: '#15803D', bg: '#14532D', label: 'Answered' },
              { color: '#6B7280', bg: '#1F2937', label: 'Unanswered' },
              { color: '#F59E0B', bg: 'transparent', label: '• Flagged' },
            ].map(l => (
              <div key={l.label} className="flex items-center gap-2">
                <div className="w-4 h-4 rounded" style={{ backgroundColor: l.bg, border: `1px solid ${l.color}` }} />
                <span className="text-gray-500 text-[10px]">{l.label}</span>
              </div>
            ))}
          </div>

          {/* Violation log */}
          {elapsedLog.length > 0 && (
            <div className="px-4 py-3 border-t border-gray-800 max-h-32 overflow-y-auto">
              <p className="text-gray-500 text-[9px] font-bold uppercase mb-2">Proctor Log</p>
              {elapsedLog.map(e => (
                <div key={e.id} className="flex items-start gap-1.5 mb-1.5">
                  <AlertTriangle size={9} className={e.severity === 'critical' ? 'text-red-400 mt-0.5 shrink-0' : 'text-amber-400 mt-0.5 shrink-0'} />
                  <div>
                    <p className="text-gray-500 text-[9px]">{e.time}</p>
                    <p className="text-gray-400 text-[9px]">{e.message}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Collapsed state */}
      {collapsed && (
        <div className="flex flex-col items-center gap-2 py-4">
          {QUESTIONS.map(q => {
            const answered = answers[q.id] !== undefined;
            const flagged = flags.has(q.id);
            const isCurrent = q.id === currentQId;
            return (
              <button key={q.id} onClick={() => onSelect(q.id)}
                className={`w-8 h-6 rounded text-[9px] font-bold relative transition-all ${isCurrent ? 'ring-1 ring-white' : ''} ${answered ? 'bg-green-800 text-green-300' : 'bg-gray-800 text-gray-500'}`}>
                {q.id}
                {flagged && <span className="absolute -top-0.5 -right-0.5 w-1.5 h-1.5 bg-amber-400 rounded-full" />}
              </button>
            );
          })}
        </div>
      )}
    </aside>
  );
}

// ─── Warning Modal ────────────────────────────────────────────────────────────
function WarningModal({
  strikesLeft, totalStrikes, onReturn, violationType,
}: {
  strikesLeft: number;
  totalStrikes: number;
  onReturn: () => void;
  violationType: string;
}) {
  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-[100] flex items-center justify-center"
        style={{ backgroundColor: 'rgba(0,0,0,0.85)', backdropFilter: 'blur(8px)' }}
      >
        {/* Flashing red border on screen edge */}
        <motion.div
          animate={{ opacity: [0, 1, 0, 1, 0, 1, 0] }}
          transition={{ duration: 1.2, ease: 'linear' }}
          className="fixed inset-0 pointer-events-none border-4 border-red-500 z-[99]"
        />

        <motion.div
          initial={{ scale: 0.85, y: 30, opacity: 0 }}
          animate={{ scale: 1, y: 0, opacity: 1 }}
          exit={{ scale: 0.9, y: 20, opacity: 0 }}
          transition={{ type: 'spring', stiffness: 400, damping: 28 }}
          className="relative w-full max-w-md mx-4"
        >
          <div className="bg-gray-950 border-2 border-red-700 rounded-3xl overflow-hidden shadow-2xl"
            style={{ boxShadow: '0 0 60px rgba(220,38,38,0.4)' }}>

            {/* Red top band */}
            <div className="bg-gradient-to-r from-red-800 via-red-600 to-red-800 px-6 py-4 flex items-center gap-3">
              <motion.div
                animate={{ rotate: [0, -8, 8, -8, 0] }}
                transition={{ repeat: Infinity, duration: 0.6 }}
              >
                <AlertTriangle size={28} className="text-yellow-300" fill="#FCD34D" />
              </motion.div>
              <div>
                <p className="text-white font-bold text-lg leading-tight">Proctoring Violation</p>
                <p className="text-red-200 text-xs">AI Proctor has flagged suspicious activity</p>
              </div>
            </div>

            {/* Body */}
            <div className="px-6 py-6">
              {/* Detection type */}
              <div className="flex items-center gap-3 p-4 bg-red-950/50 border border-red-800/50 rounded-2xl mb-5">
                <div className="w-10 h-10 bg-red-900 rounded-xl flex items-center justify-center shrink-0">
                  <Eye size={18} className="text-red-300" />
                </div>
                <div>
                  <p className="text-red-300 text-xs font-bold uppercase tracking-wide mb-0.5">Violation Detected</p>
                  <p className="text-white font-semibold text-sm">{violationType}</p>
                </div>
              </div>

              {/* Message */}
              <p className="text-gray-200 text-sm leading-relaxed text-center mb-5">
                Our AI proctor has detected suspicious activity during your exam. This incident has been recorded and may be reviewed by exam administrators.
              </p>

              {/* Strikes */}
              <div className="bg-gray-900 border border-gray-700 rounded-2xl p-4 mb-6">
                <div className="flex items-center justify-between mb-3">
                  <p className="text-gray-400 text-xs font-bold uppercase">Remaining Strikes</p>
                  <p className="text-white font-bold">{strikesLeft} / {totalStrikes}</p>
                </div>
                <div className="flex gap-2">
                  {Array.from({ length: totalStrikes }, (_, i) => (
                    <motion.div
                      key={i}
                      initial={{ scale: 0.8 }}
                      animate={{ scale: 1 }}
                      className={`flex-1 h-3 rounded-full ${i < strikesLeft ? 'bg-amber-500' : 'bg-red-600'}`}
                    />
                  ))}
                </div>
                {strikesLeft <= 1 && (
                  <p className="text-red-400 text-[11px] font-bold mt-2 text-center">
                    ⚠️ One more violation will disqualify you from this exam!
                  </p>
                )}
              </div>

              {/* Rules reminder */}
              <div className="bg-gray-900/50 rounded-xl px-4 py-3 mb-5 space-y-1.5 text-[11px] text-gray-400">
                <p className="font-bold text-gray-300 mb-2">Exam Rules Reminder:</p>
                {[
                  'Do not switch tabs or minimize the browser',
                  'Keep your face visible to the camera at all times',
                  'No other persons in the camera frame',
                  'No mobile phones or external devices',
                ].map((rule, i) => (
                  <div key={i} className="flex items-start gap-2">
                    <span className="text-red-500 shrink-0 mt-0.5">•</span>
                    <span>{rule}</span>
                  </div>
                ))}
              </div>

              {/* Return button */}
              <motion.button
                onClick={onReturn}
                whileTap={{ scale: 0.97 }}
                whileHover={{ scale: 1.01 }}
                className="w-full py-4 rounded-2xl font-bold text-white text-base transition-all"
                style={{ background: 'linear-gradient(135deg, #1D4ED8, #4F46E5)', boxShadow: '0 4px 20px rgba(29,78,216,0.4)' }}
              >
                Return to Exam
              </motion.button>

              <p className="text-gray-600 text-[10px] text-center mt-3">
                This session is being recorded. By continuing, you agree to exam proctoring terms.
              </p>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}

// ─── Submit Confirmation Modal ─────────────────────────────────────────────────
function SubmitModal({
  answers, onConfirm, onCancel, timeLeft,
}: {
  answers: AnswerMap;
  onConfirm: () => void;
  onCancel: () => void;
  timeLeft: number;
}) {
  const answered = Object.keys(answers).length;
  const unanswered = QUESTIONS.length - answered;
  const mins = Math.floor(timeLeft / 60);
  const secs = timeLeft % 60;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[90] flex items-center justify-center"
      style={{ backgroundColor: 'rgba(0,0,0,0.8)', backdropFilter: 'blur(6px)' }}
    >
      <motion.div
        initial={{ scale: 0.9, y: 20, opacity: 0 }}
        animate={{ scale: 1, y: 0, opacity: 1 }}
        exit={{ scale: 0.9, opacity: 0 }}
        className="w-full max-w-md mx-4 bg-gray-950 border border-gray-700 rounded-3xl overflow-hidden shadow-2xl"
      >
        <div className="px-6 py-5 border-b border-gray-800">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-blue-900 rounded-2xl flex items-center justify-center">
              <Send size={18} className="text-blue-300" />
            </div>
            <div>
              <p className="text-white font-bold text-base">Submit Exam?</p>
              <p className="text-gray-400 text-xs">This action cannot be undone</p>
            </div>
            <button onClick={onCancel} className="ml-auto w-8 h-8 bg-gray-800 rounded-xl flex items-center justify-center hover:bg-gray-700 transition-colors">
              <X size={14} className="text-gray-400" />
            </button>
          </div>
        </div>

        <div className="px-6 py-5">
          {/* Summary */}
          <div className="grid grid-cols-3 gap-3 mb-5">
            {[
              { label: 'Answered', value: answered, color: '#22C55E', bg: '#052E16' },
              { label: 'Unanswered', value: unanswered, color: unanswered > 0 ? '#EF4444' : '#22C55E', bg: unanswered > 0 ? '#1C0B0B' : '#052E16' },
              { label: 'Time Left', value: `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`, color: '#60A5FA', bg: '#0C1A3D' },
            ].map(s => (
              <div key={s.label} className="rounded-2xl p-3 text-center" style={{ backgroundColor: s.bg }}>
                <p className="font-bold text-xl" style={{ color: s.color }}>{s.value}</p>
                <p className="text-gray-500 text-[10px] mt-0.5">{s.label}</p>
              </div>
            ))}
          </div>

          {unanswered > 0 && (
            <div className="flex items-start gap-2.5 p-3.5 bg-amber-950/40 border border-amber-800/50 rounded-xl mb-5">
              <AlertCircle size={14} className="text-amber-400 shrink-0 mt-0.5" />
              <p className="text-amber-300 text-xs">
                You have <strong>{unanswered} unanswered question{unanswered > 1 ? 's' : ''}</strong>. Unanswered questions will be marked as incorrect.
              </p>
            </div>
          )}

          {/* Section breakdown */}
          <div className="space-y-2 mb-5">
            {SECTIONS.map(sec => {
              const secAnswered = sec.qIds.filter(id => answers[id] !== undefined).length;
              return (
                <div key={sec.id} className="flex items-center gap-3 py-2 px-3 bg-gray-900 rounded-xl">
                  <span style={{ color: sec.color }}>{sec.icon}</span>
                  <span className="text-gray-300 text-xs flex-1">{sec.jpLabel}</span>
                  <span className="text-xs font-bold" style={{ color: sec.color }}>{secAnswered}/{sec.qIds.length}</span>
                </div>
              );
            })}
          </div>

          <div className="flex gap-3">
            <button onClick={onCancel}
              className="flex-1 py-3.5 rounded-2xl font-bold text-sm text-gray-300 bg-gray-800 hover:bg-gray-700 transition-colors border border-gray-700">
              Continue Exam
            </button>
            <motion.button onClick={onConfirm} whileTap={{ scale: 0.97 }}
              className="flex-1 py-3.5 rounded-2xl font-bold text-sm text-white transition-all"
              style={{ background: 'linear-gradient(135deg, #DC2626, #B91C1C)', boxShadow: '0 4px 16px rgba(220,38,38,0.3)' }}>
              Submit Now
            </motion.button>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}

// ─── Result Screen ─────────────────────────────────────────────────────────────
function ResultScreen({
  answers, violations, timeUsed, onRetry,
}: {
  answers: AnswerMap;
  violations: number;
  timeUsed: number;
  onRetry: () => void;
}) {
  const navigate = useNavigate();
  const correct = QUESTIONS.filter(q => answers[q.id] === q.correct).length;
  const total = QUESTIONS.length;
  const pct = Math.round((correct / total) * 100);
  const passed = pct >= 60;
  const timeTakenMins = Math.floor((TOTAL_SECONDS - timeUsed) / 60);
  const timeTakenSecs = (TOTAL_SECONDS - timeUsed) % 60;

  const sectionResults = SECTIONS.map(sec => {
    const qs = QUESTIONS.filter(q => sec.qIds.includes(q.id));
    const c = qs.filter(q => answers[q.id] === q.correct).length;
    return { ...sec, correct: c, total: qs.length, pct: Math.round((c / qs.length) * 100) };
  });

  return (
    <div className="min-h-screen bg-gray-950 flex flex-col items-center justify-center p-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center mb-8"
      >
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: 'spring', stiffness: 300, damping: 20, delay: 0.2 }}
          className={`w-24 h-24 rounded-3xl mx-auto mb-4 flex items-center justify-center ${passed ? 'bg-green-900' : 'bg-red-900'}`}
          style={{ boxShadow: passed ? '0 0 40px rgba(34,197,94,0.3)' : '0 0 40px rgba(220,38,38,0.3)' }}
        >
          {passed
            ? <Award size={44} className="text-green-300" />
            : <X size={44} className="text-red-300" />}
        </motion.div>
        <h1 className="text-white font-bold text-3xl mb-1">{passed ? '合格！' : '不合格'}</h1>
        <p className="text-gray-400 text-sm">{passed ? 'Congratulations! You passed the JLPT N3 Mock Test.' : 'Keep practicing! You need 60% to pass.'}</p>
      </motion.div>

      {/* Score card */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="w-full max-w-lg bg-gray-900 border border-gray-700 rounded-3xl p-6 mb-6"
      >
        {/* Big score */}
        <div className="flex items-center justify-center gap-6 mb-6 pb-6 border-b border-gray-800">
          <div className="text-center">
            <p className="font-bold text-5xl" style={{ color: passed ? '#22C55E' : '#EF4444' }}>
              {pct}<span className="text-2xl">%</span>
            </p>
            <p className="text-gray-400 text-sm mt-1">Overall Score</p>
          </div>
          <div className="h-16 w-px bg-gray-700" />
          <div className="text-center">
            <p className="text-white font-bold text-3xl">{correct}<span className="text-gray-500 text-xl">/{total}</span></p>
            <p className="text-gray-400 text-sm mt-1">Correct Answers</p>
          </div>
          <div className="h-16 w-px bg-gray-700" />
          <div className="text-center">
            <p className="text-amber-400 font-bold text-3xl">{timeTakenMins}<span className="text-amber-600 text-xl">m {timeTakenSecs}s</span></p>
            <p className="text-gray-400 text-sm mt-1">Time Used</p>
          </div>
        </div>

        {/* Section breakdown */}
        <div className="space-y-3">
          {sectionResults.map((sec, i) => (
            <motion.div
              key={sec.id}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.4 + i * 0.1 }}
              className="flex items-center gap-4"
            >
              <div className="flex items-center gap-2 w-40 shrink-0">
                <span style={{ color: sec.color }}>{sec.icon}</span>
                <p className="text-gray-300 text-xs font-semibold truncate">{sec.jpLabel}</p>
              </div>
              <div className="flex-1 h-2.5 bg-gray-800 rounded-full overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${sec.pct}%` }}
                  transition={{ duration: 0.8, delay: 0.5 + i * 0.1 }}
                  className="h-full rounded-full"
                  style={{ backgroundColor: sec.color }}
                />
              </div>
              <span className="text-xs font-bold w-16 text-right" style={{ color: sec.color }}>
                {sec.correct}/{sec.total} ({sec.pct}%)
              </span>
            </motion.div>
          ))}
        </div>

        {/* Violations */}
        {violations > 0 && (
          <div className="mt-4 pt-4 border-t border-gray-800 flex items-center gap-3 p-3 bg-red-950/30 border border-red-800/30 rounded-xl">
            <AlertTriangle size={16} className="text-red-400 shrink-0" />
            <p className="text-red-300 text-xs">
              <strong>{violations} proctoring violation{violations > 1 ? 's' : ''}</strong> recorded during this session. This has been noted in your exam report.
            </p>
          </div>
        )}
      </motion.div>

      {/* Actions */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.7 }}
        className="flex gap-3"
      >
        <button onClick={() => navigate('/')}
          className="flex items-center gap-2 px-6 py-3.5 rounded-2xl font-bold text-sm text-gray-300 bg-gray-800 hover:bg-gray-700 border border-gray-700 transition-colors">
          <ChevronLeft size={15} /> Dashboard
        </button>
        <motion.button onClick={onRetry} whileTap={{ scale: 0.97 }}
          className="flex items-center gap-2 px-6 py-3.5 rounded-2xl font-bold text-sm text-white transition-all"
          style={{ background: 'linear-gradient(135deg, #1D4ED8, #4F46E5)', boxShadow: '0 4px 16px rgba(29,78,216,0.25)' }}>
          <RotateCcw size={15} /> Retry Exam
        </motion.button>
      </motion.div>
    </div>
  );
}

// ─── Audio Track Visualizer (simulated) ──────────────────────────────────────
function AudioVisualizer({ playing }: { playing: boolean }) {
  const bars = 12;
  return (
    <div className="flex items-center gap-0.5 h-5">
      {Array.from({ length: bars }, (_, i) => (
        <motion.div
          key={i}
          className="w-1 rounded-full bg-green-400"
          animate={playing ? {
            height: [`${8 + Math.sin(i) * 4}px`, `${14 + Math.cos(i * 0.8) * 8}px`, `${8 + Math.sin(i) * 4}px`],
          } : { height: '4px' }}
          transition={{ repeat: Infinity, duration: 0.6 + i * 0.05, ease: 'easeInOut', delay: i * 0.04 }}
        />
      ))}
    </div>
  );
}

// ─── Question Card ────────────────────────────────────────────────────────────
function QuestionCard({
  question, passage, answers, flags, onAnswer, onFlag,
}: {
  question: Question;
  passage?: Passage;
  answers: AnswerMap;
  flags: FlagSet;
  onAnswer: (qId: number, optIdx: number) => void;
  onFlag: (qId: number) => void;
}) {
  const [audioPlaying, setAudioPlaying] = useState(false);
  const chosen = answers[question.id];
  const isFlagged = flags.has(question.id);
  const section = SECTIONS.find(s => s.id === question.section)!;

  useEffect(() => {
    setAudioPlaying(false);
  }, [question.id]);

  return (
    <div className="h-full flex flex-col overflow-hidden">
      {/* Q header */}
      <div className="px-6 py-4 border-b border-gray-800 flex items-center gap-3 shrink-0">
        <div className="w-9 h-9 rounded-2xl flex items-center justify-center font-bold text-sm"
          style={{ backgroundColor: `${section.color}22`, color: section.color }}>
          {question.id}
        </div>
        <div className="flex items-center gap-2">
          <span className="text-[11px] font-bold px-2.5 py-1 rounded-lg border"
            style={{ color: section.color, backgroundColor: `${section.color}15`, borderColor: `${section.color}30` }}>
            {section.label}
          </span>
          <span className="text-gray-600 text-[10px]">{question.points} pts</span>
        </div>
        <div className="ml-auto flex items-center gap-2">
          <motion.button
            onClick={() => onFlag(question.id)}
            whileTap={{ scale: 0.9 }}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-[11px] font-bold border transition-all ${isFlagged ? 'bg-amber-950/60 border-amber-700 text-amber-300' : 'bg-gray-800 border-gray-700 text-gray-400 hover:text-amber-300 hover:border-amber-700/50'}`}>
            <Flag size={11} fill={isFlagged ? '#FCD34D' : 'none'} />
            {isFlagged ? 'Flagged' : 'Flag'}
          </motion.button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto">
        {/* Passage (if reading) */}
        {passage && (
          <div className="mx-6 mt-5 bg-gray-900 border border-gray-700 rounded-2xl overflow-hidden">
            <div className="flex items-center gap-2.5 px-4 py-3 border-b border-gray-700 bg-gray-900/80">
              <FileText size={13} style={{ color: section.color }} />
              <p className="text-xs font-bold" style={{ color: section.color }}>
                文章 — {passage.title}
              </p>
              <span className="ml-auto text-gray-600 text-[10px]">Reference passage</span>
            </div>
            <div className="px-5 py-4 max-h-52 overflow-y-auto">
              <p className="text-gray-300 text-sm leading-loose whitespace-pre-line"
                style={{ fontFamily: "'Noto Sans JP', sans-serif" }}>
                {passage.content}
              </p>
            </div>
          </div>
        )}

        {/* Audio (if listening) */}
        {question.section === 'listening' && question.audioDesc && (
          <div className="mx-6 mt-5 bg-gray-900 border border-green-900/60 rounded-2xl p-4">
            <div className="flex items-center gap-3">
              <motion.button
                onClick={() => setAudioPlaying(p => !p)}
                whileTap={{ scale: 0.93 }}
                className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 transition-all ${audioPlaying ? 'bg-green-700' : 'bg-green-900 hover:bg-green-800'}`}>
                {audioPlaying
                  ? <motion.div animate={{ opacity: [1, 0.5, 1] }} transition={{ repeat: Infinity, duration: 0.8 }}>
                    <Radio size={18} className="text-green-300" />
                  </motion.div>
                  : <Volume2 size={18} className="text-green-400" />}
              </motion.button>
              <div className="flex-1">
                <p className="text-green-300 text-xs font-bold mb-1">{question.audioDesc}</p>
                <AudioVisualizer playing={audioPlaying} />
              </div>
              <span className="text-gray-600 text-[10px]">Simulated</span>
            </div>
            <p className="text-green-900 text-[10px] mt-2">
              ※ In the actual exam, audio will play automatically once.
            </p>
          </div>
        )}

        {/* Question text */}
        <div className="mx-6 mt-5 bg-gray-900 border border-gray-700 rounded-2xl p-5">
          <p className="text-white leading-loose whitespace-pre-line text-[15px]"
            style={{ fontFamily: "'Noto Sans JP', sans-serif" }}>
            {question.jpText}
          </p>
          {question.enText && (
            <p className="text-gray-500 text-xs mt-2 leading-relaxed italic border-t border-gray-800 pt-2">
              {question.enText}
            </p>
          )}
        </div>

        {/* Options */}
        <div className="mx-6 mt-4 mb-6 space-y-2.5">
          {question.options.map((opt, i) => {
            const isChosen = chosen === i;
            return (
              <motion.button
                key={i}
                onClick={() => onAnswer(question.id, i)}
                whileTap={{ scale: 0.99 }}
                className={`w-full text-left flex items-center gap-4 px-5 py-4 rounded-2xl border-2 transition-all ${isChosen ? 'border-[#1D4ED8] bg-[#1D4ED8]/10' : 'border-gray-700 bg-gray-900 hover:border-gray-600 hover:bg-gray-800/60'}`}
              >
                <div className={`w-8 h-8 rounded-xl flex items-center justify-center text-sm font-bold shrink-0 transition-all ${isChosen ? 'bg-[#1D4ED8] text-white' : 'bg-gray-800 text-gray-400 border border-gray-700'}`}>
                  {opt.label}
                </div>
                <span className={`flex-1 text-sm ${isChosen ? 'text-white font-semibold' : 'text-gray-300'}`}
                  style={{ fontFamily: "'Noto Sans JP', sans-serif" }}>
                  {opt.text}
                </span>
                {isChosen && (
                  <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 400 }}>
                    <CheckCircle2 size={18} className="text-[#60A5FA] shrink-0" />
                  </motion.div>
                )}
              </motion.button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

// ─── Floating Webcam Overlay ──────────────────────────────────────────────────
function WebcamOverlay({
  violations, camEnabled, onToggleCam,
}: {
  violations: number;
  camEnabled: boolean;
  onToggleCam: () => void;
}) {
  const [minimized, setMinimized] = useState(false);
  const [proctorEvents, setProctorEvents] = useState<string[]>([
    'Face detected ✓',
    'Gaze on screen ✓',
  ]);

  // Occasionally add reassurance messages
  useEffect(() => {
    const msgs = [
      'Lighting OK ✓', 'No phone detected ✓', 'Single face ✓',
      'Eye tracking OK ✓', 'Environment clear ✓',
    ];
    let idx = 0;
    const t = setInterval(() => {
      setProctorEvents(prev => {
        const next = [...prev, msgs[idx % msgs.length]].slice(-3);
        idx++;
        return next;
      });
    }, 5000);
    return () => clearInterval(t);
  }, []);

  return (
    <motion.div
      drag
      dragMomentum={false}
      initial={{ opacity: 0, scale: 0.8, x: 0, y: 0 }}
      animate={{ opacity: 1, scale: 1 }}
      className="fixed bottom-5 right-5 z-50 cursor-grab active:cursor-grabbing"
      style={{ touchAction: 'none' }}
    >
      <div className={`bg-gray-950 border-2 rounded-2xl overflow-hidden shadow-2xl transition-all ${violations > 0 ? 'border-red-700' : 'border-gray-700'}`}
        style={{ width: minimized ? '120px' : '188px' }}>

        {/* Header */}
        <div className={`flex items-center gap-2 px-2.5 py-2 ${violations > 0 ? 'bg-red-950/60' : 'bg-gray-900'} border-b ${violations > 0 ? 'border-red-800/50' : 'border-gray-800'}`}>
          <motion.div
            animate={{ opacity: [1, 0.3, 1] }}
            transition={{ repeat: Infinity, duration: violations > 0 ? 0.5 : 2 }}
            className={`w-2 h-2 rounded-full shrink-0 ${violations > 0 ? 'bg-red-500' : 'bg-green-400'}`}
          />
          {!minimized && (
            <span className={`text-[9px] font-bold truncate flex-1 ${violations > 0 ? 'text-red-300' : 'text-green-300'}`}>
              {violations > 0 ? `⚠ ${violations} VIOLATION${violations > 1 ? 'S' : ''}` : 'AI Proctor Active'}
            </span>
          )}
          <div className="flex items-center gap-1 shrink-0">
            <button onClick={onToggleCam} className="w-5 h-5 rounded bg-gray-800 hover:bg-gray-700 flex items-center justify-center transition-colors">
              {camEnabled ? <Camera size={10} className="text-gray-400" /> : <CameraOff size={10} className="text-red-400" />}
            </button>
            <button onClick={() => setMinimized(m => !m)} className="w-5 h-5 rounded bg-gray-800 hover:bg-gray-700 flex items-center justify-center transition-colors">
              {minimized ? <Maximize size={10} className="text-gray-400" /> : <Minimize size={10} className="text-gray-400" />}
            </button>
          </div>
        </div>

        {/* Webcam feed */}
        {!minimized && (
          <>
            <div className="relative" style={{ height: '90px' }}>
              {camEnabled ? (
                <WebcamCanvas />
              ) : (
                <div className="w-full h-full bg-gray-900 flex flex-col items-center justify-center gap-1">
                  <CameraOff size={18} className="text-gray-600" />
                  <p className="text-gray-600 text-[9px] font-bold">Camera Off</p>
                  <p className="text-red-500 text-[9px]">Violation risk!</p>
                </div>
              )}
              {/* Shield badge */}
              <div className="absolute bottom-1 left-1 bg-gray-950/80 rounded-lg px-1.5 py-0.5 flex items-center gap-1">
                <Shield size={9} className="text-green-400" />
                <span className="text-[8px] text-green-300 font-bold">PROCTORED</span>
              </div>
            </div>

            {/* Proctor status feed */}
            <div className="px-2.5 py-2 bg-gray-950 space-y-0.5">
              <AnimatePresence mode="popLayout">
                {proctorEvents.map((e, i) => (
                  <motion.div
                    key={`${e}-${i}`}
                    initial={{ opacity: 0, y: -6 }}
                    animate={{ opacity: 1 - i * 0.3, y: 0 }}
                    exit={{ opacity: 0, height: 0 }}
                    className="flex items-center gap-1"
                  >
                    <span className="text-[8px] text-gray-500">›</span>
                    <span className="text-[8px] text-gray-400 truncate">{e}</span>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          </>
        )}
      </div>
    </motion.div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// MAIN COMPONENT
// ═══════════════════════════════════════════════════════════════════════════════
const MAX_STRIKES = 3;

export function ProctoredExam() {
  const navigate = useNavigate();
  const [examSessionId, setExamSessionId] = useState('local-demo-session');
  const [answers, setAnswers] = useState<AnswerMap>({});
  const [flags, setFlags] = useState<FlagSet>(new Set());
  const [currentQId, setCurrentQId] = useState(1);
  const [timeLeft, setTimeLeft] = useState(TOTAL_SECONDS);
  const [showWarning, setShowWarning] = useState(false);
  const [showSubmit, setShowSubmit] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [strikes, setStrikes] = useState(MAX_STRIKES);
  const [violations, setViolations] = useState(0);
  const [violationEvents, setViolationEvents] = useState<ViolationEvent[]>([]);
  const [currentViolationType, setCurrentViolationType] = useState('Tab switching detected');
  const [camEnabled, setCamEnabled] = useState(true);
  const [examStarted, setExamStarted] = useState(false);
  const [showIntro, setShowIntro] = useState(true);

  const eventIdRef = useRef(0);

  const currentQ = QUESTIONS.find(q => q.id === currentQId)!;
  const currentSection = SECTIONS.find(s => s.qIds.includes(currentQId))!;
  const currentPassage = currentQ.passageId ? PASSAGES.find(p => p.id === currentQ.passageId) : undefined;

  // ── Countdown timer ──────────────────────────────────────────────────────────
  useEffect(() => {
    if (!examStarted || submitted || timeLeft <= 0) return;
    const t = setInterval(() => setTimeLeft(p => p - 1), 1000);
    return () => clearInterval(t);
  }, [examStarted, submitted, timeLeft]);

  useEffect(() => {
    if (timeLeft === 0 && !submitted) handleConfirmSubmit();
  }, [timeLeft]);

  // ── Tab visibility / focus detection ─────────────────────────────────────────
  const triggerViolation = useCallback((type: string, message: string, severity: 'warning' | 'critical' = 'warning') => {
    if (submitted || !examStarted) return;
    const now = new Date();
    const timeStr = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}:${String(now.getSeconds()).padStart(2, '0')}`;
    eventIdRef.current += 1;
    const event: ViolationEvent = { id: eventIdRef.current, time: timeStr, type: 'tab_switch', message, severity };
    setViolationEvents(prev => [...prev, event]);
    setViolations(v => v + 1);
    setStrikes(s => Math.max(0, s - 1));
    setCurrentViolationType(type);
    setShowWarning(true);
  }, [submitted, examStarted]);

  useEffect(() => {
    if (!examStarted) return;
    const handleVisibility = () => {
      if (document.hidden) triggerViolation('Tab switching detected', 'User left the exam tab');
    };
    const handleBlur = () => triggerViolation('Window focus lost', 'Browser window lost focus');
    document.addEventListener('visibilitychange', handleVisibility);
    // Only listen to blur if no modal is open
    return () => {
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, [examStarted, triggerViolation]);

  // ── Demo: trigger warning after 8 seconds for showcase ──────────────────────
  useEffect(() => {
    if (!examStarted) return;
    const demoTimer = setTimeout(() => {
      if (!submitted) {
        triggerViolation('Tab switching detected', 'User switched to another tab or application', 'warning');
      }
    }, 8000);
    return () => clearTimeout(demoTimer);
  }, [examStarted]);

  // ── Navigation helpers ───────────────────────────────────────────────────────
  function goNext() {
    const currentIdx = QUESTIONS.findIndex(q => q.id === currentQId);
    if (currentIdx < QUESTIONS.length - 1) setCurrentQId(QUESTIONS[currentIdx + 1].id);
  }

  function goPrev() {
    const currentIdx = QUESTIONS.findIndex(q => q.id === currentQId);
    if (currentIdx > 0) setCurrentQId(QUESTIONS[currentIdx - 1].id);
  }

  function handleAnswer(qId: number, optIdx: number) {
    setAnswers(prev => ({ ...prev, [qId]: optIdx }));
  }

  function handleFlag(qId: number) {
    setFlags(prev => {
      const n = new Set(prev);
      n.has(qId) ? n.delete(qId) : n.add(qId);
      return n;
    });
  }

  function handleConfirmSubmit() {
    void submitExamSession({
      examSessionId,
      answers,
      violations,
      timeLeft,
    });
    setShowSubmit(false);
    setSubmitted(true);
  }

  function handleRetry() {
    setAnswers({});
    setFlags(new Set());
    setCurrentQId(1);
    setTimeLeft(TOTAL_SECONDS);
    setSubmitted(false);
    setViolations(0);
    setStrikes(MAX_STRIKES);
    setViolationEvents([]);
    setShowIntro(true);
    setExamStarted(false);
  }

  const currentQIdx = QUESTIONS.findIndex(q => q.id === currentQId);

  // ── Intro / Rules screen ──────────────────────────────────────────────────────
  if (showIntro) {
    return (
      <div className="min-h-screen bg-gray-950 flex items-center justify-center p-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-lg"
        >
          {/* Header */}
          <div className="text-center mb-8">
            <div className="w-16 h-16 bg-gradient-to-br from-[#1D4ED8] to-[#7C3AED] rounded-3xl mx-auto mb-4 flex items-center justify-center shadow-lg"
              style={{ boxShadow: '0 0 30px rgba(29,78,216,0.3)' }}>
              <Shield size={30} className="text-white" />
            </div>
            <h1 className="text-white font-bold text-2xl mb-1">JLPT N3 Full Mock Test</h1>
            <p className="text-gray-400 text-sm">AI-Proctored Examination · 105 minutes</p>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-3 gap-3 mb-6">
            {[
              { label: 'Questions', value: '15', icon: <FileText size={16} />, color: '#1D4ED8' },
              { label: 'Duration', value: '105 min', icon: <Clock size={16} />, color: '#7C3AED' },
              { label: 'Pass Score', value: '60%', icon: <Award size={16} />, color: '#059669' },
            ].map(s => (
              <div key={s.label} className="bg-gray-900 border border-gray-700 rounded-2xl p-4 text-center">
                <div className="flex justify-center mb-2" style={{ color: s.color }}>{s.icon}</div>
                <p className="text-white font-bold text-lg">{s.value}</p>
                <p className="text-gray-500 text-[11px]">{s.label}</p>
              </div>
            ))}
          </div>

          {/* Sections */}
          <div className="bg-gray-900 border border-gray-700 rounded-2xl p-4 mb-5 space-y-3">
            <p className="text-gray-300 text-xs font-bold uppercase tracking-wide mb-3">Exam Sections</p>
            {SECTIONS.map(sec => (
              <div key={sec.id} className="flex items-center gap-3 py-2 px-3 bg-gray-800 rounded-xl">
                <span style={{ color: sec.color }}>{sec.icon}</span>
                <span className="text-gray-200 text-sm flex-1">{sec.label}</span>
                <span className="text-xs" style={{ color: sec.color }}>{sec.qIds.length} Q</span>
              </div>
            ))}
          </div>

          {/* Proctoring rules */}
          <div className="bg-amber-950/30 border border-amber-800/50 rounded-2xl p-4 mb-6">
            <div className="flex items-center gap-2 mb-3">
              <Eye size={14} className="text-amber-400" />
              <p className="text-amber-300 text-xs font-bold">AI Proctoring is ACTIVE</p>
            </div>
            <div className="space-y-2">
              {[
                'Do not switch browser tabs or minimize the window',
                'Keep your face visible in the webcam at all times',
                'No other persons should appear in the camera frame',
                'No mobile phones or unauthorized materials',
                `You have ${MAX_STRIKES} strikes. Exceeding them may void your exam`,
              ].map((rule, i) => (
                <div key={i} className="flex items-start gap-2">
                  <span className="text-amber-500 text-xs shrink-0 mt-0.5">{i + 1}.</span>
                  <span className="text-amber-200/80 text-xs">{rule}</span>
                </div>
              ))}
            </div>
          </div>

          <motion.button
            onClick={async () => {
              const session = await startExamSession();
              setExamSessionId(session.examSessionId);
              setShowIntro(false);
              setExamStarted(true);
            }}
            whileTap={{ scale: 0.97 }}
            whileHover={{ scale: 1.01 }}
            className="w-full py-4 rounded-2xl font-bold text-white text-base transition-all"
            style={{ background: 'linear-gradient(135deg, #1D4ED8, #4F46E5)', boxShadow: '0 4px 24px rgba(29,78,216,0.4)' }}
          >
            Start Exam — I Agree to Proctoring Terms
          </motion.button>

          <button onClick={() => navigate('/')} className="w-full mt-3 py-3 text-gray-500 text-sm hover:text-gray-400 transition-colors font-medium">
            ← Back to Dashboard
          </button>
        </motion.div>
      </div>
    );
  }

  // ── Result screen ─────────────────────────────────────────────────────────────
  if (submitted) {
    return <ResultScreen answers={answers} violations={violations} timeUsed={timeLeft} onRetry={handleRetry} />;
  }

  // ── Main exam UI ──────────────────────────────────────────────────────────────
  return (
    <div className="h-screen overflow-hidden bg-gray-950 text-white" style={{ fontFamily: "'Inter', 'Noto Sans JP', sans-serif" }}>
      {/* Top bar */}
      <TopBar
        timeLeft={timeLeft}
        onSubmit={() => setShowSubmit(true)}
        currentSection={currentQ.section}
        currentQ={currentQIdx + 1}
        totalQ={QUESTIONS.length}
        violations={violations}
      />

      {/* Left navigator (fixed) */}
      <QuestionNavigator
        answers={answers}
        flags={flags}
        currentQId={currentQId}
        onSelect={setCurrentQId}
        violations={violations}
        elapsedLog={violationEvents}
      />

      {/* Main content */}
      <main className="fixed top-[61px] bottom-0 right-0 flex flex-col overflow-hidden transition-all"
        style={{ left: '56px' }}
      >
        {/* Question area */}
        <AnimatePresence mode="wait">
          <motion.div
            key={currentQId}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.2 }}
            className="flex-1 overflow-hidden"
          >
            <QuestionCard
              question={currentQ}
              passage={currentPassage}
              answers={answers}
              flags={flags}
              onAnswer={handleAnswer}
              onFlag={handleFlag}
            />
          </motion.div>
        </AnimatePresence>

        {/* Bottom nav */}
        <div className="flex items-center gap-3 px-6 py-4 border-t border-gray-800 bg-gray-950 shrink-0">
          <button
            onClick={goPrev}
            disabled={currentQIdx === 0}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl font-semibold text-sm text-gray-300 bg-gray-800 border border-gray-700 disabled:opacity-40 hover:bg-gray-700 disabled:cursor-not-allowed transition-colors"
          >
            <ChevronLeft size={15} /> Previous
          </button>

          {/* Section jumpers */}
          <div className="flex items-center gap-2">
            {SECTIONS.map(sec => (
              <button key={sec.id} onClick={() => setCurrentQId(sec.qIds[0])}
                className={`px-3 py-2 rounded-xl text-[11px] font-bold border transition-all ${currentQ.section === sec.id ? 'border-current' : 'border-gray-700 text-gray-500 hover:border-gray-600'}`}
                style={currentQ.section === sec.id ? { backgroundColor: `${sec.color}15`, color: sec.color, borderColor: `${sec.color}50` } : {}}>
                {sec.jpLabel}
              </button>
            ))}
          </div>

          <div className="flex-1" />

          {/* Answered count */}
          <div className="text-gray-500 text-xs font-medium hidden md:block">
            <span className="text-green-400 font-bold">{Object.keys(answers).length}</span> / {QUESTIONS.length} answered
          </div>

          <button
            onClick={currentQIdx === QUESTIONS.length - 1 ? () => setShowSubmit(true) : goNext}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl font-bold text-sm text-white transition-all"
            style={{ background: currentQIdx === QUESTIONS.length - 1 ? 'linear-gradient(135deg, #DC2626, #B91C1C)' : 'linear-gradient(135deg, #1D4ED8, #4F46E5)' }}
          >
            {currentQIdx === QUESTIONS.length - 1 ? (
              <><Send size={14} /> Submit</>
            ) : (
              <>Next <ChevronRight size={15} /></>
            )}
          </button>
        </div>
      </main>

      {/* Floating webcam */}
      <WebcamOverlay
        violations={violations}
        camEnabled={camEnabled}
        onToggleCam={() => setCamEnabled(c => !c)}
      />

      {/* Warning Modal */}
      <AnimatePresence>
        {showWarning && (
          <WarningModal
            strikesLeft={strikes}
            totalStrikes={MAX_STRIKES}
            onReturn={() => setShowWarning(false)}
            violationType={currentViolationType}
          />
        )}
      </AnimatePresence>

      {/* Submit Modal */}
      <AnimatePresence>
        {showSubmit && (
          <SubmitModal
            answers={answers}
            onConfirm={handleConfirmSubmit}
            onCancel={() => setShowSubmit(false)}
            timeLeft={timeLeft}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
