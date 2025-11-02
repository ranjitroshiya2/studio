'use client';

import { notFound } from 'next/navigation';
import { Download } from 'lucide-react';
import { Header } from '@/components/header';
import { VideoPlayer } from '@/components/video-player';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { useEffect, useState } from 'react';
import type { Movie } from '@/lib/types';
import { RewardTracker } from '@/components/reward-tracker';
import { doc, getDoc } from 'firebase/firestore';
import { useFirestore } from '@/firebase';

export default function MoviePage({ params }: { params: { id: string } }) {
  const db = useFirestore();
  const [movie, setMovie] = useState<Movie | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  
  const [watchedMovies, setWatchedMovies] = useState<string[]>(() => {
    if (typeof window === 'undefined') return [];
    const saved = localStorage.getItem('watchedMovies');
    return saved ? JSON.parse(saved) : [];
  });
  
  const coins = watchedMovies.length * 100;

  useEffect(() => {
    async function fetchMovie() {
      if (!db) return;
      setIsLoading(true);
      try {
        const docRef = doc(db, 'movies', params.id);
        const docSnap = await getDoc(docRef);

        if (docSnap.exists()) {
          setMovie({ id: docSnap.id, ...docSnap.data() } as Movie);
        } else {
          notFound();
        }
      } catch (error) {
        console.error("Error fetching movie:", error);
        // Maybe show an error toast
        notFound();
      }
      setIsLoading(false);
    }
    fetchMovie();
  }, [params.id, db]);
  
  const handlePlay = (movieId: string) => {
    if (!watchedMovies.includes(movieId)) {
      const newWatchedMovies = [...watchedMovies, movieId];
      setWatchedMovies(newWatchedMovies);
      localStorage.setItem('watchedMovies', JSON.stringify(newWatchedMovies));
    }
  };
  
  if (isLoading || !movie) {
      return (
        <>
            <Header />
            <main className="container mx-auto px-4 py-8">
                <div className="max-w-4xl mx-auto">
                    <div className="aspect-video w-full bg-muted animate-pulse rounded-lg"></div>
                    <div className="h-10 w-3/4 bg-muted animate-pulse rounded-md mt-4"></div>
                    <div className="h-8 w-1/2 bg-muted animate-pulse rounded-md mt-6"></div>
                    <Separator className="my-8 bg-border/50" />
                    <div className="h-6 w-1/4 bg-muted animate-pulse rounded-md mb-4"></div>
                    <div className="space-y-2">
                        <div className="h-4 w-full bg-muted animate-pulse rounded-md"></div>
                        <div className="h-4 w-full bg-muted animate-pulse rounded-md"></div>
                        <div className="h-4 w-5/6 bg-muted animate-pulse rounded-md"></div>
                    </div>
                </div>
            </main>
        </>
      )
  }

  return (
    <>
      <Header />
      <main className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto">
          <VideoPlayer
            imageUrl={movie.imageUrl}
            embedCode={movie.embedCode}
            title={movie.title}
            movieId={movie.id}
            onPlay={handlePlay}
          />
          
          <h1 className="text-3xl md:text-4xl font-bold font-headline my-4">{movie.title}</h1>

          <RewardTracker coins={coins} />
          
          <div className="mt-6 flex items-center gap-4 flex-wrap">
            {movie.download720p && (
              <Button asChild className="bg-accent/10 text-accent hover:bg-accent hover:text-accent-foreground border border-accent">
                <a href={movie.download720p} target="_blank" rel="noopener noreferrer">
                  <Download className="mr-2 h-4 w-4" />
                  Download 720p
                </a>
              </Button>
            )}
            {movie.download1080p && (
              <Button asChild className="bg-accent/10 text-accent hover:bg-accent hover:text-accent-foreground border border-accent">
                <a href={movie.download1080p} target="_blank" rel="noopener noreferrer">
                  <Download className="mr-2 h-4 w-4" />
                  Download 1080p
                </a>
              </Button>
            )}
          </div>
          
          <Separator className="my-8 bg-border/50" />
          
          <div>
            <h2 className="text-2xl font-semibold mb-4">Description</h2>
            <p className="text-muted-foreground leading-relaxed whitespace-pre-line">{movie.description}</p>
          </div>
        </div>
      </main>
    </>
  );
}
