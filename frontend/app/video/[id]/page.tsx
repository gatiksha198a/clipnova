'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { Download, Wand2 } from 'lucide-react';
import { Navbar } from '@/components/Navbar';
import { LoadingSpinner } from '@/components/LoadingSpinner';
import { fetcher } from '@/lib/api';

export default function VideoPreviewPage() {
  const params = useParams();
  const [video, setVideo] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!params?.id) return;
    fetcher(`/videos?video_id=${params.id}`)
      .then((data) => setVideo(data.items?.[0] || null))
      .catch(() => setVideo(null))
      .finally(() => setLoading(false));
  }, [params]);

  if (loading) return <LoadingSpinner label="Loading video preview..." />;
  if (!video) return <div className="main-shell mx-auto max-w-5xl py-16 text-center text-slate-300">Video not found.</div>;

  return (
    <main className="main-shell mx-auto max-w-7xl py-8">
      <Navbar />
      <section className="mt-10 grid gap-10 lg:grid-cols-[0.9fr_0.6fr]">
        <div className="studio-panel cinema-enter rounded-2xl p-8 shadow-glow">
          <h1 className="text-4xl font-semibold text-white">{video.title}</h1>
          <p className="mt-3 text-slate-300">{video.description || 'Cinematic short generated with ReelForge AI.'}</p>
          <div className="mt-8 aspect-[9/16] overflow-hidden rounded-2xl bg-black ring-1 ring-white/10">
            <video controls className="h-full w-full object-cover" src={video.url || ''} />
          </div>
        </div>
        <aside className="studio-panel cinema-enter-delay space-y-6 rounded-2xl p-8 shadow-glow">
          <div>
            <h2 className="text-xl font-semibold text-white">Project details</h2>
            <p className="mt-3 text-slate-300">Mood: {video.mood}</p>
            <p className="mt-1 text-slate-300">Style: {video.style}</p>
            <p className="mt-1 text-slate-300">Duration: {video.duration}s</p>
          </div>
          <a href={video.url || ''} download className="cinema-action inline-flex w-full items-center justify-center gap-2 rounded-xl bg-accent px-6 py-3 text-center text-sm font-semibold text-slate-950 transition hover:bg-yellow-300">
            <Download size={18} />
            Download MP4
          </a>
          <Link href="/create" className="cinema-action inline-flex w-full items-center justify-center gap-2 rounded-xl border border-white/10 px-6 py-3 text-center text-sm font-semibold text-white transition hover:border-accent/40 hover:bg-accent/10">
            <Wand2 size={18} />
            Create Another
          </Link>
        </aside>
      </section>
    </main>
  );
}
