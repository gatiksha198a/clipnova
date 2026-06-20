'use client';

import { FormEvent, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Sparkles, Wand2 } from 'lucide-react';
import { fetcher } from '@/lib/api';
import { LoadingSpinner } from './LoadingSpinner';
import { useAuth } from '@/hooks/useAuth';

const languageOptions = ['Hindi', 'Hinglish', 'English', 'Spanish', 'French', 'German', 'Arabic', 'Japanese', 'Korean', 'Custom'];
const signatureStyles = [
  'recurring gold projector light, premium movie trailer look',
  'neon noir shadows with one glowing hero color',
  'Indian cinematic masala trailer look, dramatic warm light',
  'documentary realism with handheld cinematic texture',
  'luxury product-film look with glossy reflections',
  'mythic fantasy glow with epic atmospheric scale',
];

export function GenerationForm() {
  const router = useRouter();
  const { user } = useAuth();
  const [topic, setTopic] = useState('Future of Artificial Intelligence');
  const [scriptText, setScriptText] = useState(
    'Scene 1: The city wakes under neon rain. A lone creator opens a laptop and imagines a world built from light.\n\nScene 2: Ideas become cinematic images across the screen, each one sharper and more alive than the last.\n\nScene 3: The final video plays, ready to post, carrying the story from imagination to reality.'
  );
  const [style, setStyle] = useState('Ultra cinematic film look');
  const [mood, setMood] = useState('Dark Cinematic');
  const [signatureStyle, setSignatureStyle] = useState(signatureStyles[0]);
  const [duration, setDuration] = useState(12);
  const [language, setLanguage] = useState('Hindi');
  const [customLanguage, setCustomLanguage] = useState('');
  const [includeVoice, setIncludeVoice] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!topic.trim() && !scriptText.trim()) {
      setError('Add a script or a topic first.');
      return;
    }
    setLoading(true);
    setError('');
    try {
      const selectedLanguage = language === 'Custom' ? customLanguage.trim() || 'English' : language;
      const payload = {
        user_id: user?.id || 'local-user',
        topic,
        script_text: scriptText,
        style,
        mood,
        signature_style: signatureStyle,
        duration,
        language: selectedLanguage,
        include_voice: includeVoice,
      };
      const result = await fetcher('/generate-video', {
        method: 'POST',
        body: JSON.stringify(payload),
      });
      router.push(`/video/${result.project_id}`);
    } catch (err) {
      setError((err as Error).message || 'Failed to generate video.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="studio-panel rounded-2xl p-7 shadow-glow">
      <div className="film-strip mb-5 h-2 rounded-full opacity-70" />
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 className="text-3xl font-semibold text-white">Director's Desk</h2>
          <p className="mt-3 max-w-2xl text-slate-300">Paste your script, generate animated scene images, captions, and a vertical MP4.</p>
          <p className="mt-2 text-sm text-slate-400">{user ? 'Signed in: this video will be tracked on your dashboard.' : 'Sign in first if you want this video tracked to your account.'}</p>
        </div>
        <span className="pulse-light grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-accent text-slate-950">
          <Sparkles size={22} />
        </span>
      </div>

      <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
        <label className="space-y-2">
          <span className="text-sm font-medium text-slate-200">Script</span>
          <textarea
            value={scriptText}
            onChange={(e) => setScriptText(e.target.value)}
            className="min-h-64 w-full resize-y rounded-2xl border border-white/10 bg-black/45 px-4 py-3 text-white outline-none transition placeholder:text-slate-500 focus:border-accent"
          />
        </label>
        <div className="grid gap-5 lg:grid-cols-2">
          <label className="space-y-2">
            <span className="text-sm font-medium text-slate-200">Topic / title</span>
            <input value={topic} onChange={(e) => setTopic(e.target.value)} className="w-full rounded-2xl border border-white/10 bg-black/45 px-4 py-3 text-white outline-none transition focus:border-accent" />
          </label>
          <label className="space-y-2">
            <span className="text-sm font-medium text-slate-200">Mood</span>
            <input value={mood} onChange={(e) => setMood(e.target.value)} className="w-full rounded-2xl border border-white/10 bg-black/45 px-4 py-3 text-white outline-none transition focus:border-accent" />
          </label>
          <label className="space-y-2">
            <span className="text-sm font-medium text-slate-200">Style</span>
            <input value={style} onChange={(e) => setStyle(e.target.value)} className="w-full rounded-2xl border border-white/10 bg-black/45 px-4 py-3 text-white outline-none transition focus:border-accent" />
          </label>
          <label className="space-y-2">
            <span className="text-sm font-medium text-slate-200">Duration (seconds)</span>
            <input type="number" value={duration} onChange={(e) => setDuration(Number(e.target.value))} className="w-full rounded-2xl border border-white/10 bg-black/45 px-4 py-3 text-white outline-none transition focus:border-accent" min={10} max={120} />
          </label>
        </div>
        <div className="grid gap-5 lg:grid-cols-2">
          <label className="space-y-2">
            <span className="text-sm font-medium text-slate-200">Narration language</span>
            <select value={language} onChange={(e) => setLanguage(e.target.value)} className="w-full rounded-2xl border border-white/10 bg-black/45 px-4 py-3 text-white outline-none transition focus:border-accent">
              {languageOptions.map((option) => (
                <option key={option} value={option} className="bg-slate-950">
                  {option}
                </option>
              ))}
            </select>
          </label>
          <label className="space-y-2">
            <span className="text-sm font-medium text-slate-200">Signature look</span>
            <select value={signatureStyle} onChange={(e) => setSignatureStyle(e.target.value)} className="w-full rounded-2xl border border-white/10 bg-black/45 px-4 py-3 text-white outline-none transition focus:border-accent">
              {signatureStyles.map((option) => (
                <option key={option} value={option} className="bg-slate-950">
                  {option}
                </option>
              ))}
            </select>
          </label>
        </div>
        {language === 'Custom' ? (
          <label className="space-y-2">
            <span className="text-sm font-medium text-slate-200">Custom language</span>
            <input value={customLanguage} onChange={(e) => setCustomLanguage(e.target.value)} className="w-full rounded-2xl border border-white/10 bg-black/45 px-4 py-3 text-white outline-none transition focus:border-accent" />
          </label>
        ) : null}
        <label className="flex items-center gap-3 rounded-2xl border border-white/10 bg-black/30 px-4 py-3 text-sm text-slate-200">
          <input
            type="checkbox"
            checked={includeVoice}
            onChange={(e) => setIncludeVoice(e.target.checked)}
            className="h-4 w-4 accent-yellow-300"
          />
          Add voiceover
        </label>
        {error ? <p className="text-sm text-rose-400">{error}</p> : null}
        <button type="submit" disabled={loading} className="cinema-action inline-flex items-center justify-center gap-2 rounded-xl bg-accent px-6 py-3 text-sm font-semibold text-slate-950 transition hover:bg-yellow-300 disabled:cursor-not-allowed disabled:opacity-70">
          <Wand2 size={18} />
          {loading ? 'Generating...' : 'Generate Reel'}
        </button>
      </form>
      {loading ? <div className="mt-6"><LoadingSpinner label="Rendering animated reel..." /></div> : null}
    </div>
  );
}
