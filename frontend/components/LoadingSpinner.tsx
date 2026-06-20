export function LoadingSpinner({ label = 'Loading...' }: { label?: string }) {
  return (
    <div className="studio-panel flex flex-col items-center justify-center gap-3 rounded-2xl p-8 text-slate-300 shadow-glow">
      <div className="pulse-light h-14 w-14 animate-spin rounded-full border-4 border-accent border-t-transparent"></div>
      <p>{label}</p>
    </div>
  );
}
