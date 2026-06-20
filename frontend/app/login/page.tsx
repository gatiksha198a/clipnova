'use client';

import { FormEvent, useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/useAuth';
import { Navbar } from '@/components/Navbar';
import { googleAuthEnabled } from '@/lib/supabase-client';

export default function LoginPage() {
  const { user, loading, error, signInWithGoogle, signInWithEmail, signUpWithEmail } = useAuth();
  const router = useRouter();
  const [mode, setMode] = useState<'signin' | 'signup'>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [notice, setNotice] = useState('');

  useEffect(() => {
    if (user) router.push('/dashboard');
  }, [user, router]);

  const handleEmailAuth = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setNotice('');
    const ok = mode === 'signin'
      ? await signInWithEmail(email, password)
      : await signUpWithEmail(email, password);
    if (ok && mode === 'signup') {
      setNotice('Account created. Check your email if Supabase requires confirmation, then sign in.');
    }
  };

  const isConfigError = error?.toLowerCase().includes('supabase is not configured') || error?.toLowerCase().includes('placeholder');
  const isDatabaseUserError = error?.toLowerCase().includes('could not save the new user');

  return (
    <main className="main-shell mx-auto max-w-4xl py-10">
      <Navbar />
      <section className="studio-panel cinema-enter mt-12 rounded-2xl p-10 shadow-glow">
        <h1 className="text-4xl font-semibold text-white">Enter Clipnova Studio</h1>
        <p className="mt-4 max-w-2xl text-slate-300">Sign in to track generated videos by user on the dashboard.</p>

        <form className="mt-8 space-y-4" onSubmit={handleEmailAuth}>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="space-y-2">
              <span className="text-sm font-medium text-slate-200">Email</span>
              <input
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                required
                className="w-full rounded-2xl border border-white/10 bg-black/45 px-4 py-3 text-white outline-none transition focus:border-accent"
              />
            </label>
            <label className="space-y-2">
              <span className="text-sm font-medium text-slate-200">Password</span>
              <input
                type="password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                required
                minLength={6}
                className="w-full rounded-2xl border border-white/10 bg-black/45 px-4 py-3 text-white outline-none transition focus:border-accent"
              />
            </label>
          </div>
          <div className="flex flex-wrap gap-3">
            <button type="submit" onClick={() => setMode('signin')} className="cinema-action rounded-xl bg-accent px-6 py-3 text-sm font-semibold text-slate-950 transition hover:bg-yellow-300">
              Sign In
            </button>
            <button type="submit" onClick={() => setMode('signup')} className="cinema-action rounded-xl border border-white/10 px-6 py-3 text-sm font-semibold text-white transition hover:border-accent/40 hover:bg-accent/10">
              Create Account
            </button>
          </div>
        </form>

        <div className="mt-8 flex flex-col gap-4 sm:flex-row">
          {googleAuthEnabled ? (
            <button onClick={signInWithGoogle} className="cinema-action rounded-xl bg-accent px-6 py-3 text-sm font-semibold text-slate-950 transition hover:bg-yellow-300">
              Continue with Google
            </button>
          ) : null}
          <Link href="/create" className="cinema-action rounded-xl bg-primary px-6 py-3 text-center text-sm font-semibold text-white transition hover:bg-rose-600">
            Continue without login
          </Link>
        </div>
        {notice && <p className="mt-6 text-sm text-emerald-300">{notice}</p>}
        {!googleAuthEnabled && (
          <p className="mt-6 text-sm text-slate-400">
            Google login is hidden because <code>NEXT_PUBLIC_ENABLE_GOOGLE_AUTH</code> is not set to <code>true</code>.
          </p>
        )}
        {loading && <p className="mt-6 text-slate-400">Checking auth...</p>}
        {error && (
          <div className="mt-6 space-y-2 text-sm text-red-300">
            <p>{error}</p>
            {isConfigError ? (
              <p>If you still see a placeholder URL like <code>your-supabase-url.supabase.co</code>, open <code>frontend/.env.local</code> and replace the placeholders with your real Supabase project URL and anon key.</p>
            ) : null}
            {isDatabaseUserError ? (
              <p>Open Supabase SQL Editor and run the setup SQL in <code>README.md</code>. If you already have an auth trigger, replace it with the fixed trigger shown there.</p>
            ) : null}
          </div>
        )}
      </section>
    </main>
  );
}
