'use client';

import { saveAs } from 'file-saver';
import { useEffect, useMemo, useRef, useState } from 'react';
import DownloadPanel from '@/components/DownloadPanel';
import Dropzone from '@/components/Dropzone';
import ImageGrid from '@/components/ImageGrid';
import ProgressBar from '@/components/ProgressBar';
import StylePanel from '@/components/StylePanel';
import TextPanel from '@/components/TextPanel';
import { downloadZip } from '@/lib/zip';
import { StyleOptions, TextOptions, UploadedImage, WorkerJob, WorkerResponse } from '@/lib/types';

const defaultText: TextOptions = {
  mainKeyword: '',
  subText: '',

  watermark: '브랜드 워터마크',
  showWatermarkText: true,
  watermarkColor: '#ffffff',
  watermarkSize: 4,
  watermarkFontWeight: 700,

  showWatermarkLogo: false,
  watermarkLogoFile: null,
  watermarkLogoPreviewUrl: undefined,
  watermarkLogoSize: 8,

  watermarkOpacity: 0.7,
  showWatermarkBox: false,
  watermarkBoxColor: '#000000',
  watermarkBoxOpacity: 0.35,
  watermarkBoxPadding: 10,

  textColor: '#ffffff',
  textAlign: 'center',
  fontWeight: 800,
  showTextBox: true,
  textBoxColor: '#000000',
  textBoxOpacity: 0.35,
};

const defaultStyle: StyleOptions = {
  ratio: '1:1',
  overlayColor: '#000000',
  overlayOpacity: 0.35,
  borderStyle: 'rounded',
  borderColor: '#ffffff',
  borderWidth: 12,
  borderRadius: 24,
  randomize: true,
  randomizeWatermarkPosition: true,
  watermarkPosition: 'bottom-right',
};

function makeId(file: File) {
  return `${file.name}-${file.size}-${file.lastModified}-${crypto.randomUUID()}`;
}

export default function HomePage() {
  const [items, setItems] = useState<UploadedImage[]>([]);
  const [textOptions, setTextOptions] = useState<TextOptions>(defaultText);
  const [styleOptions, setStyleOptions] = useState<StyleOptions>(defaultStyle);
  const [showResult, setShowResult] = useState(false);
  const [progress, setProgress] = useState({ completed: 0, total: 0 });
  const [busy, setBusy] = useState(false);
  const workerRef = useRef<Worker | null>(null);

  const activeCount = useMemo(() => items.filter((item) => !item.excluded).length, [items]);
  const finishedCount = useMemo(() => items.filter((item) => item.status === 'done').length, [items]);

  useEffect(() => {
    return () => {
      workerRef.current?.terminate();

      items.forEach((item) => {
        URL.revokeObjectURL(item.previewUrl);
        if (item.resultUrl) URL.revokeObjectURL(item.resultUrl);
      });

      if (textOptions.watermarkLogoPreviewUrl) {
        URL.revokeObjectURL(textOptions.watermarkLogoPreviewUrl);
      }
    };

    // 컴포넌트 종료 시 한 번만 정리
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleTextOptionsChange = (next: TextOptions) => {
    setTextOptions((prev) => {
      if (prev.watermarkLogoPreviewUrl && prev.watermarkLogoPreviewUrl !== next.watermarkLogoPreviewUrl) {
        URL.revokeObjectURL(prev.watermarkLogoPreviewUrl);
      }

      return next;
    });
  };

  const handleFiles = (incoming: File[]) => {
    const imageFiles = incoming.filter((file) => /image\/(jpeg|png|webp)/.test(file.type));
    const room = Math.max(0, 50 - items.length);

    if (room <= 0) {
      alert('최대 50장까지 업로드할 수 있습니다.');
      return;
    }

    if (imageFiles.length !== incoming.length) {
      alert('지원하지 않는 파일 형식은 제외되었습니다.');
    }

    const selected = imageFiles.slice(0, room).map((file) => ({
      id: makeId(file),
      file,
      name: file.name,
      previewUrl: URL.createObjectURL(file),
      excluded: false,
      status: 'idle' as const,
    }));

    if (imageFiles.length > room) {
      alert(`최대 50장까지 가능해서 ${room}장만 추가했습니다.`);
    }

    setItems((prev) => [...prev, ...selected]);
  };

  const updateItem = (id: string, patch: Partial<UploadedImage>) => {
    setItems((prev) =>
      prev.map((item) => {
        if (item.id !== id) return item;

        if (patch.resultUrl && item.resultUrl && item.resultUrl !== patch.resultUrl) {
          URL.revokeObjectURL(item.resultUrl);
        }

        return { ...item, ...patch };
      }),
    );
  };

  const removeItem = (id: string) => {
    setItems((prev) => {
      const target = prev.find((item) => item.id === id);

      if (target) {
        URL.revokeObjectURL(target.previewUrl);
        if (target.resultUrl) URL.revokeObjectURL(target.resultUrl);
      }

      return prev.filter((item) => item.id !== id);
    });
  };

  const toggleExclude = (id: string) => {
    setItems((prev) => prev.map((item) => (item.id === id ? { ...item, excluded: !item.excluded } : item)));
  };

  const downloadSingle = (item: UploadedImage) => {
    if (!item.blob || !item.outputName) return;
    saveAs(item.blob, item.outputName);
  };

  const runProcessing = () => {
    if (!items.length) {
      alert('먼저 이미지를 업로드해 주세요.');
      return;
    }

    if (!textOptions.mainKeyword.trim()) {
      const proceed = window.confirm('메인 키워드가 비어 있습니다. 계속 진행할까요?');
      if (!proceed) return;
    }

    if (textOptions.showWatermarkLogo && !textOptions.watermarkLogoFile) {
      const proceed = window.confirm('로고 워터마크가 켜져 있지만 로고 이미지가 없습니다. 텍스트 워터마크만으로 계속 진행할까요?');
      if (!proceed) return;
    }

    const jobs: WorkerJob[] = items
      .filter((item) => !item.excluded)
      .map((item, index) => ({
        id: item.id,
        file: item.file,
        fileName: item.name,
        index,
        textOptions,
        styleOptions,
      }));

    if (!jobs.length) {
      alert('처리할 이미지가 없습니다.');
      return;
    }

    setBusy(true);
    setShowResult(true);
    setProgress({ completed: 0, total: jobs.length });

    setItems((prev) =>
      prev.map((item) => {
        if (item.excluded) return item;
        if (item.resultUrl) URL.revokeObjectURL(item.resultUrl);

        return {
          ...item,
          status: 'queued',
          error: undefined,
          resultUrl: undefined,
          blob: undefined,
          outputName: undefined,
        };
      }),
    );

    workerRef.current?.terminate();

    const worker = new Worker(new URL('../workers/image-processor.worker.ts', import.meta.url));
    workerRef.current = worker;

    worker.onmessage = (event: MessageEvent<WorkerResponse>) => {
      const data = event.data;

      if (data.type === 'item-progress') {
        updateItem(data.id, { status: data.status });
        setProgress({ completed: data.completed, total: data.total });
      }

      if (data.type === 'item-complete') {
        const resultUrl = URL.createObjectURL(data.blob);

        updateItem(data.id, {
          status: 'done',
          outputName: data.outputName,
          resultUrl,
          blob: data.blob,
        });

        setProgress({ completed: data.completed, total: data.total });
      }

      if (data.type === 'item-error') {
        updateItem(data.id, { status: 'error', error: data.error });
        setProgress({ completed: data.completed, total: data.total });
      }

      if (data.type === 'finished') {
        setBusy(false);
      }
    };

    worker.onerror = () => {
      setBusy(false);
      alert('이미지 처리 워커에서 오류가 발생했습니다.');
    };

    worker.postMessage({ jobs });
  };

  const handleZip = async () => {
    try {
      await downloadZip(items, textOptions.mainKeyword);
    } catch (error) {
      alert(error instanceof Error ? error.message : 'ZIP 생성에 실패했습니다.');
    }
  };

  return (
    <main className="min-h-screen bg-gradient-to-b from-slate-950 to-slate-900 px-4 py-8 text-white md:px-8">
      <div className="mx-auto max-w-7xl space-y-6">
        <header className="space-y-2">
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-sky-300">Card News Studio</p>
          <h1 className="text-3xl font-extrabold md:text-4xl">카드뉴스 / 블로그 썸네일 자동 생성기</h1>
          <p className="max-w-3xl text-slate-300">
            사진을 배경으로 사용하고, 키워드를 중앙에 크게 넣어 카드뉴스 스타일 이미지를 일괄 생성합니다.
            텍스트 워터마크와 로고 워터마크를 함께 넣을 수 있습니다.
          </p>
        </header>

        <Dropzone onFiles={handleFiles} />

        <div className="grid gap-6 xl:grid-cols-[1.05fr_0.95fr]">
          <TextPanel value={textOptions} onChange={handleTextOptionsChange} />
          <StylePanel value={styleOptions} onChange={setStyleOptions} />
        </div>

        <DownloadPanel
          onProcess={runProcessing}
          onZip={handleZip}
          disabledProcess={busy || !items.length}
          disabledZip={!finishedCount}
          showResult={showResult}
          onToggleShow={() => setShowResult((prev) => !prev)}
        />

        <ProgressBar completed={progress.completed} total={progress.total || activeCount} />

        <section className="space-y-3">
          <div className="flex flex-wrap items-center gap-3 text-sm text-slate-300">
            <span>전체 이미지: {items.length}장</span>
            <span>처리 대상: {activeCount}장</span>
            <span>완료: {finishedCount}장</span>
          </div>

          <ImageGrid
            items={items}
            onDelete={removeItem}
            onToggleExclude={toggleExclude}
            onDownload={downloadSingle}
            showResult={showResult}
          />
        </section>
      </div>
    </main>
  );
}