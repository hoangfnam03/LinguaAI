import { useState } from 'react';
import { useNavigate } from 'react-router';
import { motion, AnimatePresence } from 'motion/react';
import {
  GraduationCap, Mail, Lock, User, Eye, EyeOff,
  ArrowRight, ArrowLeft, Check, Sparkles, Shield,
  Brain, Mic, Star,
} from 'lucide-react';
import { submitAuth } from '../services/mainScreensService';

type AuthMode = 'signin' | 'signup';

interface FormState {
  name: string;
  email: string;
  password: string;
}

const FEATURE_HIGHLIGHTS = [
  { icon: Mic, label: 'AI Voice Roleplay', color: '#1D4ED8' },
  { icon: Shield, label: 'Mock Exams', color: '#7C3AED' },
  { icon: Brain, label: 'Smart Flashcards', color: '#059669' },
];

const SOCIAL_PROOF = [
  { avatar: 'SK', color: '#1D4ED8' },
  { avatar: 'TY', color: '#7C3AED' },
  { avatar: 'LM', color: '#059669' },
  { avatar: 'JP', color: '#D97706' },
];

function GoogleIcon() {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" xmlns="http://www.w3.org/2000/svg">
      <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
      <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
      <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" />
      <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
    </svg>
  );
}

export function AuthPage() {
  const navigate = useNavigate();
  const [mode, setMode] = useState<AuthMode>('signup');
  const [form, setForm] = useState<FormState>({ name: '', email: '', password: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Partial<FormState>>({});
  const [submitError, setSubmitError] = useState('');

  function validate(): boolean {
    const errs: Partial<FormState> = {};
    if (mode === 'signup' && !form.name.trim()) errs.name = 'Name is required';
    if (!form.email.includes('@')) errs.email = 'Enter a valid email';
    if (form.password.length < 6) errs.password = 'Password must be at least 6 characters';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!validate()) return;
    setLoading(true);
    setSubmitError('');

    try {
      const response = await submitAuth({
        mode,
        name: mode === 'signup' ? form.name : undefined,
        email: form.email,
        password: form.password,
      });
      navigate(response.nextPath);
    } catch {
      setSubmitError('Unable to sign in. Please check your credentials and try again.');
    } finally {
      setLoading(false);
    }
  }

  function switchMode(m: AuthMode) {
    setMode(m);
    setErrors({});
    setSubmitError('');
    setForm({ name: '', email: '', password: '' });
  }

  return (
    <div className="min-h-screen flex" style={{ fontFamily: "'Inter', sans-serif" }}>

      {/* ── Left Panel (decorative) ── */}
      <div className="hidden lg:flex flex-col w-[460px] shrink-0 bg-gradient-to-br from-[#0F172A] via-[#1E293B] to-[#0F172A] relative overflow-hidden">
        {/* Blobs */}
        <div className="absolute top-0 right-0 w-80 h-80 bg-blue-500/15 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-80 h-80 bg-violet-500/10 rounded-full blur-3xl pointer-events-none" />
        {/* Grid overlay */}
        <svg className="absolute inset-0 w-full h-full opacity-5 pointer-events-none" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
              <path d="M 40 0 L 0 0 0 40" fill="none" stroke="white" strokeWidth="1" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#grid)" />
        </svg>

        <div className="flex-1 flex flex-col justify-center px-12 relative z-10">
          {/* Logo */}
          <div className="flex items-center gap-3 mb-12">
            <div className="w-10 h-10 bg-gradient-to-br from-[#1D4ED8] to-[#4F46E5] rounded-xl flex items-center justify-center shadow-lg shadow-blue-900/40">
              <GraduationCap size={20} className="text-white" />
            </div>
            <span className="font-bold text-white text-xl">Lingua<span className="text-[#60A5FA]">AI</span></span>
          </div>

          {/* Headline */}
          <div className="mb-10">
            <h2 className="font-bold text-white mb-4" style={{ fontSize: '2rem', letterSpacing: '-0.02em', lineHeight: 1.25 }}>
              Your JLPT journey<br />starts today 🎌
            </h2>
            <p className="text-slate-400 text-base leading-relaxed">
              Join 10,000+ learners who are passing the JLPT with AI-powered study tools.
            </p>
          </div>

          {/* Feature pills */}
          <div className="space-y-3 mb-10">
            {FEATURE_HIGHLIGHTS.map(({ icon: Icon, label, color }) => (
              <div key={label} className="flex items-center gap-3 p-3.5 bg-white/5 border border-white/10 rounded-2xl">
                <div className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
                  style={{ backgroundColor: `${color}25` }}>
                  <Icon size={17} style={{ color }} />
                </div>
                <span className="text-slate-300 text-sm font-semibold">{label}</span>
                <div className="ml-auto">
                  <Check size={14} className="text-green-400" />
                </div>
              </div>
            ))}
          </div>

          {/* Social proof */}
          <div className="flex items-center gap-3 p-4 bg-white/5 border border-white/10 rounded-2xl">
            <div className="flex -space-x-2">
              {SOCIAL_PROOF.map(({ avatar, color }) => (
                <div key={avatar} className="w-8 h-8 rounded-full border-2 border-slate-800 flex items-center justify-center text-white text-[10px] font-bold"
                  style={{ background: `linear-gradient(135deg, ${color}, ${color}99)` }}>
                  {avatar}
                </div>
              ))}
            </div>
            <div className="flex-1">
              <div className="flex gap-0.5 mb-0.5">
                {[1,2,3,4,5].map(i => <Star key={i} size={11} fill="#EAB308" className="text-yellow-400" />)}
              </div>
              <p className="text-slate-400 text-[11px]">4.9 · Trusted by 10,000+ students</p>
            </div>
          </div>

          {/* Kanji decoration */}
          <div className="mt-10 flex items-center gap-3">
            {['日', '本', '語', '学', '習'].map((char, i) => (
              <motion.div
                key={i}
                animate={{ y: [0, -4, 0] }}
                transition={{ repeat: Infinity, duration: 2.5, delay: i * 0.3 }}
                className="w-10 h-10 bg-white/5 border border-white/10 rounded-xl flex items-center justify-center text-slate-400 font-semibold"
                style={{ fontFamily: "'Noto Sans JP', sans-serif", fontSize: 16 }}
              >
                {char}
              </motion.div>
            ))}
          </div>
        </div>
      </div>

      {/* ── Right Panel (form) ── */}
      <div className="flex-1 flex items-center justify-center p-8 bg-white relative">
        {/* Back button */}
        <button
          onClick={() => navigate('/landing')}
          className="absolute top-6 left-6 flex items-center gap-2 text-gray-500 hover:text-gray-700 text-sm font-medium transition-colors"
        >
          <ArrowLeft size={15} />
          Back to home
        </button>

        <div className="w-full max-w-md">
          {/* Mobile logo */}
          <div className="lg:hidden flex items-center gap-2.5 mb-8">
            <div className="w-9 h-9 bg-gradient-to-br from-[#1D4ED8] to-[#4F46E5] rounded-xl flex items-center justify-center">
              <GraduationCap size={18} className="text-white" />
            </div>
            <span className="font-bold text-gray-900 text-xl">Lingua<span className="text-[#1D4ED8]">AI</span></span>
          </div>

          {/* Tab switcher */}
          <div className="flex bg-gray-100 rounded-2xl p-1 mb-8">
            {(['signin', 'signup'] as AuthMode[]).map(m => (
              <motion.button
                key={m}
                onClick={() => switchMode(m)}
                className={`flex-1 py-2.5 rounded-xl text-sm font-bold transition-all ${mode === m ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
              >
                {m === 'signin' ? 'Sign In' : 'Create Account'}
              </motion.button>
            ))}
          </div>

          <div>
              {/* Heading */}
              <div className="mb-7">
                <h1 className="font-bold text-gray-900 mb-2" style={{ fontSize: '1.75rem', letterSpacing: '-0.02em' }}>
                  {mode === 'signin' ? 'Welcome back 👋' : 'Create your account ✨'}
                </h1>
                <p className="text-gray-400 text-sm">
                  {mode === 'signin'
                    ? 'Sign in to continue your JLPT preparation journey.'
                    : 'Start your 14-day free trial. No credit card required.'}
                </p>
              </div>

              {/* Google button */}
              <motion.button
                whileHover={{ scale: 1.01 }}
                whileTap={{ scale: 0.99 }}
                className="w-full flex items-center justify-center gap-3 py-3.5 border-2 border-gray-200 rounded-2xl font-semibold text-gray-700 text-sm hover:bg-gray-50 hover:border-gray-300 transition-all mb-5"
              >
                <GoogleIcon />
                Continue with Google
              </motion.button>

              {/* Divider */}
              <div className="flex items-center gap-4 mb-5">
                <div className="flex-1 h-px bg-gray-200" />
                <span className="text-gray-400 text-xs font-semibold">OR</span>
                <div className="flex-1 h-px bg-gray-200" />
              </div>

              {/* Form */}
              <form onSubmit={handleSubmit} className="space-y-4">
                {submitError && (
                  <div className="px-4 py-3 bg-red-50 border border-red-200 rounded-xl text-sm text-red-600 font-medium">
                    {submitError}
                  </div>
                )}

                {/* Name field (signup only) */}
                <AnimatePresence>
                  {mode === 'signup' && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      className="overflow-hidden"
                    >
                      <div className="pb-0.5">
                        <label className="block text-gray-700 text-sm font-semibold mb-1.5">Full Name</label>
                        <div className={`flex items-center gap-3 border-2 rounded-2xl px-4 py-3 transition-all ${errors.name ? 'border-red-300 bg-red-50' : 'border-gray-200 focus-within:border-[#1D4ED8] focus-within:bg-blue-50/30'}`}>
                          <User size={16} className="text-gray-400 shrink-0" />
                          <input
                            type="text"
                            value={form.name}
                            onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                            placeholder="Sarah Kim"
                            className="flex-1 text-gray-800 text-sm outline-none bg-transparent placeholder:text-gray-400"
                          />
                        </div>
                        {errors.name && <p className="text-red-500 text-xs mt-1 ml-1">{errors.name}</p>}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Email */}
                <div>
                  <label className="block text-gray-700 text-sm font-semibold mb-1.5">Email Address</label>
                  <div className={`flex items-center gap-3 border-2 rounded-2xl px-4 py-3 transition-all ${errors.email ? 'border-red-300 bg-red-50' : 'border-gray-200 focus-within:border-[#1D4ED8] focus-within:bg-blue-50/30'}`}>
                    <Mail size={16} className="text-gray-400 shrink-0" />
                    <input
                      type="email"
                      value={form.email}
                      onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
                      placeholder="sarah@example.com"
                      className="flex-1 text-gray-800 text-sm outline-none bg-transparent placeholder:text-gray-400"
                    />
                  </div>
                  {errors.email && <p className="text-red-500 text-xs mt-1 ml-1">{errors.email}</p>}
                </div>

                {/* Password */}
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="text-gray-700 text-sm font-semibold">Password</label>
                    {mode === 'signin' && (
                      <button type="button" className="text-[#1D4ED8] text-xs font-semibold hover:underline">Forgot password?</button>
                    )}
                  </div>
                  <div className={`flex items-center gap-3 border-2 rounded-2xl px-4 py-3 transition-all ${errors.password ? 'border-red-300 bg-red-50' : 'border-gray-200 focus-within:border-[#1D4ED8] focus-within:bg-blue-50/30'}`}>
                    <Lock size={16} className="text-gray-400 shrink-0" />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      value={form.password}
                      onChange={e => setForm(f => ({ ...f, password: e.target.value }))}
                      placeholder={mode === 'signup' ? 'Min. 6 characters' : '••••••••'}
                      className="flex-1 text-gray-800 text-sm outline-none bg-transparent placeholder:text-gray-400"
                    />
                    <button type="button" onClick={() => setShowPassword(s => !s)}
                      className="shrink-0 text-gray-400 hover:text-gray-600 transition-colors">
                      {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                    </button>
                  </div>
                  {errors.password && <p className="text-red-500 text-xs mt-1 ml-1">{errors.password}</p>}
                </div>

                {/* Password strength (signup only) */}
                <AnimatePresence>
                  {mode === 'signup' && form.password.length > 0 && (
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                      <div className="flex gap-1.5 mb-1.5">
                        {[1, 2, 3, 4].map(i => {
                          const strength = Math.min(4, Math.floor(form.password.length / 2));
                          return (
                            <div key={i} className="flex-1 h-1.5 rounded-full transition-colors"
                              style={{ backgroundColor: i <= strength ? (strength <= 1 ? '#EF4444' : strength <= 2 ? '#F97316' : strength <= 3 ? '#EAB308' : '#22C55E') : '#E5E7EB' }} />
                          );
                        })}
                      </div>
                      <p className="text-xs text-gray-400">
                        {form.password.length < 4 ? 'Weak' : form.password.length < 8 ? 'Fair' : form.password.length < 12 ? 'Good' : 'Strong'} password
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Terms (signup only) */}
                {mode === 'signup' && (
                  <p className="text-gray-400 text-xs leading-relaxed">
                    By creating an account, you agree to our{' '}
                    <a href="#" className="text-[#1D4ED8] hover:underline font-medium">Terms of Service</a>{' '}
                    and{' '}
                    <a href="#" className="text-[#1D4ED8] hover:underline font-medium">Privacy Policy</a>.
                  </p>
                )}

                {/* Submit */}
                <motion.button
                  type="submit"
                  disabled={loading}
                  whileHover={!loading ? { scale: 1.01, boxShadow: '0 10px 30px rgba(29,78,216,0.3)' } : {}}
                  whileTap={!loading ? { scale: 0.99 } : {}}
                  className="w-full flex items-center justify-center gap-2 py-4 bg-gradient-to-r from-[#1D4ED8] to-[#4F46E5] text-white font-bold rounded-2xl text-sm shadow-lg shadow-blue-200/50 transition-all disabled:opacity-70 disabled:cursor-not-allowed mt-2"
                >
                  {loading ? (
                    <div className="flex items-center gap-2">
                      <motion.div
                        animate={{ rotate: 360 }}
                        transition={{ repeat: Infinity, duration: 0.8, ease: 'linear' }}
                        className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full"
                      />
                      {mode === 'signin' ? 'Signing in…' : 'Creating account…'}
                    </div>
                  ) : (
                    <>
                      {mode === 'signin' ? 'Sign In' : 'Sign Up'}
                      <ArrowRight size={16} />
                    </>
                  )}
                </motion.button>
              </form>

              {/* Switch mode link */}
              <p className="text-center text-gray-400 text-sm mt-6">
                {mode === 'signin' ? "Don't have an account? " : "Already have an account? "}
                <button onClick={() => switchMode(mode === 'signin' ? 'signup' : 'signin')}
                  className="text-[#1D4ED8] font-semibold hover:underline">
                  {mode === 'signin' ? 'Create account' : 'Sign in'}
                </button>
              </p>
          </div>
        </div>
      </div>
    </div>
  );
}
