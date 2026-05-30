// src/app/layout.tsx
import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'ArcVibes — Wallet Activity Dashboard',
  description: 'Track your on-chain activity on Arc Testnet. GM/GN, leaderboards, and real-time transaction history.',
  icons: { icon: '/favicon.ico' },
  openGraph: {
    title: 'ArcVibes',
    description: 'Your Arc Testnet activity hub.',
    siteName: 'ArcVibes',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
      </head>
      <body suppressHydrationWarning>{children}</body>
    </html>
  );
}
