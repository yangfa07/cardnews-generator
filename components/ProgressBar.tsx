'use client';

interface ProgressBarProps {
  completed: number;
  total: number;
}

export default function ProgressBar({ completed, total }: ProgressBarProps) {
  const percent = total ? Math.round((completed / total) * 100) : 0;

  return (
    <div className="rounded-2xl bg-slate-900/70 p-4">
      <div className="mb-2 flex items-center justify-between text-sm text-slate-300">
        <span>진행률</span>
        <span>{completed} / {total}</span>
      </div>
      <div className="h-3 overflow-hidden rounded-full bg-slate-700">
        <div className="h-full rounded-full bg-sky-400 transition-all" style={{ width: `${percent}%` }} />
      </div>
    </div>
  );
}
