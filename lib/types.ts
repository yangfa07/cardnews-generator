export type CardRatio = '1:1' | '4:5' | '16:9';
export type BorderStyle = 'none' | 'rectangle' | 'rounded' | 'polaroid' | 'shadow' | 'double';
export type TextAlign = 'left' | 'center';
export type WatermarkPosition = 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right';
export type JobStatus = 'idle' | 'queued' | 'processing' | 'done' | 'error';

export interface UploadedImage {
  id: string;
  file: File;
  name: string;
  previewUrl: string;
  excluded: boolean;
  status: JobStatus;
  error?: string;
  resultUrl?: string;
  outputName?: string;
  blob?: Blob;
}

export interface TextOptions {
  mainKeyword: string;
  subText: string;

  // 텍스트 워터마크
  watermark: string;
  showWatermarkText: boolean;
  watermarkColor: string;
  watermarkSize: number;
  watermarkFontWeight: 400 | 700 | 800;

  // 로고 워터마크
  showWatermarkLogo: boolean;
  watermarkLogoFile: File | null;
  watermarkLogoPreviewUrl?: string;
  watermarkLogoSize: number;

  // 공통 워터마크 옵션
  watermarkOpacity: number;
  showWatermarkBox: boolean;
  watermarkBoxColor: string;
  watermarkBoxOpacity: number;
  watermarkBoxPadding: number;

  // 메인 키워드 텍스트
  textColor: string;
  textAlign: TextAlign;
  fontWeight: 400 | 700 | 800;
  showTextBox: boolean;
  textBoxColor: string;
  textBoxOpacity: number;
}

export interface StyleOptions {
  ratio: CardRatio;
  overlayColor: string;
  overlayOpacity: number;
  borderStyle: BorderStyle;
  borderColor: string;
  borderWidth: number;
  borderRadius: number;
  randomize: boolean;
  randomizeWatermarkPosition: boolean;
  watermarkPosition: WatermarkPosition;
}

export interface WorkerJob {
  id: string;
  file: File;
  fileName: string;
  index: number;
  textOptions: TextOptions;
  styleOptions: StyleOptions;
}

export interface WorkerSuccess {
  type: 'item-complete';
  id: string;
  outputName: string;
  blob: Blob;
  completed: number;
  total: number;
}

export interface WorkerProgress {
  type: 'item-progress';
  id: string;
  status: JobStatus;
  completed: number;
  total: number;
}

export interface WorkerError {
  type: 'item-error';
  id: string;
  error: string;
  completed: number;
  total: number;
}

export interface WorkerFinished {
  type: 'finished';
  completed: number;
  total: number;
}

export type WorkerResponse = WorkerSuccess | WorkerProgress | WorkerError | WorkerFinished;