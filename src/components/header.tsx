import Link from 'next/link';
import { Film } from 'lucide-react';

export function Header() {
  return (
    <header className="py-4 px-4 sm:px-6 lg:px-8 border-b border-border/50 sticky top-0 bg-background/80 backdrop-blur-lg z-10">
      <div className="container mx-auto flex justify-between items-center">
        <Link href="/" className="flex items-center gap-2 group">
          <div className="p-2 bg-accent/10 rounded-full group-hover:bg-accent/20 transition-all">
             <Film className="h-6 w-6 text-accent group-hover:animate-pulse" />
          </div>
          <h1 className="text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-accent via-primary to-accent group-hover:text-glow transition-all font-headline tracking-wider">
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
