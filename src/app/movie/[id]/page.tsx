import { notFound } from 'next/navigation';
import { doc, getDoc } from 'firebase/firestore';
import { Download } from 'lucide-react';

import { db } from '@/lib/firebase';
import type { Movie } from '@/lib/types';
import { Header } from '@/components/header';
import { VideoPlayer } from '@/components/video-player';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';

async function getMovie(id: string): Promise<Movie | null> {
  try {
    const docRef = doc(db, 'movies', id);
    const docSnap = await getDoc(docRef);

    if (docSnap.exists()) {
      return { id: docSnap.id, ...docSnap.data() } as Movie;
    } else {
      return null;
    }
  } catch (error) {
    console.error("Error fetching movie:", error);
    return null;
  }
}

export default async function MoviePage({ params }: { params: { id: string } }) {
  const movie = await getMovie(params.id);

  if (!movie) {
    notFound();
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
          />
          
          <h1 className="text-3xl md:text-4xl font-bold font-headline my-4">{movie.title}</h1>
          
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
