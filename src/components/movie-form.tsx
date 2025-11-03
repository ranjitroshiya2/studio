"use client";

import { useState, useRef } from 'react';
import { useToast } from '@/hooks/use-toast';
import { addDoc, collection, serverTimestamp } from 'firebase/firestore';
import { useFirestore } from '@/firebase';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Loader2 } from 'lucide-react';
import { z } from 'zod';

const movieSchema = z.object({
  title: z.string().min(1, "Title is required."),
  description: z.string().min(1, "Description is required."),
  imageUrl: z.string().url("Must be a valid URL."),
  embedCode: z.string().min(1, "Embed code is required."),
  download720p: z.string().url("Must be a valid URL.").optional().or(z.literal('')),
  download1080p: z.string().url("Must be a valid URL.").optional().or(z.literal('')),
});

export function MovieForm({ onMovieAdded }: { onMovieAdded: () => void }) {
  const db = useFirestore();
  const { toast } = useToast();
  const formRef = useRef<HTMLFormElement>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState<any>({});

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsLoading(true);
    setErrors({});
    
    const formData = new FormData(e.currentTarget);
    const validatedFields = movieSchema.safeParse({
      title: formData.get("title"),
      description: formData.get("description"),
      imageUrl: formData.get("imageUrl"),
      embedCode: formData.get("embedCode"),
      download720p: formData.get("download720p"),
      download1080p: formData.get("download1080p"),
    });

    if (!validatedFields.success) {
      const fieldErrors = validatedFields.error.flatten().fieldErrors;
      setErrors(fieldErrors);
      setIsLoading(false);
      toast({
          variant: 'destructive',
          title: "Validation Error",
          description: "Please check the form for errors.",
      });
      return;
    }

    try {
      const moviesCollection = collection(db, 'movies');
      await addDoc(moviesCollection, {
        ...validatedFields.data,
        createdAt: serverTimestamp(),
      });
      
      toast({
        title: "Success",
        description: "Movie added successfully!",
      });
      formRef.current?.reset();
      onMovieAdded(); // Refresh the movie list
    } catch (err: any) {
      console.error("Error adding movie:", err);
      toast({
        variant: 'destructive',
        title: "Error adding movie",
        description: err.code === 'permission-denied' 
          ? "Permission Denied: You do not have permission to add movies."
          : err.message || "An unexpected error occurred. Please try again.",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Card>
      <CardContent className="pt-6">
        <form ref={formRef} onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Label htmlFor="title">Movie Title</Label>
            <Input id="title" name="title" placeholder="e.g., The Matrix" required />
            {errors?.title && <p className="text-sm text-destructive mt-1">{errors.title[0]}</p>}
          </div>
          <div>
            <Label htmlFor="description">Description</Label>
            <Textarea id="description" name="description" placeholder="A short summary of the movie." required />
            {errors?.description && <p className="text-sm text-destructive mt-1">{errors.description[0]}</p>}
          </div>
          <div>
            <Label htmlFor="imageUrl">Poster Image URL</Label>
            <Input id="imageUrl" name="imageUrl" placeholder="https://..." type="url" required />
             {errors?.imageUrl && <p className="text-sm text-destructive mt-1">{errors.imageUrl[0]}</p>}
          </div>
          <div>
            <Label htmlFor="embedCode">Video Embed Code</Label>
            <Textarea id="embedCode" name="embedCode" placeholder="<iframe ...></iframe>" required />
             {errors?.embedCode && <p className="text-sm text-destructive mt-1">{errors.embedCode[0]}</p>}
          </div>
          <div>
            <Label htmlFor="download720p">Download Link (720p)</Label>
            <Input id="download720p" name="download720p" placeholder="https://... (optional)" type="url" />
            {errors?.download720p && <p className="text-sm text-destructive mt-1">{errors.download720p[0]}</p>}
          </div>
          <div>
            <Label htmlFor="download1080p">Download Link (1080p)</Label>
            <Input id="download1080p" name="download1080p" placeholder="https://... (optional)" type="url" />
            {errors?.download1080p && <p className="text-sm text-destructive mt-1">{errors.download1080p[0]}</p>}
          </div>
          <Button type="submit" className="w-full" disabled={isLoading}>
            {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
            {isLoading ? 'Adding...' : 'Add Movie'}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
