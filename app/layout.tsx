import type { Metadata } from 'next';
import Link from 'next/link';
import { ThemeToggle } from '@/components/ThemeToggle';
import './globals.css';

export const metadata: Metadata = {
  title: 'Практикум: блог и чат',
  description: 'Next.js App Router, route handlers, RSC и SSE',
};

// Выполняется до гидрации: убирает вспышку светлой темы при перезагрузке.
const THEME_INIT = `(function(){try{if(localStorage.getItem('theme')==='dark'){document.documentElement.dataset.theme='dark';}}catch(e){}})();`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ru" suppressHydrationWarning>
      <body>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT }} />
        <header className="topbar">
          <strong>Практикум · Next.js</strong>
          <nav>
            <Link href="/">Посты</Link>
            <Link href="/chat">Чат</Link>
            <ThemeToggle />
          </nav>
        </header>
        <main className="container">{children}</main>
      </body>
    </html>
  );
}
