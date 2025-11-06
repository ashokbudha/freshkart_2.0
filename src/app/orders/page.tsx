
'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/context/auth-provider';
import { getOrdersByUserId } from '@/lib/data';
import type { Order } from '@/lib/types';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Loader2, PackageOpen, ShoppingBasket, Truck, ChevronDown, ChevronUp } from 'lucide-react';
import { Separator } from '@/components/ui/separator';
import Image from 'next/image';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { useRouter } from 'next/navigation';
import { cn } from '@/lib/utils';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';


export default function OrdersPage() {
  const { user, loading: authLoading } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [openOrderId, setOpenOrderId] = useState<string | null>(null);
  const router = useRouter();

  useEffect(() => {
    if (user) {
      getOrdersByUserId(user.uid)
        .then(userOrders => {
          const sortedOrders = userOrders.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
          setOrders(sortedOrders);
          if (sortedOrders.length > 0) {
            setOpenOrderId(sortedOrders[0].id); // Open the first order by default
          }
          setIsLoading(false);
        })
        .catch(err => {
          console.error("Failed to fetch orders:", err);
          setIsLoading(false);
        });
    } else if (!authLoading) {
      router.push('/login');
    }
  }, [user, authLoading, router]);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'NPR',
    }).format(amount).replace('NPR', 'Rs');
  };
  
  const getStatusBadgeVariant = (status: Order['status']) => {
    switch(status) {
        case 'Delivered': return 'default';
        case 'Out for Delivery': return 'secondary';
        case 'Packed': return 'secondary';
        case 'Confirmed': return 'outline';
        default: return 'outline';
    }
  }

  if (isLoading || authLoading) {
    return (
      <div className="container py-12 flex justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }
  
  return (
    <div className="container py-8 md:py-12">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2 font-headline">My Orders</h1>
        <p className="text-muted-foreground">View your order history and track current orders.</p>
      </div>

      {orders.length === 0 ? (
        <Card className="text-center py-12 border-dashed">
          <CardHeader>
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-primary/10 mb-4">
                 <PackageOpen className="h-8 w-8 text-primary" />
            </div>
            <CardTitle>No Orders Yet</CardTitle>
            <CardDescription>You haven't placed any orders with us yet. Let's change that!</CardDescription>
          </CardHeader>
          <CardContent>
            <Button asChild>
              <Link href="/customer-dashboard">Start Shopping</Link>
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-6">
          {orders.map(order => (
             <Collapsible
                key={order.id}
                open={openOrderId === order.id}
                onOpenChange={(isOpen) => setOpenOrderId(isOpen ? order.id : null)}
                asChild
            >
                <Card className="overflow-hidden shadow-md">
                <div className="flex flex-col gap-4 sm:flex-row justify-between sm:items-center p-4 bg-muted/50 border-b">
                    <div className="space-y-1.5">
                    <h3 className="font-bold text-lg">Order ID: #{order.id}</h3>
                    <p className="text-sm text-muted-foreground">
                        Placed on: {new Date(order.date).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}
                    </p>
                    </div>
                    <div className="flex items-center gap-4">
                    <Badge variant={getStatusBadgeVariant(order.status)} className="capitalize text-sm py-1 px-3">
                        {order.status}
                    </Badge>
                     <CollapsibleTrigger asChild>
                        <Button variant="ghost" size="sm">
                            View Details
                            {openOrderId === order.id ? <ChevronUp className="h-4 w-4 ml-2" /> : <ChevronDown className="h-4 w-4 ml-2" />}
                        </Button>
                    </CollapsibleTrigger>
                    </div>
                </div>

                <CollapsibleContent>
                    <CardContent className="p-4 md:p-6 grid gap-6">
                        <div className="space-y-4">
                            <h4 className="font-semibold text-base flex items-center gap-2"><ShoppingBasket className="h-5 w-5"/>Items Ordered</h4>
                            {order.items.map(item => (
                                <div key={item.productId} className="flex items-start gap-4">
                                <Image src={item.image} alt={item.name} width={64} height={64} className="rounded-md object-cover border" data-ai-hint={item.dataAiHint} />
                                <div className="flex-grow">
                                    <p className="font-semibold">{item.name}</p>
                                    <p className="text-sm text-muted-foreground">{item.quantity}kg &times; {formatCurrency(item.price)}</p>
                                </div>
                                <p className="font-medium w-24 text-right">{formatCurrency(item.price * item.quantity)}</p>
                                </div>
                            ))}
                        </div>
                        <Separator />
                        <div className="grid md:grid-cols-2 gap-6">
                            <div>
                                <h4 className="font-semibold text-base mb-3 flex items-center gap-2"><Truck className="h-5 w-5"/>Delivery Details</h4>
                                <div className="text-sm text-muted-foreground space-y-2">
                                    <p><strong>Address:</strong> {order.deliveryAddress}</p>
                                    <p><strong>Scheduled For:</strong> {new Date(order.deliverySchedule).toLocaleString('en-US', { dateStyle: 'medium', timeStyle: 'short' })}</p>
                                </div>
                            </div>
                            <div>
                                <h4 className="font-semibold text-base mb-3">Order Totals</h4>
                                <div className="space-y-2 text-sm">
                                    <div className="flex justify-between">
                                    <span className="text-muted-foreground">Subtotal</span>
                                    <span>{formatCurrency(order.subtotal)}</span>
                                    </div>
                                    <div className="flex justify-between">
                                    <span className="text-muted-foreground">Delivery Fee</span>
                                    <span>{formatCurrency(order.deliveryFee)}</span>
                                    </div>
                                    <Separator className="my-2"/>
                                    <div className="flex justify-between font-bold text-base">
                                    <span>Total</span>
                                    <span>{formatCurrency(order.total)}</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </CardContent>
                </CollapsibleContent>
                </Card>
             </Collapsible>
          ))}
        </div>
      )}
    </div>
  );
}
