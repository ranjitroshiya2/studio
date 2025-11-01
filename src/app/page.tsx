import { Header } from '@/components/header';
import { getMovies } from '@/lib/actions';
import { HomeMovies } from '@/components/home-movies';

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
        <HomeMovies movies={movies} error={error} />
      </main>
    </>
  );
}
