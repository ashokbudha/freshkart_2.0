
'use client';

import { useAuth } from '@/context/auth-provider';
import { useRouter } from 'next/navigation';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { User as UserIcon, MapPin, Edit, Loader2, Phone, Trash2, PlusCircle } from 'lucide-react';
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
import { useEffect, useState } from 'react';
import { useToast } from '@/hooks/use-toast';
import type { User } from '@/lib/types';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog'

export default function ProfilePage() {
  const { user, loading: authLoading, updateUser } = useAuth();
  const router = useRouter();
  const { toast } = useToast();

  const [name, setName] = useState('');
  const [contactNumber, setContactNumber] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  const [isAddressDialogOpen, setIsAddressDialogOpen] = useState(false);
  const [newAddress, setNewAddress] = useState('');

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/login');
    }
    if (user) {
      setName(user.name);
      setContactNumber(user.contactNumber || '');
    }
  }, [user, authLoading, router]);

  const handleSaveChanges = async () => {
    if (!user) return;
    
    if (!name.trim()) {
        toast({ title: 'Invalid Name', description: 'Name cannot be empty.', variant: 'destructive' });
        return;
    }

    setIsSaving(true);
    try {
        await updateUser({ name: name.trim(), contactNumber });
        toast({ title: 'Profile updated!', description: 'Your details have been successfully changed.' });
    } catch(error) {
        toast({ title: 'Update Failed', description: 'Could not update your profile.', variant: 'destructive' });
        console.error("Profile update error:", error);
    } finally {
        setIsSaving(false);
    }
  };

  const handleAddNewAddress = async () => {
    if (!newAddress.trim() || !user) {
        toast({ title: 'Invalid Address', description: 'Address cannot be empty.', variant: 'destructive' });
        return;
    }
    const updatedAddresses = [...(user.addresses || []), newAddress.trim()];
    try {
        await updateUser({ addresses: updatedAddresses });
        toast({ title: 'Address Added', description: 'New address saved successfully.' });
        setNewAddress('');
        setIsAddressDialogOpen(false);
    } catch (error) {
        toast({ title: 'Update Failed', description: 'Could not add the new address.', variant: 'destructive' });
    }
  };

  const handleDeleteAddress = async (addressToDelete: string) => {
    if (!user) return;
    const updatedAddresses = user.addresses.filter(addr => addr !== addressToDelete);
    try {
      await updateUser({ addresses: updatedAddresses });
      toast({ title: 'Address Removed', description: 'Address has been deleted.', variant: 'destructive'});
    } catch(error) {
      toast({ title: 'Deletion Failed', description: 'Could not remove the address.', variant: 'destructive' });
    }
  }

  if (authLoading || !user) {
    return <div className="container py-12 flex justify-center"><Loader2 className="h-8 w-8 animate-spin" /></div>;
  }
  
  const hasChanges = name.trim() !== user.name || contactNumber !== (user.contactNumber || '');

  return (
    <div className="container py-8 md:py-12">
      <div className="flex flex-col md:flex-row items-center md:items-start gap-8 mb-8">
        <Avatar className="h-24 w-24">
          <AvatarImage src={`https://api.dicebear.com/8.x/initials/svg?seed=${user.name}`} alt={user.name} />
          <AvatarFallback>{user.name.charAt(0).toUpperCase()}</AvatarFallback>
        </Avatar>
        <div className="text-center md:text-left">
          <h1 className="text-3xl font-bold font-headline">{user.name}</h1>
          <p className="text-muted-foreground">{user.email}</p>
          {user.contactNumber && <p className="text-muted-foreground flex items-center justify-center md:justify-start gap-2 mt-1"><Phone className="h-4 w-4"/> {user.contactNumber}</p>}
        </div>
      </div>

      <Tabs defaultValue="details" className="mb-8">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="details"><UserIcon className="mr-2 h-4 w-4 hidden sm:inline-block"/>Details</TabsTrigger>
          <TabsTrigger value="addresses"><MapPin className="mr-2 h-4 w-4 hidden sm:inline-block"/>Addresses</TabsTrigger>
        </TabsList>
        <TabsContent value="details">
          <Card>
            <CardHeader>
              <CardTitle>Profile Details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="name">Full Name</Label>
                <Input id="name" value={name} onChange={(e) => setName(e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input id="email" type="email" value={user.email || ''} readOnly disabled />
              </div>
              <div className="space-y-2">
                <Label htmlFor="contact">Contact Number</Label>
                <Input id="contact" type="tel" value={contactNumber} onChange={(e) => setContactNumber(e.target.value)} />
              </div>
               <Button onClick={handleSaveChanges} disabled={isSaving || !hasChanges}>
                {isSaving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Save Changes
              </Button>
            </CardContent>
          </Card>
        </TabsContent>
        <TabsContent value="addresses">
          <Card>
            <CardHeader>
              <CardTitle>Saved Addresses</CardTitle>
              <CardDescription>Manage your shipping addresses.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {user.addresses && user.addresses.length > 0 ? (
                user.addresses.map((address, index) => (
                    <Card key={index} className="p-4 flex justify-between items-center">
                    <p>{address}</p>
                    <div>
                        <AlertDialog>
                          <AlertDialogTrigger asChild>
                           <Button variant="ghost" size="icon"><Trash2 className="h-4 w-4 text-destructive"/></Button>
                          </AlertDialogTrigger>
                          <AlertDialogContent>
                            <AlertDialogHeader>
                              <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                              <AlertDialogDescription>
                                This will permanently delete the address: <strong>{address}</strong>
                              </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                              <AlertDialogCancel>Cancel</AlertDialogCancel>
                              <AlertDialogAction onClick={() => handleDeleteAddress(address)}>Delete</AlertDialogAction>
                            </AlertDialogFooter>
                          </AlertDialogContent>
                        </AlertDialog>
                    </div>
                    </Card>
                ))
              ) : (
                <p className="text-muted-foreground text-sm">You have no saved addresses.</p>
              )}
               <Dialog open={isAddressDialogOpen} onOpenChange={setIsAddressDialogOpen}>
                 <DialogTrigger asChild>
                    <Button variant="outline"><PlusCircle className="mr-2 h-4 w-4"/>Add New Address</Button>
                 </DialogTrigger>
                 <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Add New Delivery Address</DialogTitle>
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

            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
      
    </div>
  );
}
