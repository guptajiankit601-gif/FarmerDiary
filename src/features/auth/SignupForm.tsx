import React, { useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AlertCircle, ArrowRight, Eye, EyeOff, Info, Sparkles } from 'lucide-react';
import { useFarmer } from '@/context/FarmerContext';
import { useFormAccessibilitySync } from '@/hooks/useFormValidation';
import { BrandMark } from '@/assets/BrandMark';

export const SignupForm: React.FC = () => {
  const formRef = useRef<HTMLFormElement>(null);
  useFormAccessibilitySync(formRef);

  const navigate = useNavigate();
  const { signupDemoAccount, enterGuestDemo } = useFarmer();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [privacyAccepted, setPrivacyAccepted] = useState(false);
  const [dpdpAccepted, setDpdpAccepted] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setFormError(null);

    if (!e.currentTarget.checkValidity()) {
      const firstInvalid = e.currentTarget.querySelector<HTMLElement>(':invalid');
      firstInvalid?.focus();
      return;
    }

    const res = signupDemoAccount({
      name,
      email,
      password,
      privacyAccepted,
      dpdpConsentAccepted: dpdpAccepted,
    });

    if (!res.ok) {
      setFormError(res.error ?? 'Could not create demo account.');
      return;
    }

    navigate('/onboarding');
  };

  return (
    <div className="glass-solid-frost w-full max-w-lg rounded-[28px] p-6 sm:p-8">
      <div className="mb-5 flex items-center gap-3">
        <BrandMark variant="reference" className="h-10 w-10 shrink-0" />
        <div>
          <h1 className="font-display text-2xl font-extrabold tracking-tight text-[#08090B]">
            किसान खाता बनाएँ / Create Account
          </h1>
          <p className="text-xs font-medium text-[#08090B]/70">
            अपना फ़ैसला और खर्चा रिकॉर्ड शुरू करें
          </p>
        </div>
      </div>

      {/* Transparent Local Demo Notice */}
      <div className="mb-5 flex items-start gap-2.5 rounded-2xl border border-[#A8C9C8] bg-[#D9E8E7]/55 p-3.5 text-xs text-[#08090B]">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#08090B]" aria-hidden="true" />
        <p>
          <strong>Local Demo Mode:</strong> Account credentials and farm preferences are saved
          locally in your browser&apos;s LocalStorage for prototype testing (not a production auth
          server).
        </p>
      </div>

      {/* Try Demo Without Account */}
      <button
        type="button"
        onClick={() => {
          enterGuestDemo();
          navigate('/app');
        }}
        className="mb-6 flex min-h-[48px] w-full cursor-pointer items-center justify-center gap-2 rounded-full border border-[#08090B] bg-[#D9E8E7] px-5 py-2.5 text-sm font-bold text-[#08090B] transition-colors hover:bg-[#A8C9C8]"
      >
        <Sparkles className="h-4 w-4" aria-hidden="true" />
        <span>बिना खाते के डेमो देखें / Try Demo Without Account</span>
      </button>

      {formError ? (
        <div
          role="alert"
          className="mb-4 flex items-center gap-2 rounded-xl border border-[#CC5500]/40 bg-[#FFF7ED] p-3 text-xs font-semibold text-[#9A3412]"
        >
          <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{formError}</span>
        </div>
      ) : null}

      <form ref={formRef} onSubmit={handleSubmit} noValidate className="space-y-4">
        <div>
          <label htmlFor="signup-fullname" className="block text-sm font-semibold text-[#08090B]">
            पूरा नाम / Full Name <span aria-hidden="true" className="text-[#CC5500]">*</span>
          </label>
          <input
            id="signup-fullname"
            name="name"
            type="text"
            required
            minLength={2}
            autoComplete="name"
            enterKeyHint="next"
            data-error="signup-fullname-error"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. रमेश कुलकर्णी"
            className="fd-input mt-1.5 min-h-[48px] w-full rounded-xl border border-[#08090B]/20 bg-white px-3.5 py-2.5 text-[#08090B]"
          />
          <div
            id="signup-fullname-error"
            className="fd-error-msg mt-1 hidden items-center gap-1.5 text-xs font-medium text-[#CC5500]"
          >
            <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>Error: Enter your full name (at least 2 characters).</span>
          </div>
        </div>

        <div>
          <label htmlFor="signup-email" className="block text-sm font-semibold text-[#08090B]">
            ईमेल / Email <span aria-hidden="true" className="text-[#CC5500]">*</span>
          </label>
          <p id="signup-email-hint" className="mt-0.5 text-xs text-[#08090B]/60">
            Format: kisan@example.com
          </p>
          <input
            id="signup-email"
            name="email"
            type="email"
            required
            autoComplete="email"
            autoCorrect="off"
            autoCapitalize="none"
            spellCheck={false}
            enterKeyHint="next"
            aria-describedby="signup-email-hint"
            data-error="signup-email-error"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="fd-input mt-1.5 min-h-[48px] w-full rounded-xl border border-[#08090B]/20 bg-white px-3.5 py-2.5 text-[#08090B]"
          />
          <div
            id="signup-email-error"
            className="fd-error-msg mt-1 hidden items-center gap-1.5 text-xs font-medium text-[#CC5500]"
          >
            <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>Error: Enter a valid email address like name@example.com.</span>
          </div>
        </div>

        <div>
          <div className="flex items-center justify-between">
            <label htmlFor="signup-password" className="block text-sm font-semibold text-[#08090B]">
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
          <p id="signup-pass-hint" className="mt-0.5 text-xs text-[#08090B]/60">
            At least 6 characters (saved locally in browser demo storage).
          </p>
          <input
            id="signup-password"
            name="password"
            type={showPassword ? 'text' : 'password'}
            required
            minLength={6}
            autoComplete="new-password"
            enterKeyHint="done"
            aria-describedby="signup-pass-hint"
            data-error="signup-pass-error"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="fd-input mt-1.5 min-h-[48px] w-full rounded-xl border border-[#08090B]/20 bg-white px-3.5 py-2.5 text-[#08090B]"
          />
          <div
            id="signup-pass-error"
            className="fd-error-msg mt-1 hidden items-center gap-1.5 text-xs font-medium text-[#CC5500]"
          >
            <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>Error: Password must be at least 6 characters long.</span>
          </div>
        </div>

        {/* Privacy Policy & DPDP Consent Checkboxes */}
        <fieldset className="space-y-3 rounded-2xl border border-[#08090B]/12 bg-[#FAF8F3] p-4">
          <legend className="px-1 text-xs font-bold text-[#08090B]/70 uppercase">
            गोपनीयता एवं सहमति / Privacy &amp; DPDP Consent
          </legend>

          <div>
            <label
              htmlFor="signup-privacy"
              className="flex cursor-pointer items-start gap-2.5 text-xs leading-relaxed text-[#08090B]"
            >
              <input
                id="signup-privacy"
                name="privacyAccepted"
                type="checkbox"
                required
                data-error="signup-privacy-error"
                checked={privacyAccepted}
                onChange={(e) => setPrivacyAccepted(e.target.checked)}
                className="fd-input mt-0.5 h-4.5 w-4.5 shrink-0 accent-[#163828]"
              />
              <span>
                मैं{' '}
                <Link to="/privacy" className="font-bold underline underline-offset-2">
                  Privacy Policy (गोपनीयता नीति)
                </Link>{' '}
                से सहमत हूँ। <span aria-hidden="true" className="text-[#CC5500]">*</span>
              </span>
            </label>
            <div
              id="signup-privacy-error"
              className="fd-error-msg mt-1 hidden items-center gap-1.5 text-xs font-medium text-[#CC5500]"
            >
              <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>Error: Please accept the Privacy Policy to continue.</span>
            </div>
          </div>

          <div>
            <label
              htmlFor="signup-dpdp"
              className="flex cursor-pointer items-start gap-2.5 text-xs leading-relaxed text-[#08090B]"
            >
              <input
                id="signup-dpdp"
                name="dpdpAccepted"
                type="checkbox"
                required
                data-error="signup-dpdp-error"
                checked={dpdpAccepted}
                onChange={(e) => setDpdpAccepted(e.target.checked)}
                className="fd-input mt-0.5 h-4.5 w-4.5 shrink-0 accent-[#163828]"
              />
              <span>
                <strong>DPDP Consent:</strong> मैं अपनी फसल, स्थान और खर्चा डायरी की जानकारी इस
                डिवाइस पर मंडी व मौसम सलाह के लिए सुरक्षित रखने की सहमति देता हूँ।{' '}
                <span aria-hidden="true" className="text-[#CC5500]">*</span>
              </span>
            </label>
            <div
              id="signup-dpdp-error"
              className="fd-error-msg mt-1 hidden items-center gap-1.5 text-xs font-medium text-[#CC5500]"
            >
              <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>Error: DPDP data consent is required to store your farm diary.</span>
            </div>
          </div>
        </fieldset>

        <button
          type="submit"
          className="inline-flex min-h-[48px] w-full cursor-pointer items-center justify-center gap-2 rounded-full border border-[#08090B] bg-[#CDF22B] px-6 py-3 text-base font-bold text-[#08090B] transition-transform hover:-translate-y-0.5"
        >
          <span>खाता बनाएँ / Create Account</span>
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </button>
      </form>

      <p className="mt-5 text-center text-sm text-[#08090B]/75">
        पहले से खाता है?{' '}
        <Link to="/login" className="font-bold text-[#08090B] underline underline-offset-4">
          लॉग इन करें / Login
        </Link>
      </p>
    </div>
  );
};
