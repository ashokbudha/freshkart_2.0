
'use client';

import { usePathname } from 'next/navigation';
import { ReactNode } from 'react';
import { Header } from '@/components/layout/header';
import { Footer } from '@/components/layout/footer';
import { MobileBottomNav } from './mobile-bottom-nav';
import { useAuth } from '@/context/auth-provider';

export default function SiteLayout({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const { user } = useAuth();

  const hideFooterOnRoutes = ['/login'];
  const showFooter = !hideFooterOnRoutes.includes(pathname);

  // Show bottom nav only when logged in and not on certain pages
  const showMobileNav = user && !hideFooterOnRoutes.includes(pathname);


  return (
    <div className="relative flex min-h-dvh flex-col bg-background">
      <Header />
      <main className="flex-1 pb-20 md:pb-0">{children}</main>
      {showFooter && <Footer />}
      {showMobileNav && <MobileBottomNav />}
    </div>
  );
}
