
'use client';

import { notFound, useParams } from 'next/navigation';
import Image from 'next/image';
import { getProductById } from '@/lib/data';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { useCart } from '@/context/cart-provider';
import { useState, useEffect } from 'react';
import { Minus, Plus, ShoppingCart, Loader2 } from 'lucide-react';
import type { Product } from '@/lib/types';

export default function ProductPage() {
  const params = useParams();
  const productId = params.id as string;
  const [product, setProduct] = useState<Product | undefined | null>(undefined);
  const [quantity, setQuantity] = useState(1);
  const { addToCart } = useCart();

  useEffect(() => {
    if (productId) {
      getProductById(productId).then(p => {
        setProduct(p);
      });
    }
  }, [productId]);

  const handleAddToCart = () => {
    if (!product) return;
    addToCart(product, quantity);
  };
  
  if (product === undefined) {
    return (
      <div className="container py-12 flex justify-center">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  if (!product) {
    notFound();
  }

  return (
    <div className="container py-8 md:py-12">
      <div className="grid grid-cols-1 gap-8 md:grid-cols-2 md:gap-12">
        <div className="overflow-hidden rounded-lg shadow-lg">
          <Image
            src={product.image}
            alt={product.name}
            width={800}
            height={800}
            className="h-full w-full object-cover"
            data-ai-hint={product.dataAiHint}
          />
        </div>
        <div>
          <h1 className="text-4xl font-bold font-headline">{product.name}</h1>
          <div className="mt-2 flex items-center gap-2">
            <Badge variant="secondary">{product.category}</Badge>
            <Badge variant="outline" className="capitalize border-green-500 text-green-600">{product.freshness}</Badge>
          </div>
          <p className="mt-4 text-lg text-muted-foreground">{product.description}</p>
          <p className="mt-4 text-3xl font-bold text-primary">Rs {product.price.toFixed(2)}<span className="text-base font-normal text-muted-foreground">/kg</span></p>
          <p className="mt-2 text-sm text-muted-foreground">
            {product.stock > 0 ? `${product.stock} kg available in stock` : 'Out of stock'}
          </p>
          
          <div className="mt-6">
              <div className="flex items-center gap-4">
                <div className="flex items-center rounded-full border">
                  <Button variant="ghost" size="icon" className="rounded-full" onClick={() => setQuantity(q => Math.max(1, q - 1))}>
                    <Minus className="h-4 w-4" />
                  </Button>
                  <Input type="number" value={quantity} onChange={e => setQuantity(Number(e.target.value))} className="w-16 border-none text-center bg-transparent focus-visible:ring-0" />
                  <Button variant="ghost" size="icon" className="rounded-full" onClick={() => setQuantity(q => q + 1)}>
                    <Plus className="h-4 w-4" />
                  </Button>
                </div>
                <Button size="lg" className="flex-1" onClick={handleAddToCart} disabled={product.stock <= 0}>
                  <ShoppingCart className="mr-2 h-5 w-5" />
                  Add to Cart
                </Button>
              </div>
          </div>
        </div>
      </div>
    </div>
  );
}
