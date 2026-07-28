import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Social App Web',
  description: 'This is a demo app.',
};

/**
 * Root application layout defining the top-level HTML document structure for
 * the app router.
 */
export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col font-sans">{children}</body>
    </html>
  );
}
