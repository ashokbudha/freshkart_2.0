import { Leaf } from 'lucide-react';
import { cn } from '@/lib/utils';

export const Icons = {
  Logo: ({ className }: { className?: string }) => (
    <div className={cn("flex items-center gap-2", className)}>
      <Leaf className="h-8 w-8 text-primary" />
      <span className="font-bold text-xl font-headline">Farm2Mart</span>
    </div>
  ),
};
