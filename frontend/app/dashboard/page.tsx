'use client';

import { useEffect, useState } from 'react';
import { Navbar } from '@/components/Navbar';
import { useAuth } from '@/hooks/useAuth';
import { VideoCard } from '@/components/VideoCard';
import { LoadingSpinner } from '@/components/LoadingSpinner';
import { fetcher } from '@/lib/api';

interface VideoItem {
  id: string;
  title: string;
  style: string;
  mood: string;
  duration: number;
}

export default function DashboardPage() {
  const { user, loading } = useAuth();
  const [videos, setVideos] = useState<VideoItem[]>([]);
  const [loadingVideos, setLoadingVideos] = useState(false);

  useEffect(() => {
    setLoadingVideos(true);
    const query = user ? `?user_id=${user.id}` : '';
    fetcher(`/videos${query}`)
      .then((data) => setVideos(data.items || []))
      .catch(() => setVideos([]))
      .finally(() => setLoadingVideos(false));
  }, [user]);

  if (loading) {
    return <LoadingSpinner label="Loading dashboard..." />;
  }

  return (
    <main className="main-shell mx-auto max-w-7xl py-8">
      <Navbar />
      <section className="cinema-enter mt-10 space-y-6">
        <div className="studio-panel rounded-2xl p-8 shadow-glow">
          <h1 className="text-4xl font-semibold text-white">Your Screening Room</h1>
          <p className="mt-3 text-slate-300">Your generated movie reels, ready to preview and download.</p>
        </div>
        {loadingVideos ? (
          <LoadingSpinner label="Fetching your generated reels..." />
        ) : videos.length === 0 ? (
          <div className="studio-panel cinema-enter-delay rounded-2xl p-10 text-slate-300">
            No videos yet. Start a new project on the Create page.
          </div>
        ) : (
          <div className="cinema-enter-delay grid gap-6 md:grid-cols-2">
            {videos.map((video) => (
              <VideoCard key={video.id} id={video.id} title={video.title} style={video.style} mood={video.mood} duration={video.duration} />
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
