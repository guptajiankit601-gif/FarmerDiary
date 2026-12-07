import React, { useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AlertCircle, ArrowRight, Eye, EyeOff, Info, KeyRound, Sparkles } from 'lucide-react';
import { useFarmer } from '@/context/FarmerContext';
import { useFormAccessibilitySync } from '@/hooks/useFormValidation';
import { BrandMark } from '@/assets/BrandMark';

export const LoginForm: React.FC = () => {
  const formRef = useRef<HTMLFormElement>(null);
  useFormAccessibilitySync(formRef);

  const navigate = useNavigate();
  const { loginDemoAccount, resetLocalDemoPassword, enterGuestDemo } = useFarmer();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loginError, setLoginError] = useState<string | null>(null);

  // Forgot password inline local reset
  const [showForgot, setShowForgot] = useState(false);
  const [resetEmail, setResetEmail] = useState('');
  const [resetPass, setResetPass] = useState('');
  const [resetStatus, setResetStatus] = useState<{ ok: boolean; msg: string } | null>(null);

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoginError(null);

    if (!e.currentTarget.checkValidity()) {
      const firstInvalid = e.currentTarget.querySelector<HTMLElement>(':invalid');
      firstInvalid?.focus();
      return;
    }

    const res = loginDemoAccount(email, password);
    if (!res.ok) {
      setLoginError(res.error ?? 'Invalid demo credentials.');
      return;
    }

    navigate(res.needsOnboarding ? '/onboarding' : '/app');
  };

  const handleForgotSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!resetEmail.trim() || resetPass.length < 6) {
      setResetStatus({
        ok: false,
        msg: 'कृपया सही ईमेल और कम से कम 6 अक्षरों का नया पासवर्ड लिखें।',
      });
      return;
    }
    const result = resetLocalDemoPassword(resetEmail, resetPass);
    setResetStatus({ ok: result.ok, msg: result.message });
    if (result.ok) {
      setEmail(resetEmail);
      setPassword(resetPass);
    }
  };

  return (
    <div className="glass-solid-frost w-full max-w-md rounded-[28px] p-6 sm:p-8">
      <div className="mb-5 flex items-center gap-3">
        <BrandMark variant="reference" className="h-10 w-10 shrink-0" />
        <div>
          <h1 className="font-display text-2xl font-extrabold tracking-tight text-[#08090B]">
            लॉग इन / Login
          </h1>
          <p className="text-xs font-medium text-[#08090B]/70">
            अपनी किसान डायरी और मंडी सलाह खोलें
          </p>
        </div>
      </div>

      <div className="mb-5 flex items-start gap-2.5 rounded-2xl border border-[#A8C9C8] bg-[#D9E8E7]/55 p-3.5 text-xs text-[#08090B]">
        <Info className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
        <div>
          <p>
            <strong>Local Demo Auth:</strong> Uses browser LocalStorage only. Demo email:{' '}
            <button
              type="button"
              onClick={() => {
                setEmail('ramesh.kulkarni@kisanmail.in');
                setPassword('kisan123');
              }}
              className="cursor-pointer font-bold underline"
            >
              ramesh.kulkarni@kisanmail.in
            </button>
          </p>
        </div>
      </div>

      {/* Guest Demo Option */}
      <button
        type="button"
        onClick={() => {
          enterGuestDemo();
          navigate('/app');
        }}
        className="mb-6 flex min-h-[48px] w-full cursor-pointer items-center justify-center gap-2 rounded-full border border-[#08090B] bg-[#D9E8E7] px-5 py-2.5 text-sm font-bold text-[#08090B] transition-colors hover:bg-[#A8C9C8]"
      >
        <Sparkles className="h-4 w-4" aria-hidden="true" />
        <span>अतिथि डेमो से जारी रखें / Guest Demo Access</span>
      </button>

      {loginError ? (
        <div
          role="alert"
          className="mb-4 flex items-center gap-2 rounded-xl border border-[#CC5500]/40 bg-[#FFF7ED] p-3 text-xs font-semibold text-[#9A3412]"
        >
          <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{loginError}</span>
        </div>
      ) : null}

      <form ref={formRef} onSubmit={handleSubmit} noValidate className="space-y-4">
        <div>
          <label htmlFor="login-email" className="block text-sm font-semibold text-[#08090B]">
            ईमेल / Email <span aria-hidden="true" className="text-[#CC5500]">*</span>
          </label>
          <p id="login-email-hint" className="mt-0.5 text-xs text-[#08090B]/60">
            Example: ramesh.kulkarni@kisanmail.in
          </p>
          <input
            id="login-email"
            name="email"
            type="email"
            required
            autoComplete="email"
            autoCorrect="off"
            autoCapitalize="none"
            spellCheck={false}
            enterKeyHint="next"
            aria-describedby="login-email-hint"
            data-error="login-email-error"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="fd-input mt-1.5 min-h-[48px] w-full rounded-xl border border-[#08090B]/20 bg-white px-3.5 py-2.5 text-[#08090B]"
          />
          <div
            id="login-email-error"
            className="fd-error-msg mt-1 hidden items-center gap-1.5 text-xs font-medium text-[#CC5500]"
          >
            <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>Error: Enter a valid email address.</span>
          </div>
        </div>

        <div>
          <div className="flex items-center justify-between">
            <label htmlFor="login-password" className="block text-sm font-semibold text-[#08090B]">
              पासवर्ड / Password <span aria-hidden="true" className="text-[#CC5500]">*</span>
            </label>
            <button
              type="button"
              aria-pressed={showPassword}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              onClick={() => setShowPassword((prev) => !prev)}
              className="inline-flex cursor-pointer items-center gap-1 text-xs font-semibold text-[#08090B]/80 hover:text-[#08090B]"
            >
              {showPassword ? (
                <>
                  <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Hide</span>
                </>
              ) : (
                <>
                  <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Show</span>
                </>
              )}
            </button>
          </div>
          <input
            id="login-password"
            name="password"
            type={showPassword ? 'text' : 'password'}
            required
            minLength={4}
            autoComplete="current-password"
            enterKeyHint="done"
            data-error="login-password-error"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="fd-input mt-1.5 min-h-[48px] w-full rounded-xl border border-[#08090B]/20 bg-white px-3.5 py-2.5 text-[#08090B]"
          />
          <div
            id="login-password-error"
            className="fd-error-msg mt-1 hidden items-center gap-1.5 text-xs font-medium text-[#CC5500]"
          >
            <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>Error: Enter your password (minimum 4 characters).</span>
          </div>
        </div>

        <div className="flex items-center justify-end">
          <button
            type="button"
            aria-expanded={showForgot}
            onClick={() => setShowForgot((prev) => !prev)}
            className="inline-flex cursor-pointer items-center gap-1 text-xs font-bold text-[#08090B] underline underline-offset-2"
          >
            <KeyRound className="h-3.5 w-3.5" aria-hidden="true" />
            <span>पासवर्ड भूल गए? / Forgot password</span>
          </button>
        </div>

        <button
          type="submit"
          className="inline-flex min-h-[48px] w-full cursor-pointer items-center justify-center gap-2 rounded-full border border-[#08090B] bg-[#CDF22B] px-6 py-3 text-base font-bold text-[#08090B] transition-transform hover:-translate-y-0.5"
        >
          <span>लॉग इन करें / Login</span>
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </button>
      </form>

      {/* Forgot Password Inline Local Reset */}
      {showForgot ? (
        <form
          onSubmit={handleForgotSubmit}
          className="mt-5 space-y-3 rounded-2xl border border-[#08090B]/15 bg-[#FAF8F3] p-4"
        >
          <p className="text-xs font-bold text-[#08090B]">
            स्थानीय डेमो पासवर्ड रीसेट / Local Demo Password Reset
          </p>
          <div>
            <label htmlFor="reset-email" className="block text-xs font-semibold text-[#08090B]">
              Registered Email
            </label>
            <input
              id="reset-email"
              type="email"
              value={resetEmail}
              onChange={(e) => setResetEmail(e.target.value)}
              placeholder="your@email.com"
              className="mt-1 min-h-[42px] w-full rounded-xl border border-[#08090B]/20 bg-white px-3 text-sm"
            />
          </div>
          <div>
            <label htmlFor="reset-pass" className="block text-xs font-semibold text-[#08090B]">
              New Password (min 6 chars)
            </label>
            <input
              id="reset-pass"
              type="password"
              value={resetPass}
              onChange={(e) => setResetPass(e.target.value)}
              placeholder="••••••"
              className="mt-1 min-h-[42px] w-full rounded-xl border border-[#08090B]/20 bg-white px-3 text-sm"
            />
          </div>
          {resetStatus ? (
            <p
              className={`text-xs font-semibold ${
                resetStatus.ok ? 'text-[#15803D]' : 'text-[#CC5500]'
              }`}
            >
              {resetStatus.msg}
            </p>
          ) : null}
          <button
            type="submit"
            className="min-h-[40px] w-full cursor-pointer rounded-full border border-[#08090B] bg-white px-4 text-xs font-bold text-[#08090B] hover:bg-[#D9E8E7]"
          >
            Update Local Password
          </button>
        </form>
      ) : null}

      <p className="mt-5 text-center text-sm text-[#08090B]/75">
        नए किसान हैं?{' '}
        <Link to="/signup" className="font-bold text-[#08090B] underline underline-offset-4">
          मुफ़्त खाता बनाएँ / Sign up
        </Link>
      </p>
    </div>
  );
};
