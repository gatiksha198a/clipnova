import './globals.css';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Clipnova Studio',
  description: 'Generate cinematic short videos automatically from your script.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
