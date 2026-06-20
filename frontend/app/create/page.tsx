'use client';

import { Navbar } from '@/components/Navbar';
import { GenerationForm } from '@/components/GenerationForm';
import { Clapperboard, Image, Mic2 } from 'lucide-react';

export default function CreatePage() {
  return (
    <main className="main-shell mx-auto max-w-7xl py-8">
      <Navbar />
      <section className="mt-10 grid gap-10 lg:grid-cols-[0.72fr_1fr]">
        <div className="cinema-enter space-y-6">
          <div className="studio-panel rounded-2xl p-8 shadow-glow">
            <span className="text-sm uppercase tracking-[0.24em] text-yellow-200">Movie mode</span>
            <h1 className="mt-4 text-4xl font-semibold text-white">Build a short from your script.</h1>
            <p className="mt-4 text-slate-300">Clipnova generates scene images, voiceover, captions, and renders a vertical MP4 ready to post.</p>
          </div>
          <div className="studio-panel cinema-enter-delay rounded-2xl p-8 shadow-glow">
            <h2 className="text-2xl font-semibold text-white">Production board</h2>
            <ul className="mt-6 space-y-4 text-slate-300">
              <li className="flex items-center gap-3 border-b border-white/10 pb-4"><Clapperboard className="text-accent" size={20} />Script scenes become shot prompts.</li>
              <li className="flex items-center gap-3 border-b border-white/10 pb-4"><Image className="text-accent" size={20} />AI images render in vertical format.</li>
              <li className="flex items-center gap-3"><Mic2 className="text-accent" size={20} />Voice and captions are added when available.</li>
            </ul>
          </div>
        </div>
        <div className="cinema-enter-late">
          <GenerationForm />
        </div>
      </section>
    </main>
  );
}
