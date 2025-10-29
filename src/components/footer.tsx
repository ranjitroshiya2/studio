import Link from 'next/link';

export function Footer() {
  const currentYear = new Date().getFullYear();
  return (
    <footer className="mt-auto bg-card border-t border-border">
      <div className="container mx-auto py-8 px-4 sm:px-6 lg:px-8 flex flex-col items-center justify-center text-center">
        <Link href="/" className="flex items-center gap-2 group mb-4">
          <h1 className="text-3xl font-bold font-headline tracking-wider">
            <span className="text-primary">MKV</span>
            <span className="text-foreground">ZONE</span>
          </h1>
        </Link>
        <p className="text-sm text-muted-foreground">
          &copy; {currentYear} MKV ZONE. All rights reserved.
        </p>
      </div>
    </footer>
  );
}
