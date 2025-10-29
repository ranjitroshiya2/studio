import Link from 'next/link';
import { Film } from 'lucide-react';

export function Header() {
  return (
    <header className="py-4 px-4 sm:px-6 lg:px-8 border-b border-border/50 sticky top-0 bg-background/90 backdrop-blur-sm z-10">
      <div className="container mx-auto flex justify-between items-center">
        <Link href="/" className="flex items-center gap-2 group">
          <Film className="h-7 w-7 text-accent group-hover:animate-pulse" />
          <h1 className="text-2xl font-bold text-foreground group-hover:text-accent transition-colors font-headline">
            MKV ZONE
          </h1>
        </Link>
        <nav>
          <Link href="/admin" className="text-sm font-medium text-muted-foreground hover:text-accent transition-colors">
            Admin
          </Link>
        </nav>
      </div>
    </header>
  );
}
