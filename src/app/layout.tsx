import type { Metadata } from 'next';
import '../styles/globals.css';

export const metadata: Metadata = {
  metadataBase: new URL('https://agentic-e9b704fb.vercel.app'),
  title: 'World Clock ? Multi-zone Time Manager',
  description: 'Effortlessly manage and view multiple time zones. Share and embed anywhere.',
  openGraph: {
    title: 'World Clock ? Multi-zone Time Manager',
    description: 'Effortlessly manage and view multiple time zones. Share and embed anywhere.',
    url: 'https://agentic-e9b704fb.vercel.app',
    siteName: 'World Clock',
    type: 'website'
  },
  other: {
    'theme-color': '#0b1020'
  }
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
