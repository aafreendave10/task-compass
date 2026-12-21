import { ClerkProvider } from '@clerk/nextjs';
import { Space_Grotesk, Inter, IBM_Plex_Mono } from 'next/font/google';
import './globals.css';

const spaceGrotesk = Space_Grotesk({ subsets: ['latin'], variable: '--font-display' });
const inter = Inter({ subsets: ['latin'], variable: '--font-body' });
const plexMono = IBM_Plex_Mono({ subsets: ['latin'], weight: ['400', '500'], variable: '--font-mono' });

export const metadata = {
  title: 'Task Compass — AI Academic Planner for Students',
  description: 'Turn dense course syllabi and assignments into clear, prioritized weekly plans in seconds.',
  openGraph: {
    title: 'Task Compass — AI Academic Planner for Students',
    description: 'Turn dense course syllabi and assignments into clear, prioritized weekly plans in seconds.',
    url: 'https://task-compass-nine.vercel.app',
    siteName: 'Task Compass',
    type: 'website',
  },
};

export default function RootLayout({ children }) {
  return (
    <ClerkProvider>
      <html lang="en" className={`${spaceGrotesk.variable} ${inter.variable} ${plexMono.variable}`}>
        <body>
          {children}
        </body>
      </html>
    </ClerkProvider>
  );
}