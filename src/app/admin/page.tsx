import { collection, getDocs, orderBy, query } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import type { Movie } from '@/lib/types';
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

async function getMovies(): Promise<Movie[]> {
  try {
    const moviesRef = collection(db, 'movies');
    const q = query(moviesRef, orderBy('createdAt', 'desc'));
    const querySnapshot = await getDocs(q);
    
    const movies = querySnapshot.docs.map(doc => {
      const data = doc.data();
      return {
        id: doc.id,
        ...data,
        // Ensure createdAt is a Date object for formatting
        createdAt: data.createdAt?.toDate ? data.createdAt.toDate() : new Date(),
      };
    }) as Movie[];

    return movies;
  } catch (error) {
    console.error("Error fetching movies: ", error);
    return [];
  }
}

export default async function AdminPage() {
  const movies = await getMovies();
  
  return (
    <div className="min-h-screen">
      <AdminHeader />
      <main className="p-4 sm:p-6 lg:p-8">
        <div className="max-w-7xl mx-auto grid gap-10 lg:grid-cols-5">
          <div className="lg:col-span-2">
            <div className="sticky top-24">
              <h2 className="text-2xl font-bold mb-4">Add New Movie</h2>
              <MovieForm />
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
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {movies.length > 0 ? movies.map((movie) => (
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
                        {/* @ts-ignore */}
                        {format(movie.createdAt, 'PP')}
                      </TableCell>
                    </TableRow>
                  )) : (
                    <TableRow>
                      <TableCell colSpan={3} className="text-center h-24">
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
