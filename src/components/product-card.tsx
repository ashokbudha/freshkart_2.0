
'use client';

import Image from 'next/image';
import Link from 'next/link';
import { Card, CardContent, CardFooter, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import type { Product } from '@/lib/types';
import { useCart } from '@/context/cart-provider';
import { ShoppingCart, Minus, Plus, Trash2 } from 'lucide-react';
import { cn } from '@/lib/utils';

interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  const { cartItems, addToCart, updateQuantity, removeFromCart } = useCart();
  const cartItem = cartItems.find(item => item.product.id === product.id);
  const quantityInCart = cartItem ? cartItem.quantity : 0;

  return (
    <Card className={cn(
        "w-full overflow-hidden rounded-lg shadow-md transition-shadow duration-300 hover:shadow-xl flex md:flex-col" // Horizontal on mobile, vertical on medium screens and up
    )}>
      <div className="relative flex-shrink-0 w-1/3 md:w-full">
        <Link href={`/products/${product.id}`} className="group block aspect-square md:aspect-video w-full overflow-hidden">
             <Image
                src={product.image}
                alt={product.name}
                width={400}
                height={400}
                className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                data-ai-hint={product.dataAiHint}
              />
        </Link>
      </div>

      <div className="flex flex-col flex-grow p-3 md:p-4">
          <CardContent className="flex-grow p-0">
              <CardTitle className="mb-1 text-base md:text-lg font-headline leading-tight">
              <Link href={`/products/${product.id}`} className="hover:text-primary">
                  {product.name}
              </Link>
              </CardTitle>
              <p className="mt-1 text-lg md:text-xl font-bold text-primary">Rs {product.price.toFixed(2)}<span className="text-sm font-normal text-muted-foreground">/kg</span></p>
          </CardContent>
          <CardFooter className="p-0 pt-2 md:pt-0 mt-auto">
            {quantityInCart > 0 ? (
              <div className="flex w-full items-center justify-between gap-2">
                <Button
                  variant="outline"
                  size="icon"
                  className="h-8 w-8 md:h-9 md:w-9"
                  onClick={() => updateQuantity(product.id, quantityInCart - 1)}
                >
                  {quantityInCart === 1 ? <Trash2 className="h-4 w-4 text-destructive" /> : <Minus className="h-4 w-4" />}
                  <span className="sr-only">Decrease quantity</span>
                </Button>
                <span className="text-md md:text-lg font-bold">{quantityInCart.toFixed(1)}kg</span>
                <Button
                  variant="outline"
                  size="icon"
                  className="h-8 w-8 md:h-9 md:w-9"
                  onClick={() => updateQuantity(product.id, quantityInCart + 1)}
                >
                  <Plus className="h-4 w-4" />
                  <span className="sr-only">Increase quantity</span>
                </Button>
              </div>
            ) : (
              <Button className="w-full" size="sm" onClick={() => addToCart(product, 1)}>
                <ShoppingCart className="mr-2 h-4 w-4" />
                Add
              </Button>
            )}
          </CardFooter>
      </div>
    </Card>
  );
}
