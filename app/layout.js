import { ClerkProvider } from '@clerk/nextjs';
import './globals.css';

export const metadata = {
  title: 'Task Compass',
  description: 'Paste your syllabus. Get your weekly game plan in 5 seconds.',
};

export default function RootLayout({ children }) {
  return (
    <ClerkProvider>
      <html lang="en">
        <body className="bg-gray-50">
          <div className="flex h-screen">
            {/* Sidebar is now inside each page */}
            {children}
          </div>
        </body>
      </html>
    </ClerkProvider>
  );
}