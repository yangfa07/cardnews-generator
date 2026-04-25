/// <reference lib="webworker" />

import { drawCoverImage } from '../lib/canvas';
import { buildOutputName } from '../lib/fileName';
import { drawFrame } from '../lib/frame';
import { getCanvasSize, getWatermarkXY } from '../lib/layout';
import { resolveStyleOptions } from '../lib/randomize';
import { wrapText } from '../lib/text';
import { TextOptions, WorkerJob, WorkerResponse } from '../lib/types';

function hexToRgba(hex: string, alpha: number) {
  const sanitized = hex.replace('#', '');
  const bigint = Number.parseInt(sanitized, 16);
  const r = (bigint >> 16) & 255;
  const g = (bigint >> 8) & 255;
  const b = bigint & 255;

  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

function drawTextBlock(
  ctx: OffscreenCanvasRenderingContext2D,
  width: number,
  height: number,
  textOptions: TextOptions,
  randomize: boolean,
) {
  // 핵심 수정:
  // 랜덤 옵션이 켜져 있어도 메인 키워드 정렬은 사용자가 선택한 값만 따르게 함
  const align = textOptions.textAlign;

  const mainFontSize = Math.floor(Math.min(width, height) * 0.1);
  const subFontSize = Math.floor(mainFontSize * 0.33);
  const boxWidth = width * 0.76;

  const x = align === 'center' ? width / 2 : width * 0.12;
  const textY = height * 0.5;

  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.font = `${textOptions.fontWeight} ${mainFontSize}px 'Noto Sans KR', sans-serif`;

  const lines = wrapText(ctx, textOptions.mainKeyword, boxWidth);
  const lineHeight = mainFontSize * 1.18;
  const blockHeight = lines.length * lineHeight;
  const boxPaddingX = 30;
  const boxPaddingY = 24;

  if (textOptions.showTextBox) {
    const widest = Math.max(...lines.map((line) => ctx.measureText(line).width));

    ctx.fillStyle = hexToRgba(textOptions.textBoxColor, textOptions.textBoxOpacity);

    const left = align === 'center' ? x - widest / 2 - boxPaddingX : x - boxPaddingX;
    const top = textY - blockHeight / 2 - boxPaddingY;
    const boxHeight =
      blockHeight + boxPaddingY * 2 + (textOptions.subText ? subFontSize * 2 : 0);

    ctx.fillRect(left, top, widest + boxPaddingX * 2, boxHeight);
  }

  ctx.fillStyle = textOptions.textColor;

  lines.forEach((line, idx) => {
    const y = textY - blockHeight / 2 + idx * lineHeight + lineHeight / 2;
    ctx.fillText(line, x, y);
  });

  if (textOptions.subText) {
    ctx.font = `500 ${subFontSize}px 'Noto Sans KR', sans-serif`;
    ctx.fillStyle = 'rgba(255,255,255,0.92)';
    ctx.fillText(textOptions.subText, x, textY + blockHeight / 2 + subFontSize * 1.2);
  }
}

async function drawWatermark(
  ctx: OffscreenCanvasRenderingContext2D,
  width: number,
  height: number,
  textOptions: TextOptions,
  position: WorkerJob['styleOptions']['watermarkPosition'],
) {
  const showText = textOptions.showWatermarkText && textOptions.watermark.trim().length > 0;
  const showLogo = textOptions.showWatermarkLogo && !!textOptions.watermarkLogoFile;

  if (!showText && !showLogo) return;

  const padding = 30;
  const gap = 12;
  const point = getWatermarkXY(position, width, height, padding);
  const boxPadding = textOptions.watermarkBoxPadding;

  let logoBitmap: ImageBitmap | null = null;
  let logoWidth = 0;
  let logoHeight = 0;

  if (showLogo && textOptions.watermarkLogoFile) {
    try {
      logoBitmap = await createImageBitmap(textOptions.watermarkLogoFile);

      const targetLogoHeight = Math.floor(
        Math.min(width, height) * (textOptions.watermarkLogoSize / 100),
      );
      const ratio = logoBitmap.width / logoBitmap.height || 1;

      logoHeight = targetLogoHeight;
      logoWidth = Math.max(1, Math.floor(targetLogoHeight * ratio));
    } catch {
      logoBitmap = null;
    }
  }

  const watermark = textOptions.watermark.trim();
  const fontSize = Math.floor(Math.min(width, height) * (textOptions.watermarkSize / 100));

  let textWidth = 0;
  let textHeight = 0;

  if (showText) {
    ctx.font = `${textOptions.watermarkFontWeight} ${fontSize}px 'Noto Sans KR', sans-serif`;
    textWidth = ctx.measureText(watermark).width;
    textHeight = fontSize;
  }

  const contentWidth =
    (logoBitmap ? logoWidth : 0) +
    (logoBitmap && showText ? gap : 0) +
    (showText ? textWidth : 0);

  const contentHeight = Math.max(logoBitmap ? logoHeight : 0, showText ? textHeight : 0);

  const rectX =
    point.align === 'left' ? point.x - boxPadding : point.x - contentWidth - boxPadding;
  const rectY =
    point.baseline === 'top' ? point.y - boxPadding : point.y - contentHeight - boxPadding;

  const contentStartX = point.align === 'left' ? point.x : point.x - contentWidth;
  const contentTopY = point.baseline === 'top' ? point.y : point.y - contentHeight;

  if (textOptions.showWatermarkBox) {
    ctx.fillStyle = hexToRgba(textOptions.watermarkBoxColor, textOptions.watermarkBoxOpacity);
    ctx.fillRect(rectX, rectY, contentWidth + boxPadding * 2, contentHeight + boxPadding * 2);
  }

  let cursorX = contentStartX;
  const centerY = contentTopY + contentHeight / 2;

  if (logoBitmap) {
    ctx.save();
    ctx.globalAlpha = textOptions.watermarkOpacity;
    ctx.drawImage(logoBitmap, cursorX, centerY - logoHeight / 2, logoWidth, logoHeight);
    ctx.restore();

    cursorX += logoWidth + (showText ? gap : 0);
  }

  if (showText) {
    ctx.font = `${textOptions.watermarkFontWeight} ${fontSize}px 'Noto Sans KR', sans-serif`;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = hexToRgba(textOptions.watermarkColor, textOptions.watermarkOpacity);
    ctx.fillText(watermark, cursorX, centerY);
  }
}

self.onmessage = async (event: MessageEvent<{ jobs: WorkerJob[] }>) => {
  const { jobs } = event.data;
  let completed = 0;

  for (const job of jobs) {
    const progress: WorkerResponse = {
      type: 'item-progress',
      id: job.id,
      status: 'processing',
      completed,
      total: jobs.length,
    };

    self.postMessage(progress);

    try {
      const style = resolveStyleOptions(job.styleOptions);
      const { width, height } = getCanvasSize(style.ratio);

      const bitmap = await createImageBitmap(job.file);
      const canvas = new OffscreenCanvas(width, height);
      const ctx = canvas.getContext('2d');

      if (!ctx) {
        throw new Error('캔버스 컨텍스트를 생성할 수 없습니다.');
      }

      drawCoverImage(ctx, bitmap, width, height, bitmap.width, bitmap.height);

      ctx.fillStyle = hexToRgba(style.overlayColor, style.overlayOpacity);
      ctx.fillRect(0, 0, width, height);

      drawFrame(
        ctx,
        width,
        height,
        style.borderStyle,
        style.borderColor,
        style.borderWidth,
        style.borderRadius,
      );

      drawTextBlock(ctx, width, height, job.textOptions, style.randomize);

      await drawWatermark(ctx, width, height, job.textOptions, style.watermarkPosition);

      const blob = await canvas.convertToBlob({
        type: 'image/jpeg',
        quality: 0.9,
      });

      completed += 1;

      const success: WorkerResponse = {
        type: 'item-complete',
        id: job.id,
        outputName: buildOutputName(job.textOptions.mainKeyword, job.index),
        blob,
        completed,
        total: jobs.length,
      };

      self.postMessage(success);
    } catch (error) {
      completed += 1;

      const failure: WorkerResponse = {
        type: 'item-error',
        id: job.id,
        error: error instanceof Error ? error.message : '알 수 없는 오류가 발생했습니다.',
        completed,
        total: jobs.length,
      };

      self.postMessage(failure);
    }
  }

  const finished: WorkerResponse = {
    type: 'finished',
    completed,
    total: jobs.length,
  };

  self.postMessage(finished);
};

export {};