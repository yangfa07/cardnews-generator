'use client';

import { UploadedImage } from '@/lib/types';

interface PreviewCardProps {
  item: UploadedImage;
  onDelete: (id: string) => void;
  onToggleExclude: (id: string) => void;
  onDownload: (item: UploadedImage) => void;
  showResult: boolean;
}

const badgeMap = {
  idle: 'bg-slate-600',
  queued: 'bg-amber-500',
  processing: 'bg-sky-500',
  done: 'bg-emerald-500',
  error: 'bg-rose-500',
};

export default function PreviewCard({ item, onDelete, onToggleExclude, onDownload, showResult }: PreviewCardProps) {
  const src = showResult && item.resultUrl ? item.resultUrl : item.previewUrl;

  return (
    <article className="overflow-hidden rounded-2xl bg-slate-900/70">
      <div className="aspect-square bg-slate-800">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={src} alt={item.name} className="h-full w-full object-cover" />
      </div>
      <div className="space-y-3 p-3">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold">{item.name}</p>
            {item.outputName ? <p className="truncate text-xs text-slate-400">{item.outputName}</p> : null}
          </div>
          <span className={`rounded-full px-2 py-1 text-xs font-semibold text-white ${badgeMap[item.status]}`}>{item.status}</span>
        </div>
        {item.error ? <p className="text-xs text-rose-300">{item.error}</p> : null}
        <label className="flex items-center gap-2 text-sm text-slate-300">
          <input type="checkbox" checked={item.excluded} onChange={() => onToggleExclude(item.id)} />
          처리 제외
        </label>
        <div className="flex gap-2">
          <button className="rounded-xl bg-slate-700 px-3 py-2 text-sm" onClick={() => onDelete(item.id)}>삭제</button>
          <button disabled={!item.resultUrl} className="rounded-xl bg-sky-600 px-3 py-2 text-sm disabled:opacity-40" onClick={() => onDownload(item)}>개별 저장</button>
        </div>
      </div>
    </article>
  );
}
