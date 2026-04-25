'use client';

import { UploadedImage } from '@/lib/types';
import PreviewCard from './PreviewCard';

interface ImageGridProps {
  items: UploadedImage[];
  onDelete: (id: string) => void;
  onToggleExclude: (id: string) => void;
  onDownload: (item: UploadedImage) => void;
  showResult: boolean;
}

export default function ImageGrid(props: ImageGridProps) {
  if (!props.items.length) {
    return <div className="rounded-2xl bg-slate-900/50 p-8 text-center text-slate-400">업로드된 이미지가 없습니다.</div>;
  }

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {props.items.map((item) => (
        <PreviewCard key={item.id} item={item} onDelete={props.onDelete} onToggleExclude={props.onToggleExclude} onDownload={props.onDownload} showResult={props.showResult} />
      ))}
    </div>
  );
}
