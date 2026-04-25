'use client';

import { useDropzone } from 'react-dropzone';

interface DropzoneProps {
  onFiles: (files: File[]) => void;
}

export default function Dropzone({ onFiles }: DropzoneProps) {
  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    accept: {
      'image/jpeg': ['.jpg', '.jpeg'],
      'image/png': ['.png'],
      'image/webp': ['.webp'],
    },
    onDrop: onFiles,
    multiple: true,
  });

  return (
    <div
      {...getRootProps()}
      className={`rounded-2xl border-2 border-dashed p-8 text-center transition ${
        isDragActive ? 'border-sky-400 bg-sky-500/10' : 'border-slate-600 bg-slate-900/60'
      }`}
    >
      <input {...getInputProps()} />
      <p className="text-lg font-semibold">이미지를 여기로 드래그하거나 클릭해서 업로드하세요</p>
      <p className="mt-2 text-sm text-slate-300">JPG, PNG, WEBP / 최대 50장</p>
    </div>
  );
}
