const USERS_KEY = 'pawrescue_users'
const SESSION_KEY = 'pawrescue_session'

const DEMO_USERS = [
  {
    id: 'user-demo-1',
    role: 'volunteer',
    fullName: 'Sita Gurung',
    email: 'sita.gurung@pawrescuenepal.org',
    phone: '+977 9841234567',
    city: 'Kathmandu',
    address: 'Patan Durbar Area, Ward 11',
    password: 'Password123!',
    avatar: '',
    createdAt: '2026-01-10T08:00:00.000Z',
  },
]

function readUsers() {
  try {
    const raw = localStorage.getItem(USERS_KEY)
    if (!raw) return DEMO_USERS
    const parsed = JSON.parse(raw)
    if (Array.isArray(parsed) && parsed.length > 0) return parsed
  } catch {
    // Fallback to demo users if storage is unavailable
  }
  return DEMO_USERS
}

function writeUsers(users) {
  try {
    localStorage.setItem(USERS_KEY, JSON.stringify(users))
  } catch {
    // Ignore storage quota errors
  }
}

function sanitizeUser(user) {
  const { password: _password, ...safe } = user
  return safe
}

export function registerUser(payload) {
  const users = readUsers()
  const normalizedEmail = payload.email.trim().toLowerCase()

  if (users.some((u) => u.email.toLowerCase() === normalizedEmail)) {
    return { ok: false, error: 'An account with this email already exists.' }
  }

  const newUser = {
    id: `user-${Date.now()}`,
    role: payload.role,
    fullName: payload.fullName.trim(),
    email: normalizedEmail,
    phone: payload.phone.trim(),
    city: payload.city,
    address: payload.address.trim(),
    password: payload.password,
    avatar: payload.avatar || '',
    createdAt: new Date().toISOString(),
  }

  writeUsers([...users, newUser])
  return { ok: true, user: sanitizeUser(newUser) }
}

export function loginUser({ email, password, rememberMe }) {
  const users = readUsers()
  const normalizedEmail = email.trim().toLowerCase()
  const found = users.find((u) => u.email.toLowerCase() === normalizedEmail)

  if (!found || found.password !== password) {
    return { ok: false, error: 'Invalid email or password. Try the demo account or create a new account.' }
  }

  const sessionUser = sanitizeUser(found)
  const storage = rememberMe ? localStorage : sessionStorage
  try {
    storage.setItem(SESSION_KEY, JSON.stringify(sessionUser))
  } catch {
    // Ignore storage errors
  }

  return { ok: true, user: sessionUser }
}
