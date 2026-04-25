'use client';

import { StyleOptions } from '@/lib/types';

interface StylePanelProps {
  value: StyleOptions;
  onChange: (next: StyleOptions) => void;
}

export default function StylePanel({ value, onChange }: StylePanelProps) {
  const patch = <K extends keyof StyleOptions>(key: K, nextValue: StyleOptions[K]) => {
    onChange({ ...value, [key]: nextValue });
  };

  return (
    <section className="space-y-4 rounded-2xl bg-slate-900/70 p-5">
      <h2 className="text-lg font-bold">스타일 설정</h2>
      <div className="grid gap-4 md:grid-cols-3">
        <label className="space-y-2">
          <span className="text-sm text-slate-300">카드 비율</span>
          <select className="w-full rounded-xl bg-slate-800 px-3 py-2" value={value.ratio} onChange={(e) => patch('ratio', e.target.value as StyleOptions['ratio'])}>
            <option value="1:1">1:1</option>
            <option value="4:5">4:5</option>
            <option value="16:9">16:9</option>
          </select>
        </label>
        <label className="space-y-2">
          <span className="text-sm text-slate-300">테두리 스타일</span>
          <select className="w-full rounded-xl bg-slate-800 px-3 py-2" value={value.borderStyle} onChange={(e) => patch('borderStyle', e.target.value as StyleOptions['borderStyle'])}>
            <option value="none">없음</option>
            <option value="rectangle">기본 직사각형</option>
            <option value="rounded">둥근 사각형</option>
            <option value="polaroid">폴라로이드</option>
            <option value="shadow">그림자 프레임</option>
            <option value="double">이중 테두리</option>
          </select>
        </label>
        <label className="space-y-2">
          <span className="text-sm text-slate-300">워터마크 위치</span>
          <select className="w-full rounded-xl bg-slate-800 px-3 py-2" value={value.watermarkPosition} onChange={(e) => patch('watermarkPosition', e.target.value as StyleOptions['watermarkPosition'])}>
            <option value="top-left">좌상단</option>
            <option value="top-right">우상단</option>
            <option value="bottom-left">좌하단</option>
            <option value="bottom-right">우하단</option>
          </select>
        </label>
      </div>
      <div className="grid gap-4 md:grid-cols-4">
        <label className="space-y-2">
          <span className="text-sm text-slate-300">오버레이 색상</span>
          <input type="color" className="h-11 w-full rounded-xl bg-slate-800" value={value.overlayColor} onChange={(e) => patch('overlayColor', e.target.value)} />
        </label>
        <label className="space-y-2">
          <span className="text-sm text-slate-300">오버레이 투명도</span>
          <input type="range" min={0} max={0.8} step={0.05} value={value.overlayOpacity} onChange={(e) => patch('overlayOpacity', Number(e.target.value))} className="w-full" />
        </label>
        <label className="space-y-2">
          <span className="text-sm text-slate-300">테두리 색상</span>
          <input type="color" className="h-11 w-full rounded-xl bg-slate-800" value={value.borderColor} onChange={(e) => patch('borderColor', e.target.value)} />
        </label>
        <label className="space-y-2">
          <span className="text-sm text-slate-300">테두리 두께</span>
          <input type="range" min={0} max={30} step={1} value={value.borderWidth} onChange={(e) => patch('borderWidth', Number(e.target.value))} className="w-full" />
        </label>
      </div>
      <div className="grid gap-4 md:grid-cols-3">
        <label className="space-y-2">
          <span className="text-sm text-slate-300">반경</span>
          <input type="range" min={0} max={50} step={1} value={value.borderRadius} onChange={(e) => patch('borderRadius', Number(e.target.value))} className="w-full" />
        </label>
        <label className="flex items-center gap-2 rounded-xl bg-slate-800 px-3 py-2">
          <input type="checkbox" checked={value.randomize} onChange={(e) => patch('randomize', e.target.checked)} />
          <span className="text-sm">템플릿 랜덤 다양화</span>
        </label>
        <label className="flex items-center gap-2 rounded-xl bg-slate-800 px-3 py-2">
          <input type="checkbox" checked={value.randomizeWatermarkPosition} onChange={(e) => patch('randomizeWatermarkPosition', e.target.checked)} />
          <span className="text-sm">워터마크 위치 랜덤</span>
        </label>
      </div>
    </section>
  );
}
