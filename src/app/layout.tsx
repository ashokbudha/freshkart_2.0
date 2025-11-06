
import type { Metadata } from 'next';
import './globals.css';
import { Toaster } from '@/components/ui/toaster';
import { CartProvider } from '@/context/cart-provider';
import { AuthProvider } from '@/context/auth-provider';
import { UIProvider } from '@/context/ui-provider';
import SiteLayout from '@/components/layout/site-layout';

export const metadata: Metadata = {
  title: 'Farm2Mart | Fresh Produce Delivery',
  description: 'Farm2Mart — an agriculture-based produce delivery platform.',
  icons: {
    icon: '/favicon.ico',
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {

  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet" />
      </head>
      <body className="font-body antialiased">
        <AuthProvider>
          <CartProvider>
            <UIProvider>
              <SiteLayout>{children}</SiteLayout>
              <Toaster />
            </UIProvider>
          </CartProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
