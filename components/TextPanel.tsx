'use client';

import { ChangeEvent } from 'react';
import { TextOptions } from '@/lib/types';

interface TextPanelProps {
  value: TextOptions;
  onChange: (next: TextOptions) => void;
}

export default function TextPanel({ value, onChange }: TextPanelProps) {
  const patch = <K extends keyof TextOptions>(key: K, nextValue: TextOptions[K]) => {
    onChange({ ...value, [key]: nextValue });
  };

  const handleLogoUpload = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0] ?? null;

    if (!file) {
      onChange({
        ...value,
        watermarkLogoFile: null,
        watermarkLogoPreviewUrl: undefined,
      });
      return;
    }

    if (!/image\/(png|jpeg|webp)/.test(file.type)) {
      alert('로고 이미지는 PNG, JPG, WEBP 형식만 업로드할 수 있습니다.');
      event.target.value = '';
      return;
    }

    const previewUrl = URL.createObjectURL(file);

    onChange({
      ...value,
      showWatermarkLogo: true,
      watermarkLogoFile: file,
      watermarkLogoPreviewUrl: previewUrl,
    });
  };

  const clearLogo = () => {
    onChange({
      ...value,
      watermarkLogoFile: null,
      watermarkLogoPreviewUrl: undefined,
      showWatermarkLogo: false,
    });
  };

  return (
    <section className="space-y-4 rounded-2xl bg-slate-900/70 p-5">
      <h2 className="text-lg font-bold">텍스트 / 워터마크 설정</h2>

      <div className="grid gap-4 md:grid-cols-2">
        <label className="space-y-2">
          <span className="text-sm text-slate-300">메인 키워드</span>
          <input
            className="w-full rounded-xl bg-slate-800 px-3 py-2"
            value={value.mainKeyword}
            onChange={(e) => patch('mainKeyword', e.target.value)}
            placeholder="예: 강남치과"
          />
        </label>

        <label className="space-y-2">
          <span className="text-sm text-slate-300">보조 문구</span>
          <input
            className="w-full rounded-xl bg-slate-800 px-3 py-2"
            value={value.subText}
            onChange={(e) => patch('subText', e.target.value)}
            placeholder="예: 상담 전 꼭 확인하세요"
          />
        </label>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <label className="flex items-center gap-2 rounded-xl bg-slate-800 px-3 py-2">
          <input
            type="checkbox"
            checked={value.showWatermarkText}
            onChange={(e) => patch('showWatermarkText', e.target.checked)}
          />
          <span className="text-sm">텍스트 워터마크 사용</span>
        </label>

        <label className="flex items-center gap-2 rounded-xl bg-slate-800 px-3 py-2">
          <input
            type="checkbox"
            checked={value.showWatermarkLogo}
            onChange={(e) => patch('showWatermarkLogo', e.target.checked)}
          />
          <span className="text-sm">로고 이미지 워터마크 사용</span>
        </label>
      </div>

      <div className="space-y-4 rounded-2xl border border-slate-700/60 bg-slate-800/40 p-4">
        <h3 className="text-sm font-semibold text-slate-200">텍스트 워터마크 설정</h3>

        <div className="grid gap-4 md:grid-cols-2">
          <label className="space-y-2 md:col-span-2">
            <span className="text-sm text-slate-300">워터마크 문구</span>
            <input
              className="w-full rounded-xl bg-slate-800 px-3 py-2"
              value={value.watermark}
              onChange={(e) => patch('watermark', e.target.value)}
              placeholder="예: 브랜드명 / 사이트명"
            />
          </label>

          <label className="space-y-2">
            <span className="text-sm text-slate-300">워터마크 색상</span>
            <input
              type="color"
              className="h-11 w-full rounded-xl bg-slate-800"
              value={value.watermarkColor}
              onChange={(e) => patch('watermarkColor', e.target.value)}
            />
          </label>

          <label className="space-y-2">
            <span className="text-sm text-slate-300">워터마크 크기 ({value.watermarkSize}%)</span>
            <input
              type="range"
              min={2}
              max={10}
              step={0.5}
              value={value.watermarkSize}
              onChange={(e) => patch('watermarkSize', Number(e.target.value))}
              className="w-full"
            />
          </label>

          <label className="space-y-2">
            <span className="text-sm text-slate-300">워터마크 글꼴 굵기</span>
            <select
              className="w-full rounded-xl bg-slate-800 px-3 py-2"
              value={value.watermarkFontWeight}
              onChange={(e) => patch('watermarkFontWeight', Number(e.target.value) as TextOptions['watermarkFontWeight'])}
            >
              <option value={400}>보통</option>
              <option value={700}>굵게</option>
              <option value={800}>아주 굵게</option>
            </select>
          </label>

          <label className="space-y-2">
            <span className="text-sm text-slate-300">워터마크 투명도</span>
            <input
              type="range"
              min={0.1}
              max={1}
              step={0.05}
              value={value.watermarkOpacity}
              onChange={(e) => patch('watermarkOpacity', Number(e.target.value))}
              className="w-full"
            />
          </label>
        </div>
      </div>

      <div className="space-y-4 rounded-2xl border border-slate-700/60 bg-slate-800/40 p-4">
        <h3 className="text-sm font-semibold text-slate-200">로고 워터마크 설정</h3>

        <div className="grid gap-4 md:grid-cols-3">
          <label className="space-y-2 md:col-span-2">
            <span className="text-sm text-slate-300">로고 이미지 업로드</span>
            <input
              type="file"
              accept="image/png,image/jpeg,image/webp"
              className="w-full rounded-xl bg-slate-800 px-3 py-2 file:mr-4 file:rounded-lg file:border-0 file:bg-sky-600 file:px-3 file:py-2 file:text-white"
              onChange={handleLogoUpload}
            />
          </label>

          <label className="space-y-2">
            <span className="text-sm text-slate-300">로고 크기 ({value.watermarkLogoSize}%)</span>
            <input
              type="range"
              min={4}
              max={20}
              step={0.5}
              value={value.watermarkLogoSize}
              onChange={(e) => patch('watermarkLogoSize', Number(e.target.value))}
              className="w-full"
            />
          </label>
        </div>

        {value.watermarkLogoPreviewUrl ? (
          <div className="flex items-center gap-4 rounded-xl bg-slate-800/70 p-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={value.watermarkLogoPreviewUrl}
              alt="워터마크 로고 미리보기"
              className="h-16 w-16 rounded-lg bg-white object-contain p-2"
            />

            <div className="flex-1 text-sm text-slate-300">
              <p>선택된 로고가 워터마크로 함께 삽입됩니다.</p>
              <p className="text-xs text-slate-400">PNG 투명 배경 로고를 권장합니다.</p>
            </div>

            <button
              type="button"
              onClick={clearLogo}
              className="rounded-lg bg-rose-600 px-3 py-2 text-sm font-medium text-white"
            >
              로고 제거
            </button>
          </div>
        ) : (
          <p className="text-sm text-slate-400">
            로고를 업로드하면 텍스트 워터마크와 함께 같은 위치에 표시됩니다.
          </p>
        )}
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <label className="space-y-2">
          <span className="text-sm text-slate-300">메인 텍스트 정렬</span>
          <select
            className="w-full rounded-xl bg-slate-800 px-3 py-2"
            value={value.textAlign}
            onChange={(e) => patch('textAlign', e.target.value as TextOptions['textAlign'])}
          >
            <option value="center">가운데</option>
            <option value="left">왼쪽</option>
          </select>
        </label>

        <label className="space-y-2">
          <span className="text-sm text-slate-300">메인 글꼴 굵기</span>
          <select
            className="w-full rounded-xl bg-slate-800 px-3 py-2"
            value={value.fontWeight}
            onChange={(e) => patch('fontWeight', Number(e.target.value) as TextOptions['fontWeight'])}
          >
            <option value={400}>보통</option>
            <option value={700}>굵게</option>
            <option value={800}>아주 굵게</option>
          </select>
        </label>
      </div>

      <div className="grid gap-4 md:grid-cols-4">
        <label className="space-y-2">
          <span className="text-sm text-slate-300">제목 색상</span>
          <input
            type="color"
            className="h-11 w-full rounded-xl bg-slate-800"
            value={value.textColor}
            onChange={(e) => patch('textColor', e.target.value)}
          />
        </label>

        <label className="flex items-center gap-2 rounded-xl bg-slate-800 px-3 py-2">
          <input
            type="checkbox"
            checked={value.showTextBox}
            onChange={(e) => patch('showTextBox', e.target.checked)}
          />
          <span className="text-sm">메인 텍스트 박스 표시</span>
        </label>

        <label className="space-y-2">
          <span className="text-sm text-slate-300">텍스트 박스 색상</span>
          <input
            type="color"
            className="h-11 w-full rounded-xl bg-slate-800"
            value={value.textBoxColor}
            onChange={(e) => patch('textBoxColor', e.target.value)}
          />
        </label>

        <label className="space-y-2">
          <span className="text-sm text-slate-300">텍스트 박스 투명도</span>
          <input
            type="range"
            min={0}
            max={1}
            step={0.05}
            value={value.textBoxOpacity}
            onChange={(e) => patch('textBoxOpacity', Number(e.target.value))}
            className="w-full"
          />
        </label>
      </div>

      <div className="rounded-2xl border border-slate-700/60 bg-slate-800/60 p-4">
        <h3 className="mb-3 text-sm font-semibold text-slate-200">워터마크 배경 박스 설정</h3>

        <div className="grid gap-4 md:grid-cols-4">
          <label className="flex items-center gap-2 rounded-xl bg-slate-800 px-3 py-2">
            <input
              type="checkbox"
              checked={value.showWatermarkBox}
              onChange={(e) => patch('showWatermarkBox', e.target.checked)}
            />
            <span className="text-sm">워터마크 배경 박스 표시</span>
          </label>

          <label className="space-y-2">
            <span className="text-sm text-slate-300">워터마크 박스 색상</span>
            <input
              type="color"
              className="h-11 w-full rounded-xl bg-slate-800"
              value={value.watermarkBoxColor}
              onChange={(e) => patch('watermarkBoxColor', e.target.value)}
            />
          </label>

          <label className="space-y-2">
            <span className="text-sm text-slate-300">워터마크 박스 투명도</span>
            <input
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={value.watermarkBoxOpacity}
              onChange={(e) => patch('watermarkBoxOpacity', Number(e.target.value))}
              className="w-full"
            />
          </label>

          <label className="space-y-2">
            <span className="text-sm text-slate-300">워터마크 박스 여백 ({value.watermarkBoxPadding}px)</span>
            <input
              type="range"
              min={4}
              max={24}
              step={1}
              value={value.watermarkBoxPadding}
              onChange={(e) => patch('watermarkBoxPadding', Number(e.target.value))}
              className="w-full"
            />
          </label>
        </div>
      </div>
    </section>
  );
}
