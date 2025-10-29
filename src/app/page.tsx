import Link from 'next/link';
import Image from 'next/image';
import { Card, CardContent } from '@/components/ui/card';
import { Header } from '@/components/header';
import { db } from '@/lib/firebase';
import { collection, getDocs, orderBy, query } from 'firebase/firestore';
import type { Movie, MovieWithDate } from '@/lib/types';

async function getMovies(): Promise<MovieWithDate[]> {
  try {
    const moviesRef = collection(db, 'movies');
    const q = query(moviesRef, orderBy('createdAt', 'desc'));
    const querySnapshot = await getDocs(q);
    const movies = querySnapshot.docs.map(doc => {
      const data = doc.data() as Movie;
      return {
        ...data,
        id: doc.id,
        createdAt: data.createdAt?.toDate ? data.createdAt.toDate() : new Date(),
      }
    }) as MovieWithDate[];
    return movies;
  } catch (error) {
    console.error("Error fetching movies: ", error);
    return [];
  }
}

export default async function Home() {
  const movies = await getMovies();

  return (
    <>
      <Header />
      <main className="container mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {movies.length > 0 ? (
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
              Please check your Firebase configuration. If setup is correct, add some movies through the Admin Panel to see them here.
            </p>
          </div>
        )}
      </main>
    </>
  );
}
