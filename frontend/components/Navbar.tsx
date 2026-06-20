'use client';

import Link from 'next/link';
import { Clapperboard, Film, LogIn, LogOut, PlusCircle } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';

export function Navbar() {
  const { user, signOut } = useAuth();

  return (
    <header className="card-glass sticky top-0 z-40 mx-auto mt-4 flex max-w-7xl items-center justify-between gap-4 rounded-2xl px-5 py-4 shadow-glow transition duration-300 ease-out">
      <Link href="/" className="flex items-center gap-3 text-xl font-semibold text-white">
        <span className="pulse-light grid h-10 w-10 place-items-center rounded-xl bg-accent text-slate-950">
          <Clapperboard size={22} />
        </span>
        Clipnova Studio
      </Link>
      <nav className="flex items-center gap-4 text-sm text-slate-200">
        <Link href="/create" className="cinema-action inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-4 py-2 transition hover:border-accent/40 hover:bg-accent/10">
          <PlusCircle size={16} />
          Create
        </Link>
        <Link href="/dashboard" className="cinema-action inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-4 py-2 transition hover:border-accent/40 hover:bg-accent/10">
          <Film size={16} />
          Dashboard
        </Link>
        {user ? (
          <button onClick={signOut} className="cinema-action inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2 text-sm font-semibold text-white transition hover:bg-rose-600">
            <LogOut size={16} />
            Sign Out
          </button>
        ) : (
          <Link href="/login" className="cinema-action inline-flex items-center gap-2 rounded-xl bg-accent px-4 py-2 text-sm font-semibold text-slate-950 transition hover:bg-yellow-300">
            <LogIn size={16} />
            Login
          </Link>
        )}
      </nav>
    </header>
  );
}
