
'use client';

import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Icons } from '@/components/icons';
import { useCart } from '@/context/cart-provider';
import { useAuth } from '@/context/auth-provider';
import { ShoppingCart, User, Menu, LogOut, Globe, Package } from 'lucide-react';
import { usePathname, useRouter } from 'next/navigation';
import { cn } from '@/lib/utils';
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from '../ui/sheet';
import { useState } from 'react';
import { Badge } from '../ui/badge';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useUI } from '@/context/ui-provider';

export function Header() {
  const { getCartItemCount } = useCart();
  const { user, logout } = useAuth();
  const { setIsHeroVisible, setSearchQuery } = useUI();
  const router = useRouter();
  const cartItemCount = getCartItemCount();
  const pathname = usePathname();
  const [isMobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    router.push('/login');
  };

  const navLinks = [
    { href: '/customer-dashboard', label: "Home" },
    { href: '/orders', label: 'My Orders' },
    { href: '/nutrition-info', label: "Nutrition Info" },
  ];
  
  const handleLogoClick = () => {
    setIsHeroVisible(true);
    setSearchQuery('');
  };

  const handleMobileLogoClick = () => {
    handleLogoClick();
    setMobileMenuOpen(false);
  };
  
  const handleNavLinkClick = (link: any) => {
    if (link.href === '/customer-dashboard') {
        setIsHeroVisible(true);
    }
    setSearchQuery('');
    setMobileMenuOpen(false);
  }


  return (
    <header className="sticky top-0 z-50 w-full border-b border-border/40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-16 items-center">
        <div className="mr-6 flex items-center flex-shrink-0">
            <Link href={user ? '/customer-dashboard' : '/login'} onClick={handleLogoClick}>
                <Icons.Logo className="h-10 w-auto" />
            </Link>
        </div>
        
        {user && (
          <nav className="hidden md:flex md:items-center md:gap-6 text-sm">
            {navLinks.map((link) => (
              <Link
                key={link.label}
                href={link.href}
                onClick={() => {
                  if (link.href === '/customer-dashboard') {
                    setIsHeroVisible(true);
                  }
                  setSearchQuery('');
                }}
                className={cn(
                  'flex items-center gap-1 transition-colors hover:text-primary',
                  pathname === link.href ? 'text-primary font-semibold' : 'text-foreground/80'
                )}
              >
                {link.label}
              </Link>
            ))}
          </nav>
        )}
        
        <div className="flex flex-1 items-center justify-end gap-1">
            {user && <>
                <Button variant="ghost" size="icon" asChild className="flex-shrink-0">
                <Link href="/cart" aria-label="Open cart">
                    <div className="relative">
                    <ShoppingCart className="h-5 w-5" />
                    {cartItemCount > 0 && (
                        <Badge variant="destructive" className="absolute -right-2 -top-2 h-5 w-5 justify-center rounded-full p-0 text-xs">
                        {Math.round(cartItemCount)}
                        </Badge>
                    )}
                    </div>
                </Link>
                </Button>

                <DropdownMenu>
                <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="icon" aria-label="Open profile" className="hidden md:inline-flex flex-shrink-0">
                    <User className="h-5 w-5" />
                    </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                    <DropdownMenuLabel>{user.name}</DropdownMenuLabel>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem asChild><Link href="/profile" className="w-full flex items-center gap-2"><User className="h-4 w-4"/>Profile</Link></DropdownMenuItem>
                    <DropdownMenuItem asChild><Link href="/orders" className="w-full flex items-center gap-2"><Package className="h-4 w-4"/>My Orders</Link></DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem onClick={handleLogout} className="flex items-center gap-2"><LogOut className="h-4 w-4"/>Logout</DropdownMenuItem>
                </DropdownMenuContent>
                </DropdownMenu>
            </>}

            <div className="md:hidden">
                <Sheet open={isMobileMenuOpen} onOpenChange={setMobileMenuOpen}>
                <SheetTrigger asChild>
                    <Button variant="ghost" size="icon">
                    <Menu className="h-5 w-5" />
                    <span className="sr-only">Toggle Menu</span>
                    </Button>
                </SheetTrigger>
                <SheetContent side="left" className="flex flex-col p-0">
                    <SheetTitle className="sr-only">Mobile Menu</SheetTitle>
                    <div className="flex items-center border-b p-4">
                    <Link href={user ? '/customer-dashboard' : '/login'} className="flex items-center" onClick={handleMobileLogoClick}>
                        <Icons.Logo className="h-10 w-auto" />
                    </Link>
                    </div>
                    {user && <><div className="flex-1 overflow-y-auto">
                        <div className="p-4">
                            <nav className="flex flex-col gap-1">
                                {navLinks.map((link: any) => (
                                <Link
                                    key={link.href}
                                    href={link.href}
                                    onClick={() => handleNavLinkClick(link)}
                                    className={cn(
                                    'flex items-center gap-2 rounded-md px-3 py-2 text-base transition-colors hover:bg-muted',
                                    pathname === link.href ? 'bg-muted font-semibold text-primary' : 'text-foreground/80'
                                    )}
                                >
                                    {link.icon && <link.icon className="h-5 w-5" />}
                                    {link.label}
                                </Link>
                                ))}
                            </nav>
                        </div>
                    </div>
                    <div className="mt-auto border-t p-4">
                        <div className="space-y-4">
                        <Link href="/profile" className="flex items-center gap-3" onClick={() => setMobileMenuOpen(false)}>
                            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-muted">
                            <User className="h-5 w-5" />
                            </div>
                            <div className="flex flex-col">
                            <span className="font-semibold">{user.name}</span>
                            <span className="text-xs text-muted-foreground">View Profile</span>
                            </div>
                        </Link>
                        <Button
                            variant="outline"
                            className="w-full"
                            onClick={() => {
                            handleLogout();
                            setMobileMenuOpen(false);
                            }}
                        >
                            <LogOut className="mr-2 h-4 w-4" />
                            Logout
                        </Button>
                        </div>
                    </div></>}
                </SheetContent>
                </Sheet>
            </div>
        </div>
      </div>
    </header>
  );
}
