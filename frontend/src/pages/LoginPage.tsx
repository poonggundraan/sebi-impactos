import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Shield, FileText, Zap, Loader2 } from 'lucide-react';
import { useAuthStore } from '@/store/authStore';

const features = [
  {
    icon: FileText,
    label: 'AI-Powered Regulation Parsing',
  },
  {
    icon: Zap,
    label: 'Real-time Impact Analysis',
  },
  {
    icon: Shield,
    label: 'Enterprise Compliance Management',
  },
];

const floatingCircles = [
  { size: 64, top: '12%', left: '10%', delay: 0 },
  { size: 40, top: '28%', right: '14%', delay: 1.2 },
  { size: 80, bottom: '18%', left: '22%', delay: 0.6 },
  { size: 48, bottom: '32%', right: '8%', delay: 1.8 },
  { size: 32, top: '55%', left: '6%', delay: 2.4 },
];

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();
  const login = useAuthStore((s) => s.login);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      await login(email, password);
      navigate('/');
    } catch (err: unknown) {
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError('Invalid credentials. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col lg:flex-row">
      {/* ───── Left Panel ───── */}
      <motion.div
        initial={{ opacity: 0, x: -60 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.7, ease: 'easeOut' }}
        className="hidden lg:flex lg:w-1/2 relative overflow-hidden flex-col items-center justify-center px-12 text-white"
        style={{
          background: 'linear-gradient(135deg, var(--color-primary-600) 0%, var(--color-primary-900) 100%)',
        }}
      >
        {/* Floating decorative circles */}
        {floatingCircles.map((c, i) => (
          <span
            key={i}
            className="absolute rounded-full bg-white/10 animate-pulse-slow"
            style={{
              width: c.size,
              height: c.size,
              top: c.top,
              left: c.left,
              right: c.right,
              bottom: c.bottom,
              animationDelay: `${c.delay}s`,
            }}
          />
        ))}

        {/* Logo + tagline */}
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: 0.3, duration: 0.5 }}
          className="flex flex-col items-center text-center z-10"
        >
          <div className="w-20 h-20 rounded-2xl bg-white/20 backdrop-blur flex items-center justify-center mb-6">
            <Shield className="w-10 h-10 text-white" />
          </div>
          <h1 className="text-3xl font-bold tracking-tight">SEBI ImpactOS</h1>
          <p className="mt-3 text-lg text-white/80 max-w-xs">
            From Regulatory Text to Operational Action
          </p>
        </motion.div>

        {/* Feature bullets */}
        <motion.ul
          initial="hidden"
          animate="visible"
          variants={{
            hidden: {},
            visible: { transition: { staggerChildren: 0.15, delayChildren: 0.6 } },
          }}
          className="mt-12 space-y-5 z-10"
        >
          {features.map((f) => (
            <motion.li
              key={f.label}
              variants={{
                hidden: { opacity: 0, x: -20 },
                visible: { opacity: 1, x: 0 },
              }}
              className="flex items-center gap-4"
            >
              <span className="flex items-center justify-center w-10 h-10 rounded-lg bg-white/20 backdrop-blur">
                <f.icon className="w-5 h-5" />
              </span>
              <span className="text-sm font-medium text-white/90">{f.label}</span>
            </motion.li>
          ))}
        </motion.ul>
      </motion.div>

      {/* ───── Right Panel ───── */}
      <motion.div
        initial={{ opacity: 0, x: 60 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.7, ease: 'easeOut' }}
        className="flex flex-1 items-center justify-center px-6 py-12 bg-white dark:bg-surface-900"
      >
        <div className="w-full max-w-md space-y-8">
          {/* Mobile logo – shown only on small screens */}
          <div className="flex flex-col items-center lg:hidden mb-4">
            <div className="w-14 h-14 rounded-xl bg-primary-600 flex items-center justify-center mb-3">
              <Shield className="w-7 h-7 text-white" />
            </div>
            <span className="text-xl font-bold text-surface-900 dark:text-white">SEBI ImpactOS</span>
          </div>

          <div className="text-center lg:text-left">
            <h2 className="text-2xl font-bold text-surface-900 dark:text-white">Welcome back</h2>
            <p className="mt-1 text-surface-500 dark:text-surface-400">Sign in to your account</p>
          </div>

          {/* Error message */}
          {error && (
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              className="rounded-lg bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 px-4 py-3 text-sm text-red-600 dark:text-red-400"
            >
              {error}
            </motion.div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Email */}
            <div>
              <label
                htmlFor="login-email"
                className="block text-sm font-medium text-surface-700 dark:text-surface-300 mb-1.5"
              >
                Email address
              </label>
              <input
                id="login-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@sebi.gov.in"
                className="input-field w-full"
                autoComplete="email"
              />
            </div>

            {/* Password */}
            <div>
              <label
                htmlFor="login-password"
                className="block text-sm font-medium text-surface-700 dark:text-surface-300 mb-1.5"
              >
                Password
              </label>
              <input
                id="login-password"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="input-field w-full"
                autoComplete="current-password"
              />
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={loading}
              className="btn-primary w-full flex items-center justify-center gap-2 disabled:opacity-60"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Signing in…
                </>
              ) : (
                'Sign in'
              )}
            </button>
          </form>

          {/* Demo hint */}
          <p className="text-center text-xs text-surface-400 dark:text-surface-500 select-all">
            Demo: admin@sebi.gov.in / admin123
          </p>
        </div>
      </motion.div>
    </div>
  );
}
