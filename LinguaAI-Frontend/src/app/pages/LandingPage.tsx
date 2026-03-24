import { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router';
import { motion, useInView, AnimatePresence } from 'motion/react';
import {
  GraduationCap, Mic, Shield, Brain, Star, ArrowRight, Play,
  Check, Zap, Users, BookOpen, ChevronRight, Menu, X,
  Flame, Trophy, BarChart2, Hash, Headphones, MessageSquare,
  Twitter, Github, Linkedin, Globe, Sparkles, Activity,
  CheckCircle2, Volume2,
} from 'lucide-react';
import { getLandingRoute } from '../services/mainScreensService';

// ─── Data ──────────────────────────────────────────────────────────────────────
const NAV_LINKS = ['Features', 'Pricing', 'Testimonials', 'About'];

const FEATURES = [
  {
    icon: Mic,
    emoji: '🗣️',
    title: 'AI Voice Roleplay',
    desc: 'Practice speaking naturally with AI personas in real-life scenarios — ordering food, office conversations, travel situations.',
    color: '#1D4ED8',
    bg: '#EEF2FF',
    border: '#C7D2FE',
    tag: 'Speaking & Listening',
    points: ['Real-time pronunciation feedback', 'Contextual grammar hints', 'Native-speed conversation'],
  },
  {
    icon: Shield,
    emoji: '🛡️',
    title: 'Proctored Mock Tests',
    desc: 'Simulate real JLPT exam conditions with AI-proctored timed tests, adaptive scoring, and detailed performance reports.',
    color: '#7C3AED',
    bg: '#F5F3FF',
    border: '#DDD6FE',
    tag: 'Exam Simulation',
    points: ['Full N5–N1 question banks', 'AI-proctored sessions', 'Instant score analysis'],
  },
  {
    icon: Brain,
    emoji: '🧠',
    title: 'Smart Flashcards',
    desc: 'Spaced repetition system powered by AI that adapts to your weak points — learn 3× faster than traditional methods.',
    color: '#059669',
    bg: '#ECFDF5',
    border: '#6EE7B7',
    tag: 'Vocabulary & Kanji',
    points: ['SRS algorithm adapted to you', 'Stroke order animations', '2,000+ N3 kanji covered'],
  },
];

const STATS = [
  { value: '10,000+', label: 'Active Students', icon: Users, color: '#1D4ED8' },
  { value: '98%', label: 'JLPT Pass Rate', icon: Trophy, color: '#16A34A' },
  { value: '50,000+', label: 'Exercises Generated', icon: Zap, color: '#7C3AED' },
  { value: '4.9★', label: 'Average Rating', icon: Star, color: '#D97706' },
];

const TESTIMONIALS = [
  {
    name: 'Sarah Kim',
    role: 'JLPT N3 Passer · 2025',
    avatar: 'SK',
    color: '#1D4ED8',
    quote: 'LinguaAI\'s voice roleplay feature transformed my speaking confidence. I passed N3 on my first attempt after just 3 months of practice. The AI feedback is incredibly accurate.',
    level: 'N3',
    stars: 5,
  },
  {
    name: 'Marcus Chen',
    role: 'JLPT N2 Passer · 2025',
    avatar: 'MC',
    color: '#7C3AED',
    quote: 'The smart flashcard system is a game changer. It knew exactly which kanji I kept forgetting and drilled me on them daily. Went from N3 to N2 in 6 months.',
    level: 'N2',
    stars: 5,
  },
  {
    name: 'Priya Sharma',
    role: 'JLPT N4 Passer · 2026',
    avatar: 'PS',
    color: '#059669',
    quote: 'The mock test simulation felt like the real exam. My test anxiety was completely gone on exam day because I had already "done it" dozens of times on LinguaAI.',
    level: 'N4',
    stars: 5,
  },
];

const PLANS = [
  {
    name: 'Free',
    price: '$0',
    period: '',
    desc: 'Perfect for getting started',
    color: '#6B7280',
    features: ['50 flashcards/day', '2 mock tests/month', 'Basic AI conversation', 'N5 & N4 content'],
    cta: 'Get Started Free',
    highlighted: false,
  },
  {
    name: 'Pro',
    price: '$12',
    period: '/month',
    desc: 'For serious JLPT learners',
    color: '#1D4ED8',
    badge: 'Most Popular',
    features: ['Unlimited flashcards', 'Unlimited mock tests', 'Full AI Voice Roleplay', 'All N5–N1 content', 'AI grammar feedback', 'Progress analytics'],
    cta: 'Start Free Trial',
    highlighted: true,
  },
  {
    name: 'Team',
    price: '$29',
    period: '/month',
    desc: 'For schools & study groups',
    color: '#7C3AED',
    features: ['Everything in Pro', 'Up to 10 members', 'Admin dashboard', 'Custom lesson creation', 'Priority support'],
    cta: 'Contact Us',
    highlighted: false,
  },
];

// ─── App Mockup ───────────────────────────────────────────────────────────────
function AppMockup() {
  return (
    <div className="relative select-none" style={{ width: 520, height: 400 }}>
      {/* Glow behind */}
      <div className="absolute inset-0 bg-gradient-to-br from-blue-400/20 via-violet-400/10 to-transparent rounded-3xl blur-3xl" />

      {/* Floating badge — top right */}
      <motion.div
        initial={{ opacity: 0, x: 20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ delay: 0.8 }}
        className="absolute -top-4 -right-4 z-20"
      >
        <motion.div
          animate={{ y: [0, -6, 0] }}
          transition={{ repeat: Infinity, duration: 3.5, ease: 'easeInOut', delay: 0.5 }}
          className="bg-white rounded-2xl shadow-xl px-4 py-2.5 border border-gray-100 flex items-center gap-2.5"
        >
          <div className="w-8 h-8 bg-gradient-to-br from-green-400 to-emerald-500 rounded-xl flex items-center justify-center shadow-sm">
            <Trophy size={14} className="text-white" />
          </div>
          <div>
            <p className="text-gray-800 text-xs font-bold leading-tight">JLPT N3 Ready!</p>
            <p className="text-green-600 text-[10px] font-semibold">78% to next level</p>
          </div>
        </motion.div>
      </motion.div>

      {/* Floating badge — bottom left */}
      <motion.div
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ delay: 1 }}
        className="absolute -bottom-4 -left-6 z-20"
      >
        <motion.div
          animate={{ y: [0, -8, 0] }}
          transition={{ repeat: Infinity, duration: 4.5, ease: 'easeInOut' }}
          className="bg-white rounded-2xl shadow-xl px-4 py-2.5 border border-gray-100 flex items-center gap-2.5"
        >
          <span className="text-2xl">🔥</span>
          <div>
            <p className="text-gray-800 text-xs font-bold">34 Day Streak</p>
            <p className="text-orange-500 text-[10px] font-semibold">Keep it up!</p>
          </div>
        </motion.div>
      </motion.div>

      {/* Floating badge — left-center */}
      <motion.div
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ delay: 1.2 }}
        className="absolute top-1/2 -left-10 -translate-y-1/2 z-20"
      >
        <motion.div
          animate={{ y: [0, 5, 0] }}
          transition={{ repeat: Infinity, duration: 3.8, ease: 'easeInOut', delay: 1 }}
          className="bg-gradient-to-br from-[#1D4ED8] to-[#4F46E5] rounded-2xl shadow-xl px-3 py-2.5 flex flex-col items-center gap-1"
        >
          <p className="text-white text-[10px] font-semibold opacity-80">XP Today</p>
          <p className="text-white font-bold text-base leading-none">+340</p>
          <div className="flex gap-0.5">
            {[1,2,3,4,5].map(i => (
              <div key={i} className={`w-1.5 h-1.5 rounded-full ${i <= 4 ? 'bg-white' : 'bg-white/30'}`} />
            ))}
          </div>
        </motion.div>
      </motion.div>

      {/* Main browser card */}
      <motion.div
        animate={{ y: [0, -8, 0] }}
        transition={{ repeat: Infinity, duration: 6, ease: 'easeInOut' }}
        className="absolute inset-4 bg-white rounded-3xl shadow-2xl shadow-blue-100/50 overflow-hidden border border-gray-200/80 z-10"
        style={{ boxShadow: '0 32px 80px rgba(29,78,216,0.12), 0 8px 24px rgba(0,0,0,0.08)' }}
      >
        {/* Browser chrome */}
        <div className="flex items-center gap-2 px-4 py-2.5 bg-gray-50 border-b border-gray-200">
          <div className="flex gap-1.5">
            <div className="w-3 h-3 rounded-full bg-red-400" />
            <div className="w-3 h-3 rounded-full bg-yellow-400" />
            <div className="w-3 h-3 rounded-full bg-green-400" />
          </div>
          <div className="flex-1 mx-3">
            <div className="bg-white border border-gray-200 rounded-lg px-3 py-1 flex items-center gap-1.5">
              <div className="w-2 h-2 rounded-full bg-green-500" />
              <span className="text-gray-400 text-[10px] font-medium">app.linguaai.io</span>
            </div>
          </div>
        </div>

        {/* App content */}
        <div className="flex h-full">
          {/* Mini sidebar */}
          <div className="w-12 bg-[#0F172A] flex flex-col items-center py-3 gap-3 shrink-0">
            <div className="w-7 h-7 bg-gradient-to-br from-[#1D4ED8] to-[#60A5FA] rounded-lg flex items-center justify-center">
              <GraduationCap size={13} className="text-white" />
            </div>
            <div className="w-1 h-4 rounded-full bg-slate-700" />
            {[Hash, BookOpen, Headphones, Mic, Shield].map((Icon, i) => (
              <div key={i} className={`w-7 h-7 rounded-lg flex items-center justify-center ${i === 0 ? 'bg-[#1D4ED8]' : 'bg-slate-800 hover:bg-slate-700'}`}>
                <Icon size={12} className={i === 0 ? 'text-white' : 'text-slate-500'} />
              </div>
            ))}
          </div>

          {/* Main dashboard */}
          <div className="flex-1 bg-[#F8FAFC] p-3 overflow-hidden">
            {/* Greeting */}
            <div className="flex items-center justify-between mb-2">
              <div>
                <p className="text-gray-900 font-bold text-sm">Good morning, Sarah 🌸</p>
                <div className="flex items-center gap-1.5 mt-0.5">
                  <span className="text-[10px] bg-[#EEF2FF] text-[#1D4ED8] font-bold px-2 py-0.5 rounded-full">JLPT N3</span>
                  <span className="text-gray-400 text-[10px]">Day 34 of your journey</span>
                </div>
              </div>
              <div className="w-7 h-7 bg-gradient-to-br from-[#1D4ED8] to-[#60A5FA] rounded-full flex items-center justify-center">
                <span className="text-white text-[10px] font-bold">SK</span>
              </div>
            </div>

            {/* Stats row */}
            <div className="grid grid-cols-3 gap-1.5 mb-2">
              {[
                { label: 'XP Today', value: '840', icon: Zap, color: '#EAB308', bg: '#FEFCE8' },
                { label: 'Accuracy', value: '84%', icon: Trophy, color: '#059669', bg: '#ECFDF5' },
                { label: 'Reviewed', value: '47', icon: Brain, color: '#7C3AED', bg: '#F5F3FF' },
              ].map(({ label, value, icon: Icon, color, bg }) => (
                <div key={label} className="rounded-xl p-2 border border-gray-100" style={{ backgroundColor: bg }}>
                  <Icon size={11} className="mb-1" style={{ color }} />
                  <p className="font-bold text-gray-800 text-xs leading-none">{value}</p>
                  <p className="text-gray-400 text-[8px] mt-0.5">{label}</p>
                </div>
              ))}
            </div>

            {/* Kanji card */}
            <div className="bg-white border border-gray-100 rounded-xl p-2.5 mb-2 flex items-center gap-3">
              <div className="w-12 h-12 bg-gradient-to-br from-[#EEF2FF] to-[#F5F3FF] rounded-xl flex items-center justify-center border border-[#C7D2FE] shrink-0">
                <span className="font-bold text-[#1D4ED8]" style={{ fontSize: 22, fontFamily: "'Noto Sans JP', sans-serif" }}>漢</span>
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-1 mb-0.5">
                  <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wide">Today's Kanji</p>
                  <span className="text-[8px] bg-[#EEF2FF] text-[#1D4ED8] font-bold px-1.5 py-0.5 rounded-full">N3</span>
                </div>
                <p className="text-gray-800 font-bold text-xs" style={{ fontFamily: "'Noto Sans JP', sans-serif" }}>漢字 · かんじ</p>
                <p className="text-gray-400 text-[10px]">Chinese characters</p>
              </div>
              <div className="shrink-0">
                <div className="w-6 h-6 bg-green-100 rounded-full flex items-center justify-center">
                  <Check size={11} className="text-green-600" />
                </div>
              </div>
            </div>

            {/* AI Voice bar */}
            <div className="bg-gradient-to-r from-[#0F172A] to-[#1E293B] rounded-xl p-2.5 flex items-center gap-2">
              <div className="w-6 h-6 bg-red-500 rounded-full flex items-center justify-center shrink-0 animate-pulse">
                <Mic size={10} className="text-white" />
              </div>
              <div className="flex items-center gap-0.5 flex-1">
                {[3,6,10,14,8,12,16,10,7,13,9,5,11,15,8].map((h, i) => (
                  <motion.div
                    key={i}
                    animate={{ height: [`${h * 0.6}px`, `${h}px`, `${h * 0.4}px`] }}
                    transition={{ repeat: Infinity, duration: 0.7, delay: i * 0.05, ease: 'easeInOut' }}
                    className="rounded-full bg-blue-400"
                    style={{ width: 2.5 }}
                  />
                ))}
              </div>
              <span className="text-slate-400 text-[9px] font-semibold shrink-0">AI Speaking…</span>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
}

// ─── Section: Navbar ──────────────────────────────────────────────────────────
function Navbar({ onAuthClick }: { onAuthClick: () => void }) {
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  return (
    <motion.header
      initial={{ y: -20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      className="fixed top-0 left-0 right-0 z-50 transition-all duration-300"
      style={{
        background: scrolled ? 'rgba(255,255,255,0.95)' : 'rgba(255,255,255,0.85)',
        backdropFilter: 'blur(20px)',
        borderBottom: '1px solid rgba(0,0,0,0.06)',
        boxShadow: scrolled ? '0 4px 24px rgba(0,0,0,0.06)' : 'none',
      }}
    >
      <nav className="max-w-7xl mx-auto px-6 py-4 flex items-center gap-8">
        {/* Logo */}
        <button onClick={() => navigate('/landing')} className="flex items-center gap-2.5 shrink-0">
          <div className="w-9 h-9 bg-gradient-to-br from-[#1D4ED8] to-[#4F46E5] rounded-xl flex items-center justify-center shadow-md shadow-blue-200">
            <GraduationCap size={18} className="text-white" />
          </div>
          <span className="font-bold text-gray-900 text-lg">
            Lingua<span className="text-[#1D4ED8]">AI</span>
          </span>
        </button>

        {/* Desktop nav */}
        <div className="hidden md:flex items-center gap-1 flex-1">
          {NAV_LINKS.map(link => (
            <a key={link} href={`#${link.toLowerCase()}`}
              className="px-4 py-2 text-gray-600 text-sm font-medium hover:text-gray-900 hover:bg-gray-100 rounded-xl transition-all">
              {link}
            </a>
          ))}
        </div>

        {/* Desktop CTA */}
        <div className="hidden md:flex items-center gap-3">
          <button onClick={onAuthClick}
            className="px-5 py-2 text-gray-700 text-sm font-semibold hover:text-[#1D4ED8] transition-colors">
            Log In
          </button>
          <motion.button
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            onClick={onAuthClick}
            className="px-5 py-2.5 bg-gradient-to-r from-[#1D4ED8] to-[#4F46E5] text-white text-sm font-bold rounded-xl shadow-md shadow-blue-200/50 hover:shadow-blue-300/60 transition-all flex items-center gap-1.5">
            Get Started <ArrowRight size={14} />
          </motion.button>
        </div>

        {/* Mobile menu */}
        <button className="md:hidden ml-auto w-8 h-8 flex items-center justify-center rounded-lg hover:bg-gray-100"
          onClick={() => setMobileOpen(m => !m)}>
          {mobileOpen ? <X size={18} /> : <Menu size={18} />}
        </button>
      </nav>

      {/* Mobile dropdown */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}
            className="md:hidden bg-white border-t border-gray-100 px-6 py-4 space-y-2">
            {NAV_LINKS.map(link => (
              <a key={link} href={`#${link.toLowerCase()}`} className="block px-3 py-2 text-gray-700 text-sm font-medium hover:bg-gray-50 rounded-xl"
                onClick={() => setMobileOpen(false)}>{link}</a>
            ))}
            <div className="flex flex-col gap-2 pt-2 border-t border-gray-100">
              <button onClick={onAuthClick} className="w-full py-2.5 text-gray-700 text-sm font-semibold border border-gray-200 rounded-xl hover:bg-gray-50">Log In</button>
              <button onClick={onAuthClick} className="w-full py-2.5 bg-[#1D4ED8] text-white text-sm font-bold rounded-xl">Get Started</button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.header>
  );
}

// ─── Section: Hero ────────────────────────────────────────────────────────────
function HeroSection({ onAuthClick }: { onAuthClick: () => void }) {
  return (
    <section className="pt-28 pb-20 px-6 bg-gradient-to-br from-white via-[#F0F4FF] to-white overflow-hidden relative">
      {/* Background decorations */}
      <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-gradient-to-br from-blue-100/40 via-violet-100/20 to-transparent rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-gradient-to-tr from-green-100/30 to-transparent rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col lg:flex-row items-center gap-16">
          {/* Left: Text */}
          <div className="flex-1 max-w-xl">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="inline-flex items-center gap-2 bg-[#EEF2FF] border border-[#C7D2FE] rounded-full px-4 py-2 mb-6"
            >
              <Sparkles size={14} className="text-[#1D4ED8]" />
              <span className="text-[#1D4ED8] text-sm font-semibold">AI-Powered JLPT Preparation</span>
              <div className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
              <span className="text-green-600 text-xs font-semibold">Now with GPT-4o</span>
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="font-bold text-gray-900 mb-5 leading-tight"
              style={{ fontSize: 'clamp(2.25rem, 5vw, 3.5rem)', letterSpacing: '-0.02em' }}
            >
              Master Japanese{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#1D4ED8] to-[#7C3AED]">with AI.</span>
              <br />
              Pass the JLPT{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#059669] to-[#0891B2]">with confidence.</span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="text-gray-500 text-lg leading-relaxed mb-8"
            >
              The only JLPT prep platform combining AI voice roleplay, adaptive flashcards, and proctored mock tests — so you study smarter and pass faster.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="flex flex-wrap gap-4 mb-8"
            >
              <motion.button
                whileHover={{ scale: 1.03, boxShadow: '0 12px 32px rgba(29,78,216,0.3)' }}
                whileTap={{ scale: 0.97 }}
                onClick={onAuthClick}
                className="flex items-center gap-2 px-7 py-4 bg-gradient-to-r from-[#1D4ED8] to-[#4F46E5] text-white font-bold rounded-2xl shadow-lg shadow-blue-300/40 transition-all"
              >
                Start Free Trial <ArrowRight size={17} />
              </motion.button>
              <motion.button
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                className="flex items-center gap-2.5 px-7 py-4 bg-white text-gray-700 font-bold rounded-2xl border-2 border-gray-200 hover:border-gray-300 hover:bg-gray-50 transition-all"
              >
                <div className="w-7 h-7 bg-[#EEF2FF] rounded-full flex items-center justify-center">
                  <Play size={12} className="text-[#1D4ED8] ml-0.5" fill="currentColor" />
                </div>
                Watch Demo
              </motion.button>
            </motion.div>

            {/* Social proof */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.5 }}
              className="flex items-center gap-4"
            >
              <div className="flex -space-x-2">
                {['#1D4ED8', '#7C3AED', '#059669', '#D97706', '#DC2626'].map((color, i) => (
                  <div key={i} className="w-8 h-8 rounded-full border-2 border-white flex items-center justify-center text-white text-[9px] font-bold"
                    style={{ background: `linear-gradient(135deg, ${color}, ${color}99)`, zIndex: 5 - i }}>
                    {['SK', 'MC', 'PS', 'TY', 'AH'][i]}
                  </div>
                ))}
              </div>
              <div>
                <div className="flex items-center gap-0.5 mb-0.5">
                  {[1,2,3,4,5].map(i => <Star key={i} size={12} fill="#EAB308" className="text-yellow-400" />)}
                  <span className="text-gray-700 text-sm font-bold ml-1">4.9</span>
                </div>
                <p className="text-gray-400 text-xs">from 10,000+ students</p>
              </div>
            </motion.div>
          </div>

          {/* Right: App mockup */}
          <motion.div
            initial={{ opacity: 0, x: 40 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2, duration: 0.6 }}
            className="flex-1 flex justify-center items-center"
          >
            <AppMockup />
          </motion.div>
        </div>
      </div>
    </section>
  );
}

// ─── Section: Features ────────────────────────────────────────────────────────
function FeaturesSection() {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: '-80px' });

  return (
    <section id="features" ref={ref} className="py-24 px-6 bg-white">
      <div className="max-w-7xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          className="text-center mb-14"
        >
          <div className="inline-flex items-center gap-2 bg-gray-100 rounded-full px-4 py-2 mb-4">
            <Zap size={13} className="text-[#1D4ED8]" />
            <span className="text-gray-600 text-sm font-semibold">Why LinguaAI Works</span>
          </div>
          <h2 className="font-bold text-gray-900 mb-4" style={{ fontSize: 'clamp(1.75rem, 3.5vw, 2.75rem)', letterSpacing: '-0.02em' }}>
            Three powerful tools.<br />One guaranteed result.
          </h2>
          <p className="text-gray-500 text-lg max-w-xl mx-auto">
            Each feature is scientifically designed to target the exact skills the JLPT examiners test.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {FEATURES.map((f, i) => (
            <motion.div
              key={f.title}
              initial={{ opacity: 0, y: 30 }}
              animate={inView ? { opacity: 1, y: 0 } : {}}
              transition={{ delay: i * 0.12, duration: 0.5 }}
              whileHover={{ y: -6, boxShadow: '0 24px 60px rgba(0,0,0,0.10)' }}
              className="relative group bg-white border-2 border-gray-100 rounded-3xl p-7 transition-all cursor-default overflow-hidden"
            >
              {/* Background glow on hover */}
              <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity rounded-3xl"
                style={{ background: `radial-gradient(circle at 20% 20%, ${f.color}08, transparent 60%)` }} />

              {/* Icon */}
              <div className="relative w-14 h-14 rounded-2xl flex items-center justify-center mb-5 border-2 shadow-sm"
                style={{ backgroundColor: f.bg, borderColor: f.border }}>
                <span className="text-3xl">{f.emoji}</span>
              </div>

              {/* Tag */}
              <div className="inline-flex items-center gap-1.5 mb-3 px-2.5 py-1 rounded-full text-[11px] font-bold border"
                style={{ backgroundColor: f.bg, color: f.color, borderColor: f.border }}>
                {f.tag}
              </div>

              <h3 className="font-bold text-gray-900 text-xl mb-3">{f.title}</h3>
              <p className="text-gray-500 text-sm leading-relaxed mb-5">{f.desc}</p>

              <ul className="space-y-2.5">
                {f.points.map(pt => (
                  <li key={pt} className="flex items-center gap-2.5">
                    <div className="w-5 h-5 rounded-full flex items-center justify-center shrink-0"
                      style={{ backgroundColor: f.bg }}>
                      <Check size={11} style={{ color: f.color }} />
                    </div>
                    <span className="text-gray-600 text-sm">{pt}</span>
                  </li>
                ))}
              </ul>

              <div className="mt-6 pt-5 border-t border-gray-100 flex items-center gap-2">
                <span className="text-sm font-bold transition-colors" style={{ color: f.color }}>Learn more</span>
                <ChevronRight size={14} style={{ color: f.color }} />
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

// ─── Section: Stats ────────────────────────────────────────────────────────────
function StatsSection() {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true });

  return (
    <section id="pricing" ref={ref}
      className="py-16 px-6 bg-gradient-to-r from-[#0F172A] via-[#1E293B] to-[#0F172A] relative overflow-hidden">
      {/* Decorations */}
      <div className="absolute top-0 left-1/4 w-64 h-64 bg-blue-500/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 right-1/4 w-64 h-64 bg-violet-500/10 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          {STATS.map((s, i) => (
            <motion.div
              key={s.label}
              initial={{ opacity: 0, y: 20 }}
              animate={inView ? { opacity: 1, y: 0 } : {}}
              transition={{ delay: i * 0.1 }}
              className="text-center"
            >
              <div className="w-12 h-12 rounded-2xl mx-auto mb-3 flex items-center justify-center"
                style={{ backgroundColor: `${s.color}20` }}>
                <s.icon size={22} style={{ color: s.color }} />
              </div>
              <motion.p
                initial={{ opacity: 0 }}
                animate={inView ? { opacity: 1 } : {}}
                transition={{ delay: 0.3 + i * 0.1 }}
                className="font-bold text-white mb-1"
                style={{ fontSize: 'clamp(1.5rem, 3vw, 2.25rem)' }}
              >
                {s.value}
              </motion.p>
              <p className="text-slate-400 text-sm font-medium">{s.label}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

// ─── Section: Testimonials ─────────────────────────────────────────────────────
function TestimonialsSection() {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: '-60px' });

  return (
    <section id="testimonials" ref={ref} className="py-24 px-6 bg-[#F8FAFC]">
      <div className="max-w-7xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          className="text-center mb-14"
        >
          <div className="inline-flex items-center gap-2 bg-yellow-50 border border-yellow-200 rounded-full px-4 py-2 mb-4">
            <Star size={13} fill="#EAB308" className="text-yellow-400" />
            <span className="text-yellow-700 text-sm font-semibold">Student Success Stories</span>
          </div>
          <h2 className="font-bold text-gray-900 mb-4" style={{ fontSize: 'clamp(1.75rem, 3.5vw, 2.5rem)', letterSpacing: '-0.02em' }}>
            Real results from real students
          </h2>
          <p className="text-gray-500 text-lg">Join thousands who have already passed their JLPT with LinguaAI</p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {TESTIMONIALS.map((t, i) => (
            <motion.div
              key={t.name}
              initial={{ opacity: 0, y: 30 }}
              animate={inView ? { opacity: 1, y: 0 } : {}}
              transition={{ delay: i * 0.12 }}
              whileHover={{ y: -4 }}
              className="bg-white rounded-3xl p-7 border border-gray-100 shadow-sm hover:shadow-xl transition-all"
            >
              {/* Stars */}
              <div className="flex gap-0.5 mb-4">
                {Array(t.stars).fill(0).map((_, i) => (
                  <Star key={i} size={15} fill="#EAB308" className="text-yellow-400" />
                ))}
              </div>

              {/* Quote */}
              <p className="text-gray-700 text-sm leading-relaxed mb-6">"{t.quote}"</p>

              {/* Author */}
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl flex items-center justify-center text-white text-xs font-bold shrink-0"
                  style={{ background: `linear-gradient(135deg, ${t.color}, ${t.color}99)` }}>
                  {t.avatar}
                </div>
                <div>
                  <p className="text-gray-900 font-bold text-sm">{t.name}</p>
                  <p className="text-gray-400 text-[11px]">{t.role}</p>
                </div>
                <div className="ml-auto">
                  <span className="text-[10px] font-bold px-2.5 py-1 rounded-full bg-[#EEF2FF] text-[#1D4ED8]">
                    Passed {t.level}
                  </span>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

// ─── Section: Pricing ─────────────────────────────────────────────────────────
function PricingSection({ onAuthClick }: { onAuthClick: () => void }) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: '-60px' });

  return (
    <section id="about" ref={ref} className="py-24 px-6 bg-white">
      <div className="max-w-5xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          className="text-center mb-14"
        >
          <h2 className="font-bold text-gray-900 mb-4" style={{ fontSize: 'clamp(1.75rem, 3.5vw, 2.5rem)', letterSpacing: '-0.02em' }}>
            Simple, transparent pricing
          </h2>
          <p className="text-gray-500 text-lg">Start free, upgrade when you're ready. No hidden fees.</p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 items-center">
          {PLANS.map((plan, i) => (
            <motion.div
              key={plan.name}
              initial={{ opacity: 0, y: 30 }}
              animate={inView ? { opacity: 1, y: 0 } : {}}
              transition={{ delay: i * 0.12 }}
              className={`relative rounded-3xl p-7 border-2 transition-all ${plan.highlighted ? 'border-[#1D4ED8] shadow-xl shadow-blue-100 scale-105' : 'border-gray-200 bg-white'}`}
              style={plan.highlighted ? { background: 'linear-gradient(145deg, #EEF2FF, white)' } : {}}
            >
              {plan.badge && (
                <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 bg-gradient-to-r from-[#1D4ED8] to-[#4F46E5] text-white text-xs font-bold px-4 py-1.5 rounded-full shadow-md shadow-blue-200">
                  {plan.badge}
                </div>
              )}
              <div className="mb-5">
                <p className="text-gray-500 text-sm font-semibold mb-1">{plan.name}</p>
                <div className="flex items-baseline gap-0.5">
                  <span className="font-bold text-gray-900" style={{ fontSize: '2.25rem' }}>{plan.price}</span>
                  <span className="text-gray-400 text-sm font-medium">{plan.period}</span>
                </div>
                <p className="text-gray-400 text-[11px] mt-1">{plan.desc}</p>
              </div>

              <ul className="space-y-3 mb-7">
                {plan.features.map(f => (
                  <li key={f} className="flex items-center gap-2.5">
                    <CheckCircle2 size={15} style={{ color: plan.color }} className="shrink-0" />
                    <span className="text-gray-600 text-sm">{f}</span>
                  </li>
                ))}
              </ul>

              <motion.button
                whileTap={{ scale: 0.97 }}
                onClick={onAuthClick}
                className={`w-full py-3.5 rounded-2xl font-bold text-sm transition-all ${plan.highlighted ? 'bg-gradient-to-r from-[#1D4ED8] to-[#4F46E5] text-white shadow-md shadow-blue-200' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}>
                {plan.cta}
              </motion.button>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

// ─── Section: CTA Banner ───────────────────────────────────────────────────────
function CTASection({ onAuthClick }: { onAuthClick: () => void }) {
  return (
    <section className="py-24 px-6 bg-gradient-to-br from-[#1D4ED8] via-[#2D3BE6] to-[#4F46E5] relative overflow-hidden">
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-0 right-0 w-96 h-96 bg-white/5 rounded-full blur-3xl" />
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-violet-500/20 rounded-full blur-3xl" />
        {/* Grid pattern */}
        <svg className="absolute inset-0 w-full h-full opacity-5" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
              <path d="M 40 0 L 0 0 0 40" fill="none" stroke="white" strokeWidth="1" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#grid)" />
        </svg>
      </div>

      <div className="max-w-3xl mx-auto text-center relative">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
        >
          <p className="text-blue-200 text-sm font-semibold mb-4 tracking-wide uppercase">Start your journey today</p>
          <h2 className="font-bold text-white mb-5" style={{ fontSize: 'clamp(1.75rem, 4vw, 3rem)', letterSpacing: '-0.02em' }}>
            Your JLPT success story begins here
          </h2>
          <p className="text-blue-200 text-lg mb-8 leading-relaxed">
            Join 10,000+ students who are studying smarter with AI-powered Japanese learning. First 14 days are completely free.
          </p>
          <div className="flex flex-col sm:flex-row justify-center gap-4">
            <motion.button
              whileHover={{ scale: 1.03, boxShadow: '0 16px 40px rgba(0,0,0,0.3)' }}
              whileTap={{ scale: 0.97 }}
              onClick={onAuthClick}
              className="flex items-center justify-center gap-2 px-8 py-4 bg-white text-[#1D4ED8] font-bold rounded-2xl text-sm shadow-xl transition-all"
            >
              Start Free Trial — No Credit Card <ArrowRight size={16} />
            </motion.button>
          </div>
          <p className="text-blue-300/60 text-xs mt-4">14-day free trial · Cancel anytime · Instant access</p>
        </motion.div>
      </div>
    </section>
  );
}

// ─── Footer ───────────────────────────────────────────────────────────────────
function Footer() {
  const links = {
    Product: ['Features', 'Pricing', 'Changelog', 'Roadmap'],
    Learn: ['JLPT N5–N1', 'HSK 1–6', 'Blog', 'Study Guides'],
    Company: ['About', 'Careers', 'Press', 'Contact'],
    Legal: ['Privacy Policy', 'Terms of Service', 'Cookie Policy'],
  };

  return (
    <footer className="bg-[#0F172A] text-slate-400 py-16 px-6">
      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-2 md:grid-cols-5 gap-10 mb-12">
          {/* Brand */}
          <div className="col-span-2 md:col-span-1">
            <div className="flex items-center gap-2.5 mb-4">
              <div className="w-9 h-9 bg-gradient-to-br from-[#1D4ED8] to-[#4F46E5] rounded-xl flex items-center justify-center">
                <GraduationCap size={16} className="text-white" />
              </div>
              <span className="font-bold text-white text-lg">Lingua<span className="text-[#60A5FA]">AI</span></span>
            </div>
            <p className="text-slate-500 text-sm leading-relaxed mb-5">AI-powered JLPT preparation for the modern learner.</p>
            <div className="flex gap-3">
              {[Twitter, Github, Linkedin, Globe].map((Icon, i) => (
                <button key={i} className="w-8 h-8 rounded-lg bg-slate-800 hover:bg-slate-700 flex items-center justify-center transition-colors">
                  <Icon size={14} className="text-slate-400" />
                </button>
              ))}
            </div>
          </div>

          {/* Links */}
          {Object.entries(links).map(([category, items]) => (
            <div key={category}>
              <p className="text-white text-sm font-semibold mb-4">{category}</p>
              <ul className="space-y-2.5">
                {items.map(item => (
                  <li key={item}>
                    <a href="#" className="text-slate-500 text-sm hover:text-slate-300 transition-colors">{item}</a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="border-t border-slate-800 pt-8 flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-slate-600 text-sm">© 2026 LinguaAI. All rights reserved.</p>
          <div className="flex items-center gap-2 bg-slate-800 px-3 py-1.5 rounded-lg">
            <div className="w-1.5 h-1.5 bg-green-400 rounded-full animate-pulse" />
            <span className="text-slate-400 text-xs">All systems operational</span>
          </div>
        </div>
      </div>
    </footer>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// MAIN EXPORT
// ═══════════════════════════════════════════════════════════════════════════════
export function LandingPage() {
  const navigate = useNavigate();
  const [authPath, setAuthPath] = useState('/auth');

  useEffect(() => {
    void (async () => {
      const route = await getLandingRoute();
      setAuthPath(route);
    })();
  }, []);

  const handleAuthClick = () => navigate(authPath);

  return (
    <div className="min-h-screen bg-white" style={{ fontFamily: "'Inter', sans-serif" }}>
      <Navbar onAuthClick={handleAuthClick} />
      <HeroSection onAuthClick={handleAuthClick} />
      <FeaturesSection />
      <StatsSection />
      <TestimonialsSection />
      <PricingSection onAuthClick={handleAuthClick} />
      <CTASection onAuthClick={handleAuthClick} />
      <Footer />
    </div>
  );
}
