import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Park Sense | Municipal Parking Operations',
  description: 'Municipal street-parking operations dashboard and dynamic pricing lab',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="bg-canvas text-ink antialiased selection:bg-brand-soft selection:text-ink">
        {children}
      </body>
    </html>
  );
}
