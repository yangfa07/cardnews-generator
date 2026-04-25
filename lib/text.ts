export function wrapText(
  ctx: CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D,
  text: string,
  maxWidth: number,
) {
  const cleaned = text.trim();
  if (!cleaned) return [''];

  const hasSpace = /\s/.test(cleaned);
  const tokens = hasSpace ? cleaned.split(/\s+/) : Array.from(cleaned);
  const lines: string[] = [];
  let current = '';

  for (const token of tokens) {
    const test = hasSpace ? (current ? `${current} ${token}` : token) : `${current}${token}`;

    if (ctx.measureText(test).width > maxWidth && current) {
      lines.push(current);
      current = token;
    } else {
      current = test;
    }
  }

  if (current) lines.push(current);
  return lines.length ? lines : [cleaned];
}
