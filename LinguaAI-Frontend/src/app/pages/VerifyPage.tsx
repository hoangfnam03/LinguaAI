import { useState, useRef, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router';
import { motion, AnimatePresence } from 'motion/react';
import {
  GraduationCap, ArrowLeft, RefreshCw, CheckCircle2,
  Mail, ShieldCheck, ArrowRight,
} from 'lucide-react';
import { resendOtpCode, verifyOtp } from '../services/mainScreensService';

const OTP_LENGTH = 6;
const RESEND_TIMEOUT = 59;

// ─── Animated envelope icon ───────────────────────────────────────────────────
function EnvelopeIcon() {
  return (
    <div className="relative">
      {/* Outer pulse */}
      <motion.div
        animate={{ scale: [1, 1.15, 1], opacity: [0.3, 0.1, 0.3] }}
        transition={{ repeat: Infinity, duration: 2.5, ease: 'easeInOut' }}
        className="absolute inset-0 rounded-full bg-blue-200"
        style={{ margin: '-12px' }}
      />
      <motion.div
        animate={{ scale: [1, 1.08, 1], opacity: [0.4, 0.15, 0.4] }}
        transition={{ repeat: Infinity, duration: 2.5, ease: 'easeInOut', delay: 0.3 }}
        className="absolute inset-0 rounded-full bg-blue-300"
        style={{ margin: '-6px' }}
      />

      {/* Main icon container */}
      <motion.div
        animate={{ y: [0, -5, 0] }}
        transition={{ repeat: Infinity, duration: 3, ease: 'easeInOut' }}
        className="w-24 h-24 bg-gradient-to-br from-[#1D4ED8] to-[#4F46E5] rounded-3xl flex items-center justify-center shadow-2xl shadow-blue-300/50 relative z-10"
      >
        <Mail size={40} className="text-white" />

        {/* Badge dot */}
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ delay: 0.5, type: 'spring' }}
          className="absolute -top-2 -right-2 w-7 h-7 bg-green-500 rounded-full border-4 border-white flex items-center justify-center shadow-md"
        >
          <CheckCircle2 size={14} className="text-white" strokeWidth={2.5} />
        </motion.div>
      </motion.div>
    </div>
  );
}

// ─── OTP Input ────────────────────────────────────────────────────────────────
function OTPInput({
  value,
  onChange,
  disabled,
}: {
  value: string[];
  onChange: (val: string[]) => void;
  disabled: boolean;
}) {
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  function handleChange(i: number, char: string) {
    const sanitized = char.replace(/\D/g, '').slice(-1);
    const next = [...value];
    next[i] = sanitized;
    onChange(next);
    if (sanitized && i < OTP_LENGTH - 1) {
      inputRefs.current[i + 1]?.focus();
    }
  }

  function handleKeyDown(i: number, e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === 'Backspace') {
      if (value[i]) {
        const next = [...value];
        next[i] = '';
        onChange(next);
      } else if (i > 0) {
        inputRefs.current[i - 1]?.focus();
        const next = [...value];
        next[i - 1] = '';
        onChange(next);
      }
      e.preventDefault();
    } else if (e.key === 'ArrowLeft' && i > 0) {
      inputRefs.current[i - 1]?.focus();
    } else if (e.key === 'ArrowRight' && i < OTP_LENGTH - 1) {
      inputRefs.current[i + 1]?.focus();
    }
  }

  function handlePaste(e: React.ClipboardEvent) {
    e.preventDefault();
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, OTP_LENGTH);
    if (!pasted) return;
    const next = Array(OTP_LENGTH).fill('');
    pasted.split('').forEach((ch, idx) => { next[idx] = ch; });
    onChange(next);
    const focusIdx = Math.min(pasted.length, OTP_LENGTH - 1);
    inputRefs.current[focusIdx]?.focus();
  }

  function handleFocus(i: number) {
    // Find first empty and focus that instead if user clicks a filled box
    const firstEmpty = value.findIndex(v => !v);
    if (firstEmpty !== -1 && firstEmpty < i) {
      inputRefs.current[firstEmpty]?.focus();
    }
  }

  const filled = value.filter(Boolean).length;

  return (
    <div className="flex gap-3 justify-center" onPaste={handlePaste}>
      {Array(OTP_LENGTH).fill(0).map((_, i) => {
        const isFilled = !!value[i];
        const isActive = !disabled && !isFilled && value.slice(0, i).every(Boolean);

        return (
          <motion.div
            key={i}
            animate={isFilled ? { scale: [1, 1.08, 1] } : {}}
            transition={{ duration: 0.2 }}
          >
            <input
              ref={el => { inputRefs.current[i] = el; }}
              type="text"
              inputMode="numeric"
              maxLength={1}
              value={value[i] || ''}
              onChange={e => handleChange(i, e.target.value)}
              onKeyDown={e => handleKeyDown(i, e)}
              onFocus={() => handleFocus(i)}
              disabled={disabled}
              className={`
                w-12 h-14 text-center rounded-2xl border-2 outline-none
                font-bold text-xl transition-all duration-200
                ${disabled ? 'cursor-not-allowed opacity-60 bg-gray-50' : 'cursor-text'}
                ${isFilled
                  ? 'border-[#1D4ED8] bg-[#EEF2FF] text-[#1D4ED8] shadow-md shadow-blue-100'
                  : isActive
                    ? 'border-[#1D4ED8] bg-white shadow-sm shadow-blue-100 scale-105'
                    : 'border-gray-300 bg-white text-gray-900 hover:border-gray-400'
                }
              `}
              style={{ caretColor: '#1D4ED8' }}
            />
          </motion.div>
        );
      })}
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
export function VerifyPage() {
  const navigate = useNavigate();
  const [otp, setOtp] = useState<string[]>(Array(OTP_LENGTH).fill(''));
  const [timer, setTimer] = useState(RESEND_TIMEOUT);
  const [canResend, setCanResend] = useState(false);
  const [verifying, setVerifying] = useState(false);
  const [verified, setVerified] = useState(false);
  const [error, setError] = useState('');
  const timerRef = useRef<number | null>(null);

  // Countdown
  useEffect(() => {
    timerRef.current = window.setInterval(() => {
      setTimer(t => {
        if (t <= 1) {
          clearInterval(timerRef.current!);
          setCanResend(true);
          return 0;
        }
        return t - 1;
      });
    }, 1000);
    return () => { if (timerRef.current) clearInterval(timerRef.current); };
  }, []);

  function restartTimer() {
    setTimer(RESEND_TIMEOUT);
    setCanResend(false);
    if (timerRef.current) clearInterval(timerRef.current);
    timerRef.current = window.setInterval(() => {
      setTimer(t => {
        if (t <= 1) {
          clearInterval(timerRef.current!);
          setCanResend(true);
          return 0;
        }
        return t - 1;
      });
    }, 1000);
  }

  async function handleResend() {
    if (!canResend) return;
    setOtp(Array(OTP_LENGTH).fill(''));
    setError('');
    await resendOtpCode();
    restartTimer();
  }

  const otpValue = otp.join('');
  const isComplete = otpValue.length === OTP_LENGTH && otp.every(Boolean);

  async function handleVerify() {
    if (!isComplete || verifying || verified) return;
    setError('');
    setVerifying(true);

    try {
      const result = await verifyOtp(otpValue);
      if (result.verified) {
        setVerified(true);
        setTimeout(() => navigate(result.nextPath), 1800);
      } else {
        setError('Invalid code. Please try again.');
        setOtp(Array(OTP_LENGTH).fill(''));
      }
    } finally {
      setVerifying(false);
    }
  }

  const fmt = (s: number) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;

  return (
    <div className="min-h-screen flex items-center justify-center p-6 bg-gradient-to-br from-[#F0F4FF] via-white to-[#F0FDF4] relative overflow-hidden"
      style={{ fontFamily: "'Inter', sans-serif" }}>

      {/* Background blobs */}
      <div className="absolute top-0 right-0 w-[400px] h-[400px] bg-blue-200/25 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-[300px] h-[300px] bg-violet-200/20 rounded-full blur-3xl pointer-events-none" />

      {/* Back + Logo header */}
      <div className="absolute top-6 left-0 right-0 px-8 flex items-center justify-between">
        <button onClick={() => navigate('/auth')}
          className="flex items-center gap-2 text-gray-500 hover:text-gray-700 text-sm font-medium transition-colors">
          <ArrowLeft size={15} /> Back
        </button>
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 bg-gradient-to-br from-[#1D4ED8] to-[#4F46E5] rounded-xl flex items-center justify-center">
            <GraduationCap size={15} className="text-white" />
          </div>
          <span className="font-bold text-gray-900 text-base">Lingua<span className="text-[#1D4ED8]">AI</span></span>
        </div>
        <div className="w-20" />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="w-full max-w-md"
      >
        <div className="bg-white rounded-3xl shadow-xl shadow-gray-200/60 border border-gray-100 overflow-hidden">

          {/* Progress bar */}
          <div className="h-1 bg-gray-100">
            <motion.div
              className="h-full bg-gradient-to-r from-[#1D4ED8] to-[#4F46E5] rounded-full"
              initial={{ width: '60%' }}
              animate={{ width: verified ? '100%' : '80%' }}
              transition={{ duration: 0.5 }}
            />
          </div>

          <div className="px-10 py-10">
            {/* Step indicator */}
            <div className="flex items-center justify-center gap-2 mb-8">
              {[
                { label: 'Account', done: true },
                { label: 'Verify', done: verified },
                { label: 'Dashboard', done: false },
              ].map((step, i) => (
                <div key={step.label} className="flex items-center gap-2">
                  <div className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[11px] font-bold transition-all ${step.done ? 'bg-green-100 text-green-700' : i === 1 ? 'bg-[#EEF2FF] text-[#1D4ED8]' : 'bg-gray-100 text-gray-400'}`}>
                    {step.done ? <CheckCircle2 size={11} /> : null}
                    {step.label}
                  </div>
                  {i < 2 && <div className="w-5 h-px bg-gray-200" />}
                </div>
              ))}
            </div>

            {/* Envelope icon */}
            <div className="flex justify-center mb-7">
              <EnvelopeIcon />
            </div>

            {/* Title & description */}
            <AnimatePresence mode="wait">
              {verified ? (
                <motion.div
                  key="success"
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="text-center mb-7"
                >
                  <h1 className="font-bold text-gray-900 mb-2" style={{ fontSize: '1.75rem', letterSpacing: '-0.02em' }}>
                    Email verified! 🎉
                  </h1>
                  <p className="text-gray-500 text-sm">Redirecting you to your dashboard…</p>
                </motion.div>
              ) : (
                <motion.div key="pending" className="text-center mb-7">
                  <h1 className="font-bold text-gray-900 mb-3" style={{ fontSize: '1.75rem', letterSpacing: '-0.02em' }}>
                    Check your email
                  </h1>
                  <p className="text-gray-500 text-sm leading-relaxed">
                    We've sent a 6-digit verification code to{' '}
                    <span className="font-semibold text-gray-700">your email address</span>.
                    <br />Enter it below to verify your account.
                  </p>
                </motion.div>
              )}
            </AnimatePresence>

            {!verified && (
              <>
                {/* OTP input */}
                <div className="mb-5">
                  <OTPInput
                    value={otp}
                    onChange={val => { setOtp(val); setError(''); }}
                    disabled={verifying || verified}
                  />

                  {/* Progress dots */}
                  <div className="flex justify-center gap-1.5 mt-4">
                    {Array(OTP_LENGTH).fill(0).map((_, i) => (
                      <motion.div
                        key={i}
                        animate={{ scale: otp[i] ? 1.2 : 1 }}
                        className="w-1.5 h-1.5 rounded-full transition-colors"
                        style={{ backgroundColor: otp[i] ? '#1D4ED8' : '#E5E7EB' }}
                      />
                    ))}
                  </div>
                </div>

                {/* Error message */}
                <AnimatePresence>
                  {error && (
                    <motion.div
                      initial={{ opacity: 0, y: -6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0 }}
                      className="flex items-center gap-2 p-3 bg-red-50 border border-red-100 rounded-2xl mb-5"
                    >
                      <span className="text-red-500 text-xl">⚠️</span>
                      <p className="text-red-600 text-sm font-medium">{error}</p>
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Verify button */}
                <motion.button
                  onClick={handleVerify}
                  disabled={!isComplete || verifying}
                  whileHover={isComplete && !verifying ? { scale: 1.02, boxShadow: '0 12px 32px rgba(29,78,216,0.3)' } : {}}
                  whileTap={isComplete && !verifying ? { scale: 0.98 } : {}}
                  className={`w-full flex items-center justify-center gap-2.5 py-4 rounded-2xl font-bold text-sm transition-all mb-5 ${isComplete && !verifying
                    ? 'bg-gradient-to-r from-[#1D4ED8] to-[#4F46E5] text-white shadow-lg shadow-blue-200/50'
                    : 'bg-gray-100 text-gray-400 cursor-not-allowed'
                  }`}
                >
                  {verifying ? (
                    <div className="flex items-center gap-2.5">
                      <motion.div
                        animate={{ rotate: 360 }}
                        transition={{ repeat: Infinity, duration: 0.8, ease: 'linear' }}
                        className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full"
                      />
                      Verifying code…
                    </div>
                  ) : (
                    <>
                      <ShieldCheck size={18} />
                      Verify Email
                      {isComplete && <ArrowRight size={16} />}
                    </>
                  )}
                </motion.button>

                {/* Resend */}
                <div className="text-center">
                  <p className="text-gray-400 text-sm mb-1">Didn't receive the code?</p>
                  {canResend ? (
                    <motion.button
                      initial={{ opacity: 0, y: 4 }}
                      animate={{ opacity: 1, y: 0 }}
                      onClick={handleResend}
                      className="flex items-center gap-1.5 mx-auto text-[#1D4ED8] text-sm font-semibold hover:underline transition-all"
                    >
                      <RefreshCw size={14} />
                      Resend Code
                    </motion.button>
                  ) : (
                    <div className="flex items-center gap-1.5 justify-center">
                      <div className="w-4 h-4 relative">
                        <svg viewBox="0 0 16 16" className="w-full h-full -rotate-90">
                          <circle cx="8" cy="8" r="6" fill="none" stroke="#E5E7EB" strokeWidth="2" />
                          <motion.circle
                            cx="8" cy="8" r="6"
                            fill="none" stroke="#1D4ED8" strokeWidth="2"
                            strokeDasharray={`${2 * Math.PI * 6}`}
                            strokeDashoffset={`${2 * Math.PI * 6 * (timer / RESEND_TIMEOUT)}`}
                            strokeLinecap="round"
                          />
                        </svg>
                      </div>
                      <span className="text-gray-400 text-sm">Resend Code in <span className="text-gray-600 font-semibold font-mono">{fmt(timer)}</span></span>
                    </div>
                  )}
                </div>
              </>
            )}

            {/* Success state redirect indicator */}
            {verified && (
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="flex flex-col items-center gap-4"
              >
                <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center">
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ type: 'spring', delay: 0.2 }}
                  >
                    <CheckCircle2 size={32} className="text-green-500" />
                  </motion.div>
                </div>
                <div className="w-full bg-gray-100 rounded-full h-1.5 overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: '100%' }}
                    transition={{ duration: 1.8 }}
                    className="h-full bg-gradient-to-r from-green-400 to-emerald-500 rounded-full"
                  />
                </div>
                <p className="text-gray-400 text-xs">Redirecting in a moment…</p>
              </motion.div>
            )}
          </div>

          {/* Footer hint */}
          {!verified && (
            <div className="px-10 py-4 bg-gray-50 border-t border-gray-100 flex items-center gap-2">
              <ShieldCheck size={14} className="text-gray-400 shrink-0" />
              <p className="text-gray-400 text-[11px]">
                This code expires in 10 minutes. Check your spam folder if you don't see it.
              </p>
            </div>
          )}
        </div>
      </motion.div>
    </div>
  );
}
