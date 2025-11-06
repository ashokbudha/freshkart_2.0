
'use client';

import Link from 'next/link';
import { Icons } from '@/components/icons';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Github, Twitter, Instagram } from 'lucide-react';
import { useState, useEffect } from 'react';

export function Footer() {
  const [year, setYear] = useState<number | null>(null);

  useEffect(() => {
    // This code only runs on the client, after the component has mounted.
    // This avoids a hydration mismatch between server-rendered and client-rendered output.
    setYear(new Date().getFullYear());
  }, []); // The empty dependency array ensures this effect runs only once on mount.

  return (
    <footer className="border-t bg-card text-card-foreground">
      <div className="container py-12">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-4">
          <div className="space-y-4">
            <Link href="/" className="flex items-center">
              <Icons.Logo className="h-10 w-auto" />
            </Link>
            <p className="text-sm text-muted-foreground">
              Bringing the farm's finest produce right to your doorstep.
            </p>
          </div>

          <div className="space-y-2">
            <h4 className="font-semibold">Quick Links</h4>
            <ul className="space-y-1">
              <li><Link href="/" className="text-sm text-muted-foreground hover:text-primary">Home</Link></li>
              <li><Link href="/orders" className="text-sm text-muted-foreground hover:text-primary">My Orders</Link></li>
              <li><Link href="/nutrition-info" className="text-sm text-muted-foreground hover:text-primary">Nutrition Info</Link></li>
              <li><Link href="/profile" className="text-sm text-muted-foreground hover:text-primary">Profile</Link></li>
            </ul>
          </div>
          
          <div className="space-y-2">
            <h4 className="font-semibold">Support</h4>
            <ul className="space-y-1">
              <li><Link href="#" className="text-sm text-muted-foreground hover:text-primary">FAQ</Link></li>
              <li><Link href="#" className="text-sm text-muted-foreground hover:text-primary">Contact Us</Link></li>
            </ul>
          </div>

          <div className="space-y-4">
            <h4 className="font-semibold">Stay Updated</h4>
            <p className="text-sm text-muted-foreground">Subscribe to our newsletter for the latest deals and seasonal updates.</p>
            <div className="flex w-full max-w-sm items-center space-x-2">
              <Input type="email" placeholder="Email" className="bg-background"/>
              <Button type="submit">Subscribe</Button>
            </div>
          </div>
        </div>

        <div className="mt-8 flex flex-col items-center justify-between border-t pt-6 sm:flex-row">
          <p className="text-sm text-muted-foreground">
            &copy; {year} Farm2Mart. All rights reserved.
          </p>
          <div className="mt-4 flex space-x-4 sm:mt-0">
            <Link href="#" className="text-muted-foreground hover:text-primary"><Instagram className="h-5 w-5" /></Link>
            <Link href="#" className="text-muted-foreground hover:text-primary"><Twitter className="h-5 w-5" /></Link>
            <Link href="#" className="text-muted-foreground hover:text-primary"><Github className="h-5 w-5" /></Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
