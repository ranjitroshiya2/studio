"use client";
import Link from 'next/link';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { UserCircle2 } from 'lucide-react';
import { Input } from './ui/input';
import { Button } from './ui/button';

export function Header() {
  const [searchQuery, setSearchQuery] = useState('');
  const router = useRouter();

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      // You'll need to create a search results page at /search
      router.push(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
    }
  };

  return (
    <header className="relative py-6 px-4 sm:px-6 lg:px-8 border-b border-border/20 bg-background/95 z-10">
      <div className="container mx-auto flex flex-col items-center gap-6">
        <div className="flex-shrink-0">
            <Link href="/" className="flex items-center gap-2 group">
              <h1 className="text-5xl font-bold font-headline tracking-wider">
                <span className="text-primary text-glow">MKV</span>
                <span className="text-foreground">ZONE</span>
              </h1>
            </Link>
        </div>
        <div className="w-full max-w-2xl flex items-center justify-center">
          <form onSubmit={handleSearch} className="w-full flex">
              <Input
                type="search"
                placeholder="Search for movies..."
                className="rounded-r-none focus:ring-0 focus:ring-offset-0 border-r-0 h-12 text-base"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
              <Button type="submit" size="lg" className="rounded-l-none h-12 text-base px-8">
                Search
              </Button>
          </form>
        </div>
      </div>
      <div className="absolute right-4 top-4 sm:right-6 lg:right-8">
        <nav>
          <Link href="/admin/login" className="text-muted-foreground hover:text-primary transition-colors">
              <UserCircle2 className="h-7 w-7" />
          </Link>
        </nav>
      </div>
    </header>
  );
}
