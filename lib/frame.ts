import { BorderStyle } from './types';

export function drawFrame(
  ctx: CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D,
  width: number,
  height: number,
  style: BorderStyle,
  color: string,
  borderWidth: number,
  radius: number,
) {
  if (style === 'none') return;

  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = borderWidth;

  if (style === 'shadow') {
    ctx.shadowColor = 'rgba(0,0,0,0.45)';
    ctx.shadowBlur = 26;
    ctx.shadowOffsetY = 10;
  }

  if (style === 'polaroid') {
    const pad = Math.max(16, borderWidth * 1.6);
    const bottom = Math.max(54, borderWidth * 4.6);
    ctx.fillStyle = color || '#ffffff';
    ctx.fillRect(0, 0, width, pad);
    ctx.fillRect(0, 0, pad, height);
    ctx.fillRect(width - pad, 0, pad, height);
    ctx.fillRect(0, height - bottom, width, bottom);
    ctx.strokeRect(pad, pad, width - pad * 2, height - pad - bottom);
    ctx.restore();
    return;
  }

  if (style === 'rounded') {
    roundedRect(ctx, borderWidth, borderWidth, width - borderWidth * 2, height - borderWidth * 2, radius);
    ctx.stroke();
    ctx.restore();
    return;
  }

  ctx.strokeRect(borderWidth, borderWidth, width - borderWidth * 2, height - borderWidth * 2);

  if (style === 'double') {
    const inner = borderWidth * 3;
    ctx.lineWidth = Math.max(2, borderWidth / 2);
    ctx.strokeRect(inner, inner, width - inner * 2, height - inner * 2);
  }

  ctx.restore();
}

function roundedRect(
  ctx: CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  radius: number,
) {
  const r = Math.min(radius, width / 2, height / 2);
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + width, y, x + width, y + height, r);
  ctx.arcTo(x + width, y + height, x, y + height, r);
  ctx.arcTo(x, y + height, x, y, r);
  ctx.arcTo(x, y, x + width, y, r);
  ctx.closePath();
}
