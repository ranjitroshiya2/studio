import Link from 'next/link';
import Image from 'next/image';
import { Card, CardContent } from '@/components/ui/card';
import { Header } from '@/components/header';
import { getMovies } from '@/lib/actions';
import { AlertTriangle } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';

export default async function Home() {
  let moviesOrError;
  try {
    moviesOrError = await getMovies();
  } catch (e: any) {
    moviesOrError = { error: e.message };
  }

  const movies = Array.isArray(moviesOrError) ? moviesOrError : [];
  const error = !Array.isArray(moviesOrError) ? moviesOrError.error : null;


  return (
    <>
      <Header />
      <main className="container mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {error ? (
          <div className="flex flex-col items-center justify-center text-center h-[60vh]">
            <Alert variant="destructive" className="max-w-2xl">
              <AlertTriangle className="h-4 w-4" />
              <AlertTitle>Permission Error</AlertTitle>
              <AlertDescription>
                <p className="mb-4">Could not load movies. This is likely due to a security rule configuration.</p>
                <p className="mb-2">I have updated the error handling to provide a more detailed message. Please try the action again.</p>
                <code className="relative rounded bg-muted px-[0.3rem] py-[0.2rem] font-mono text-sm font-semibold">
                  {error}
                </code>
              </AlertDescription>
            </Alert>
          </div>
        ) : movies.length > 0 ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4 sm:gap-6">
            {movies.map(movie => (
              <Link href={`/movie/${movie.id}`} key={movie.id} className="group">
                <Card className="overflow-hidden bg-card border-border hover:border-primary transition-all duration-300 transform hover:-translate-y-1 hover:shadow-2xl hover:shadow-primary/20">
                  <CardContent className="p-0">
                    <div className="aspect-[2/3] relative">
                      <Image
                        src={movie.imageUrl}
                        alt={movie.title}
                        fill
                        className="object-cover transition-transform duration-300 group-hover:scale-105"
                        sizes="(max-width: 640px) 50vw, (max-width: 768px) 33vw, (max-width: 1024px) 25vw, (max-width: 1280px) 20vw, 16.6vw"
                      />
                    </div>
                    <div className="p-2 sm:p-3">
                      <h3 className="font-semibold text-sm sm:text-base text-foreground truncate group-hover:text-primary transition-colors">
                        {movie.title}
                      </h3>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center text-center h-[60vh]">
            <h2 className="text-2xl font-bold mb-2">No Movies Found</h2>
            <p className="text-muted-foreground max-w-md">
              The connection to the database was successful, but there are no movies. Add some movies through the Admin Panel to see them here.
            </p>
          </div>
        )}
      </main>
    </>
  );
}
