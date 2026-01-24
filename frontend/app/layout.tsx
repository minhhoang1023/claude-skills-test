import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'AI Video Clipper - Turn Long Videos into Viral Clips',
  description: 'AI-powered video clipper that automatically identifies and creates viral-worthy moments from your YouTube videos. Perfect for TikTok, Instagram Reels, and YouTube Shorts.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        <header className="fixed top-0 left-0 right-0 z-50 glass">
          <div className="container mx-auto px-4 py-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="relative">
                <svg
                  width="40"
                  height="40"
                  viewBox="0 0 40 40"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                  className="animate-float"
                >
                  <rect width="40" height="40" rx="10" fill="url(#gradient)" />
                  <path
                    d="M12 10L12 30L28 20L12 10Z"
                    fill="white"
                    opacity="0.9"
                  />
                  <path
                    d="M22 15L30 15M22 20L28 20M22 25L30 25"
                    stroke="white"
                    strokeWidth="2"
                    strokeLinecap="round"
                  />
                  <circle cx="32" cy="8" r="4" fill="#F59E0B" className="animate-pulse-slow" />
                  <defs>
                    <linearGradient id="gradient" x1="0" y1="0" x2="40" y2="40">
                      <stop offset="0%" stopColor="#8B5CF6" />
                      <stop offset="100%" stopColor="#EC4899" />
                    </linearGradient>
                  </defs>
                </svg>
              </div>
              <div>
                <h1 className="text-xl font-bold text-white">AI Video Clipper</h1>
                <p className="text-xs text-white/70">Powered by AI</p>
              </div>
            </div>
          </div>
        </header>
        <main className="pt-20">
          {children}
        </main>
      </body>
    </html>
  );
}
