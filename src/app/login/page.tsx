
'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useAuth } from '@/context/auth-provider';
import { useToast } from '@/hooks/use-toast';
import { Loader2, AlertCircle, MailWarning, Eye, EyeOff, MailCheck } from 'lucide-react';
import type { User as FirebaseUser } from 'firebase/auth';
import { FirebaseError } from 'firebase/app';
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
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';


export default function LoginPage() {
  const router = useRouter();
  const { login, signup, user, loading, sendPasswordReset, resendVerificationEmail } = useAuth();
  const { toast } = useToast();

  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [signupName, setSignupName] = useState('');
  const [signupEmail, setSignupEmail] = useState('');
  const [signupPassword, setSignupPassword] = useState('');
  const [signupContact, setSignupContact] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState('login');

  const [resetEmail, setResetEmail] = useState('');
  const [isResetting, setIsResetting] = useState(false);
  const [isResetDialogOpen, setIsResetDialogOpen] = useState(false);
  
  const [unverifiedUser, setUnverifiedUser] = useState<FirebaseUser | null>(null);
  const [isResending, setIsResending] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [signupSuccess, setSignupSuccess] = useState(false);


  useEffect(() => {
    if (user && !loading) {
      router.replace('/customer-dashboard');
    }
  }, [user, loading, router]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!loginEmail.trim() || !loginPassword.trim()) {
        setError("Please enter both your email and password.");
        return;
    }
    setIsLoading(true);
    setError(null);
    setUnverifiedUser(null);
    try {
      await login(loginEmail, loginPassword);
      // onAuthStateChanged in provider will handle state updates and redirection
    } catch (err: any) {
      if (err.code === 'auth/email-not-verified') {
        setUnverifiedUser(err.user);
      } else if (err.code === 'auth/invalid-credential' || err.code === 'auth/wrong-password') {
        setError('Invalid email or password. Please check your credentials and try again.');
      } else if (err.code === 'auth/missing-password') {
        setError('Please enter your password.');
      } else {
        setError('An unexpected error occurred during login. Please try again.');
        console.error("Login error:", err);
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (signupPassword.length < 6) {
        setError("Password must be at least 6 characters long.");
        return;
    }
    if (!signupContact.trim()) {
        setError("Please enter a contact number.");
        return;
    }
    setIsLoading(true);
    setError(null);
    try {
      await signup(signupName, signupEmail, signupPassword, signupContact);
      setSignupSuccess(true);
    } catch (err: any) {
      let errorMessage = 'An unexpected error occurred. Please try again.';
      if (err instanceof FirebaseError) {
          switch (err.code) {
              case 'auth/email-already-in-use':
                  errorMessage = "This email is already registered. Please switch to the Login tab. If you haven't verified your email, attempting to log in will provide an option to resend the verification link.";
                  break;
              case 'auth/invalid-email':
                  errorMessage = 'The email address is not valid.';
                  break;
              case 'auth/operation-not-allowed':
                  errorMessage = 'Email/password accounts are not enabled on the server.';
                  break;
              case 'auth/weak-password':
                  errorMessage = 'The password is too weak. Please use a stronger password.';
                  break;
              default:
                  // console.error("Signup Firebase error:", err);
                  errorMessage = 'An unexpected Firebase error occurred. Please try again.';
          }
      } else {
        // console.error("Non-Firebase signup error:", err);
        errorMessage = err.message || 'An error occurred during account setup. Please try again.';
      }
      setError(errorMessage);
    } finally {
        setIsLoading(false);
    }
  };

  const handlePasswordReset = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!resetEmail) {
      toast({ title: 'Email required', description: 'Please enter your email address.', variant: 'destructive' });
      return;
    }
    setIsResetting(true);
    try {
      await sendPasswordReset(resetEmail);
      toast({
        title: 'Password Reset Email Sent',
        description: 'If an account exists for this email, a reset link has been sent. Please check your inbox and spam folder.',
      });
      setIsResetDialogOpen(false);
      setResetEmail('');
    } catch (err: any) {
      toast({
        title: 'Error',
        description: err.message || 'Failed to send password reset email. Please try again.',
        variant: 'destructive',
      });
      console.error('Password reset error:', err);
    } finally {
      setIsResetting(false);
    }
  };
  
  const handleResendVerification = async () => {
    if (!unverifiedUser) return;
    setIsResending(true);
    try {
        await resendVerificationEmail(unverifiedUser);
        toast({
            title: "Verification Email Resent",
            description: "A new verification link has been sent to your email address. Please check your inbox and spam folder."
        });
    } catch(err) {
        toast({
            title: "Error",
            description: "Failed to resend verification email. Please try again later.",
            variant: "destructive",
        });
        console.error("Resend verification error:", err);
    } finally {
        setIsResending(false);
    }
  }


  if (loading || (user && !loading)) {
      return (
        <div className="flex h-screen items-center justify-center">
            <Loader2 className="h-12 w-12 animate-spin text-primary" />
        </div>
      );
  }

  const handleTabChange = (tab: string) => {
    setActiveTab(tab);
    setError(null);
    setUnverifiedUser(null);
    setSignupSuccess(false);
    setShowPassword(false);
  };

  return (
    <div className="container flex min-h-[calc(100vh-12rem)] items-center justify-center py-12">
      <Tabs value={activeTab} onValueChange={handleTabChange} className="w-full max-w-md">
        <Card>
          <CardHeader className="text-center pb-2">
            <CardTitle className="text-2xl font-headline">Welcome to Farm2Mart</CardTitle>
            <CardDescription>Sign in or create an account to continue</CardDescription>
             <TabsList className="grid w-full grid-cols-2 mt-4">
              <TabsTrigger value="login">Login</TabsTrigger>
              <TabsTrigger value="signup">Sign Up</TabsTrigger>
            </TabsList>
          </CardHeader>
         
          <TabsContent value="login">
            <form onSubmit={handleLogin}>
              <CardContent className="space-y-4">
                {unverifiedUser ? (
                    <Alert variant="default" className="text-left border-amber-500 bg-amber-50 text-amber-900">
                        <MailWarning className="h-5 w-5 text-amber-600" />
                        <AlertTitle className="font-bold">Email Verification Required</AlertTitle>
                        <AlertDescription className="mt-2">
                            Before you can log in, you must verify your email address.
                            <br/><br/>
                            We sent a link to <strong>{loginEmail}</strong>. Please check your inbox and spam folder.
                        </AlertDescription>
                    </Alert>
                ) : (
                    <>
                    <div className="space-y-2">
                    <Label htmlFor="login-email">Email</Label>
                    <Input id="login-email" type="email" placeholder="ram@example.com" required value={loginEmail} onChange={e => setLoginEmail(e.target.value)} disabled={isLoading}/>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="login-password">Password</Label>
                      <div className="relative">
                        <Input id="login-password" type={showPassword ? 'text' : 'password'} required value={loginPassword} onChange={e => setLoginPassword(e.target.value)} disabled={isLoading} className="pr-10" />
                        <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            className="absolute right-1 top-1/2 h-7 w-7 -translate-y-1/2 text-muted-foreground hover:bg-transparent"
                            onClick={() => setShowPassword(prev => !prev)}
                            tabIndex={-1}
                        >
                            {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                            <span className="sr-only">{showPassword ? 'Hide password' : 'Show password'}</span>
                        </Button>
                      </div>
                    </div>
                    <div className="text-right">
                        <Dialog open={isResetDialogOpen} onOpenChange={setIsResetDialogOpen}>
                            <DialogTrigger asChild>
                                <Button variant="link" className="p-0 h-auto text-sm">Forgot Password?</Button>
                            </DialogTrigger>
                            <DialogContent>
                                <DialogHeader>
                                    <DialogTitle>Reset Password</DialogTitle>
                                    <DialogDescription>
                                        Enter your email address and we'll send you a link to reset your password.
                                    </DialogDescription>
                                </DialogHeader>
                                <form onSubmit={handlePasswordReset}>
                                    <div className="space-y-2 py-4">
                                        <Label htmlFor="reset-email">Email</Label>
                                        <Input 
                                            id="reset-email" 
                                            type="email" 
                                            placeholder="ram@example.com" 
                                            required 
                                            value={resetEmail} 
                                            onChange={e => setResetEmail(e.target.value)} 
                                        />
                                    </div>
                                    <DialogFooter>
                                        <DialogClose asChild>
                                            <Button type="button" variant="ghost">Cancel</Button>
                                        </DialogClose>
                                        <Button type="submit" disabled={isResetting}>
                                            {isResetting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                                            Send Reset Email
                                        </Button>
                                    </DialogFooter>
                                </form>
                            </DialogContent>
                        </Dialog>
                    </div>
                    </>
                )}
              </CardContent>
              <CardFooter className="flex-col items-stretch">
                {unverifiedUser ? (
                    <div className="w-full space-y-2">
                        <Button 
                            className="w-full" 
                            onClick={handleResendVerification}
                            disabled={isResending}
                            type="button"
                        >
                            {isResending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                            Resend Verification Email
                        </Button>
                         <Button variant="link" onClick={() => setUnverifiedUser(null)}>Back to Login</Button>
                    </div>
                ) : (
                    <>
                    {error && (
                        <Alert variant="destructive" className="mb-4 text-left">
                            <AlertCircle className="h-4 w-4" />
                            <AlertTitle>Login Failed</AlertTitle>
                            <AlertDescription>{error}</AlertDescription>
                        </Alert>
                    )}
                    <Button type="submit" className="w-full" disabled={isLoading}>
                    {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                    Login
                    </Button>
                   </>
                )}
              </CardFooter>
            </form>
          </TabsContent>

          <TabsContent value="signup">
            {signupSuccess ? (
                <>
                    <CardContent className="text-center pt-6">
                        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-primary/10 mb-4">
                            <MailCheck className="h-8 w-8 text-primary" />
                        </div>
                        <CardTitle className="text-xl">Confirm your email</CardTitle>
                        <CardDescription className="mt-2">
                            We've sent a verification link to <strong className="text-foreground">{signupEmail}</strong>.
                            Click the link in the email to finish signing up.
                        </CardDescription>
                    </CardContent>
                    <CardFooter>
                        <Button variant="outline" className="w-full" onClick={() => handleTabChange('login')}>
                            Back to Login
                        </Button>
                    </CardFooter>
                </>
            ) : (
                <form onSubmit={handleSignup}>
                <CardContent className="space-y-4">
                    <div className="space-y-2">
                    <Label htmlFor="signup-name">Full Name</Label>
                    <Input id="signup-name" placeholder="Ram Thapa" required value={signupName} onChange={e => setSignupName(e.target.value)}/>
                    </div>
                    <div className="space-y-2">
                    <Label htmlFor="signup-email">Email</Label>
                    <Input id="signup-email" type="email" placeholder="ram@example.com" required value={signupEmail} onChange={e => setSignupEmail(e.target.value)}/>
                    </div>
                    <div className="space-y-2">
                    <Label htmlFor="signup-contact">Contact Number</Label>
                    <Input id="signup-contact" type="tel" placeholder="e.g., 98********" required value={signupContact} onChange={e => setSignupContact(e.target.value)}/>
                    </div>
                    <div className="space-y-2">
                    <Label htmlFor="signup-password">Password (min. 6 characters)</Label>
                    <div className="relative">
                        <Input id="signup-password" type={showPassword ? 'text' : 'password'} required value={signupPassword} onChange={e => setSignupPassword(e.target.value)} className="pr-10"/>
                        <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            className="absolute right-1 top-1/2 h-7 w-7 -translate-y-1/2 text-muted-foreground hover:bg-transparent"
                            onClick={() => setShowPassword(prev => !prev)}
                            tabIndex={-1}
                        >
                            {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                            <span className="sr-only">{showPassword ? 'Hide password' : 'Show password'}</span>
                        </Button>
                    </div>
                    </div>
                </CardContent>
                <CardFooter className="flex-col items-stretch">
                    {error && <Alert variant="destructive" className="mb-4 w-full"><AlertCircle className="h-4 w-4" /><AlertTitle>Signup Failed</AlertTitle><AlertDescription>{error}</AlertDescription></Alert>}
                    <Button type="submit" className="w-full" disabled={isLoading}>
                    {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                    Create Account
                    </Button>
                </CardFooter>
                </form>
            )}
          </TabsContent>
        </Card>
      </Tabs>
    </div>
  );
}
