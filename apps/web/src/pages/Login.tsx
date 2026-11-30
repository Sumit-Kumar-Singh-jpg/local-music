import { useState, type ReactNode } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'motion/react'
import { Circle, Eye, EyeOff } from 'lucide-react'
import { useAuthStore } from '../store/authStore'
import { authApi } from '../lib/api'
import './Login.css'

const Chrome = ({ className }: { className?: string }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <circle cx="12" cy="12" r="10" />
    <circle cx="12" cy="12" r="4" />
    <line x1="21.17" y1="8" x2="12" y2="8" />
    <line x1="3.95" y1="6.06" x2="8.54" y2="14" />
    <line x1="10.88" y1="21.94" x2="15.46" y2="14" />
  </svg>
)

const Github = ({ className }: { className?: string }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4" />
    <path d="M9 18c-4.51 2-5-2-7-2" />
  </svg>
)

const containerVariants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: {
      staggerChildren: 0.15,
      delayChildren: 0.2,
    },
  },
}

const itemVariants = {
  hidden: { opacity: 0, y: 10 },
  show: { opacity: 1, y: 0, transition: { duration: 0.5 } },
}

interface InputGroupProps {
  label: string
  type?: string
  placeholder?: string
  value: string
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void
  icon?: ReactNode
  onIconClick?: () => void
  required?: boolean
}

function InputGroup({
  label,
  type = 'text',
  placeholder,
  value,
  onChange,
  icon,
  onIconClick,
  required = false,
}: InputGroupProps) {
  return (
    <div className="space-y-2">
      <label className="block text-sm font-medium text-white">{label}</label>
      <div className="relative">
        <input
          type={type}
          placeholder={placeholder}
          value={value}
          onChange={onChange}
          required={required}
          className="w-full bg-[#1A1A1A] rounded-xl h-11 px-4 text-white placeholder:text-white/20 focus:ring-2 focus:ring-white/20 focus:outline-none transition"
        />
        {icon && (
          <button
            type="button"
            onClick={onIconClick}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-white/40 hover:text-white transition"
          >
            {icon}
          </button>
        )}
      </div>
    </div>
  )
}

interface SocialButtonProps {
  icon: React.ComponentType<{ className?: string }>
  label: string
  onClick?: () => void
}

function SocialButton({
  icon: Icon,
  label,
  onClick,
}: SocialButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex items-center justify-center gap-2 bg-black border border-white/10 rounded-xl hover:bg-white/5 h-11 transition text-white text-sm font-medium"
    >
      <Icon className="w-4 h-4" />
      {label}
    </button>
  )
}

export default function LoginPage() {
  const { login, register, isLoading } = useAuthStore()
  const navigate = useNavigate()
  const [tab, setTab] = useState<'signin' | 'signup' | 'forgot'>('signin')
  const [name, setName] = useState('')
  const [username, setUsername] = useState('')
  const [identifier, setIdentifier] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [showPassword, setShowPassword] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setSuccess('')
    
    if (tab === 'forgot') {
      try {
        await authApi.forgotPassword(identifier)
        setSuccess('If an account exists, a reset link was sent.')
      } catch {
        setError('Failed to send reset link. Please try again.')
      }
      return
    }

    if (tab === 'signup') {
      try {
        await register(name || username, identifier, password, username)
        setSuccess('Account created. You can now sign in.')
        // Clear form
        setName('')
        setUsername('')
        setIdentifier('')
        setPassword('')
      } catch (err: any) {
        setError(err.message || 'Registration failed.')
      }
      return
    }

    try {
      await login(identifier, password)
      const user = useAuthStore.getState().user
      navigate(user?.role === 'ADMIN' ? '/admin' : '/')
    } catch {
      setError('Invalid credentials. Please try again.')
    }
  }

  return (
    <div className="flex h-screen bg-black text-white font-sans antialiased p-2 gap-2">
      {/* Left column — video + brand */}
      <div className="w-[52%] lg:flex hidden flex-col justify-end p-12 rounded-3xl overflow-hidden h-full relative">
        <video
          autoPlay
          muted
          loop
          playsInline
          className="absolute inset-0 w-full h-full object-cover"
        >
          <source
            src="https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260506_081238_406ed0e3-5d83-436e-a512-0bbff7ec5b95.mp4"
            type="video/mp4"
          />
        </video>

        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="show"
          className="relative z-10 space-y-4"
        >
          <motion.div variants={itemVariants} className="flex items-center gap-2">
            <Circle className="w-6 h-6 text-white" />
            <span className="text-lg font-medium text-white">Local Music</span>
          </motion.div>
          <motion.h2 variants={itemVariants} className="text-4xl font-medium text-white">
            Welcome back.
          </motion.h2>
          <motion.p variants={itemVariants} className="text-white/60 text-sm">
            Your music, your world. Always free.
          </motion.p>
        </motion.div>
      </div>

      {/* Right column — form */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.8 }}
        className="flex-1 flex items-center justify-center py-12 px-4 sm:px-12 lg:px-16 xl:px-24 overflow-y-auto"
      >
        <div className="w-full max-w-xl space-y-8">
          {/* Header */}
          <div>
            <div className="flex items-center gap-2 mb-6 lg:hidden">
              <Circle className="w-6 h-6 text-white" />
              <span className="text-lg font-medium text-white">Local Music</span>
            </div>
            <h1 className="text-3xl font-medium tracking-tight text-white">
              {tab === 'signin' ? 'Sign In' : tab === 'forgot' ? 'Reset Password' : 'Create an Account'}
            </h1>
            <p className="text-white/40 text-sm mt-2">
              {tab === 'signin' ? 'Good to have you back.' : tab === 'forgot' ? 'Enter your details to reset password.' : 'Join Local Music today.'}
            </p>
          </div>

          {/* Social buttons */}
          {tab !== 'forgot' && (
            <>
              <div className="grid grid-cols-2 gap-3">
                <SocialButton icon={Chrome} label="Google" onClick={() => {}} />
                <SocialButton icon={Github} label="GitHub" onClick={() => {}} />
              </div>

              {/* Divider */}
              <div className="flex items-center justify-center">
                <div className="flex-1 h-px bg-white/10" />
                <span className="bg-black px-4 text-xs text-white/40 uppercase tracking-widest">
                  Or
                </span>
                <div className="flex-1 h-px bg-white/10" />
              </div>
            </>
          )}

          {/* Tabs header for Sign In / Sign Up */}
          {tab !== 'forgot' && (
            <div className="flex bg-[#1A1A1A] border border-white/10 rounded-xl p-1">
              <button
                type="button"
                className={`flex-1 py-2 text-sm font-medium rounded-lg transition-all ${
                  tab === 'signin' ? 'bg-white text-black' : 'text-white/60 hover:text-white'
                }`}
                onClick={() => {
                  setTab('signin')
                  setError('')
                  setSuccess('')
                }}
              >
                Sign In
              </button>
              <button
                type="button"
                className={`flex-1 py-2 text-sm font-medium rounded-lg transition-all ${
                  tab === 'signup' ? 'bg-white text-black' : 'text-white/60 hover:text-white'
                }`}
                onClick={() => {
                  setTab('signup')
                  setError('')
                  setSuccess('')
                }}
              >
                Create Account
              </button>
            </div>
          )}

          {/* Form fields */}
          <form onSubmit={handleSubmit} className="space-y-5">
            {tab === 'signup' && (
              <>
                <InputGroup
                  label="Full Name"
                  type="text"
                  placeholder="Full name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
                <InputGroup
                  label="Username"
                  type="text"
                  placeholder="Username"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  required
                />
              </>
            )}

            <InputGroup
              label={tab === 'signup' ? 'Email Address' : 'Email or username'}
              type={tab === 'signup' ? 'email' : 'text'}
              placeholder={tab === 'signup' ? 'you@example.com' : 'you@example.com or username'}
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              required
            />

            {tab !== 'forgot' && (
              <div className="space-y-2">
                <InputGroup
                  label="Password"
                  type={showPassword ? 'text' : 'password'}
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  icon={
                    showPassword ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )
                  }
                  onIconClick={() => setShowPassword(!showPassword)}
                />
                {tab === 'signin' && (
                  <div className="flex justify-end">
                    <button
                      type="button"
                      onClick={() => {
                        setTab('forgot')
                        setError('')
                        setSuccess('')
                      }}
                      className="text-xs text-white/40 hover:text-white transition bg-transparent border-none p-0 cursor-pointer"
                    >
                      Forgot password?
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* Notifications */}
            {error && (
              <div className="bg-red-500/10 border border-red-500/30 rounded-xl p-3 text-xs text-red-400">
                {error}
              </div>
            )}
            {success && (
              <div className="bg-emerald-500/10 border border-emerald-500/30 rounded-xl p-3 text-xs text-emerald-400 font-medium">
                {success}
              </div>
            )}

            {/* Submit */}
            <button
              type="submit"
              disabled={isLoading}
              className="w-full h-14 bg-white text-black font-semibold rounded-xl hover:bg-white/90 active:scale-[0.98] transition disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center text-base"
            >
              {isLoading ? 'Loading…' : tab === 'signin' ? 'Sign In' : tab === 'forgot' ? 'Send Reset Link' : 'Create Account'}
            </button>

            {tab === 'forgot' && (
              <button
                type="button"
                className="w-full h-14 bg-transparent border border-white/10 text-white font-semibold rounded-xl hover:bg-white/5 active:scale-[0.98] transition text-base"
                onClick={() => {
                  setTab('signin')
                  setError('')
                  setSuccess('')
                }}
              >
                Back to Sign In
              </button>
            )}
          </form>

          {/* Footer for changing tab when forgot isn't active */}
          {tab !== 'forgot' && (
            <p className="text-center text-white/40 text-sm">
              {tab === 'signin' ? (
                <>
                  New here?{' '}
                  <button
                    type="button"
                    onClick={() => {
                      setTab('signup')
                      setError('')
                      setSuccess('')
                    }}
                    className="text-white underline bg-transparent border-none p-0 cursor-pointer"
                  >
                    Create an account
                  </button>
                </>
              ) : (
                <>
                  Already have an account?{' '}
                  <button
                    type="button"
                    onClick={() => {
                      setTab('signin')
                      setError('')
                      setSuccess('')
                    }}
                    className="text-white underline bg-transparent border-none p-0 cursor-pointer"
                  >
                    Sign In
                  </button>
                </>
              )}
            </p>
          )}
        </div>
      </motion.div>
    </div>
  )
}
