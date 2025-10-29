"use client";
import Link from 'next/link';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { UserCircle2, Search } from 'lucide-react';
import { Input } from './ui/input';
import { Button } from './ui/button';

export function Header() {
  const [searchQuery, setSearchQuery] = useState('');
  const router = useRouter();

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      router.push(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
    }
  };

  return (
    <header className="py-4 px-4 sm:px-6 lg:px-8 border-b border-border/20 sticky top-0 bg-background/95 backdrop-blur-lg z-10">
      <div className="container mx-auto flex justify-between items-center gap-4">
        <div className="flex-shrink-0">
            <Link href="/" className="flex items-center gap-2 group">
            <h1 className="text-4xl font-bold font-headline tracking-wider text-glow">
                <span className="text-primary">MKV</span>
                <span className="text-foreground">ZONE</span>
            </h1>
            </Link>
        </div>
        <div className="flex-1 flex justify-center px-4 sm:px-8">
          <div className="w-full max-w-md">
            <form onSubmit={handleSearch} className="relative w-full">
                <Input
                type="search"
                placeholder="Search for movies..."
                className="rounded-full focus:ring-0 focus:ring-offset-0 border-border/30 bg-background/50 h-10 pl-10"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                />
                <Button type="submit" size="icon" className="absolute right-1.5 top-1/2 -translate-y-1/2 h-7 w-7 rounded-full" variant="ghost">
                <Search className="h-4 w-4 text-muted-foreground" />
                </Button>
            </form>
          </div>
        </div>
        <div className="flex-shrink-0">
            <nav>
            <Link href="/admin/login" className="text-muted-foreground hover:text-primary transition-colors">
                <UserCircle2 className="h-7 w-7" />
            </Link>
            </nav>
        </div>
      </div>
    </header>
  );
}
