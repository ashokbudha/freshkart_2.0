
'use client';

import { useCart } from '@/context/cart-provider';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import Image from 'next/image';
import { Minus, Plus, Trash2, ReceiptText, Loader2, Home, PlusCircle } from 'lucide-react';
import { Separator } from '@/components/ui/separator';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
  DialogClose,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useToast } from '@/hooks/use-toast';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { addOrder } from '@/lib/data';
import { useAuth } from '@/context/auth-provider';

export default function CartPage() {
  const { cartItems, updateQuantity, removeFromCart, getCartTotal, clearCart, getCartItemCount } = useCart();
  const { user, updateUser } = useAuth();
  const { toast } = useToast();
  const [isPlacingOrder, setIsPlacingOrder] = useState(false);
  const router = useRouter();

  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [schedule, setSchedule] = useState('');
  const [isAddressDialogOpen, setIsAddressDialogOpen] = useState(false);
  const [newAddress, setNewAddress] = useState('');

  // Set default address from user profile when available
  useEffect(() => {
    if (user && user.addresses && user.addresses.length > 0 && !deliveryAddress) {
      setDeliveryAddress(user.addresses[0]);
    } else if (user && (!user.addresses || user.addresses.length === 0)) {
       setDeliveryAddress('add-new');
    }
  }, [user, deliveryAddress]);


  const subtotal = getCartTotal();
  const totalQuantity = getCartItemCount();
  
  const calculatedDeliveryFee = totalQuantity * 5;
  const deliveryFee = subtotal > 0 ? Math.max(50, calculatedDeliveryFee) : 0;

  const total = subtotal + deliveryFee;

  const handleAddNewAddress = async () => {
    if (!newAddress.trim() || !user) {
        toast({ title: 'Invalid Address', description: 'Address cannot be empty.', variant: 'destructive' });
        return;
    }
    const updatedAddresses = [...(user.addresses || []), newAddress.trim()];
    try {
        await updateUser({ addresses: updatedAddresses });
        toast({ title: 'Address Added', description: 'New address saved to your profile.' });
        setDeliveryAddress(newAddress.trim());
        setNewAddress('');
        setIsAddressDialogOpen(false);
    } catch (error) {
        toast({ title: 'Update Failed', description: 'Could not add the new address.', variant: 'destructive' });
    }
  };

  const handlePlaceOrder = async () => {
    if (cartItems.length === 0) {
      toast({ title: 'Your cart is empty', description: 'Please add items to your cart before placing an order.', variant: 'destructive' });
      return;
    }
    if (!deliveryAddress || !schedule) {
      toast({
        title: 'Missing information',
        description: 'Please provide a delivery address and schedule.',
        variant: 'destructive',
      });
      return;
    }
    if (!user) {
      toast({ title: 'Not logged in', description: 'Please log in to place an order.', variant: 'destructive' });
      return;
    }

    setIsPlacingOrder(true);
    try {
      await addOrder({
        items: cartItems,
        subtotal: subtotal,
        deliveryFee: deliveryFee,
        total: total,
        deliveryAddress: deliveryAddress,
        deliverySchedule: schedule,
      }, user);
      
      toast({
        title: 'Order Placed!',
        description: 'Thank you for your purchase. Your fresh produce is on its way!',
      });
      clearCart();
      router.push('/orders');
    } catch (error) {
        console.error("Failed to place order:", error);
        toast({ title: "Order Failed", description: "Could not place your order. Please try again.", variant: 'destructive' });
    } finally {
        setIsPlacingOrder(false);
    }
  };

  return (
    <div className="container py-8 md:py-12">
      <h1 className="text-3xl font-bold mb-8 font-headline">Your Cart</h1>
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <Card>
            <CardContent className="p-4 sm:p-6">
              {cartItems.length === 0 ? (
                <div className="text-center py-12">
                  <p className="text-muted-foreground mb-4">Your cart is empty.</p>
                  <Button asChild><Link href="/">Start Shopping</Link></Button>
                </div>
              ) : (
                <div className="space-y-4">
                  {cartItems.map(item => (
                    <div key={item.product.id} className="flex gap-4 border-b pb-4 last:border-b-0">
                      <Image 
                        src={item.product.image} 
                        alt={item.product.name} 
                        width={80} 
                        height={80} 
                        className="rounded-md object-cover h-20 w-20 flex-shrink-0" 
                        data-ai-hint={item.product.dataAiHint} 
                      />
                      
                      <div className="flex-grow flex flex-col gap-1">
                        <div className="flex justify-between items-start">
                          <div>
                            <p className="font-semibold text-base leading-tight">{item.product.name}</p>
                            <p className="text-sm text-muted-foreground">Rs {item.product.price.toFixed(2)}/kg</p>
                          </div>
                          <p className="font-semibold text-base text-right">Rs {(item.product.price * item.quantity).toFixed(2)}</p>
                        </div>
                        
                        <div className="flex items-center justify-between mt-auto">
                          <div className="flex items-center gap-2">
                            <Button variant="outline" size="icon" className="h-8 w-8" onClick={() => updateQuantity(item.product.id, item.quantity - 1)}><Minus className="h-4 w-4" /></Button>
                            <span className="w-8 text-center font-medium">{item.quantity.toFixed(1)}</span>
                            <Button variant="outline" size="icon" className="h-8 w-8" onClick={() => updateQuantity(item.product.id, item.quantity + 1)}><Plus className="h-4 w-4" /></Button>
                          </div>
                          <Button variant="ghost" size="icon" onClick={() => removeFromCart(item.product.id)}><Trash2 className="h-4 w-4 text-destructive" /></Button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        <div className="lg:col-span-1">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2"><ReceiptText /> Order Summary</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Subtotal</span>
                <span>Rs {subtotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Delivery Fee</span>
                <span>Rs {deliveryFee.toFixed(2)}</span>
              </div>
              <Separator />
              <div className="flex justify-between font-bold text-lg">
                <span>Total</span>
                <span>Rs {total.toFixed(2)}</span>
              </div>
              <Separator />
               <div>
                  <Label htmlFor="address" className="font-semibold mb-2 block">Delivery Address</Label>
                  <Select 
                    value={deliveryAddress} 
                    onValueChange={(value) => {
                        if (value === 'add-new') {
                            setIsAddressDialogOpen(true);
                        } else {
                            setDeliveryAddress(value);
                        }
                    }}
                    >
                    <SelectTrigger>
                        <SelectValue placeholder="Select a delivery address" />
                    </SelectTrigger>
                    <SelectContent>
                        {user?.addresses?.map((addr, index) => (
                            <SelectItem key={index} value={addr}>{addr}</SelectItem>
                        ))}
                         <SelectItem value="add-new">
                            <span className="flex items-center gap-2"><PlusCircle className="h-4 w-4"/>Add New Address</span>
                        </SelectItem>
                    </SelectContent>
                  </Select>
              </div>
               <div>
                  <Label htmlFor="schedule" className="font-semibold mb-2 block">Delivery Schedule</Label>
                  <Input id="schedule" type="datetime-local" value={schedule} onChange={(e) => setSchedule(e.target.value)} />
              </div>
               <div>
                <Label className="font-semibold mb-2 block">Payment Method</Label>
                <RadioGroup defaultValue="cod">
                    <div className="flex items-center space-x-2">
                    <RadioGroupItem value="cod" id="cod" />
                    <Label htmlFor="cod">Cash on Delivery</Label>
                    </div>
                </RadioGroup>
                </div>
            </CardContent>
            <CardFooter>
              <Button className="w-full" size="lg" onClick={handlePlaceOrder} disabled={isPlacingOrder}>
                {isPlacingOrder && <Loader2 className="mr-2 h-4 w-4 animate-spin"/>}
                Place Order
              </Button>
            </CardFooter>
          </Card>
        </div>
      </div>
      
       <Dialog open={isAddressDialogOpen} onOpenChange={setIsAddressDialogOpen}>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Add New Delivery Address</DialogTitle>
                    <DialogDescription>
                        Enter your new address. It will be saved to your profile for future orders.
                    </DialogDescription>
                </DialogHeader>
                <div className="space-y-2 py-4">
                    <Label htmlFor="new-address">New Address</Label>
                    <Input 
                        id="new-address" 
                        placeholder="e.g., 123 Green St, Foodville" 
                        required 
                        value={newAddress} 
                        onChange={e => setNewAddress(e.target.value)} 
                    />
                </div>
                <DialogFooter>
                    <DialogClose asChild>
                        <Button type="button" variant="ghost">Cancel</Button>
                    </DialogClose>
                    <Button type="button" onClick={handleAddNewAddress}>
                        Save Address
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    </div>
  );
}
