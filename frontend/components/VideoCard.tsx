import Link from 'next/link';
import { Film, PlayCircle } from 'lucide-react';

interface VideoCardProps {
  id: string;
  title: string;
  style: string;
  mood: string;
  duration: number;
}

export function VideoCard({ id, title, style, mood, duration }: VideoCardProps) {
  return (
    <Link href={`/video/${id}`} className="studio-panel cinema-action group block rounded-2xl p-6 transition hover:-translate-y-1 hover:border-accent/40 hover:shadow-glow">
      <div className="flex items-center justify-between gap-4">
        <div>
          <p className="flex items-center gap-2 text-sm uppercase tracking-[0.24em] text-yellow-200">
            <Film size={16} />
            Clipnova
          </p>
          <h3 className="mt-3 text-xl font-semibold text-white">{title}</h3>
        </div>
        <div className="grid h-16 w-16 place-items-center rounded-xl bg-accent text-slate-950">
          <PlayCircle size={28} />
        </div>
      </div>
      <div className="mt-4 grid gap-3 text-sm text-slate-300">
        <p>{style} | {mood}</p>
        <p>{duration}s | Generated video</p>
      </div>
    </Link>
  );
}
