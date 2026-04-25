import './globals.css';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: '카드뉴스 자동 생성기',
  description: '브라우저에서 카드뉴스/썸네일을 일괄 생성하는 도구',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ko">
      <body>{children}</body>
    </html>
  );
}
