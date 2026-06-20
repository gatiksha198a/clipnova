import { Navbar } from '@/components/Navbar';
import { GenerationForm } from '@/components/GenerationForm';
import { Film, Play, Wand2 } from 'lucide-react';

export default function Home() {
  return (
    <main className="main-shell mx-auto max-w-7xl py-8">
      <Navbar />
      <section className="mt-10 grid min-h-[78vh] items-center gap-10 lg:grid-cols-[1.05fr_0.95fr]">
        <div className="cinema-enter space-y-8">
          <span className="inline-flex items-center gap-2 rounded-xl bg-accent/15 px-4 py-2 text-sm text-yellow-200 ring-1 ring-accent/20">
            <Film size={16} />
            AI movie reel generator
          </span>
          <div className="space-y-6">
            <h1 className="max-w-3xl text-5xl font-semibold tracking-tight text-white sm:text-6xl lg:text-7xl">
              Clipnova Studio
            </h1>
            <p className="max-w-2xl text-lg leading-8 text-slate-300">
              Turn a pasted script into a vertical movie-style short with AI images, narration, captions, and MP4 rendering.
            </p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <a href="/create" className="cinema-action inline-flex items-center justify-center gap-2 rounded-xl bg-accent px-6 py-4 text-center font-semibold text-slate-950 transition hover:bg-yellow-300">
              <Wand2 size={18} />
              Start Creating
            </a>
            <a href="/dashboard" className="cinema-action inline-flex items-center justify-center gap-2 rounded-xl border border-white/10 bg-black/25 px-6 py-4 text-center text-slate-100 transition hover:border-accent/40 hover:bg-accent/10">
              <Play size={18} />
              View Dashboard
            </a>
          </div>
        </div>

        <div className="studio-panel cinema-enter-delay rounded-2xl p-7 shadow-glow">
          <div className="film-strip mb-6 h-2 rounded-full opacity-70" />
          <h2 className="text-2xl font-semibold text-white">Studio pipeline</h2>
          <div className="mt-8 space-y-5 text-slate-300">
            <p className="border-b border-white/10 pb-4"><span className="font-semibold text-white">Scene breakdown:</span> your script becomes directed shots.</p>
            <p className="border-b border-white/10 pb-4"><span className="font-semibold text-white">AI visuals:</span> each scene gets a vertical cinematic frame.</p>
            <p><span className="font-semibold text-white">Final render:</span> captions, audio, and motion are exported as MP4.</p>
          </div>
        </div>
      </section>
      <section className="cinema-enter-late mt-10">
        <GenerationForm />
      </section>
    </main>
  );
}
