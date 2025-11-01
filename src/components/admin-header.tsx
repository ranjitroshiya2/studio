import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { LogOut, Home, Gift } from 'lucide-react';
import { useAuth } from '@/firebase';
import { signOut } from 'firebase/auth';
import { useRouter } from 'next/navigation';

export function AdminHeader() {
  const auth = useAuth();
  const router = useRouter();

  const handleLogout = async () => {
    await signOut(auth);
    router.push('/admin/login');
  };

  return (
    <header className="py-4 px-4 sm:px-6 lg:px-8 border-b border-border bg-card">
      <div className="container mx-auto flex justify-between items-center">
        <Link href="/admin">
            <h1 className="text-xl font-bold text-foreground">
            Admin Panel - MKV Zone
            </h1>
        </Link>
        <div className="flex items-center gap-2">
            <Button variant="ghost" asChild>
                <Link href="/admin/rewards">
                    <Gift className="mr-2 h-4 w-4" />
                    Rewards
                </Link>
            </Button>
             <Button variant="ghost" asChild>
                <Link href="/">
                    <Home className="mr-2 h-4 w-4" />
                    View Site
                </Link>
            </Button>
            <Button variant="outline" onClick={handleLogout}>
                <LogOut className="mr-2 h-4 w-4" />
                Logout
            </Button>
        </div>
      </div>
    </header>
  );
}
