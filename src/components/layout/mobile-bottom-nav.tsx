
'use client';

import Link from 'next/link';
import { Home, ListFilter, Search, User, LayoutGrid } from 'lucide-react';
import { usePathname } from 'next/navigation';
import { useUI } from '@/context/ui-provider';
import { cn } from '@/lib/utils';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export function MobileBottomNav() {
  const pathname = usePathname();
  const { 
    setIsHeroVisible, 
    setSearchQuery, 
    setIsFilterSheetOpen,
    sortBy,
    setSortBy,
    setFocusSearch,
   } = useUI();
  
  const navItems = [
    { href: '/customer-dashboard', icon: Home, label: 'Home' },
    { href: '#', icon: LayoutGrid, label: 'Filters' },
    { href: '#', icon: Search, label: 'Search' },
    { href: '#', icon: ListFilter, label: 'Sort' },
    { href: '/profile', icon: User, label: 'Profile' },
  ];

  const handleNavClick = (label: string) => {
    switch (label) {
      case 'Home':
        setIsHeroVisible(true);
        setSearchQuery('');
        break;
      case 'Filters':
        setIsFilterSheetOpen(true);
        break;
      case 'Search':
        setFocusSearch(true); 
        // Scroll to top to make search bar visible
        window.scrollTo({ top: 0, behavior: 'smooth' });
        break;
      case 'Sort':
        // This button will now open a dropdown menu
        break;
    }
  };

  return (
    <div className="md:hidden fixed bottom-0 left-0 z-50 w-full h-16 bg-background border-t border-border">
      <div className="grid h-full max-w-lg grid-cols-5 mx-auto font-medium">
        {navItems.map((item) => {
           if (item.label === 'Sort') {
             return (
                <DropdownMenu key={item.label}>
                    <DropdownMenuTrigger asChild>
                         <button type="button" className="inline-flex flex-col items-center justify-center px-5 hover:bg-muted group">
                            <item.icon className="w-5 h-5 mb-1 text-muted-foreground group-hover:text-primary" />
                            <span className="text-xs text-muted-foreground group-hover:text-primary">{item.label}</span>
                         </button>
                    </DropdownMenuTrigger>
                     <DropdownMenuContent align="center" side="top" className="mb-2">
                        <DropdownMenuItem onClick={() => setSortBy('relevance')}>Relevance</DropdownMenuItem>
                        <DropdownMenuItem onClick={() => setSortBy('price-asc')}>Price: Low to High</DropdownMenuItem>
                        <DropdownMenuItem onClick={() => setSortBy('price-desc')}>Price: High to Low</DropdownMenuItem>
                        <DropdownMenuItem onClick={() => setSortBy('name-asc')}>Name: A-Z</DropdownMenuItem>
                        <DropdownMenuItem onClick={() => setSortBy('name-desc')}>Name: Z-A</DropdownMenuItem>
                    </DropdownMenuContent>
                </DropdownMenu>
             )
           }

          return (
            <Link
              key={item.label}
              href={item.href}
              onClick={() => handleNavClick(item.label)}
              className={cn(
                "inline-flex flex-col items-center justify-center px-5 hover:bg-muted group",
                pathname === item.href && "text-primary"
              )}
            >
              <item.icon className={cn("w-5 h-5 mb-1 text-muted-foreground group-hover:text-primary", { "text-primary": pathname === item.href })} />
              <span className={cn("text-xs text-muted-foreground group-hover:text-primary", { "text-primary": pathname === item.href })}>
                {item.label}
              </span>
            </Link>
          )
        })}
      </div>
    </div>
  );
}
