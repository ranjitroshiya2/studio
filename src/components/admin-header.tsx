import Link from 'next/link';
import { logout } from '@/lib/actions';
import { Button } from '@/components/ui/button';
import { LogOut, Home, Gift } from 'lucide-react';

export function AdminHeader() {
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
            <form action={logout}>
                <Button variant="outline" type="submit">
                    <LogOut className="mr-2 h-4 w-4" />
                    Logout
                </Button>
            </form>
        </div>
      </div>
    </header>
  );
}
