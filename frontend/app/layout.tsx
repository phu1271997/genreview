import type { Metadata } from 'next';
import { Inter, JetBrains_Mono } from 'next/font/google';
import './globals.css';
import Link from 'next/link';
import { WalletConnect } from '@/components/WalletConnect';
import { ShieldCheck } from 'lucide-react';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-sans',
});

const jetbrains = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-mono',
});

export const metadata: Metadata = {
  title: 'GenReview - AI-Verified Review Platform on GenLayer',
  description: 'A decentralized review platform verified on-chain by AI Validators to detect fake, paid, and spam reviews.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${inter.variable} ${jetbrains.variable} dark`}>
      <body className="font-sans antialiased min-h-screen flex flex-col justify-between selection:bg-indigo-500/30 selection:text-indigo-200">
        
        {/* Navigation Header */}
        <header className="border-b border-zinc-900 bg-zinc-950/85 backdrop-blur-md sticky top-0 z-40">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
            <Link href="/" className="flex items-center gap-2 group">
              <div className="p-1.5 bg-indigo-500/10 border border-indigo-500/20 rounded-xl text-indigo-400 group-hover:scale-105 group-hover:border-indigo-500/40 transition-all duration-200 shadow-md shadow-indigo-500/5">
                <ShieldCheck className="h-6 w-6" />
              </div>
              <div className="flex flex-col">
                <span className="text-base font-extrabold tracking-tight text-white leading-none">
                  Gen<span className="text-indigo-400">Review</span>
                </span>
                <span className="text-[10px] text-zinc-500 font-bold uppercase tracking-widest mt-0.5">
                  AI-Verified Platform
                </span>
              </div>
            </Link>

            <nav className="hidden md:flex items-center gap-6">
              <Link href="/" className="text-sm font-semibold text-zinc-400 hover:text-white transition-colors">
                Explore Businesses
              </Link>
              <Link href="/business/register" className="text-sm font-semibold text-zinc-400 hover:text-white transition-colors">
                Register Business
              </Link>
              <Link href="/review/submit" className="text-sm font-semibold text-zinc-400 hover:text-white transition-colors">
                Write a Review
              </Link>
              <Link href="/dashboard" className="text-sm font-semibold text-zinc-400 hover:text-white transition-colors">
                My Dashboard
              </Link>
            </nav>

            <div className="flex items-center gap-4">
              <WalletConnect />
            </div>
          </div>
        </header>

        {/* Main Content Area */}
        <main className="flex-grow max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {children}
        </main>

        {/* Footer */}
        <footer className="border-t border-zinc-900 bg-zinc-950 py-8 mt-12 text-zinc-600">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-5 w-5 text-indigo-500/70" />
              <span className="text-sm text-zinc-400 font-bold font-mono">
                Gen<span className="text-indigo-400/80">Review</span>
              </span>
              <span className="text-xs text-zinc-600">
                © {new Date().getFullYear()} GenReview. All rights reserved.
              </span>
            </div>
            
            <div className="flex items-center gap-6 text-xs text-zinc-500">
              <a href="https://studio.genlayer.com" target="_blank" rel="noopener noreferrer" className="hover:text-zinc-300 transition-colors">
                GenLayer Studio
              </a>
              <span className="text-zinc-800">|</span>
              <span className="font-mono text-[10px]">
                Powered by Intelligent Contracts
              </span>
            </div>
          </div>
        </footer>

      </body>
    </html>
  );
}
