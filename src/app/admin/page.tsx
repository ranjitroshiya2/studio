"use client";

import { useEffect, useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { useUser, useFirestore } from '@/firebase';
import { collection, getDocs, orderBy, query } from 'firebase/firestore';
import type { MovieWithDate } from '@/lib/types';
import { MovieForm } from '@/components/movie-form';
import { AdminHeader } from '@/components/admin-header';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import Image from 'next/image';
import { format } from 'date-fns';
import { Skeleton } from '@/components/ui/skeleton';


export default function AdminPage() {
  const { user, isUserLoading } = useUser();
  const db = useFirestore();
  const router = useRouter();
  const [movies, setMovies] = useState<MovieWithDate[]>([]);
  const [isLoadingMovies, setIsLoadingMovies] = useState(true);

  const loadMovies = useCallback(async () => {
      if (user) {
        setIsLoadingMovies(true);
        try {
            const moviesRef = collection(db, 'movies');
            const q = query(moviesRef, orderBy('createdAt', 'desc'));
            const querySnapshot = await getDocs(q);
            const fetchedMovies = querySnapshot.docs.map(doc => {
                const data = doc.data();
                const createdAt = data.createdAt?.toDate ? data.createdAt.toDate() : new Date();
                return {
                    id: doc.id,
                    ...data,
                    createdAt: createdAt,
                } as MovieWithDate;
            });
            setMovies(fetchedMovies);
        } catch (error) {
            console.error("Failed to fetch movies:", error);
            // Optionally, show a toast or error message to the user
        } finally {
            setIsLoadingMovies(false);
        }
      }
    }, [user, db]);

  useEffect(() => {
    if (!isUserLoading && !user) {
      router.push('/admin/login');
    }
  }, [user, isUserLoading, router]);

  useEffect(() => {
    loadMovies();
  }, [loadMovies]);

  if (isUserLoading || !user) {
    return (
       <div className="flex items-center justify-center min-h-screen">
          <Skeleton className="h-screen w-full" />
        </div>
    )
  }
  
  return (
    <div className="min-h-screen">
      <AdminHeader />
      <main className="p-4 sm:p-6 lg:p-8">
        <div className="max-w-7xl mx-auto grid gap-10 lg:grid-cols-5">
          <div className="lg:col-span-2">
            <div className="sticky top-24">
              <h2 className="text-2xl font-bold mb-4">Add New Movie</h2>
              <MovieForm onMovieAdded={loadMovies} />
            </div>
          </div>
          <div className="lg:col-span-3">
            <h2 className="text-2xl font-bold mb-4">Existing Movies ({movies.length})</h2>
            <div className="rounded-lg border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-[60px] hidden sm:table-cell">Image</TableHead>
                    <TableHead>Title</TableHead>
                    <TableHead className="hidden md:table-cell">Added On</TableHead>
                    <TableHead className="w-[100px] text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {isLoadingMovies ? (
                     <TableRow>
                        <TableCell colSpan={4} className="h-24 text-center">
                          Loading movies...
                        </TableCell>
                      </TableRow>
                  ) : movies.length > 0 ? movies.map((movie) => (
                    <TableRow key={movie.id}>
                      <TableCell className="hidden sm:table-cell">
                        <Image
                          src={movie.imageUrl}
                          alt={movie.title}
                          width={50}
                          height={75}
                          className="rounded-sm object-cover"
                        />
                      </TableCell>
                      <TableCell className="font-medium">{movie.title}</TableCell>
                      <TableCell className="hidden md:table-cell text-muted-foreground">
                        {format(movie.createdAt, 'PP')}
                      </TableCell>
                       <TableCell className="text-right">
                        {/* Action buttons (e.g., Edit, Delete) can go here */}
                      </TableCell>
                    </TableRow>
                  )) : (
                    <TableRow>
                      <TableCell colSpan={4} className="text-center h-24">
                        No movies added yet.
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
