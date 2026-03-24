import { useState, useRef, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router';
import {
  LayoutDashboard, Users, Globe, MessageSquare,
  Sparkles, Loader2, Save, CheckCircle2,
  ChevronRight, TrendingUp, BookOpen, TrendingDown,
  Link2, FileText, Plus, Trash2, X,
  Edit3, Eye, RefreshCw, AlertCircle, Database,
  BarChart2, Activity, Bell, Settings, LogOut,
  UserCheck, UserX, Search, Filter, MoreVertical,
  ArrowUpRight, ArrowDownRight, Copy, Check,
  ClipboardCheck, Flag, ThumbsUp, ThumbsDown,
  Youtube, ExternalLink, Download, Upload, Zap,
  Hash, ChevronDown, AlertTriangle, ShieldCheck,
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import {
  createAdminSystemKanji,
  deleteAdminSystemKanji,
  generateAdminLesson,
  getAdminData,
  getAdminSystemKanji,
  logoutCurrentSession,
  updateAdminSystemKanji,
} from '../services/mainScreensService';
import { isAuthApiError } from '../../services/apiClient';

// ─── Types ──────────────────────────────────────────────────────────────────
type AdminPage = 'overview' | 'users' | 'scraper' | 'community' | 'kanji';
type GenerateState = 'idle' | 'loading' | 'done';
type SourceType = 'youtube' | 'article' | 'wikipedia' | 'unknown';

interface VocabEntry {
  id: string;
  word: string;
  reading: string;
  meaning: string;
  level: string;
  example: string;
}

interface MCQOption {
  key: string;
  text: string;
}

interface MCQQuestion {
  id: string;
  text: string;
  options: MCQOption[];
  correct: string;
  explanation: string;
}

interface GeneratedLesson {
  title: string;
  source: string;
  sourceType: SourceType;
  language: string;
  level: string;
  topic: string;
  vocabulary: VocabEntry[];
  questions: MCQQuestion[];
  grammarPoints: string[];
}

interface AdminSystemKanji {
  id: number;
  char: string;
  hanViet: string;
  meaning: string;
  onyomi: string;
  kunyomi: string;
  strokes: number;
  jlpt: string;
  status: string;
  tags: string[];
  mnemonic: string;
  updatedAt: string;
}

// ─── Mock Data ───────────────────────────────────────────────────────────────
const RAW_TEXT = `東京（とうきょう）は、日本の首都であり、世界最大の都市圏の一つです。
Tokyo (東京) is the capital and the most populous city of Japan, and the most
populous metropolitan area in the world with over 37 million inhabitants.

The city has evolved dramatically from a small fishing village called Edo
(江戸) to a sprawling global metropolis. The Meiji Restoration in 1868
marked a historic turning point when Emperor Meiji relocated to Edo,
renaming it Tokyo — meaning "Eastern Capital" (東の京).

Today, Tokyo is celebrated for its extraordinary blend of cutting-edge
modernity and deep-rooted tradition. Futuristic districts like Shinjuku
(新宿) and Shibuya (渋谷) sit alongside the ancient temples and gardens
of Asakusa (浅草) and Ueno (上野).

■ Key Cultural Vocabulary:
・首都（しゅと）: capital city — 東京は日本の首都です。
・人口（じんこう）: population — 東京の人口は約1400万人です。
・伝統（でんとう）: tradition — 日本の伝統文化を守ることが大切です。
・近代化（きんだいか）: modernization — 明治時代に日本は近代化しました。
・歴史（れきし）: history — 江戸の歴史は400年以上あります。

[YouTube Transcript auto-extracted · 4:32 · 856 words]`;

const MOCK_LESSON: GeneratedLesson = {
  title: 'Tokyo — History & Culture',
  source: 'https://youtube.com/watch?v=dQw4w9WgXcQ',
  sourceType: 'youtube',
  language: 'Japanese',
  level: 'N3',
  topic: 'Culture & Society',
  vocabulary: [
    { id: 'v1', word: '首都', reading: 'しゅと', meaning: 'Capital city', level: 'N3', example: '東京は日本の首都です。' },
    { id: 'v2', word: '人口', reading: 'じんこう', meaning: 'Population', level: 'N3', example: '東京の人口は世界最大級です。' },
    { id: 'v3', word: '伝統', reading: 'でんとう', meaning: 'Tradition', level: 'N3', example: '日本の伝統文化を守りましょう。' },
    { id: 'v4', word: '近代化', reading: 'きんだいか', meaning: 'Modernization', level: 'N2', example: '明治時代に急速な近代化が進みました。' },
    { id: 'v5', word: '歴史', reading: 'れきし', meaning: 'History', level: 'N4', example: '江戸の歴史を学びましょう。' },
  ],
  questions: [
    {
      id: 'q1',
      text: '「首都」の意味はどれですか？',
      options: [
        { key: 'A', text: 'A large city' },
        { key: 'B', text: 'Capital city' },
        { key: 'C', text: 'A province' },
        { key: 'D', text: 'A village' },
      ],
      correct: 'B',
      explanation: '首都（しゅと）は国の政治的・行政的中心地を指します。',
    },
    {
      id: 'q2',
      text: 'What was the original name of Tokyo before 1868?',
      options: [
        { key: 'A', text: 'Osaka' },
        { key: 'B', text: 'Kyoto' },
        { key: 'C', text: 'Edo (江戸)' },
        { key: 'D', text: 'Nara' },
      ],
      correct: 'C',
      explanation: 'Tokyo was originally called Edo (江戸), a small fishing village that grew into a city.',
    },
    {
      id: 'q3',
      text: '「近代化」の読み方はどれですか？',
      options: [
        { key: 'A', text: 'きんたいか' },
        { key: 'B', text: 'きんだいか' },
        { key: 'C', text: 'ちかたいか' },
        { key: 'D', text: 'げんだいか' },
      ],
      correct: 'B',
      explanation: '近代化は「きんだいか」と読みます。modernization を意味します。',
    },
  ],
  grammarPoints: [
    '〜は〜の首都です (X is the capital of Y)',
    '〜に進みました (Progressed/advanced in ~)',
    '〜と呼ばれていました (Was called ~)',
  ],
};

const MOCK_USERS = [
  { id: 1, name: 'Sarah Kim', email: 'sarah@example.com', level: 'N3', xp: 4820, streak: 34, status: 'active', joined: '2025-09-12', avatar: 'SK', color: '#1D4ED8' },
  { id: 2, name: 'Takeshi Yamada', email: 'takeshi@example.com', level: 'N2', xp: 12300, streak: 87, status: 'active', joined: '2025-07-01', avatar: 'TY', color: '#7C3AED' },
  { id: 3, name: 'Liu Mei', email: 'liu.mei@example.com', level: 'HSK4', xp: 7640, streak: 12, status: 'active', joined: '2025-11-20', avatar: 'LM', color: '#059669' },
  { id: 4, name: 'James Park', email: 'j.park@example.com', level: 'N4', xp: 2100, streak: 0, status: 'inactive', joined: '2026-01-05', avatar: 'JP', color: '#D97706' },
  { id: 5, name: 'Amira Hassan', email: 'amira@example.com', level: 'N5', xp: 890, streak: 5, status: 'active', joined: '2026-02-18', avatar: 'AH', color: '#DC2626' },
  { id: 6, name: 'Carlos Reyes', email: 'creyes@example.com', level: 'HSK3', xp: 3450, streak: 21, status: 'suspended', joined: '2025-12-01', avatar: 'CR', color: '#6B7280' },
];

const COMMUNITY_CONTENT = [
  { id: 1, user: 'Takeshi Y.', type: 'Vocabulary Card', content: '曖昧（あいまい）= vague / ambiguous', lang: 'N2', votes: 24, flags: 0, status: 'pending', date: '2026-03-09' },
  { id: 2, user: 'Sarah K.', type: 'MCQ Question', content: '「機嫌」はどういう意味ですか？', lang: 'N3', votes: 18, flags: 1, status: 'pending', date: '2026-03-08' },
  { id: 3, user: 'Liu M.', type: 'Grammar Note', content: '〜にもかかわらず = despite / in spite of', lang: 'N2', votes: 31, flags: 0, status: 'approved', date: '2026-03-07' },
  { id: 4, user: 'Amira H.', type: 'Vocabulary Card', content: '親切（しんせつ）= kind / kindness', lang: 'N4', votes: 12, flags: 0, status: 'approved', date: '2026-03-06' },
  { id: 5, user: 'James P.', type: 'MCQ Question', content: 'Which reading is correct for 音楽?', lang: 'N5', votes: 7, flags: 3, status: 'flagged', date: '2026-03-05' },
];

const SYSTEM_KANJI_FALLBACK: AdminSystemKanji[] = [
  {
    id: 1,
    char: '食',
    hanViet: 'Thuc',
    meaning: 'Food / Eat',
    onyomi: 'ショク',
    kunyomi: 'たべる',
    strokes: 9,
    jlpt: 'N3',
    status: 'learning',
    tags: ['common', 'daily'],
    mnemonic: 'Remember by linking to eating and daily life.',
    updatedAt: '2026-03-22 10:00',
  },
  {
    id: 2,
    char: '会',
    hanViet: 'Hoi',
    meaning: 'Meet / Society',
    onyomi: 'カイ',
    kunyomi: 'あう',
    strokes: 6,
    jlpt: 'N4',
    status: 'new',
    tags: ['communication'],
    mnemonic: 'People gathering under a roof means meeting.',
    updatedAt: '2026-03-22 10:00',
  },
];

// ─── Sidebar ──────────────────────────────────────────────────────────────────
function AdminSidebar({ active, setActive, onLogout }: { active: AdminPage; setActive: (p: AdminPage) => void; onLogout: () => void }) {
  const NAV: { id: AdminPage; icon: React.ElementType; label: string; badge?: string | number }[] = [
    { id: 'overview', icon: LayoutDashboard, label: 'Dashboard Overview' },
    { id: 'users', icon: Users, label: 'Manage Users', badge: 6 },
    { id: 'kanji', icon: Hash, label: 'System Kanji', badge: 'CORE' },
    { id: 'scraper', icon: Globe, label: 'AI Web Scraper', badge: 'NEW' },
    { id: 'community', icon: MessageSquare, label: 'Community Content', badge: 2 },
  ];

  return (
    <aside className="w-[240px] shrink-0 flex flex-col bg-[#0F172A] text-white overflow-hidden" style={{ height: '100vh' }}>
      {/* Logo */}
      <div className="px-5 py-5 border-b border-white/10">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 bg-gradient-to-br from-[#1D4ED8] to-[#60A5FA] rounded-xl flex items-center justify-center shadow-lg">
            <span className="text-white text-base">🎓</span>
          </div>
          <div>
            <p className="text-white font-bold text-sm leading-tight">LinguaAI</p>
            <p className="text-slate-400 text-[10px]">Admin Console</p>
          </div>
        </div>
        <div className="flex items-center gap-1.5 mt-3 px-2 py-1 bg-green-500/10 border border-green-500/20 rounded-lg">
          <div className="w-1.5 h-1.5 bg-green-400 rounded-full animate-pulse" />
          <span className="text-green-400 text-[10px] font-semibold">All systems operational</span>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 overflow-y-auto p-3 space-y-1 pt-4">
        <p className="text-slate-500 text-[9px] font-bold uppercase tracking-widest px-3 mb-2">Navigation</p>
        {NAV.map(({ id, icon: Icon, label, badge }) => {
          const isActive = active === id;
          return (
            <button key={id} onClick={() => setActive(id)}
              className={`group w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all text-left ${isActive ? 'bg-[#1D4ED8] text-white shadow-lg shadow-blue-900/40' : 'text-slate-400 hover:text-white hover:bg-white/8'}`}>
              <Icon size={16} className="shrink-0" />
              <span className="flex-1">{label}</span>
              {badge && (
                <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded-full shrink-0 ${isActive ? 'bg-white/20 text-white' : typeof badge === 'string' ? 'bg-[#1D4ED8] text-white' : 'bg-red-500/80 text-white'}`}>
                  {badge}
                </span>
              )}
              {isActive && <ChevronRight size={12} className="shrink-0 opacity-60" />}
            </button>
          );
        })}

        <div className="pt-4 border-t border-white/10 mt-4">
          <p className="text-slate-500 text-[9px] font-bold uppercase tracking-widest px-3 mb-2">System</p>
          {[
            { icon: Settings, label: 'Settings' },
            { icon: Bell, label: 'Notifications' },
            { icon: Database, label: 'Database' },
          ].map(({ icon: Icon, label }) => (
            <button key={label} className="w-full flex items-center gap-3 px-3 py-2 rounded-xl text-slate-500 hover:text-slate-300 hover:bg-white/5 transition-all text-sm font-medium text-left">
              <Icon size={15} />
              {label}
            </button>
          ))}
        </div>
      </nav>

      {/* User footer */}
      <div className="p-4 border-t border-white/10">
        <div className="flex items-center gap-3 p-2.5 bg-white/5 rounded-xl">
          <div className="w-8 h-8 bg-gradient-to-br from-[#1D4ED8] to-[#60A5FA] rounded-full flex items-center justify-center shadow">
            <span className="text-white text-[11px] font-bold">AD</span>
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-white text-xs font-semibold truncate">Admin User</p>
            <p className="text-slate-400 text-[10px] truncate">admin@linguaai.io</p>
          </div>
          <button onClick={onLogout} className="w-6 h-6 flex items-center justify-center rounded-lg hover:bg-white/10 transition-colors">
            <LogOut size={13} className="text-slate-400" />
          </button>
        </div>
      </div>
    </aside>
  );
}

// ─── Stat Card ────────────────────────────────────────────────────────────────
function StatCard({ label, value, icon: Icon, color, change, positive = true }: {
  label: string; value: string; icon: React.ElementType; color: string; change: string; positive?: boolean;
}) {
  return (
    <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm hover:shadow-md transition-shadow">
      <div className="flex items-center justify-between mb-4">
        <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ backgroundColor: `${color}14` }}>
          <Icon size={18} style={{ color }} />
        </div>
        <div className={`flex items-center gap-1 text-xs font-bold ${positive ? 'text-green-600' : 'text-red-500'}`}>
          {positive ? <ArrowUpRight size={13} /> : <ArrowDownRight size={13} />}
          {change}
        </div>
      </div>
      <p className="text-gray-900 font-bold text-2xl leading-tight">{value}</p>
      <p className="text-gray-400 text-xs mt-1">{label}</p>
    </div>
  );
}

// ─── Overview Page ────────────────────────────────────────────────────────────
function OverviewPage() {
  const stats = [
    { label: 'Total Lessons', value: '1,284', icon: BookOpen, color: '#1D4ED8', change: '+12%', positive: true },
    { label: 'Active Users', value: '8,432', icon: Users, color: '#7C3AED', change: '+8.3%', positive: true },
    { label: 'Questions Generated', value: '24,581', icon: Hash, color: '#059669', change: '+23%', positive: true },
    { label: 'Scraped Sources', value: '342', icon: Globe, color: '#D97706', change: '+5%', positive: true },
    { label: 'Avg. Session', value: '24 min', icon: Activity, color: '#DC2626', change: '-2 min', positive: false },
    { label: 'Completion Rate', value: '71%', icon: BarChart2, color: '#0891B2', change: '+3%', positive: true },
    { label: 'Community Posts', value: '1,842', icon: MessageSquare, color: '#7C3AED', change: '+18%', positive: true },
    { label: 'AI Accuracy', value: '96.4%', icon: ShieldCheck, color: '#059669', change: '+0.4%', positive: true },
  ];

  const recentActivity = [
    { user: 'AI Scraper', action: 'Extracted 5 vocab from NHK Easy News', time: '2m ago', type: 'scrape', color: '#1D4ED8' },
    { user: 'Sarah K.', action: 'Completed JLPT N3 Mock Test — Score: 82%', time: '8m ago', type: 'test', color: '#059669' },
    { user: 'Community', action: '3 new vocabulary cards submitted for review', time: '15m ago', type: 'community', color: '#D97706' },
    { user: 'System', action: 'Database backup completed successfully', time: '1h ago', type: 'system', color: '#6B7280' },
    { user: 'Takeshi Y.', action: 'Achieved JLPT N2 level — promoted', time: '2h ago', type: 'milestone', color: '#7C3AED' },
    { user: 'AI Scraper', action: 'Generated 12 MCQ from Mainichi Shimbun article', time: '3h ago', type: 'scrape', color: '#1D4ED8' },
  ];

  return (
    <div className="flex-1 overflow-y-auto p-7">
      <div className="mb-6">
        <h2 className="text-gray-900 font-bold text-lg">Dashboard Overview</h2>
        <p className="text-gray-400 text-sm mt-0.5">Welcome back. Here's what's happening with LinguaAI.</p>
      </div>

      <div className="grid grid-cols-4 gap-4 mb-7">
        {stats.map(s => <StatCard key={s.label} {...s} />)}
      </div>

      <div className="grid grid-cols-3 gap-5">
        {/* Recent Activity */}
        <div className="col-span-2 bg-white border border-gray-100 rounded-2xl shadow-sm overflow-hidden">
          <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Activity size={16} className="text-gray-500" />
              <p className="text-gray-800 font-bold text-sm">Recent Activity</p>
            </div>
            <button className="text-[#1D4ED8] text-xs font-semibold hover:underline">View all</button>
          </div>
          <div className="divide-y divide-gray-50">
            {recentActivity.map((item, i) => (
              <div key={i} className="flex items-center gap-3 px-5 py-3.5 hover:bg-gray-50 transition-colors">
                <div className="w-8 h-8 rounded-xl flex items-center justify-center shrink-0" style={{ backgroundColor: `${item.color}14` }}>
                  <div className="w-2 h-2 rounded-full" style={{ backgroundColor: item.color }} />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-gray-800 text-xs font-semibold">{item.user}</p>
                  <p className="text-gray-400 text-[11px] truncate">{item.action}</p>
                </div>
                <span className="text-gray-400 text-[10px] shrink-0">{item.time}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Quick Stats */}
        <div className="flex flex-col gap-4">
          <div className="bg-gradient-to-br from-[#1D4ED8] to-[#4F46E5] text-white rounded-2xl p-5 shadow-lg">
            <p className="text-blue-200 text-xs font-semibold mb-1">AI Engine Status</p>
            <p className="font-bold text-2xl">🟢 Online</p>
            <p className="text-blue-200 text-[11px] mt-2">GPT-4o · 23ms avg latency</p>
            <div className="mt-3 h-1.5 bg-white/20 rounded-full overflow-hidden">
              <div className="h-full bg-white rounded-full" style={{ width: '12%' }} />
            </div>
            <p className="text-blue-200 text-[10px] mt-1">12% of daily API quota used</p>
          </div>

          <div className="bg-white border border-gray-100 rounded-2xl p-5 shadow-sm">
            <p className="text-gray-500 text-xs font-bold uppercase tracking-wide mb-3">Content by Level</p>
            {[
              { level: 'N5', count: 284, color: '#22C55E' },
              { level: 'N4', count: 412, color: '#84CC16' },
              { level: 'N3', count: 318, color: '#EAB308' },
              { level: 'N2', count: 198, color: '#F97316' },
              { level: 'N1', count: 72, color: '#DC2626' },
            ].map(({ level, count, color }) => (
              <div key={level} className="flex items-center gap-2 mb-2">
                <span className="text-[10px] font-bold text-gray-500 w-6">{level}</span>
                <div className="flex-1 h-2 bg-gray-100 rounded-full overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${(count / 412) * 100}%` }}
                    transition={{ duration: 0.6 }}
                    className="h-full rounded-full"
                    style={{ backgroundColor: color }}
                  />
                </div>
                <span className="text-[10px] text-gray-400 font-mono w-7 text-right">{count}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Users Page ────────────────────────────────────────────────────────────────
function UsersPage({ users }: { users: typeof MOCK_USERS }) {
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState<'all' | 'active' | 'inactive' | 'suspended'>('all');

  const filtered = users.filter(u => {
    const matchSearch = u.name.toLowerCase().includes(search.toLowerCase()) || u.email.toLowerCase().includes(search.toLowerCase());
    const matchStatus = filterStatus === 'all' || u.status === filterStatus;
    return matchSearch && matchStatus;
  });

  const statusColor = { active: 'text-green-700 bg-green-100', inactive: 'text-gray-600 bg-gray-100', suspended: 'text-red-700 bg-red-100' };

  return (
    <div className="flex-1 overflow-y-auto p-7">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-gray-900 font-bold text-lg">Manage Users</h2>
          <p className="text-gray-400 text-sm mt-0.5">{users.length} registered learners</p>
        </div>
        <button className="flex items-center gap-2 px-4 py-2.5 bg-[#1D4ED8] text-white text-sm font-bold rounded-xl hover:bg-[#1E40AF] transition-colors shadow-md shadow-blue-200">
          <Plus size={15} /> Add User
        </button>
      </div>

      {/* Filters */}
      <div className="flex items-center gap-3 mb-5">
        <div className="flex-1 flex items-center gap-3 bg-white border border-gray-200 rounded-xl px-4 py-2.5 focus-within:border-[#1D4ED8] transition-colors">
          <Search size={15} className="text-gray-400 shrink-0" />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search by name or email…"
            className="flex-1 text-sm text-gray-800 placeholder:text-gray-400 outline-none bg-transparent" />
        </div>
        <div className="flex bg-white border border-gray-200 rounded-xl p-1 gap-1">
          {(['all', 'active', 'inactive', 'suspended'] as const).map(s => (
            <button key={s} onClick={() => setFilterStatus(s)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold capitalize transition-all ${filterStatus === s ? 'bg-[#1D4ED8] text-white' : 'text-gray-500 hover:bg-gray-50'}`}>
              {s}
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      <div className="bg-white border border-gray-100 rounded-2xl shadow-sm overflow-hidden">
        <table className="w-full">
          <thead>
            <tr className="border-b border-gray-100">
              {['User', 'Level', 'XP', 'Streak', 'Status', 'Joined', 'Actions'].map(h => (
                <th key={h} className="px-5 py-3.5 text-left text-gray-400 text-[11px] font-bold uppercase tracking-wide">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {filtered.map(u => (
              <tr key={u.id} className="hover:bg-gray-50 transition-colors">
                <td className="px-5 py-3.5">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-xl flex items-center justify-center text-white text-[11px] font-bold shrink-0"
                      style={{ background: `linear-gradient(135deg, ${u.color}, ${u.color}99)` }}>
                      {u.avatar}
                    </div>
                    <div>
                      <p className="text-gray-800 text-sm font-semibold">{u.name}</p>
                      <p className="text-gray-400 text-[11px]">{u.email}</p>
                    </div>
                  </div>
                </td>
                <td className="px-5 py-3.5">
                  <span className="px-2.5 py-1 bg-[#EEF2FF] text-[#1D4ED8] text-[11px] font-bold rounded-lg">{u.level}</span>
                </td>
                <td className="px-5 py-3.5 text-gray-700 text-sm font-semibold">{u.xp.toLocaleString()}</td>
                <td className="px-5 py-3.5">
                  <span className={`flex items-center gap-1 text-sm font-bold ${u.streak > 0 ? 'text-orange-500' : 'text-gray-400'}`}>
                    {u.streak > 0 ? '🔥' : '—'} {u.streak > 0 ? u.streak : 'No streak'}
                  </span>
                </td>
                <td className="px-5 py-3.5">
                  <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold capitalize ${statusColor[u.status as keyof typeof statusColor]}`}>
                    {u.status}
                  </span>
                </td>
                <td className="px-5 py-3.5 text-gray-400 text-xs">{u.joined}</td>
                <td className="px-5 py-3.5">
                  <div className="flex items-center gap-1.5">
                    <button className="w-7 h-7 rounded-lg border border-gray-200 flex items-center justify-center hover:bg-gray-100 transition-colors">
                      <Eye size={12} className="text-gray-500" />
                    </button>
                    <button className="w-7 h-7 rounded-lg border border-gray-200 flex items-center justify-center hover:bg-gray-100 transition-colors">
                      <Edit3 size={12} className="text-gray-500" />
                    </button>
                    <button className="w-7 h-7 rounded-lg border border-red-100 flex items-center justify-center hover:bg-red-50 transition-colors">
                      <Trash2 size={12} className="text-red-400" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {filtered.length === 0 && (
          <div className="py-12 text-center text-gray-400">
            <Users size={32} className="mx-auto mb-3 opacity-30" />
            <p className="text-sm font-medium">No users found</p>
          </div>
        )}
      </div>
    </div>
  );
}

// ─── Vocab Row Editor ─────────────────────────────────────────────────────────
function VocabRow({ entry, onChange, onDelete }: {
  entry: VocabEntry;
  onChange: (id: string, field: keyof VocabEntry, val: string) => void;
  onDelete: (id: string) => void;
}) {
  const LEVELS = ['N5', 'N4', 'N3', 'N2', 'N1', 'HSK3', 'HSK4', 'HSK5'];
  const cellClass = "px-2.5 py-2 text-sm text-gray-800 bg-transparent outline-none w-full border-0 focus:bg-blue-50 rounded-lg transition-colors";

  return (
    <tr className="group border-b border-gray-100 hover:bg-gray-50/60 transition-colors">
      <td className="px-2 py-1">
        <input value={entry.word} onChange={e => onChange(entry.id, 'word', e.target.value)}
          className={`${cellClass} font-bold text-base`} style={{ fontFamily: "'Noto Sans JP', sans-serif" }} />
      </td>
      <td className="px-2 py-1">
        <input value={entry.reading} onChange={e => onChange(entry.id, 'reading', e.target.value)}
          className={`${cellClass} text-gray-500`} style={{ fontFamily: "'Noto Sans JP', sans-serif" }} />
      </td>
      <td className="px-2 py-1">
        <input value={entry.meaning} onChange={e => onChange(entry.id, 'meaning', e.target.value)}
          className={cellClass} />
      </td>
      <td className="px-2 py-1">
        <select value={entry.level} onChange={e => onChange(entry.id, 'level', e.target.value)}
          className="px-2 py-1.5 text-xs font-bold rounded-lg border border-gray-200 bg-white text-[#1D4ED8] outline-none cursor-pointer">
          {LEVELS.map(l => <option key={l}>{l}</option>)}
        </select>
      </td>
      <td className="px-2 py-1">
        <input value={entry.example} onChange={e => onChange(entry.id, 'example', e.target.value)}
          className={`${cellClass} text-gray-500 text-xs`} style={{ fontFamily: "'Noto Sans JP', sans-serif" }} />
      </td>
      <td className="px-2 py-1">
        <button onClick={() => onDelete(entry.id)}
          className="w-7 h-7 rounded-lg flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all hover:bg-red-50">
          <Trash2 size={13} className="text-red-400" />
        </button>
      </td>
    </tr>
  );
}

// ─── MCQ Editor ───────────────────────────────────────────────────────────────
function MCQEditor({ q, onChange, onDelete }: {
  q: MCQQuestion;
  onChange: (id: string, field: string, val: string) => void;
  onDelete: (id: string) => void;
}) {
  return (
    <div className="border border-gray-200 rounded-2xl overflow-hidden bg-white">
      <div className="flex items-center gap-2 px-4 py-2.5 bg-gray-50 border-b border-gray-100">
        <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wide">MCQ</span>
        <span className="w-5 h-5 bg-[#1D4ED8] text-white text-[10px] font-bold rounded-full flex items-center justify-center">
          {q.id.replace('q', '')}
        </span>
        <div className="flex-1" />
        <button onClick={() => onDelete(q.id)}
          className="w-6 h-6 rounded-lg flex items-center justify-center hover:bg-red-50 transition-colors">
          <X size={12} className="text-red-400" />
        </button>
      </div>
      <div className="p-4 space-y-3">
        {/* Question text */}
        <div>
          <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wide mb-1 block">Question</label>
          <textarea value={q.text} onChange={e => onChange(q.id, 'text', e.target.value)} rows={2}
            className="w-full px-3 py-2.5 text-sm text-gray-800 border-2 border-gray-200 rounded-xl outline-none resize-none focus:border-[#1D4ED8] transition-colors"
            style={{ fontFamily: "'Noto Sans JP', sans-serif" }} />
        </div>

        {/* Options */}
        <div>
          <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wide mb-1.5 block">Options</label>
          <div className="space-y-1.5">
            {q.options.map(opt => (
              <div key={opt.key} className={`flex items-center gap-2 px-3 py-2 rounded-xl border-2 transition-all ${q.correct === opt.key ? 'border-green-400 bg-green-50' : 'border-gray-200 bg-gray-50'}`}>
                <button
                  onClick={() => onChange(q.id, 'correct', opt.key)}
                  className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 transition-all ${q.correct === opt.key ? 'border-green-500 bg-green-500' : 'border-gray-300 hover:border-green-400'}`}>
                  {q.correct === opt.key && <Check size={10} className="text-white" />}
                </button>
                <span className="text-[11px] font-bold text-gray-500 shrink-0">{opt.key}.</span>
                <input value={opt.text} onChange={e => onChange(q.id, `option_${opt.key}`, e.target.value)}
                  className={`flex-1 text-sm bg-transparent outline-none ${q.correct === opt.key ? 'text-green-800 font-semibold' : 'text-gray-700'}`} />
                {q.correct === opt.key && <span className="text-green-600 text-[10px] font-bold shrink-0">✓ Correct</span>}
              </div>
            ))}
          </div>
        </div>

        {/* Explanation */}
        <div>
          <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wide mb-1 block">Explanation</label>
          <input value={q.explanation} onChange={e => onChange(q.id, 'explanation', e.target.value)}
            className="w-full px-3 py-2 text-xs text-gray-600 border-2 border-gray-200 rounded-xl outline-none focus:border-[#1D4ED8] transition-colors"
            style={{ fontFamily: "'Noto Sans JP', sans-serif" }}
            placeholder="Explain why this answer is correct…" />
        </div>
      </div>
    </div>
  );
}

// ─── Scraper Page ─────────────────────────────────────────────────────────────
function ScraperPage({ onAuthError }: { onAuthError: () => void }) {
  const [url, setUrl] = useState('');
  const [generateState, setGenerateState] = useState<GenerateState>('idle');
  const [lesson, setLesson] = useState<GeneratedLesson | null>(null);
  const [rawText, setRawText] = useState(RAW_TEXT);
  const [saved, setSaved] = useState(false);
  const [rejected, setRejected] = useState(false);
  const [copied, setCopied] = useState(false);
  const [activeStep, setActiveStep] = useState(0);
  const [editingTitle, setEditingTitle] = useState(false);
  const timerRef = useRef<number | null>(null);

  const STEPS = ['🔗 Fetching URL', '📄 Extracting text', '🧠 AI processing', '📚 Generating vocab', '❓ Creating MCQ'];

  useEffect(() => {
    if (generateState === 'loading') {
      setActiveStep(0);
      let step = 0;
      timerRef.current = window.setInterval(() => {
        step += 1;
        setActiveStep(step);
        if (step >= STEPS.length - 1) {
          clearInterval(timerRef.current!);
        }
      }, 420);
    }
    return () => { if (timerRef.current) clearInterval(timerRef.current); };
  }, [generateState]);

  async function handleGenerate() {
    if (!url.trim()) return;
    setGenerateState('loading');
    setSaved(false);
    setRejected(false);
    setLesson(null);

    try {
      const result = await generateAdminLesson(url, JSON.parse(JSON.stringify(MOCK_LESSON)), RAW_TEXT);
      setGenerateState('done');
      setLesson(result.lesson);
      setRawText(result.rawText);
    } catch (error) {
      if (isAuthApiError(error)) {
        onAuthError();
        return;
      }

      setGenerateState('done');
      setLesson(JSON.parse(JSON.stringify(MOCK_LESSON)));
      setRawText(RAW_TEXT);
    }
  }

  function handleSave() {
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  }

  function handleReject() {
    setRejected(true);
    setTimeout(() => { setRejected(false); setGenerateState('idle'); setUrl(''); setLesson(null); }, 1500);
  }

  function updateVocab(id: string, field: keyof VocabEntry, val: string) {
    setLesson(prev => prev ? { ...prev, vocabulary: prev.vocabulary.map(v => v.id === id ? { ...v, [field]: val } : v) } : prev);
  }

  function deleteVocab(id: string) {
    setLesson(prev => prev ? { ...prev, vocabulary: prev.vocabulary.filter(v => v.id !== id) } : prev);
  }

  function addVocab() {
    const newId = `v${Date.now()}`;
    setLesson(prev => prev ? { ...prev, vocabulary: [...prev.vocabulary, { id: newId, word: '', reading: '', meaning: '', level: 'N3', example: '' }] } : prev);
  }

  function updateMCQ(id: string, field: string, val: string) {
    setLesson(prev => {
      if (!prev) return prev;
      return {
        ...prev,
        questions: prev.questions.map(q => {
          if (q.id !== id) return q;
          if (field.startsWith('option_')) {
            const key = field.split('_')[1];
            return { ...q, options: q.options.map(o => o.key === key ? { ...o, text: val } : o) };
          }
          return { ...q, [field]: val };
        }),
      };
    });
  }

  function deleteMCQ(id: string) {
    setLesson(prev => prev ? { ...prev, questions: prev.questions.filter(q => q.id !== id) } : prev);
  }

  function addMCQ() {
    const newId = `q${Date.now()}`;
    setLesson(prev => prev ? {
      ...prev,
      questions: [...prev.questions, {
        id: newId,
        text: '',
        options: [
          { key: 'A', text: '' },
          { key: 'B', text: '' },
          { key: 'C', text: '' },
          { key: 'D', text: '' },
        ],
        correct: 'A',
        explanation: '',
      }],
    } : prev);
  }

  const detectSourceType = (u: string): SourceType => {
    if (u.includes('youtube') || u.includes('youtu.be')) return 'youtube';
    if (u.includes('wikipedia')) return 'wikipedia';
    if (u.length > 0) return 'article';
    return 'unknown';
  };

  const sourceType = detectSourceType(url);

  return (
    <div className="flex-1 flex flex-col overflow-hidden">
      {/* Top: Input Section */}
      <div className="bg-white border-b border-gray-200 px-7 py-5 shrink-0">
        <div className="flex items-start gap-4 mb-4">
          <div className="w-10 h-10 bg-gradient-to-br from-[#1D4ED8] to-[#4F46E5] rounded-xl flex items-center justify-center shadow-md shadow-blue-200 shrink-0">
            <Zap size={18} className="text-white" />
          </div>
          <div>
            <h2 className="text-gray-900 font-bold text-base">AI Content Generator</h2>
            <p className="text-gray-400 text-sm mt-0.5">Paste any YouTube video or article URL — AI will extract, analyze, and generate structured JLPT/HSK exercises.</p>
          </div>
        </div>

        {/* URL Input bar */}
        <div className="flex gap-3">
          <div className={`flex-1 flex items-center gap-3 border-2 rounded-2xl px-5 py-3.5 transition-all bg-white ${url.trim() ? 'border-[#1D4ED8] shadow-sm shadow-blue-100' : 'border-gray-200 focus-within:border-[#1D4ED8]'}`}>
            {/* Source type indicator */}
            <div className="shrink-0">
              {sourceType === 'youtube' ? (
                <Youtube size={18} className="text-red-500" />
              ) : sourceType === 'wikipedia' ? (
                <Globe size={18} className="text-gray-500" />
              ) : (
                <Link2 size={18} className="text-gray-400" />
              )}
            </div>
            <input
              type="text"
              value={url}
              onChange={e => setUrl(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleGenerate()}
              placeholder="Paste Article or YouTube URL to crawl…"
              className="flex-1 text-gray-800 text-sm outline-none placeholder:text-gray-400 bg-transparent"
            />
            {url && (
              <button onClick={() => setUrl('')} className="w-5 h-5 rounded-full bg-gray-200 flex items-center justify-center hover:bg-gray-300 transition-colors shrink-0">
                <X size={11} className="text-gray-600" />
              </button>
            )}
          </div>

          <motion.button
            whileTap={{ scale: 0.97 }}
            onClick={handleGenerate}
            disabled={generateState === 'loading' || !url.trim()}
            className={`flex items-center gap-2.5 px-7 py-3.5 rounded-2xl font-bold text-sm transition-all shrink-0 ${generateState === 'loading' || !url.trim() ? 'bg-gray-200 text-gray-400 cursor-not-allowed' : 'bg-gradient-to-r from-[#1D4ED8] to-[#4F46E5] text-white shadow-lg shadow-blue-300/40 hover:shadow-blue-300/60'}`}
          >
            {generateState === 'loading' ? (
              <><Loader2 size={16} className="animate-spin" /> Extracting…</>
            ) : (
              <><span>🚀</span> Extract & Generate Data</>
            )}
          </motion.button>
        </div>

        {/* Quick examples */}
        <div className="flex items-center gap-2 mt-3 flex-wrap">
          <span className="text-gray-400 text-xs font-medium">Try:</span>
          {[
            { label: '📺 NHK Easy News', url: 'https://www3.nhk.or.jp/news/easy/' },
            { label: '📺 YouTube JLPT', url: 'https://youtube.com/watch?v=jlpt_n3_lesson' },
            { label: '📰 Mainichi News', url: 'https://mainichi.jp/english/' },
            { label: '🌐 Wikipedia JA', url: 'https://ja.wikipedia.org/wiki/東京' },
          ].map(({ label, url: exUrl }) => (
            <button key={label} onClick={() => setUrl(exUrl)}
              className="flex items-center gap-1 text-xs text-[#1D4ED8] bg-[#EEF2FF] border border-[#C7D2FE] px-3 py-1.5 rounded-xl hover:bg-[#DBEAFE] transition-colors font-medium">
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Content Area */}
      <div className="flex-1 overflow-hidden flex flex-col">
        <AnimatePresence mode="wait">

          {/* ── Idle State ─────────────────────────────────────────────────────── */}
          {generateState === 'idle' && (
            <motion.div key="idle"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex-1 flex items-center justify-center p-8"
            >
              <div className="text-center max-w-md">
                <div className="w-20 h-20 bg-gradient-to-br from-[#EEF2FF] to-[#F5F3FF] rounded-3xl flex items-center justify-center mx-auto mb-5 border border-[#C7D2FE] shadow-sm">
                  <Sparkles size={32} className="text-[#1D4ED8]" />
                </div>
                <p className="text-gray-700 font-bold text-base mb-2">No content generated yet</p>
                <p className="text-gray-400 text-sm leading-relaxed">Paste a YouTube video URL or article link above and click "Extract & Generate Data" to create JLPT/HSK exercises automatically.</p>
                <div className="flex flex-wrap justify-center gap-2 mt-5">
                  {['YouTube Videos', 'News Articles', 'Wikipedia Pages', 'Blog Posts', 'PDF Transcripts'].map(type => (
                    <div key={type} className="flex items-center gap-1.5 bg-gray-50 px-3 py-1.5 rounded-full border border-gray-100">
                      <span className="text-[11px] text-gray-500 font-medium">{type}</span>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          )}

          {/* ── Loading State ───────────────────────────────────────────────────── */}
          {generateState === 'loading' && (
            <motion.div key="loading"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex-1 flex items-center justify-center p-8"
            >
              <div className="text-center">
                <div className="relative w-20 h-20 mx-auto mb-6">
                  <div className="absolute inset-0 border-4 border-[#EEF2FF] rounded-full" />
                  <div className="absolute inset-0 border-4 border-t-[#1D4ED8] rounded-full animate-spin" />
                  <div className="absolute inset-0 flex items-center justify-center">
                    <Sparkles size={22} className="text-[#1D4ED8]" />
                  </div>
                </div>
                <p className="text-gray-800 font-bold text-base mb-1">AI is processing your content…</p>
                <p className="text-gray-400 text-sm mb-6">Extracting vocabulary · Analyzing grammar · Building MCQ</p>
                <div className="flex flex-col gap-2 max-w-sm mx-auto">
                  {STEPS.map((step, i) => (
                    <motion.div key={step}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: i * 0.18 }}
                      className={`flex items-center gap-3 px-4 py-2.5 rounded-xl border transition-all ${i <= activeStep ? 'bg-[#EEF2FF] border-[#C7D2FE]' : 'bg-gray-50 border-gray-100'}`}>
                      {i < activeStep ? (
                        <CheckCircle2 size={15} className="text-green-500 shrink-0" />
                      ) : i === activeStep ? (
                        <Loader2 size={15} className="text-[#1D4ED8] animate-spin shrink-0" />
                      ) : (
                        <div className="w-[15px] h-[15px] rounded-full border-2 border-gray-300 shrink-0" />
                      )}
                      <span className={`text-sm font-medium ${i <= activeStep ? 'text-[#1D4ED8]' : 'text-gray-400'}`}>{step}</span>
                    </motion.div>
                  ))}
                </div>
              </div>
            </motion.div>
          )}

          {/* ── Done: Split View ────────────────────────────────────────────────── */}
          {generateState === 'done' && lesson && (
            <motion.div key="done"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex-1 flex flex-col overflow-hidden"
            >
              {/* Lesson meta bar */}
              <div className="flex items-center gap-4 px-7 py-3 bg-[#FAFAFA] border-b border-gray-200 shrink-0">
                <div className="flex items-center gap-2">
                  <CheckCircle2 size={15} className="text-green-500" />
                  <span className="text-green-700 text-xs font-bold">Generated successfully</span>
                </div>
                <div className="h-4 w-px bg-gray-300" />
                {editingTitle ? (
                  <input
                    autoFocus
                    value={lesson.title}
                    onChange={e => setLesson(prev => prev ? { ...prev, title: e.target.value } : prev)}
                    onBlur={() => setEditingTitle(false)}
                    className="text-gray-800 font-bold text-sm border-b-2 border-[#1D4ED8] outline-none bg-transparent"
                  />
                ) : (
                  <button onClick={() => setEditingTitle(true)} className="flex items-center gap-1.5 group">
                    <span className="text-gray-800 font-bold text-sm">{lesson.title}</span>
                    <Edit3 size={12} className="text-gray-400 opacity-0 group-hover:opacity-100 transition-opacity" />
                  </button>
                )}
                <div className="flex items-center gap-2 ml-auto flex-wrap">
                  {[
                    { label: lesson.sourceType === 'youtube' ? '📺 YouTube' : '🌐 Article', color: 'blue' },
                    { label: `🎌 ${lesson.level}`, color: 'purple' },
                    { label: lesson.topic, color: 'green' },
                    { label: `${lesson.vocabulary.length} vocab`, color: 'orange' },
                    { label: `${lesson.questions.length} MCQ`, color: 'red' },
                  ].map(({ label, color }) => (
                    <span key={label} className={`text-[10px] font-bold px-2.5 py-1 rounded-lg border bg-${color}-50 text-${color}-700 border-${color}-100`}
                      style={{ backgroundColor: color === 'blue' ? '#EEF2FF' : color === 'purple' ? '#F5F3FF' : color === 'green' ? '#ECFDF5' : color === 'orange' ? '#FFFBEB' : '#FEF2F2', color: color === 'blue' ? '#1D4ED8' : color === 'purple' ? '#7C3AED' : color === 'green' ? '#059669' : color === 'orange' ? '#D97706' : '#DC2626', borderColor: color === 'blue' ? '#C7D2FE' : color === 'purple' ? '#DDD6FE' : color === 'green' ? '#6EE7B7' : color === 'orange' ? '#FCD34D' : '#FCA5A5' }}>
                      {label}
                    </span>
                  ))}
                </div>
              </div>

              {/* Split panels */}
              <div className="flex-1 flex overflow-hidden divide-x divide-gray-200">

                {/* LEFT: Raw Extracted Text */}
                <div className="w-[38%] shrink-0 flex flex-col overflow-hidden">
                  <div className="flex items-center justify-between px-5 py-3 border-b border-gray-100 bg-gray-50 shrink-0">
                    <div className="flex items-center gap-2">
                      <div className="w-5 h-5 bg-gray-200 rounded-md flex items-center justify-center">
                        <FileText size={11} className="text-gray-600" />
                      </div>
                      <p className="text-gray-700 font-bold text-sm">Raw Extracted Text</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-gray-400 text-[10px] font-mono">{rawText.length} chars</span>
                      <button onClick={() => setCopied(true)}
                        onMouseLeave={() => setTimeout(() => setCopied(false), 1000)}
                        className={`flex items-center gap-1 px-2.5 py-1 rounded-lg text-[10px] font-bold border transition-all ${copied ? 'bg-green-50 text-green-700 border-green-200' : 'bg-white text-gray-500 border-gray-200 hover:bg-gray-50'}`}>
                        {copied ? <Check size={10} /> : <Copy size={10} />}
                        {copied ? 'Copied!' : 'Copy'}
                      </button>
                    </div>
                  </div>

                  {/* Source URL */}
                  <div className="flex items-center gap-2 px-4 py-2.5 bg-red-50 border-b border-red-100 shrink-0">
                    <Youtube size={13} className="text-red-500 shrink-0" />
                    <a href="#" className="text-red-600 text-[11px] font-medium truncate hover:underline">{lesson.source}</a>
                    <ExternalLink size={10} className="text-red-400 shrink-0 ml-auto" />
                  </div>

                  {/* Text content */}
                  <textarea
                    readOnly
                    value={rawText}
                    className="flex-1 resize-none px-5 py-4 text-xs text-gray-600 leading-relaxed bg-white outline-none font-mono overflow-y-auto"
                  />
                </div>

                {/* RIGHT: AI Generated Exercises (editable) */}
                <div className="flex-1 flex flex-col overflow-hidden">
                  <div className="flex items-center justify-between px-5 py-3 border-b border-gray-100 bg-gradient-to-r from-[#EEF2FF] to-white shrink-0">
                    <div className="flex items-center gap-2">
                      <div className="w-5 h-5 bg-[#1D4ED8] rounded-md flex items-center justify-center">
                        <Sparkles size={11} className="text-white" />
                      </div>
                      <p className="text-[#1D4ED8] font-bold text-sm">AI Generated Exercises</p>
                      <span className="text-[10px] bg-[#1D4ED8]/10 text-[#1D4ED8] font-bold px-2 py-0.5 rounded-full">Editable</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <button className="flex items-center gap-1.5 text-xs text-gray-500 hover:text-gray-700 transition-colors font-medium">
                        <RefreshCw size={11} /> Regenerate
                      </button>
                      <button className="flex items-center gap-1.5 text-xs text-gray-500 hover:text-gray-700 transition-colors font-medium">
                        <Download size={11} /> Export
                      </button>
                    </div>
                  </div>

                  <div className="flex-1 overflow-y-auto px-5 py-4 space-y-5">

                    {/* ── Lesson Metadata ─────────────────────────────────────────── */}
                    <div className="p-4 bg-gray-50 border border-gray-200 rounded-2xl">
                      <p className="text-gray-500 text-[10px] font-bold uppercase tracking-wide mb-3">Lesson Metadata</p>
                      <div className="grid grid-cols-3 gap-3">
                        {[
                          { label: 'Language', field: 'language' as const },
                          { label: 'Level', field: 'level' as const },
                          { label: 'Topic', field: 'topic' as const },
                        ].map(({ label, field }) => (
                          <div key={field}>
                            <label className="text-[9px] font-bold text-gray-400 uppercase block mb-1">{label}</label>
                            <input value={lesson[field]} onChange={e => setLesson(prev => prev ? { ...prev, [field]: e.target.value } : prev)}
                              className="w-full px-3 py-2 text-xs text-gray-800 border border-gray-200 rounded-xl outline-none focus:border-[#1D4ED8] bg-white transition-colors font-semibold" />
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* ── Vocabulary ───────────────────────────────────────────────── */}
                    <div>
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center gap-2">
                          <BookOpen size={14} className="text-[#1D4ED8]" />
                          <p className="text-gray-700 font-bold text-sm">Vocabulary</p>
                          <span className="text-[10px] font-bold px-2 py-0.5 bg-[#EEF2FF] text-[#1D4ED8] rounded-full">{lesson.vocabulary.length} words</span>
                        </div>
                        <button onClick={addVocab}
                          className="flex items-center gap-1.5 px-3 py-1.5 text-[11px] font-bold text-[#1D4ED8] bg-[#EEF2FF] border border-[#C7D2FE] rounded-xl hover:bg-[#DBEAFE] transition-colors">
                          <Plus size={11} /> Add Word
                        </button>
                      </div>

                      <div className="border border-gray-200 rounded-2xl overflow-hidden bg-white">
                        <table className="w-full">
                          <thead>
                            <tr className="border-b border-gray-100 bg-gray-50">
                              {['Word', 'Reading', 'Meaning', 'Level', 'Example Sentence', ''].map(h => (
                                <th key={h} className="px-3 py-2 text-left text-[9px] font-bold text-gray-400 uppercase tracking-wide">{h}</th>
                              ))}
                            </tr>
                          </thead>
                          <tbody>
                            {lesson.vocabulary.map(v => (
                              <VocabRow key={v.id} entry={v} onChange={updateVocab} onDelete={deleteVocab} />
                            ))}
                          </tbody>
                        </table>
                        {lesson.vocabulary.length === 0 && (
                          <div className="py-6 text-center text-gray-400 text-sm">No vocabulary — click "Add Word" to add entries</div>
                        )}
                      </div>
                    </div>

                    {/* ── Grammar Points ──────────────────────────────────────────── */}
                    <div>
                      <div className="flex items-center gap-2 mb-3">
                        <Hash size={14} className="text-purple-500" />
                        <p className="text-gray-700 font-bold text-sm">Grammar Points</p>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {lesson.grammarPoints.map((gp, i) => (
                          <div key={i} className="flex items-center gap-1.5 bg-purple-50 border border-purple-200 rounded-xl px-3 py-1.5 group">
                            <span className="text-purple-800 text-xs font-semibold" style={{ fontFamily: "'Noto Sans JP', sans-serif" }}>{gp}</span>
                            <button onClick={() => setLesson(prev => prev ? { ...prev, grammarPoints: prev.grammarPoints.filter((_, idx) => idx !== i) } : prev)}
                              className="w-4 h-4 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                              <X size={9} className="text-purple-400" />
                            </button>
                          </div>
                        ))}
                        <button onClick={() => setLesson(prev => prev ? { ...prev, grammarPoints: [...prev.grammarPoints, '〜'] } : prev)}
                          className="flex items-center gap-1 px-3 py-1.5 bg-gray-100 border border-dashed border-gray-300 rounded-xl text-xs text-gray-400 hover:bg-gray-200 transition-colors">
                          <Plus size={10} /> Add
                        </button>
                      </div>
                    </div>

                    {/* ── MCQ Questions ────────────────────────────────────────────── */}
                    <div>
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center gap-2">
                          <ClipboardCheck size={14} className="text-green-600" />
                          <p className="text-gray-700 font-bold text-sm">Multiple Choice Questions</p>
                          <span className="text-[10px] font-bold px-2 py-0.5 bg-green-50 text-green-700 rounded-full border border-green-100">{lesson.questions.length} MCQ</span>
                        </div>
                        <button onClick={addMCQ}
                          className="flex items-center gap-1.5 px-3 py-1.5 text-[11px] font-bold text-green-700 bg-green-50 border border-green-200 rounded-xl hover:bg-green-100 transition-colors">
                          <Plus size={11} /> Add Question
                        </button>
                      </div>
                      <div className="space-y-3">
                        {lesson.questions.map(q => (
                          <MCQEditor key={q.id} q={q} onChange={updateMCQ} onDelete={deleteMCQ} />
                        ))}
                        {lesson.questions.length === 0 && (
                          <div className="py-6 text-center text-gray-400 text-sm border border-dashed border-gray-200 rounded-2xl">
                            No questions — click "Add Question" to create MCQ
                          </div>
                        )}
                      </div>
                    </div>

                    {/* spacer */}
                    <div className="h-4" />
                  </div>

                  {/* ── Action Bar ────────────────────────────────────────────────── */}
                  <div className="px-5 py-4 border-t border-gray-200 bg-white shrink-0 flex items-center gap-3">
                    <div className="flex items-center gap-2 flex-1">
                      <AlertCircle size={14} className="text-amber-500" />
                      <p className="text-amber-700 text-xs font-medium">Review all fields before saving. Edits are applied immediately on save.</p>
                    </div>
                    <button onClick={handleReject}
                      className={`flex items-center gap-2 px-5 py-3 rounded-2xl font-bold text-sm border-2 transition-all ${rejected ? 'bg-red-500 text-white border-red-500' : 'border-red-200 text-red-500 bg-red-50 hover:bg-red-100 hover:border-red-300'}`}>
                      {rejected ? <CheckCircle2 size={15} /> : <X size={15} />}
                      {rejected ? 'Rejected' : 'Reject'}
                    </button>
                    <motion.button
                      whileTap={{ scale: 0.97 }}
                      onClick={handleSave}
                      className={`flex items-center gap-2.5 px-7 py-3 rounded-2xl font-bold text-sm transition-all ${saved ? 'bg-green-500 text-white shadow-lg shadow-green-200' : 'bg-gradient-to-r from-[#1D4ED8] to-[#4F46E5] text-white shadow-lg shadow-blue-300/40 hover:shadow-blue-300/60'}`}
                      style={{ minWidth: 200 }}>
                      {saved ? (
                        <><CheckCircle2 size={16} /> Saved to Database!</>
                      ) : (
                        <><Save size={16} /> 💾 Approve & Save to Database</>
                      )}
                    </motion.button>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

// ─── Community Content Page ────────────────────────────────────────────────────
function CommunityPage({ initialItems }: { initialItems: typeof COMMUNITY_CONTENT }) {
  const statusBadge: Record<string, string> = {
    pending: 'bg-yellow-100 text-yellow-700',
    approved: 'bg-green-100 text-green-700',
    flagged: 'bg-red-100 text-red-700',
  };

  const [items, setItems] = useState(initialItems);

  function handleApprove(id: number) { setItems(prev => prev.map(i => i.id === id ? { ...i, status: 'approved' } : i)); }
  function handleReject(id: number) { setItems(prev => prev.filter(i => i.id !== id)); }

  return (
    <div className="flex-1 overflow-y-auto p-7">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-gray-900 font-bold text-lg">Review Community Content</h2>
          <p className="text-gray-400 text-sm mt-0.5">Approve or reject learner-submitted vocabulary, questions, and grammar notes</p>
        </div>
        <div className="flex items-center gap-2">
          <span className="flex items-center gap-1.5 px-3 py-1.5 bg-yellow-50 border border-yellow-200 text-yellow-700 text-xs font-bold rounded-xl">
            <AlertTriangle size={13} /> {items.filter(i => i.status === 'pending').length} Pending
          </span>
          <span className="flex items-center gap-1.5 px-3 py-1.5 bg-red-50 border border-red-200 text-red-600 text-xs font-bold rounded-xl">
            <Flag size={13} /> {items.filter(i => i.status === 'flagged').length} Flagged
          </span>
        </div>
      </div>

      <div className="space-y-3">
        {items.map(item => (
          <motion.div key={item.id} layout
            className="bg-white border border-gray-200 rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition-shadow">
            <div className="flex items-start gap-4 p-5">
              {/* Avatar */}
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#1D4ED8] to-[#60A5FA] flex items-center justify-center text-white text-[11px] font-bold shrink-0 shadow">
                {item.user.split(' ').map(n => n[0]).join('')}
              </div>

              {/* Content */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1 flex-wrap">
                  <p className="text-gray-800 font-bold text-sm">{item.user}</p>
                  <span className="text-gray-400 text-xs">·</span>
                  <span className="text-gray-400 text-xs">{item.type}</span>
                  <span className="text-[10px] font-bold px-2 py-0.5 bg-[#EEF2FF] text-[#1D4ED8] rounded-full">{item.lang}</span>
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full capitalize ml-auto ${statusBadge[item.status]}`}>
                    {item.status}
                  </span>
                </div>
                <p className="text-gray-700 text-sm font-medium leading-relaxed mb-2" style={{ fontFamily: "'Noto Sans JP', sans-serif" }}>
                  {item.content}
                </p>
                <div className="flex items-center gap-3">
                  <span className="flex items-center gap-1 text-gray-400 text-[11px]">
                    <ThumbsUp size={11} /> {item.votes} votes
                  </span>
                  {item.flags > 0 && (
                    <span className="flex items-center gap-1 text-red-400 text-[11px]">
                      <Flag size={11} /> {item.flags} flag{item.flags > 1 ? 's' : ''}
                    </span>
                  )}
                  <span className="text-gray-300 text-[11px]">{item.date}</span>
                </div>
              </div>

              {/* Actions */}
              <div className="flex items-center gap-2 shrink-0">
                <button className="w-8 h-8 rounded-xl border border-gray-200 flex items-center justify-center hover:bg-gray-50 transition-colors">
                  <Eye size={14} className="text-gray-500" />
                </button>
                {item.status !== 'approved' && (
                  <motion.button
                    whileTap={{ scale: 0.95 }}
                    onClick={() => handleApprove(item.id)}
                    className="flex items-center gap-1.5 px-3 py-2 bg-green-50 border border-green-200 text-green-700 text-xs font-bold rounded-xl hover:bg-green-100 transition-colors">
                    <ThumbsUp size={13} /> Approve
                  </motion.button>
                )}
                <motion.button
                  whileTap={{ scale: 0.95 }}
                  onClick={() => handleReject(item.id)}
                  className="flex items-center gap-1.5 px-3 py-2 bg-red-50 border border-red-200 text-red-600 text-xs font-bold rounded-xl hover:bg-red-100 transition-colors">
                  <ThumbsDown size={13} /> Reject
                </motion.button>
              </div>
            </div>
          </motion.div>
        ))}
        {items.length === 0 && (
          <div className="py-16 text-center">
            <CheckCircle2 size={40} className="mx-auto mb-4 text-green-400" />
            <p className="text-gray-500 font-semibold">All content reviewed!</p>
            <p className="text-gray-400 text-sm mt-1">No pending community submissions</p>
          </div>
        )}
      </div>
    </div>
  );
}

function KanjiManagementPage({
  items,
  onCreate,
  onUpdate,
  onDelete,
}: {
  items: AdminSystemKanji[];
  onCreate: (payload: Omit<AdminSystemKanji, 'id' | 'updatedAt'>) => Promise<void>;
  onUpdate: (id: number, payload: Omit<AdminSystemKanji, 'id' | 'updatedAt'>) => Promise<void>;
  onDelete: (id: number) => Promise<void>;
}) {
  const [search, setSearch] = useState('');
  const [editing, setEditing] = useState<AdminSystemKanji | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [busy, setBusy] = useState(false);
  const [form, setForm] = useState<Omit<AdminSystemKanji, 'id' | 'updatedAt'>>({
    char: '',
    hanViet: '',
    meaning: '',
    onyomi: '',
    kunyomi: '',
    strokes: 1,
    jlpt: 'N5',
    status: 'new',
    tags: [],
    mnemonic: '',
  });
  const [tagsInput, setTagsInput] = useState('');

  const filtered = items.filter(x => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return x.char.includes(q)
      || x.meaning.toLowerCase().includes(q)
      || x.hanViet.toLowerCase().includes(q)
      || x.tags.some(t => t.toLowerCase().includes(q));
  });

  function openCreate() {
    setEditing(null);
    setForm({
      char: '', hanViet: '', meaning: '', onyomi: '', kunyomi: '',
      strokes: 1, jlpt: 'N5', status: 'new', tags: [], mnemonic: '',
    });
    setTagsInput('');
    setShowForm(true);
  }

  function openEdit(item: AdminSystemKanji) {
    setEditing(item);
    setForm({
      char: item.char,
      hanViet: item.hanViet,
      meaning: item.meaning,
      onyomi: item.onyomi,
      kunyomi: item.kunyomi,
      strokes: item.strokes,
      jlpt: item.jlpt,
      status: item.status,
      tags: item.tags,
      mnemonic: item.mnemonic,
    });
    setTagsInput(item.tags.join(', '));
    setShowForm(true);
  }

  async function submit() {
    setBusy(true);
    try {
      const payload = {
        ...form,
        tags: tagsInput.split(',').map(x => x.trim()).filter(Boolean),
      };

      if (editing) {
        await onUpdate(editing.id, payload);
      } else {
        await onCreate(payload);
      }

      setShowForm(false);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex-1 overflow-y-auto p-7">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-gray-900 font-bold text-lg">System Kanji Management</h2>
          <p className="text-gray-400 text-sm mt-0.5">Manage shared kanji library used by all learners.</p>
        </div>
        <button onClick={openCreate} className="flex items-center gap-2 px-4 py-2.5 bg-[#1D4ED8] text-white text-sm font-bold rounded-xl hover:bg-[#1E40AF] transition-colors shadow-md shadow-blue-200">
          <Plus size={15} /> Add System Kanji
        </button>
      </div>

      <div className="mb-5 flex items-center gap-3 bg-white border border-gray-200 rounded-xl px-4 py-2.5 focus-within:border-[#1D4ED8] transition-colors">
        <Search size={15} className="text-gray-400 shrink-0" />
        <input
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder="Search char, meaning, Han Viet, tag..."
          className="flex-1 text-sm text-gray-800 placeholder:text-gray-400 outline-none bg-transparent"
        />
        <span className="text-xs text-gray-400">{filtered.length} items</span>
      </div>

      <div className="bg-white border border-gray-100 rounded-2xl shadow-sm overflow-hidden">
        <table className="w-full">
          <thead>
            <tr className="border-b border-gray-100">
              {['Kanji', 'Meaning', 'Readings', 'JLPT', 'Status', 'Tags', 'Updated', 'Actions'].map(h => (
                <th key={h} className="px-4 py-3 text-left text-gray-400 text-[11px] font-bold uppercase tracking-wide">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {filtered.map(item => (
              <tr key={item.id} className="hover:bg-gray-50 transition-colors">
                <td className="px-4 py-3">
                  <span className="text-2xl font-bold text-[#1D4ED8]" style={{ fontFamily: "'Noto Sans JP', serif" }}>{item.char}</span>
                </td>
                <td className="px-4 py-3">
                  <p className="text-sm text-gray-800 font-semibold">{item.meaning}</p>
                  <p className="text-xs text-gray-400">{item.hanViet}</p>
                </td>
                <td className="px-4 py-3 text-xs text-gray-500" style={{ fontFamily: "'Noto Sans JP', sans-serif" }}>
                  {item.onyomi} / {item.kunyomi}
                </td>
                <td className="px-4 py-3">
                  <span className="text-[11px] font-bold px-2 py-1 rounded-lg bg-[#EEF2FF] text-[#1D4ED8]">{item.jlpt}</span>
                </td>
                <td className="px-4 py-3">
                  <span className="text-[11px] font-bold px-2 py-1 rounded-lg bg-amber-50 text-amber-700 border border-amber-100 capitalize">{item.status}</span>
                </td>
                <td className="px-4 py-3">
                  <div className="flex flex-wrap gap-1">
                    {item.tags.slice(0, 2).map(tag => (
                      <span key={tag} className="text-[10px] px-2 py-0.5 rounded-full bg-gray-100 text-gray-600">#{tag}</span>
                    ))}
                  </div>
                </td>
                <td className="px-4 py-3 text-xs text-gray-400">{item.updatedAt}</td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-1.5">
                    <button onClick={() => openEdit(item)} className="w-7 h-7 rounded-lg border border-gray-200 flex items-center justify-center hover:bg-gray-100 transition-colors">
                      <Edit3 size={12} className="text-gray-500" />
                    </button>
                    <button onClick={() => { void onDelete(item.id); }} className="w-7 h-7 rounded-lg border border-red-100 flex items-center justify-center hover:bg-red-50 transition-colors">
                      <Trash2 size={12} className="text-red-400" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <AnimatePresence>
        {showForm && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl p-6">
              <div className="flex items-center justify-between mb-5">
                <h3 className="font-bold text-gray-800 text-lg">{editing ? 'Edit System Kanji' : 'Create System Kanji'}</h3>
                <button onClick={() => setShowForm(false)} className="w-7 h-7 bg-gray-100 rounded-full flex items-center justify-center hover:bg-gray-200 transition-colors">
                  <X size={14} className="text-gray-500" />
                </button>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <input value={form.char} onChange={e => setForm(prev => ({ ...prev, char: e.target.value }))} placeholder="Kanji" className="px-3 py-2.5 border-2 border-gray-200 rounded-xl outline-none focus:border-[#1D4ED8] text-sm" />
                <input value={form.hanViet} onChange={e => setForm(prev => ({ ...prev, hanViet: e.target.value }))} placeholder="Han Viet" className="px-3 py-2.5 border-2 border-gray-200 rounded-xl outline-none focus:border-[#1D4ED8] text-sm" />
                <input value={form.meaning} onChange={e => setForm(prev => ({ ...prev, meaning: e.target.value }))} placeholder="Meaning" className="px-3 py-2.5 border-2 border-gray-200 rounded-xl outline-none focus:border-[#1D4ED8] text-sm" />
                <input type="number" min={1} value={form.strokes} onChange={e => setForm(prev => ({ ...prev, strokes: Number(e.target.value) || 1 }))} placeholder="Strokes" className="px-3 py-2.5 border-2 border-gray-200 rounded-xl outline-none focus:border-[#1D4ED8] text-sm" />
                <input value={form.onyomi} onChange={e => setForm(prev => ({ ...prev, onyomi: e.target.value }))} placeholder="Onyomi" className="px-3 py-2.5 border-2 border-gray-200 rounded-xl outline-none focus:border-[#1D4ED8] text-sm" />
                <input value={form.kunyomi} onChange={e => setForm(prev => ({ ...prev, kunyomi: e.target.value }))} placeholder="Kunyomi" className="px-3 py-2.5 border-2 border-gray-200 rounded-xl outline-none focus:border-[#1D4ED8] text-sm" />
                <select value={form.jlpt} onChange={e => setForm(prev => ({ ...prev, jlpt: e.target.value }))} className="px-3 py-2.5 border-2 border-gray-200 rounded-xl outline-none focus:border-[#1D4ED8] text-sm">
                  {['N5', 'N4', 'N3', 'N2', 'N1'].map(l => <option key={l} value={l}>{l}</option>)}
                </select>
                <select value={form.status} onChange={e => setForm(prev => ({ ...prev, status: e.target.value }))} className="px-3 py-2.5 border-2 border-gray-200 rounded-xl outline-none focus:border-[#1D4ED8] text-sm">
                  {['new', 'learning', 'mastered'].map(s => <option key={s} value={s}>{s}</option>)}
                </select>
                <input value={tagsInput} onChange={e => setTagsInput(e.target.value)} placeholder="Tags (comma-separated)" className="col-span-2 px-3 py-2.5 border-2 border-gray-200 rounded-xl outline-none focus:border-[#1D4ED8] text-sm" />
                <textarea value={form.mnemonic} onChange={e => setForm(prev => ({ ...prev, mnemonic: e.target.value }))} rows={3} placeholder="Mnemonic" className="col-span-2 px-3 py-2.5 border-2 border-gray-200 rounded-xl outline-none focus:border-[#1D4ED8] text-sm resize-none" />
              </div>

              <div className="flex items-center gap-3 pt-4">
                <button onClick={() => setShowForm(false)} className="flex-1 py-3 border-2 border-gray-200 rounded-xl text-gray-600 font-semibold hover:bg-gray-50 transition-colors text-sm">Cancel</button>
                <button disabled={busy} onClick={() => { void submit(); }} className="flex-1 py-3 bg-[#1D4ED8] text-white rounded-xl font-semibold hover:bg-[#1E40AF] transition-colors text-sm shadow-sm disabled:opacity-60">
                  {editing ? 'Save Changes' : 'Create Kanji'}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// MAIN COMPONENT
// ═══════════════════════════════════════════════════════════════════════════════
export function AdminDashboard() {
  const navigate = useNavigate();
  const [activePage, setActivePage] = useState<AdminPage>('scraper');
  const [users, setUsers] = useState(MOCK_USERS);
  const [authNotice, setAuthNotice] = useState<string | null>(null);
  const [communityItems, setCommunityItems] = useState(COMMUNITY_CONTENT);
  const [systemKanji, setSystemKanji] = useState<AdminSystemKanji[]>(SYSTEM_KANJI_FALLBACK);

  const handleLogout = useCallback(async () => {
    await logoutCurrentSession();
    navigate('/auth');
  }, [navigate]);

  const handleAuthExpired = useCallback(() => {
    setAuthNotice('Your admin session has expired. Please sign in again.');
    navigate('/auth');
  }, [navigate]);

  useEffect(() => {
    void (async () => {
      try {
        const data = await getAdminData(MOCK_USERS, COMMUNITY_CONTENT);
        const kanjiItems = await getAdminSystemKanji<AdminSystemKanji>(SYSTEM_KANJI_FALLBACK);
        setUsers(data.users);
        setCommunityItems(data.communityItems);
        setSystemKanji(kanjiItems);
        setAuthNotice(null);
      } catch (error) {
        if (isAuthApiError(error)) {
          handleAuthExpired();
          return;
        }

        setAuthNotice('Unable to load latest admin data. Showing local fallback data.');
      }
    })();
  }, [handleAuthExpired]);

  const handleCreateSystemKanji = useCallback(async (payload: Omit<AdminSystemKanji, 'id' | 'updatedAt'>) => {
    const created = await createAdminSystemKanji<AdminSystemKanji>(payload);
    setSystemKanji(prev => [created, ...prev]);
  }, []);

  const handleUpdateSystemKanji = useCallback(async (id: number, payload: Omit<AdminSystemKanji, 'id' | 'updatedAt'>) => {
    const updated = await updateAdminSystemKanji<AdminSystemKanji>(id, payload);
    setSystemKanji(prev => prev.map(item => item.id === id ? updated : item));
  }, []);

  const handleDeleteSystemKanji = useCallback(async (id: number) => {
    await deleteAdminSystemKanji(id);
    setSystemKanji(prev => prev.filter(item => item.id !== id));
  }, []);

  const PAGE_TITLE: Record<AdminPage, { title: string; subtitle: string }> = {
    overview: { title: 'Dashboard Overview', subtitle: 'Platform analytics and system status' },
    users: { title: 'Manage Users', subtitle: 'User accounts, levels, and activity' },
    kanji: { title: 'System Kanji', subtitle: 'Manage shared kanji library and metadata' },
    scraper: { title: 'AI Content Generator', subtitle: 'Extract vocabulary & exercises from any URL' },
    community: { title: 'Community Content', subtitle: 'Review and moderate learner submissions' },
  };

  const current = PAGE_TITLE[activePage];

  return (
    <div className="flex h-screen overflow-hidden bg-[#F1F5F9]" style={{ fontFamily: "'Inter', 'Noto Sans JP', sans-serif" }}>
      {/* Sidebar */}
      <AdminSidebar active={activePage} setActive={setActivePage} onLogout={handleLogout} />

      {/* Main Area */}
      <div className="flex-1 flex flex-col overflow-hidden min-w-0">
        {/* Top Bar */}
        <div className="bg-white border-b border-gray-200 px-7 py-4 shrink-0 flex items-center justify-between">
          <div>
            <h1 className="text-gray-900 font-bold text-base leading-tight">{current.title}</h1>
            <p className="text-gray-400 text-xs mt-0.5">{current.subtitle}</p>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1.5 px-3 py-1.5 bg-green-50 border border-green-100 rounded-xl">
              <div className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse" />
              <span className="text-green-700 text-[11px] font-bold">AI Engine Active</span>
            </div>
            <button className="w-8 h-8 rounded-xl border border-gray-200 flex items-center justify-center hover:bg-gray-50 transition-colors relative">
              <Bell size={15} className="text-gray-500" />
              <span className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 rounded-full flex items-center justify-center">
                <span className="text-white text-[8px] font-bold">3</span>
              </span>
            </button>
            <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-[#1D4ED8] to-[#60A5FA] flex items-center justify-center shadow-sm">
              <span className="text-white text-[10px] font-bold">AD</span>
            </div>
          </div>
        </div>

        {authNotice && (
          <div className="mx-7 mt-4 px-4 py-3 rounded-xl border border-amber-200 bg-amber-50 text-amber-700 text-sm font-medium">
            {authNotice}
          </div>
        )}

        {/* Page Content */}
        <div className="flex-1 flex flex-col overflow-hidden">
          {activePage === 'overview' && <OverviewPage />}
          {activePage === 'users' && <UsersPage users={users} />}
          {activePage === 'kanji' && (
            <KanjiManagementPage
              items={systemKanji}
              onCreate={handleCreateSystemKanji}
              onUpdate={handleUpdateSystemKanji}
              onDelete={handleDeleteSystemKanji}
            />
          )}
          {activePage === 'scraper' && <ScraperPage onAuthError={handleAuthExpired} />}
          {activePage === 'community' && <CommunityPage initialItems={communityItems} />}
        </div>
      </div>
    </div>
  );
}
