"use client";

import { Header } from '@/components/header';
import { HomeMovies } from '@/components/home-movies';
import { useFirestore } from '@/firebase';
import { MovieWithDate } from '@/lib/types';
import { collection, getDocs, orderBy, query } from 'firebase/firestore';
import { useEffect, useState } from 'react';

export default function Home() {
  const db = useFirestore();
  const [movies, setMovies] = useState<MovieWithDate[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function fetchMovies() {
      if (!db) return;

      setIsLoading(true);
      setError(null);
      
      const moviesRef = collection(db, 'movies');
      const q = query(moviesRef, orderBy('createdAt', 'desc'));
      
      try {
          const querySnapshot = await getDocs(q);
          const fetchedMovies = querySnapshot.docs.map(doc => {
              const data = doc.data();
              // Fallback for createdAt if it's not a Timestamp (e.g., pending server write)
              const createdAt = data.createdAt?.toDate ? data.createdAt.toDate() : new Date();
              return {
                  id: doc.id,
                  title: data.title,
                  description: data.description,
                  imageUrl: data.imageUrl,
                  embedCode: data.embedCode,
                  download720p: data.download720p,
                  download1080p: data.download1080p,
                  createdAt: createdAt,
              } as MovieWithDate;
          });
          setMovies(fetchedMovies);
      } catch (error: any) {
          console.error("An unexpected error occurred while fetching movies: ", error);
          if (error.code === 'permission-denied') {
              setError("Permission Denied: You do not have access to view the movie list.");
          } else {
              setError("An unexpected error occurred. Please check the console for details.");
          }
      } finally {
        setIsLoading(false);
      }
    }
    
    fetchMovies();

  }, [db]);


  return (
    <>
      <Header />
      <main className="container mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <HomeMovies movies={movies} error={error} isLoading={isLoading} />
      </main>
    </>
  );
}
