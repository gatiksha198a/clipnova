import { useEffect, useState } from 'react';
import { Session, User } from '@supabase/supabase-js';
import { getSupabaseConfigError, supabase } from '@/lib/supabase-client';

function formatAuthError(message: string) {
  const lowerMessage = message.toLowerCase();
  if (lowerMessage.includes('database error saving new user')) {
    return 'Supabase could not save the new user. This is usually caused by a failing auth.users trigger or profile table policy. Run the Supabase setup SQL from README.md, then try Create Account again.';
  }
  if (lowerMessage.includes('unsupported provider')) {
    return 'Google login is not enabled in Supabase. Enable Google under Supabase Auth Providers, or continue using email login.';
  }
  return message;
}

export function useAuth() {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function initSession() {
      const configError = getSupabaseConfigError();
      if (configError) {
        setError(configError);
        setLoading(false);
        return;
      }
      const supabaseClient = supabase;
      if (!supabaseClient) {
        setError('Supabase client is not available.');
        setLoading(false);
        return;
      }
      const { data, error } = await supabaseClient.auth.getSession();
      if (error) {
        setError(formatAuthError(error.message));
      }
      setSession(data.session);
      setUser(data.session?.user ?? null);
      setLoading(false);
    }

    initSession();

    const authListener = supabase?.auth.onAuthStateChange((_event, currentSession) => {
      setSession(currentSession);
      setUser(currentSession?.user ?? null);
    });

    return () => {
      authListener?.data.subscription.unsubscribe();
    };
  }, []);

  const signInWithGoogle = async () => {
    setError(null);
    if (!supabase) {
      setError('Supabase is not configured. Cannot start Google login.');
      return;
    }

    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: window.location.origin,
      },
    });

    if (error) {
      setError(formatAuthError(error.message));
    }
  };

  const signInWithEmail = async (email: string, password: string) => {
    setError(null);
    if (!supabase) {
      setError('Supabase is not configured. Add your Supabase URL and anon key first.');
      return false;
    }

    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) {
      setError(formatAuthError(error.message));
      return false;
    }
    return true;
  };

  const signUpWithEmail = async (email: string, password: string) => {
    setError(null);
    if (!supabase) {
      setError('Supabase is not configured. Add your Supabase URL and anon key first.');
      return false;
    }

    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        emailRedirectTo: typeof window !== 'undefined' ? `${window.location.origin}/dashboard` : undefined,
      },
    });
    if (error) {
      setError(formatAuthError(error.message));
      return false;
    }
    return true;
  };

  const signOut = async () => {
    setError(null);
    if (!supabase) {
      setError('Supabase is not configured.');
      return;
    }
    await supabase.auth.signOut();
  };

  return { user, session, loading, error, signInWithGoogle, signInWithEmail, signUpWithEmail, signOut };
}
