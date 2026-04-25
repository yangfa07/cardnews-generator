'use client';

interface DownloadPanelProps {
  onProcess: () => void;
  onZip: () => void;
  disabledProcess?: boolean;
  disabledZip?: boolean;
  showResult: boolean;
  onToggleShow: () => void;
}

export default function DownloadPanel({ onProcess, onZip, disabledProcess, disabledZip, showResult, onToggleShow }: DownloadPanelProps) {
  return (
    <section className="flex flex-wrap items-center gap-3 rounded-2xl bg-slate-900/70 p-5">
      <button className="rounded-xl bg-emerald-600 px-4 py-3 font-semibold disabled:opacity-40" disabled={disabledProcess} onClick={onProcess}>
        전체 생성 시작
      </button>
      <button className="rounded-xl bg-sky-600 px-4 py-3 font-semibold disabled:opacity-40" disabled={disabledZip} onClick={onZip}>
        ZIP 다운로드
      </button>
      <button className="rounded-xl bg-slate-700 px-4 py-3 font-semibold" onClick={onToggleShow}>
        {showResult ? '원본 보기' : '결과 보기'}
      </button>
    </section>
  );
}
