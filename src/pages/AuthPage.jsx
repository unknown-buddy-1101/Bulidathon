import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, ArrowLeft, CheckCircle2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import Logo from '../components/Logo';

export default function AuthPage({ mode = 'signin' }) {
  const { signInWithEmail, signUpWithEmail, signInWithGoogle, resetPassword, setDemoMode } =
    useAuth();
  const navigate = useNavigate();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [acceptTerms, setAcceptTerms] = useState(false);
  const [accountType, setAccountType] = useState('student');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [busy, setBusy] = useState(false);

  const isSignUp = mode === 'signup';

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setNotice('');

    if (isSignUp) {
      if (!fullName.trim()) {
        setError('Full name is required.');
        return;
      }
      if (password.length < 6) {
        setError('Password must be at least 6 characters.');
        return;
      }
      if (password !== confirmPassword) {
        setError('Passwords do not match.');
        return;
      }
      if (!acceptTerms) {
        setError('Please accept the terms to create an account.');
        return;
      }
    }

    setBusy(true);
    try {
      if (isSignUp) {
        await signUpWithEmail(email.trim(), password, fullName.trim());
      } else {
        await signInWithEmail(email.trim(), password, rememberMe);
      }
      navigate('/');
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const handleGoogle = async () => {
    setError('');
    setBusy(true);
    try {
      await signInWithGoogle();
      navigate('/');
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const handleForgotPassword = async () => {
    setError('');
    setNotice('');
    if (!email.trim()) {
      setError('Enter your email address above first, then click Forgot Password.');
      return;
    }
    try {
      await resetPassword(email.trim());
      setNotice('Password reset email sent. Check your inbox.');
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div
      className="min-h-screen flex items-center justify-center p-6"
      style={{ backgroundColor: 'var(--ds-bg)', color: 'var(--ds-text)' }}
    >
      <div
        className="border rounded-2xl p-8 max-w-md w-full shadow-xl space-y-5"
        style={{ backgroundColor: 'var(--ds-surface)', borderColor: 'var(--ds-border)' }}
      >
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-xs hover:underline"
          style={{ color: 'var(--ds-text-muted)' }}
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Home</span>
        </Link>

        <div className="text-center space-y-2">
          <div className="flex justify-center">
            <Logo size="lg" showText={false} />
          </div>
          <h1 className="text-2xl font-bold">
            {isSignUp ? 'Create Your Account' : 'Welcome Back'}
          </h1>
          <p className="text-xs mt-1" style={{ color: 'var(--ds-text-muted)' }}>
            {isSignUp
              ? 'Join DevSphere – The Student Growth Ecosystem'
              : 'Sign in to continue to your DevSphere workspace'}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3.5">
          {isSignUp && (
            <div>
              <label className="block text-xs font-medium mb-1">Full Name</label>
              <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Aarav Sharma"
                className="w-full px-3.5 py-2.5 rounded-xl border text-sm focus:outline-none"
                required
              />
            </div>
          )}

          <div>
            <label className="block text-xs font-medium mb-1">Email Address</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@university.edu"
              className="w-full px-3.5 py-2.5 rounded-xl border text-sm focus:outline-none"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-medium mb-1">Password</label>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimum 6 characters"
                className="w-full px-3.5 py-2.5 pr-10 rounded-xl border text-sm focus:outline-none"
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword((s) => !s)}
                className="absolute right-3 top-2.5 opacity-70 hover:opacity-100 cursor-pointer"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {isSignUp && (
            <>
              <div>
                <label className="block text-xs font-medium mb-1">Confirm Password</label>
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Re-enter password"
                  className="w-full px-3.5 py-2.5 rounded-xl border text-sm focus:outline-none"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-medium mb-1">Account Role</label>
                <select
                  value={accountType}
                  onChange={(e) => setAccountType(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border text-sm"
                >
                  <option value="student">Student</option>
                  <option value="admin">Admin (Requires trusted approval)</option>
                </select>
                {accountType === 'admin' && (
                  <p className="text-[11px] mt-1 text-amber-500">
                    Public registration creates a Student account. Admin privileges must be granted in Firestore/Firebase Admin SDK.
                  </p>
                )}
              </div>

              <label className="flex items-center gap-2 text-xs cursor-pointer">
                <input
                  type="checkbox"
                  checked={acceptTerms}
                  onChange={(e) => setAcceptTerms(e.target.checked)}
                  className="w-4 h-4"
                />
                <span>I accept the DevSphere terms and privacy policy.</span>
              </label>
            </>
          )}

          {!isSignUp && (
            <div className="flex items-center justify-between text-xs">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="w-4 h-4"
                />
                <span>Remember me</span>
              </label>
              <button
                type="button"
                onClick={handleForgotPassword}
                className="hover:underline cursor-pointer"
                style={{ color: 'var(--ds-secondary)' }}
              >
                Forgot password?
              </button>
            </div>
          )}

          {error && (
            <p className="text-xs text-red-500 bg-red-500/10 border border-red-500/30 rounded-xl p-2.5">
              {error}
            </p>
          )}
          {notice && (
            <p className="text-xs text-emerald-500 bg-emerald-500/10 border border-emerald-500/30 rounded-xl p-2.5 flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{notice}</span>
            </p>
          )}

          <button
            type="submit"
            disabled={busy}
            style={{ backgroundColor: 'var(--ds-primary)' }}
            className="w-full py-2.5 px-4 rounded-xl text-white text-sm font-medium transition cursor-pointer disabled:opacity-50"
          >
            {busy ? 'Please wait...' : isSignUp ? 'Create Student Account' : 'Sign In'}
          </button>
        </form>

        <button
          type="button"
          onClick={handleGoogle}
          disabled={busy}
          className="w-full py-2.5 px-4 rounded-xl bg-white text-slate-900 border border-slate-300 hover:bg-slate-100 text-sm font-medium transition cursor-pointer disabled:opacity-50"
        >
          Continue with Google
        </button>

        <div
          className="flex items-center justify-between text-xs pt-3 border-t"
          style={{ borderColor: 'var(--ds-border)', color: 'var(--ds-text-muted)' }}
        >
          <Link
            to={isSignUp ? '/signin' : '/signup'}
            className="hover:underline"
            style={{ color: 'var(--ds-secondary)' }}
          >
            {isSignUp ? 'Already have an account? Sign In' : 'Need an account? Sign Up'}
          </Link>
          <button
            type="button"
            onClick={() => {
              setDemoMode(true);
              navigate('/');
            }}
            className="hover:underline cursor-pointer"
          >
            Demo Mode
          </button>
        </div>
      </div>
    </div>
  );
}
