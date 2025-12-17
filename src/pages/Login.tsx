import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useAuthStore } from '../stores/authStore'
import { Apple, Mail, Phone } from 'lucide-react'

export default function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const { signIn, loading, error, signInWithProvider, signInWithEmailLink, sendPhoneOtp, verifyPhoneOtp } = useAuthStore()
  const navigate = useNavigate()
  const [emailLink, setEmailLink] = useState('')
  const [phone, setPhone] = useState('')
  const [otp, setOtp] = useState('')
  const [otpSent, setOtpSent] = useState(false)
  const [showEmail, setShowEmail] = useState(false)
  const [showPhone, setShowPhone] = useState(false)

  const GoogleIcon = () => (
    <svg viewBox="0 0 24 24" className="w-6 h-6" aria-hidden="true">
      <path fill="#EA4335" d="M12 10.2v3.8h5.4c-.2 1.4-1.6 4-5.4 4-3.3 0-6-2.7-6-6s2.7-6 6-6c1.9 0 3.1.8 3.8 1.5l2.6-2.6C16.8 3.1 14.6 2 12 2 6.5 2 2 6.5 2 12s4.5 10 10 10c5.8 0 9.6-4.1 9.6-9.9 0-.7-.1-1.1-.2-1.9H12z"/>
      <path fill="#4285F4" d="M23.6 12.1c0-.7-.1-1.1-.2-1.9H12v3.8h6.5c-.3 2 2.1 6 6.1 6 0 0-1.4 3.9-6.6 3.9-3.6 0-6.6-2.4-7.7-5.6l-3.1 2.4C8.1 22.7 9.9 24 12 24c5.8 0 9.6-4.1 9.6-9.9z" opacity="0"/>
    </svg>
  )

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      await signIn(email, password)
      navigate('/')
    } catch (error) {
      console.error('Login error:', error)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8">
        <div>
          <h2 className="mt-6 text-center text-3xl font-extrabold text-gray-900">
            Sign in to your account
          </h2>
          <p className="mt-2 text-center text-sm text-gray-600">
            Or{' '}
            <Link
              to="/register"
              className="font-medium text-blue-600 hover:text-blue-500"
            >
              create a new account
            </Link>
          </p>
        </div>
        <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-md">
              {error}
            </div>
          )}
          <div className="rounded-md shadow-sm -space-y-px">
            <div>
              <label htmlFor="email" className="sr-only">
                Email address
              </label>
              <input
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                required
                className="appearance-none rounded-none relative block w-full px-3 py-2 border border-gray-300 placeholder-gray-300 text-white bg-gray-900 rounded-t-md focus:outline-none focus:ring-blue-500 focus:border-blue-500 focus:z-10 sm:text-sm"
                placeholder="Email address"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
            <div>
              <label htmlFor="password" className="sr-only">
                Password
              </label>
              <input
                id="password"
                name="password"
                type="password"
                autoComplete="current-password"
                required
                className="appearance-none rounded-none relative block w-full px-3 py-2 border border-gray-300 placeholder-gray-300 text-white bg-gray-900 rounded-b-md focus:outline-none focus:ring-blue-500 focus:border-blue-500 focus:z-10 sm:text-sm"
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
          </div>

          <div>
            <button
              type="submit"
              disabled={loading}
              className="group relative w-full flex justify-center py-2 px-4 border border-transparent text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50"
            >
              {loading ? 'Signing in...' : 'Sign in'}
            </button>
          </div>
        </form>

        <div className="mt-8">
          <div className="flex items-center justify-center gap-4">
            <button
              type="button"
              aria-label="Continue with Google"
              onClick={() => signInWithProvider('google')}
              disabled={loading}
              className="p-3 rounded-full bg-white text-black hover:bg-gray-100 shadow border"
            >
              <GoogleIcon />
            </button>
            <button
              type="button"
              aria-label="Continue with Apple"
              onClick={() => signInWithProvider('apple')}
              disabled={loading}
              className="p-3 rounded-full bg-black text-white hover:bg-gray-900 shadow border border-gray-700"
            >
              <Apple className="w-6 h-6" />
            </button>
            <button
              type="button"
              aria-label="Sign in with email link"
              onClick={() => setShowEmail((v) => !v)}
              className="p-3 rounded-full bg-gray-900 text-white hover:bg-gray-800 shadow border"
            >
              <Mail className="w-6 h-6" />
            </button>
            <button
              type="button"
              aria-label="Sign in with phone"
              onClick={() => setShowPhone((v) => !v)}
              className="p-3 rounded-full bg-gray-900 text-white hover:bg-gray-800 shadow border"
            >
              <Phone className="w-6 h-6" />
            </button>
          </div>
        </div>

        {showEmail && (
        <div className="mt-8 space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700">Email (magic link)</label>
            <input value={emailLink} onChange={(e) => setEmailLink(e.target.value)} className="mt-1 w-full px-3 py-2 border border-gray-300 placeholder-gray-300 text-white bg-gray-900 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm" placeholder="you@example.com" />
          </div>
          <button onClick={() => signInWithEmailLink(emailLink)} disabled={loading || !emailLink} className="w-full py-2 px-4 rounded-md bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-50">
            Send magic link
          </button>
        </div>
        )}

        {showPhone && (
        <div className="mt-8 space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700">Phone</label>
            <input value={phone} onChange={(e) => setPhone(e.target.value)} className="mt-1 w-full px-3 py-2 border border-gray-300 placeholder-gray-300 text-white bg-gray-900 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm" placeholder="+15555555555" />
          </div>
          {!otpSent ? (
            <button onClick={async () => { await sendPhoneOtp(phone); setOtpSent(true) }} disabled={loading || !phone} className="w-full py-2 px-4 rounded-md bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-50">
              Send code
            </button>
          ) : (
            <>
              <div>
                <label className="block text-sm font-medium text-gray-700">Enter code</label>
                <input value={otp} onChange={(e) => setOtp(e.target.value)} className="mt-1 w-full px-3 py-2 border border-gray-300 placeholder-gray-300 text-white bg-gray-900 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm" placeholder="123456" />
              </div>
              <button onClick={() => verifyPhoneOtp(phone, otp)} disabled={loading || !otp} className="w-full py-2 px-4 rounded-md bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-50">
                Verify and sign in
              </button>
            </>
          )}
        </div>
        )}
      </div>
    </div>
  )
}
