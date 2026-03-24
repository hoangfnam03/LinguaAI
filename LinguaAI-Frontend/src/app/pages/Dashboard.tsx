import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router';
import {
  BookOpen, Shield, Mic, Play, ChevronDown, Flame,
  ArrowRight, Star, Zap, Clock
} from 'lucide-react';
import { motion } from 'motion/react';
import {
  getDashboardHomeContent,
  type DashboardHomeContent,
  type DashboardMenuItem,
} from '../services/dashboardService';

// Circular progress SVG
function CircularProgress({ value, size = 140 }: { value: number; size?: number }) {
  const radius = (size - 16) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (value / 100) * circumference;

  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="-rotate-90">
      <circle
        cx={size / 2}
        cy={size / 2}
        r={radius}
        fill="none"
        stroke="#EEF2FF"
        strokeWidth="10"
      />
      <motion.circle
        cx={size / 2}
        cy={size / 2}
        r={radius}
        fill="none"
        stroke="url(#blueGradient)"
        strokeWidth="10"
        strokeLinecap="round"
        strokeDasharray={circumference}
        initial={{ strokeDashoffset: circumference }}
        animate={{ strokeDashoffset: offset }}
        transition={{ duration: 1.2, ease: 'easeOut' }}
      />
      <defs>
        <linearGradient id="blueGradient" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#1D4ED8" />
          <stop offset="100%" stopColor="#60A5FA" />
        </linearGradient>
      </defs>
    </svg>
  );
}


const menuIcons = {
  'book-open': BookOpen,
  shield: Shield,
  mic: Mic,
  play: Play,
} as const;

export function Dashboard() {
  const navigate = useNavigate();
  const [selectedLang, setSelectedLang] = useState(0);
  const [showLangDropdown, setShowLangDropdown] = useState(false);
  const [homeContent, setHomeContent] = useState<DashboardHomeContent | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const loadHomeContent = useCallback(async () => {
    setIsLoading(true);
    setLoadError(null);

    try {
      const content = await getDashboardHomeContent();
      setHomeContent(content);
      setSelectedLang((current) => {
        if (content.languages.length === 0) {
          return 0;
        }

        return Math.min(current, content.languages.length - 1);
      });
    } catch (error) {
      setLoadError(error instanceof Error ? error.message : 'Failed to load dashboard data.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadHomeContent();
  }, [loadHomeContent]);

  if (isLoading || !homeContent) {
    return (
      <div className="flex flex-col min-h-full bg-white px-5 pt-12">
        <p className="text-gray-500 text-sm">Loading dashboard...</p>
      </div>
    );
  }

  if (loadError) {
    return (
      <div className="flex flex-col min-h-full bg-white px-5 pt-12 gap-4">
        <p className="text-red-600 text-sm">{loadError}</p>
        <button
          onClick={() => void loadHomeContent()}
          className="w-fit px-4 py-2 rounded-xl bg-[#1D4ED8] text-white text-sm font-semibold"
        >
          Try again
        </button>
      </div>
    );
  }

  const dailyProgress = homeContent.dailyProgress;
  const streakDays = homeContent.streakDays;
  const activeLanguage =
    homeContent.languages[selectedLang] ?? homeContent.languages[0] ?? { flag: '🌐', label: 'Language', color: '#1D4ED8' };

  return (
    <div className="flex flex-col min-h-full bg-white">
      {/* Header */}
      <div className="flex items-center justify-between px-5 pt-12 pb-4 bg-white">
        {/* Avatar + Greeting */}
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-linear-to-br from-[#1D4ED8] to-[#60A5FA] flex items-center justify-center shadow-md ring-2 ring-[#EEF2FF]">
            <span className="text-white text-sm font-semibold">SK</span>
          </div>
          <div>
            <p className="text-[11px] text-gray-400">Good morning 🌸</p>
            <p className="text-sm font-semibold text-gray-800">Sarah K.</p>
          </div>
        </div>

        {/* Right: Streak + Lang Picker */}
        <div className="flex items-center gap-2">
          {/* Streak */}
          <div className="flex items-center gap-1 bg-orange-50 px-3 py-1.5 rounded-full border border-orange-100">
            <Flame size={15} className="text-orange-500 fill-orange-400" />
            <span className="text-orange-600 text-xs font-bold">{streakDays}</span>
          </div>

          {/* Language Dropdown */}
          <div className="relative">
            <button
              onClick={() => setShowLangDropdown(!showLangDropdown)}
              className="flex items-center gap-1.5 bg-[#EEF2FF] border border-[#C7D2FE] px-3 py-1.5 rounded-full"
            >
              <span className="text-sm">{activeLanguage.flag}</span>
              <span className="text-xs font-semibold text-[#1D4ED8]">{activeLanguage.label}</span>
              <ChevronDown size={12} className="text-[#1D4ED8]" />
            </button>
            {showLangDropdown && (
              <div className="absolute right-0 top-10 bg-white rounded-xl shadow-xl border border-gray-100 overflow-hidden z-20 min-w-32.5">
                {homeContent.languages.map((lang, i) => (
                  <button
                    key={lang.label}
                    onClick={() => { setSelectedLang(i); setShowLangDropdown(false); }}
                    className={`w-full flex items-center gap-2 px-4 py-2.5 text-sm hover:bg-gray-50 transition-colors ${selectedLang === i ? 'bg-[#EEF2FF] text-[#1D4ED8] font-semibold' : 'text-gray-700'}`}
                  >
                    <span>{lang.flag}</span>
                    <span>{lang.label}</span>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="flex flex-col gap-5 px-5 pb-6">
        {/* Daily Goal Progress Card */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="bg-linear-to-br from-[#1D4ED8] to-[#3B82F6] rounded-2xl p-5 shadow-lg shadow-blue-200"
        >
          <div className="flex items-center justify-between">
            <div className="flex flex-col gap-1">
              <p className="text-blue-100 text-xs font-medium">Daily Goal</p>
              <h2 className="text-white text-xl font-bold">Progress</h2>
              <div className="mt-2 flex items-center gap-1.5">
                <Zap size={14} className="text-yellow-300 fill-yellow-300" />
                <span className="text-yellow-200 text-xs font-semibold">{homeContent.xpToday} / {homeContent.xpGoal} XP Today</span>
              </div>
              <div className="mt-3 space-y-1.5">
                {[
                  { label: 'Vocab', done: true },
                  { label: 'Kanji', done: true },
                  { label: 'Listening', done: false },
                ].map(item => (
                  <div key={item.label} className="flex items-center gap-2">
                    <div className={`w-4 h-4 rounded-full flex items-center justify-center ${item.done ? 'bg-green-400' : 'bg-white/20'}`}>
                      {item.done && <span className="text-white text-[9px]">✓</span>}
                    </div>
                    <span className={`text-xs ${item.done ? 'text-blue-100' : 'text-blue-200/60'}`}>{item.label}</span>
                  </div>
                ))}
              </div>
            </div>
            <div className="relative flex items-center justify-center">
              <CircularProgress value={dailyProgress} size={130} />
              <div className="absolute flex flex-col items-center">
                <span className="text-3xl font-bold text-white">{dailyProgress}%</span>
                <span className="text-blue-200 text-[10px]">Complete</span>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Menu Grid */}
        <div>
          <h3 className="text-gray-800 font-semibold mb-3">What to practice?</h3>
          <div className="grid grid-cols-2 gap-3">
            {homeContent.menuItems.map((item, i) => {
              const Icon = menuIcons[item.iconKey as DashboardMenuItem['iconKey']];
              return (
                <motion.button
                  key={item.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.4, delay: i * 0.08 }}
                  onClick={() => navigate(item.path)}
                  className="flex flex-col items-start p-4 rounded-2xl border border-gray-100 shadow-sm hover:shadow-md transition-all active:scale-95 text-left"
                  style={{ backgroundColor: item.bg }}
                >
                  <div className="w-10 h-10 rounded-xl flex items-center justify-center mb-3" style={{ backgroundColor: `${item.color}18` }}>
                    <Icon size={20} style={{ color: item.color }} />
                  </div>
                  <p className="font-semibold text-gray-800 text-sm leading-tight">{item.title}</p>
                  <p className="text-gray-500 text-xs mt-0.5">{item.subtitle}</p>
                  <div className="mt-2 flex items-center gap-1">
                    <Star size={10} style={{ color: item.color, fill: item.color }} />
                    <span className="text-[10px] font-semibold" style={{ color: item.color }}>{item.xp}</span>
                  </div>
                </motion.button>
              );
            })}
          </div>
        </div>

        {/* Continue Learning */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-gray-800 font-semibold">Continue Learning</h3>
            <button className="text-[#1D4ED8] text-xs font-semibold">See all</button>
          </div>
          <div className="flex flex-col gap-2">
            {homeContent.recentLessons.map((lesson, i) => (
              <motion.button
                key={lesson.title}
                initial={{ opacity: 0, x: -16 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.4, delay: 0.3 + i * 0.1 }}
                onClick={() => navigate('/practice')}
                className="flex items-center gap-4 p-4 bg-gray-50 rounded-2xl border border-gray-100 hover:bg-blue-50 hover:border-blue-100 transition-all text-left group"
              >
                <div className="w-11 h-11 rounded-xl bg-white shadow-sm flex items-center justify-center text-2xl shrink-0 border border-gray-100">
                  {lesson.emoji}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between mb-1">
                    <p className="text-gray-800 text-sm font-semibold truncate">{lesson.title}</p>
                    <ArrowRight size={14} className="text-gray-400 group-hover:text-[#1D4ED8] transition-colors shrink-0 ml-2" />
                  </div>
                  <p className="text-gray-500 text-xs mb-2">{lesson.subtitle}</p>
                  <div className="flex items-center gap-2">
                    <div className="flex-1 h-1.5 bg-gray-200 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-[#1D4ED8] rounded-full"
                        style={{ width: `${lesson.progress}%` }}
                      />
                    </div>
                    <span className="text-[10px] text-gray-400 shrink-0">{lesson.progress}%</span>
                  </div>
                </div>
                <div className="flex flex-col items-end shrink-0">
                  <div className="flex items-center gap-1 text-gray-400">
                    <Clock size={10} />
                    <span className="text-[10px]">{lesson.time}</span>
                  </div>
                </div>
              </motion.button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}