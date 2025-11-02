"use client";

import { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Card, CardContent } from '@/components/ui/card';
import { AlertTriangle, Loader2 } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { RewardTracker } from '@/components/reward-tracker';
import type { MovieWithDate } from '@/lib/types';
import { Skeleton } from './ui/skeleton';

export function HomeMovies({ movies, error, isLoading }: { movies: MovieWithDate[], error: string | null, isLoading: boolean }) {
    const [watchedMovies, setWatchedMovies] = useState<string[]>(() => {
        if (typeof window === 'undefined') return [];
        const saved = localStorage.getItem('watchedMovies');
        return saved ? JSON.parse(saved) : [];
    });

    const coins = watchedMovies.length * 100;

    const renderContent = () => {
        if (isLoading) {
            return (
                 <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4 sm:gap-6">
                    {Array.from({ length: 12 }).map((_, i) => (
                        <div key={i} className="space-y-2">
                            <Skeleton className="h-[300px] w-full" />
                            <Skeleton className="h-4 w-3/4" />
                        </div>
                    ))}
                </div>
            )
        }

        if (error) {
            return (
                <div className="flex flex-col items-center justify-center text-center h-[40vh]">
                    <Alert variant="destructive" className="max-w-2xl">
                    <AlertTriangle className="h-4 w-4" />
                    <AlertTitle>Error Loading Movies</AlertTitle>
                    <AlertDescription>
                        <p className="mb-2">{error}</p>
                        <p>This might be a temporary issue or a problem with database permissions.</p>
                    </AlertDescription>
                    </Alert>
                </div>
            );
        }

        if (movies.length > 0) {
            return (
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
            )
        }

        return (
            <div className="flex flex-col items-center justify-center text-center h-[40vh]">
                <h2 className="text-2xl font-bold mb-2">No Movies Found</h2>
                <p className="text-muted-foreground max-w-md">
                It looks like there are no movies in the database. Please add some from the Admin Panel.
                </p>
            </div>
        )
    }

    return (
        <>
            <div className="mb-8">
                <RewardTracker coins={coins} />
            </div>
            {renderContent()}
        </>
    );
}
