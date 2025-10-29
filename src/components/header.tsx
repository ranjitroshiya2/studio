
"use client";
import Link from 'next/link';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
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
    <header className="py-4 px-4 sm:px-6 lg:px-8 border-b border-border/50 sticky top-0 bg-background/95 backdrop-blur-lg z-10">
      <div className="container mx-auto flex justify-between items-center gap-4">
        <Link href="/" className="flex items-center gap-2 group">
          <h1 className="text-3xl font-bold font-headline tracking-wider">
            <span className="text-primary">MKV</span>
            <span className="text-foreground">ZONE</span>
          </h1>
        </Link>
        <div className="flex-1 max-w-md">
          <form onSubmit={handleSearch} className="flex w-full">
            <Input
              type="search"
              placeholder="Search for movies..."
              className="rounded-r-none focus:ring-0 focus:ring-offset-0 border-r-0"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            <Button type="submit" className="rounded-l-none" variant="default">
              Search
            </Button>
          </form>
        </div>
        <nav>
          <Link href="/admin" className="text-sm font-medium text-muted-foreground hover:text-primary transition-colors">
            Admin
          </Link>
        </nav>
      </div>
    </header>
  );
}
