import type { Metadata } from 'next';
// TypeScript may not have type declarations for CSS imports in this project setup.
// Suppress the error for this side-effect import.
// @ts-ignore
import './globals.css';

export const metadata: Metadata = {
  title: 'News Pulse',
  description: 'Topic-Clustered News Timeline',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
