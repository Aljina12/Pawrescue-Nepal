import { useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { AlertCircle, Camera, CheckCircle2, Eye, EyeOff, PawPrint, Upload } from 'lucide-react'
import { registerUser } from '../../services/authService'

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const PHONE_RE = /^(\+?977[-\s]?)?(9[678]\d{8}|0?\d{1,2}[-\s]?\d{6,7})$/

const CITIES = [
  'Kathmandu',
  'Lalitpur',
  'Bhaktapur',
  'Pokhara',
  'Chitwan',
  'Biratnagar',
  'Butwal',
  'Dharan',
]

const ROLES = [
  { key: 'user', title: 'Regular User', desc: 'Adopt & report rescues' },
  { key: 'volunteer', title: 'Volunteer', desc: 'Field rescue & foster care' },
]

function getPasswordStrength(value) {
  if (!value) return { score: 0, label: '', color: '#e5e0d5' }
  let score = 0
  if (value.length >= 8) score += 1
  if (/[A-Z]/.test(value) && /[a-z]/.test(value)) score += 1
  if (/\d/.test(value)) score += 1
  if (/[^A-Za-z0-9]/.test(value)) score += 1

  if (score <= 1) return { score: 1, label: 'Weak', color: '#d64545' }
  if (score === 2) return { score: 2, label: 'Fair', color: '#e9a23b' }
  if (score === 3) return { score: 3, label: 'Good', color: '#3b7ea1' }
  return { score: 4, label: 'Strong', color: '#2a9d8f' }
}

const INITIAL_FORM = {
  role: 'user',
  fullName: '',
  email: '',
  phone: '',
  city: '',
  address: '',
  password: '',
  confirmPassword: '',
  agreeTerms: false,
}

export function RegisterPage() {
  const fileInputRef = useRef(null)

  const [form, setForm] = useState(INITIAL_FORM)
  const [avatar, setAvatar] = useState('')
  const [photoError, setPhotoError] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirm, setShowConfirm] = useState(false)
  const [errors, setErrors] = useState({})
  const [formError, setFormError] = useState('')
  const [createdUser, setCreatedUser] = useState(null)

  const strength = useMemo(() => getPasswordStrength(form.password), [form.password])

  const updateField = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }))
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: '' }))
    if (formError) setFormError('')
  }

  const handlePhotoChange = (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    setPhotoError('')

    if (!['image/jpeg', 'image/png'].includes(file.type)) {
      setPhotoError('Please upload a JPG or PNG image file.')
      return
    }
    if (file.size > 2 * 1024 * 1024) {
      setPhotoError('Photo must be smaller than 2 MB.')
      return
    }

    const reader = new FileReader()
    reader.onload = () => {
      if (typeof reader.result === 'string') setAvatar(reader.result)
    }
    reader.readAsDataURL(file)
  }

  const validate = () => {
    const next = {}
    if (!form.fullName.trim()) next.fullName = 'Please enter your full name.'

    if (!form.email.trim()) {
      next.email = 'Please enter your email address.'
    } else if (!EMAIL_RE.test(form.email.trim())) {
      next.email = 'Please enter a valid email address.'
    }

    if (!form.phone.trim()) {
      next.phone = 'Please enter your phone number.'
    } else if (!PHONE_RE.test(form.phone.replace(/\s+/g, ''))) {
      next.phone = 'Please enter a valid Nepal phone number.'
    }

    if (!form.city) next.city = 'Please select your city or district.'
    if (!form.address.trim()) next.address = 'Please enter your street address.'

    if (!form.password) {
      next.password = 'Please create a password.'
    } else if (
      form.password.length < 8 ||
      !/\d/.test(form.password) ||
      !/[^A-Za-z0-9]/.test(form.password)
    ) {
      next.password = 'Password must be at least 8 characters with a number and symbol.'
    }

    if (!form.confirmPassword) {
      next.confirmPassword = 'Please confirm your password.'
    } else if (form.confirmPassword !== form.password) {
      next.confirmPassword = 'Passwords do not match.'
    }

    if (!form.agreeTerms) {
      next.agreeTerms = 'You must agree to the terms and animal welfare guidelines.'
    }
    return next
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    setFormError('')
    setCreatedUser(null)

    const validationErrors = validate()
    setErrors(validationErrors)
    if (Object.keys(validationErrors).length > 0) return

    const result = registerUser({ ...form, avatar })
    if (!result.ok) {
      setFormError(result.error)
      return
    }

    setCreatedUser(result.user)
    setForm(INITIAL_FORM)
    setAvatar('')
  }

  const inputClass = (hasError, extra = '') =>
    `h-11 w-full rounded-[10px] border bg-[#faf8f4] px-3.5 text-sm text-ink placeholder-[#9ba5aa] transition outline-none focus:border-primary focus:bg-white focus:ring-3 focus:ring-primary/10 ${
      hasError ? 'border-[#d64545] bg-[#fff9f9]' : 'border-border-soft'
    } ${extra}`

  return (
    <div className="flex min-h-svh flex-col bg-cream">
      {/* Top Bar */}
      <header className="border-b border-border-soft/70 bg-cream/95 py-4 backdrop-blur-sm">
        <div className="mx-auto flex max-w-[1200px] items-center justify-between gap-4 px-4 sm:px-6">
          <Link to="/login" className="inline-flex items-center gap-2.5 no-underline">
            <span className="inline-flex h-[38px] w-[38px] shrink-0 items-center justify-center rounded-[10px] bg-primary text-white">
              <PawPrint size={20} strokeWidth={2.2} />
            </span>
            <span className="flex flex-col leading-tight">
              <span className="font-heading text-base font-bold text-primary">
                Paw Rescue Nepal
              </span>
              <span className="text-[11px] font-medium text-muted">
                Kathmandu • Lalitpur • Pokhara
              </span>
            </span>
          </Link>

          <Link
            to="/login"
            className="rounded-[10px] border border-border-soft px-3.5 py-1.5 text-[13px] font-semibold text-primary transition hover:border-primary hover:bg-white"
          >
            Login
          </Link>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 px-4 pt-9 pb-12 sm:px-6">
        <div className="mx-auto max-w-[600px] pb-7 text-center">
          <span className="mb-3 inline-flex items-center gap-1.5 rounded-full bg-[#fef1e4] px-3.5 py-1 text-xs font-bold text-[#b45d12]">
            <PawPrint size={13} />
            Join Our Rescue Community
          </span>
          <h1 className="mb-2.5 font-heading text-[clamp(26px,3.4vw,36px)] leading-tight font-extrabold tracking-tight text-primary">
            Create Your Paw Rescue Account
          </h1>
          <p className="text-sm leading-relaxed text-muted">
            Register to adopt a companion, report street animals in need, or volunteer across
            Kathmandu, Lalitpur, and Pokhara.
          </p>
        </div>

        <div className="mx-auto max-w-[780px] rounded-[20px] border border-[#ebe6dc] bg-white p-5 shadow-[0_12px_34px_rgba(38,70,83,0.06)] sm:px-[34px] sm:py-8">
          {createdUser && (
            <div
              role="status"
              className="mb-5 flex items-start gap-2.5 rounded-[10px] border border-[#b5ded8] bg-[#e6f5f3] px-3.5 py-3 text-[13px] leading-snug text-[#175c54]"
            >
              <CheckCircle2 size={18} className="mt-0.5 shrink-0" />
              <div className="flex-1">
                <span className="mb-0.5 block font-bold">Account created successfully!</span>
                <span>
                  Welcome to Paw Rescue Nepal, {createdUser.fullName}. You can now log in with your
                  email and password.
                </span>
                <div className="mt-2.5">
                  <Link
                    to="/login"
                    className="inline-flex rounded-[10px] bg-primary px-3.5 py-1.5 text-[13px] font-semibold text-white transition hover:bg-primary-hover"
                  >
                    Proceed to Login
                  </Link>
                </div>
              </div>
            </div>
          )}

          {formError && (
            <div
              role="alert"
              className="mb-5 flex items-start gap-2.5 rounded-[10px] border border-[#ecc0c0] bg-[#fbeaea] px-3.5 py-3 text-[13px] leading-snug text-[#9e2d2d]"
            >
              <AlertCircle size={18} className="mt-0.5 shrink-0" />
              <span>{formError}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate>
            {/* Top Row: Photo + Role */}
            <div className="mb-6 grid grid-cols-1 items-center gap-5 border-b border-[#efeae0] pb-6 lg:grid-cols-[auto_1fr] lg:gap-7">
              <div>
                <span className="mb-1.5 block text-[12.5px] font-bold text-primary">
                  Profile Photo
                </span>
                <div className="flex items-center gap-3.5">
                  <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-full border-[1.5px] border-dashed border-border-soft bg-cream text-muted">
                    {avatar ? (
                      <img
                        src={avatar}
                        alt="Uploaded profile preview"
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <Camera size={22} />
                    )}
                  </div>
                  <div>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/jpeg,image/png"
                      className="sr-only"
                      onChange={handlePhotoChange}
                    />
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="inline-flex cursor-pointer items-center gap-1.5 rounded-[10px] border border-border-soft bg-white px-3 py-1.5 text-[12.5px] font-semibold text-primary transition hover:border-primary hover:bg-cream"
                    >
                      <Upload size={13} />
                      {avatar ? 'Change Photo' : 'Upload Photo'}
                    </button>
                    <span className="mt-1 block text-[11px] text-[#8a969d]">
                      JPG or PNG, optional
                    </span>
                    {photoError && (
                      <span className="mt-1 block text-xs font-medium text-[#d64545]">
                        {photoError}
                      </span>
                    )}
                  </div>
                </div>
              </div>

              <div>
                <span className="mb-2 block text-[12.5px] font-bold text-primary">
                  Account Role
                </span>
                <div
                  className="grid grid-cols-1 gap-3 sm:grid-cols-2"
                  role="radiogroup"
                  aria-label="Account Role"
                >
                  {ROLES.map((role) => {
                    const isSelected = form.role === role.key
                    return (
                      <button
                        key={role.key}
                        type="button"
                        role="radio"
                        aria-checked={isSelected}
                        onClick={() => updateField('role', role.key)}
                        className={`flex cursor-pointer items-start gap-2.5 rounded-xl border-[1.5px] px-3.5 py-3 text-left transition ${
                          isSelected
                            ? 'border-primary bg-primary-light ring-1 ring-primary'
                            : 'border-border-soft bg-white hover:border-[#9cb2ba]'
                        }`}
                      >
                        <span
                          aria-hidden="true"
                          className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full border-2 ${
                            isSelected ? 'border-primary' : 'border-[#b6c0c4]'
                          }`}
                        >
                          {isSelected && <span className="h-[7px] w-[7px] rounded-full bg-primary" />}
                        </span>
                        <span>
                          <span className="block text-[13.5px] leading-tight font-bold text-primary">
                            {role.title}
                          </span>
                          <span className="mt-0.5 block text-[11.5px] text-muted">{role.desc}</span>
                        </span>
                      </button>
                    )
                  })}
                </div>
              </div>
            </div>

            {/* Name / Email / Phone / City */}
            <div className="grid grid-cols-1 gap-x-5 sm:grid-cols-2">
              <div className="mb-4">
                <label
                  htmlFor="reg-name"
                  className="mb-1.5 block text-[12.5px] font-bold text-primary"
                >
                  Full Name
                </label>
                <input
                  id="reg-name"
                  type="text"
                  autoComplete="name"
                  value={form.fullName}
                  onChange={(e) => updateField('fullName', e.target.value)}
                  placeholder="Aarav Shrestha"
                  className={inputClass(errors.fullName)}
                />
                {errors.fullName && (
                  <span className="mt-1 block text-xs font-medium text-[#d64545]">
                    {errors.fullName}
                  </span>
                )}
              </div>

              <div className="mb-4">
                <label
                  htmlFor="reg-email"
                  className="mb-1.5 block text-[12.5px] font-bold text-primary"
                >
                  Email Address
                </label>
                <input
                  id="reg-email"
                  type="email"
                  autoComplete="email"
                  value={form.email}
                  onChange={(e) => updateField('email', e.target.value)}
                  placeholder="aarav.shrestha@example.org"
                  className={inputClass(errors.email)}
                />
                {errors.email && (
                  <span className="mt-1 block text-xs font-medium text-[#d64545]">
                    {errors.email}
                  </span>
                )}
              </div>

              <div className="mb-4">
                <label
                  htmlFor="reg-phone"
                  className="mb-1.5 block text-[12.5px] font-bold text-primary"
                >
                  Phone Number
                </label>
                <input
                  id="reg-phone"
                  type="tel"
                  autoComplete="tel"
                  value={form.phone}
                  onChange={(e) => updateField('phone', e.target.value)}
                  placeholder="+977 9841000000"
                  className={inputClass(errors.phone)}
                />
                {errors.phone && (
                  <span className="mt-1 block text-xs font-medium text-[#d64545]">
                    {errors.phone}
                  </span>
                )}
              </div>

              <div className="mb-4">
                <label
                  htmlFor="reg-city"
                  className="mb-1.5 block text-[12.5px] font-bold text-primary"
                >
                  City / District
                </label>
                <select
                  id="reg-city"
                  value={form.city}
                  onChange={(e) => updateField('city', e.target.value)}
                  className={inputClass(errors.city)}
                >
                  <option value="">Select City / District</option>
                  {CITIES.map((city) => (
                    <option key={city} value={city}>
                      {city}
                    </option>
                  ))}
                </select>
                {errors.city && (
                  <span className="mt-1 block text-xs font-medium text-[#d64545]">
                    {errors.city}
                  </span>
                )}
              </div>
            </div>

            {/* Address */}
            <div className="mb-4">
              <label
                htmlFor="reg-address"
                className="mb-1.5 block text-[12.5px] font-bold text-primary"
              >
                Address
              </label>
              <input
                id="reg-address"
                type="text"
                autoComplete="street-address"
                value={form.address}
                onChange={(e) => updateField('address', e.target.value)}
                placeholder="Jawalakhel, Ward 4, Near Zoo Road"
                className={inputClass(errors.address)}
              />
              {errors.address && (
                <span className="mt-1 block text-xs font-medium text-[#d64545]">
                  {errors.address}
                </span>
              )}
            </div>

            {/* Password / Confirm */}
            <div className="grid grid-cols-1 gap-x-5 sm:grid-cols-2">
              <div className="mb-4">
                <label
                  htmlFor="reg-password"
                  className="mb-1.5 block text-[12.5px] font-bold text-primary"
                >
                  Password
                </label>
                <div className="relative flex items-center">
                  <input
                    id="reg-password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    value={form.password}
                    onChange={(e) => updateField('password', e.target.value)}
                    placeholder="Create a strong password"
                    className={inputClass(errors.password, 'pr-10')}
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

                {/* Strength Meter */}
                <div className="mt-2">
                  <div className="grid grid-cols-4 gap-1.5">
                    {[1, 2, 3, 4].map((level) => (
                      <span
                        key={level}
                        className="h-1 rounded-full transition-colors"
                        style={{
                          backgroundColor: level <= strength.score ? strength.color : '#e5e0d5',
                        }}
                      />
                    ))}
                  </div>
                  <div className="mt-1 flex items-center justify-between text-[11.5px]">
                    <span className="text-muted">Use 8+ characters with a number &amp; symbol</span>
                    {strength.label && (
                      <span className="font-bold" style={{ color: strength.color }}>
                        {strength.label}
                      </span>
                    )}
                  </div>
                </div>
                {errors.password && (
                  <span className="mt-1 block text-xs font-medium text-[#d64545]">
                    {errors.password}
                  </span>
                )}
              </div>

              <div className="mb-4">
                <label
                  htmlFor="reg-confirm"
                  className="mb-1.5 block text-[12.5px] font-bold text-primary"
                >
                  Confirm Password
                </label>
                <div className="relative flex items-center">
                  <input
                    id="reg-confirm"
                    type={showConfirm ? 'text' : 'password'}
                    autoComplete="new-password"
                    value={form.confirmPassword}
                    onChange={(e) => updateField('confirmPassword', e.target.value)}
                    placeholder="Re-enter your password"
                    className={inputClass(errors.confirmPassword, 'pr-10')}
                  />
                  <button
                    type="button"
                    aria-label={showConfirm ? 'Hide password' : 'Show password'}
                    onClick={() => setShowConfirm((prev) => !prev)}
                    className="absolute right-2 inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-md text-muted transition hover:bg-[#f0ede6] hover:text-primary"
                  >
                    {showConfirm ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
                {errors.confirmPassword && (
                  <span className="mt-1 block text-xs font-medium text-[#d64545]">
                    {errors.confirmPassword}
                  </span>
                )}
              </div>
            </div>

            {/* Terms */}
            <div className="mt-1.5 mb-5">
              <label className="inline-flex cursor-pointer items-start gap-2 text-[12.5px] leading-snug text-muted">
                <input
                  type="checkbox"
                  checked={form.agreeTerms}
                  onChange={(e) => updateField('agreeTerms', e.target.checked)}
                  className="mt-0.5 h-4 w-4 shrink-0 accent-primary"
                />
                <span>
                  I agree to the Paw Rescue Nepal Terms and Conditions and ethical animal welfare
                  guidelines.
                </span>
              </label>
              {errors.agreeTerms && (
                <span className="mt-1 block text-xs font-medium text-[#d64545]">
                  {errors.agreeTerms}
                </span>
              )}
            </div>

            {/* Submit Row */}
            <div className="flex flex-col-reverse items-stretch justify-between gap-4 border-t border-[#efeae0] pt-4 text-center sm:flex-row sm:items-center sm:text-left">
              <span className="text-[13px] text-muted">
                Already have an account?{' '}
                <Link to="/login" className="font-bold text-primary hover:underline">
                  Login
                </Link>
              </span>
              <button
                type="submit"
                className="cursor-pointer rounded-[10px] bg-primary px-6 py-3 text-[15px] font-semibold text-white transition hover:bg-primary-hover hover:shadow-sm active:translate-y-px"
              >
                Create Account
              </button>
            </div>
          </form>
        </div>
      </main>

      {/* Footer */}
      <footer className="py-5">
        <div className="mx-auto flex max-w-[1200px] flex-col items-center justify-between gap-2 px-4 text-xs text-muted sm:flex-row sm:px-6">
          <span>© 2026 Paw Rescue Nepal. Every Paw Deserves a Home.</span>
          <Link to="/login" className="hover:text-primary hover:underline">
            Back to Login
          </Link>
        </div>
      </footer>
    </div>
  )
}
