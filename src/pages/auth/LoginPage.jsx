import { useState } from 'react'
import {
  AlertCircle,
  CheckCircle2,
  Eye,
  EyeOff,
  Heart,
  Info,
  Lock,
  Mail,
  PawPrint,
} from 'lucide-react'
import loginHero from '../../assets/login-hero.jpg'

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

const DEMO_USER = {
  fullName: 'Sita Gurung',
  role: 'volunteer',
  email: 'sita.gurung@pawrescuenepal.org',
  password: 'Password123!',
}

export function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [rememberMe, setRememberMe] = useState(true)
  const [showPassword, setShowPassword] = useState(false)
  const [errors, setErrors] = useState({})
  const [authError, setAuthError] = useState('')
  const [forgotNotice, setForgotNotice] = useState(false)
  const [loggedInUser, setLoggedInUser] = useState(null)

  const validate = () => {
    const next = {}
    if (!email.trim()) {
      next.email = 'Please enter your email address.'
    } else if (!EMAIL_RE.test(email.trim())) {
      next.email = 'Please enter a valid email address.'
    }
    if (!password) {
      next.password = 'Please enter your password.'
    }
    return next
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    setAuthError('')
    setForgotNotice(false)
    setLoggedInUser(null)

    const validationErrors = validate()
    setErrors(validationErrors)
    if (Object.keys(validationErrors).length > 0) return

    const normalizedEmail = email.trim().toLowerCase()
    if (normalizedEmail !== DEMO_USER.email || password !== DEMO_USER.password) {
      setAuthError('Invalid email or password. Try the demo account below.')
      return
    }

    const sessionUser = {
      fullName: DEMO_USER.fullName,
      role: DEMO_USER.role,
      email: DEMO_USER.email,
    }
    try {
      const storage = rememberMe ? localStorage : sessionStorage
      storage.setItem('pawrescue_session', JSON.stringify(sessionUser))
    } catch {
      // Ignore storage errors
    }

    setLoggedInUser(sessionUser)
  }

  return (
    <div className="grid min-h-svh grid-cols-1 bg-cream lg:grid-cols-[1.02fr_1fr]">
      {/* Left Hero Panel */}
      <section
        aria-label="Every Paw Deserves a Home."
        className="relative min-h-[290px] overflow-hidden bg-[#213748] lg:min-h-svh"
      >
        <img
          src={loginHero}
          alt="Rescued dog and kitten resting together in Nepal shelter"
          className="absolute inset-0 h-full w-full object-cover object-[center_45%] contrast-[1.06] saturate-[1.12]"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#1c3048]/10 via-[#1a304a]/25 to-[#14283e]/90" />

        <div className="relative z-10 flex h-full flex-col justify-end p-7 text-white lg:px-[42px] lg:py-11">
          <span className="mb-4 inline-flex items-center gap-1.5 self-start rounded-full bg-secondary px-3.5 py-1.5 text-[12.5px] font-bold text-white shadow-lg">
            <Heart size={13} fill="currentColor" />
            1,482+ Animals Rescued Across Nepal
          </span>
          <h1 className="mb-3 font-heading text-[clamp(28px,3vw,38px)] leading-[1.15] font-extrabold tracking-tight text-white">
            Every Paw Deserves a Home.
          </h1>
          <p className="max-w-[440px] text-[14.5px] leading-relaxed text-white/90">
            Sign in to manage rescue dispatches, track adoption applications, and coordinate
            volunteer care across Kathmandu, Lalitpur, and Pokhara.
          </p>
        </div>
      </section>

      {/* Right Login Panel */}
      <section className="flex flex-col justify-between bg-cream px-5 py-5 lg:px-[42px] lg:pt-6 lg:pb-5">
        {/* Brand Header */}
        <div className="flex items-center gap-2.5">
          <span className="inline-flex h-[38px] w-[38px] shrink-0 items-center justify-center rounded-[10px] bg-primary text-white">
            <PawPrint size={20} strokeWidth={2.2} />
          </span>
          <div className="flex flex-col leading-tight">
            <span className="font-heading text-base font-bold text-primary">
              Paw Rescue Nepal
            </span>
            <span className="text-[11px] font-medium text-muted">
              Kathmandu • Lalitpur • Pokhara
            </span>
          </div>
        </div>

        {/* Centered Card */}
        <div className="flex flex-1 items-center justify-center py-7">
          <div className="w-full max-w-[430px] rounded-[20px] border border-[#ebe6dc] bg-white p-6 shadow-[0_12px_32px_rgba(38,70,83,0.07)] sm:px-[34px] sm:py-9">
            <h2 className="mb-2 font-heading text-[27px] leading-tight font-extrabold text-primary">
              Welcome Back
            </h2>
            <p className="mb-6 text-[13.5px] leading-normal text-muted">
              Log in to your Paw Rescue Nepal supporter, volunteer, or adopter account.
            </p>

            {loggedInUser && (
              <div
                role="status"
                className="mb-4 flex items-start gap-2.5 rounded-[10px] border border-[#b5ded8] bg-[#e6f5f3] px-3.5 py-3 text-[13px] leading-snug text-[#175c54]"
              >
                <CheckCircle2 size={18} className="mt-0.5 shrink-0" />
                <div>
                  <span className="mb-0.5 block font-bold">Signed in successfully!</span>
                  <span>
                    Welcome back, {loggedInUser.fullName}. Your {loggedInUser.role} session is
                    active.
                  </span>
                </div>
              </div>
            )}

            {authError && (
              <div
                role="alert"
                className="mb-4 flex items-start gap-2.5 rounded-[10px] border border-[#ecc0c0] bg-[#fbeaea] px-3.5 py-3 text-[13px] leading-snug text-[#9e2d2d]"
              >
                <AlertCircle size={18} className="mt-0.5 shrink-0" />
                <span>{authError}</span>
              </div>
            )}

            {forgotNotice && (
              <div
                role="status"
                className="mb-4 flex items-start gap-2.5 rounded-[10px] border border-[#bdd6e3] bg-[#eaf2f6] px-3.5 py-3 text-[13px] leading-snug text-[#21516a]"
              >
                <Info size={18} className="mt-0.5 shrink-0" />
                <span>
                  Please contact your Paw Rescue Nepal coordinator or email{' '}
                  <strong>support@pawrescuenepal.org</strong> to reset your password.
                </span>
              </div>
            )}

            <form onSubmit={handleSubmit} noValidate>
              {/* Email */}
              <div className="mb-4">
                <label
                  htmlFor="login-email"
                  className="mb-1.5 block text-[12.5px] font-bold text-primary"
                >
                  Email Address
                </label>
                <div className="relative flex items-center">
                  <span className="pointer-events-none absolute left-3 inline-flex text-[#8a969d]">
                    <Mail size={16} />
                  </span>
                  <input
                    id="login-email"
                    type="email"
                    autoComplete="email"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value)
                      if (errors.email) setErrors((prev) => ({ ...prev, email: '' }))
                      if (authError) setAuthError('')
                    }}
                    placeholder="sita.gurung@pawrescuenepal.org"
                    className={`h-11 w-full rounded-[10px] border bg-[#faf8f4] pr-3.5 pl-10 text-sm text-ink placeholder-[#9ba5aa] transition outline-none focus:border-primary focus:bg-white focus:ring-3 focus:ring-primary/10 ${
                      errors.email ? 'border-[#d64545] bg-[#fff9f9]' : 'border-border-soft'
                    }`}
                  />
                </div>
                {errors.email && (
                  <span className="mt-1 block text-xs font-medium text-[#d64545]">
                    {errors.email}
                  </span>
                )}
              </div>

              {/* Password */}
              <div className="mb-4">
                <label
                  htmlFor="login-password"
                  className="mb-1.5 block text-[12.5px] font-bold text-primary"
                >
                  Password
                </label>
                <div className="relative flex items-center">
                  <span className="pointer-events-none absolute left-3 inline-flex text-[#8a969d]">
                    <Lock size={16} />
                  </span>
                  <input
                    id="login-password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value)
                      if (errors.password) setErrors((prev) => ({ ...prev, password: '' }))
                      if (authError) setAuthError('')
                    }}
                    placeholder="Enter your password"
                    className={`h-11 w-full rounded-[10px] border bg-[#faf8f4] pr-10 pl-10 text-sm text-ink placeholder-[#9ba5aa] transition outline-none focus:border-primary focus:bg-white focus:ring-3 focus:ring-primary/10 ${
                      errors.password ? 'border-[#d64545] bg-[#fff9f9]' : 'border-border-soft'
                    }`}
                  />
                  <button
                    type="button"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="absolute right-2 inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-md text-muted transition hover:bg-[#f0ede6] hover:text-primary"
                  >
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
                {errors.password && (
                  <span className="mt-1 block text-xs font-medium text-[#d64545]">
                    {errors.password}
                  </span>
                )}
              </div>

              {/* Meta Row */}
              <div className="mt-0.5 mb-5 flex items-center justify-between gap-3 text-[13px]">
                <label className="inline-flex cursor-pointer items-center gap-2 text-[12.5px] text-muted">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="h-4 w-4 accent-primary"
                  />
                  <span>Remember Me</span>
                </label>

                <button
                  type="button"
                  onClick={() => {
                    setForgotNotice(true)
                    setAuthError('')
                  }}
                  className="cursor-pointer text-[12.5px] font-semibold text-primary hover:underline"
                >
                  Forgot Password?
                </button>
              </div>

              {/* Submit */}
              <button
                type="submit"
                className="w-full cursor-pointer rounded-[10px] bg-primary px-6 py-3 text-[15px] font-semibold text-white transition hover:bg-primary-hover hover:shadow-sm active:translate-y-px"
              >
                Login
              </button>
            </form>

            {/* Demo Hint */}
            <div className="mt-4 rounded-[10px] border border-dashed border-border-soft bg-cream px-3 py-2 text-center text-[11.5px] text-muted">
              Demo account: sita.gurung@pawrescuenepal.org / Password123!
            </div>
          </div>
        </div>

        {/* Footer */}
        <footer className="flex flex-col items-center justify-between gap-2 text-xs text-muted sm:flex-row">
          <span>© 2026 Paw Rescue Nepal</span>
          <span>Every Paw Deserves a Home</span>
        </footer>
      </section>
    </div>
  )
}
