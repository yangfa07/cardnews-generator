import { CardRatio, WatermarkPosition } from './types';

export function getCanvasSize(ratio: CardRatio) {
  switch (ratio) {
    case '4:5':
      return { width: 1080, height: 1350 };
    case '16:9':
      return { width: 1280, height: 720 };
    case '1:1':
    default:
      return { width: 1080, height: 1080 };
  }
}

export function getWatermarkXY(
  pos: WatermarkPosition,
  canvasWidth: number,
  canvasHeight: number,
  padding: number,
) {
  const isLeft = pos.includes('left');
  const isTop = pos.includes('top');

  return {
    x: isLeft ? padding : canvasWidth - padding,
    y: isTop ? padding : canvasHeight - padding,
    align: isLeft ? 'left' as const : 'right' as const,
    baseline: isTop ? 'top' as const : 'bottom' as const,
  };
}
