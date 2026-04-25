import { BorderStyle, StyleOptions, TextAlign, WatermarkPosition } from './types';

const borderStyles: BorderStyle[] = ['rectangle', 'rounded', 'polaroid', 'shadow', 'double'];
const watermarkPositions: WatermarkPosition[] = ['top-left', 'top-right', 'bottom-left', 'bottom-right'];
const overlayPalette = ['#000000', '#1d4ed8', '#7c3aed', '#0f766e', '#7f1d1d'];
const borderPalette = ['#ffffff', '#f8fafc', '#fde68a', '#93c5fd', '#f9a8d4', '#86efac'];
const textAligns: TextAlign[] = ['left', 'center'];

function pick<T>(items: T[]) {
  return items[Math.floor(Math.random() * items.length)];
}

export function resolveStyleOptions(options: StyleOptions): StyleOptions {
  if (!options.randomize) return options;

  return {
    ...options,
    borderStyle: pick(borderStyles),
    borderColor: pick(borderPalette),
    overlayColor: pick(overlayPalette),
    overlayOpacity: Math.min(0.6, Math.max(0.2, options.overlayOpacity + (Math.random() * 0.2 - 0.1))),
    borderWidth: Math.min(32, Math.max(6, options.borderWidth + Math.floor(Math.random() * 8 - 4))),
    borderRadius: Math.min(40, Math.max(8, options.borderRadius + Math.floor(Math.random() * 14 - 7))),
    watermarkPosition: options.randomizeWatermarkPosition ? pick(watermarkPositions) : options.watermarkPosition,
  };
}

export function resolveTextAlign(defaultAlign: TextAlign, randomize: boolean): TextAlign {
  return randomize ? pick(textAligns) : defaultAlign;
}
