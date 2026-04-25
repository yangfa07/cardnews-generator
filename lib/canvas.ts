import { CardRatio } from './types';
import { getCanvasSize } from './layout';

export function createCanvas(ratio: CardRatio) {
  const { width, height } = getCanvasSize(ratio);
  return { width, height };
}

export function drawCoverImage(
  ctx: CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D,
  image: CanvasImageSource,
  canvasWidth: number,
  canvasHeight: number,
  sourceWidth: number,
  sourceHeight: number,
) {
  const sourceRatio = sourceWidth / sourceHeight;
  const targetRatio = canvasWidth / canvasHeight;

  let sx = 0;
  let sy = 0;
  let sw = sourceWidth;
  let sh = sourceHeight;

  if (sourceRatio > targetRatio) {
    sw = sourceHeight * targetRatio;
    sx = (sourceWidth - sw) / 2;
  } else {
    sh = sourceWidth / targetRatio;
    sy = (sourceHeight - sh) / 2;
  }

  ctx.drawImage(image, sx, sy, sw, sh, 0, 0, canvasWidth, canvasHeight);
}
