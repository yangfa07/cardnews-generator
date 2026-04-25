import JSZip from 'jszip';
import { saveAs } from 'file-saver';
import { buildZipName } from './fileName';
import { UploadedImage } from './types';

export async function downloadZip(items: UploadedImage[], keyword: string) {
  const zip = new JSZip();
  const finished = items.filter((item) => item.blob && item.outputName);

  if (!finished.length) {
    throw new Error('ZIP으로 묶을 결과물이 없습니다.');
  }

  finished.forEach((item) => {
    zip.file(item.outputName!, item.blob!);
  });

  const blob = await zip.generateAsync({ type: 'blob' });
  saveAs(blob, buildZipName(keyword));
}
