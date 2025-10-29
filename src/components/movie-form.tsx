"use client";

import { useEffect, useRef } from 'react';
import { useActionState } from 'react';
import { useFormStatus } from 'react-dom';
import { useToast } from '@/hooks/use-toast';
import { addMovie, type MovieFormState } from '@/lib/actions';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Loader2 } from 'lucide-react';

const initialState: MovieFormState = {
  message: "",
  success: false,
};

function SubmitButton() {
    const { pending } = useFormStatus();
    return (
        <Button type="submit" className="w-full" disabled={pending}>
            {pending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
            {pending ? 'Adding...' : 'Add Movie'}
        </Button>
    )
}

export function MovieForm() {
  const [state, formAction] = useActionState(addMovie, initialState);
  const { toast } = useToast();
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (state?.message) {
      if (state.success) {
        toast({
          title: "Success",
          description: state.message,
        });
        formRef.current?.reset();
      } else if (state.message && !state.success) {
        toast({
          variant: 'destructive',
          title: "Error",
          description: state.message,
        });
      }
    }
  }, [state, toast]);

  return (
    <Card>
      <CardContent className="pt-6">
        <form ref={formRef} action={formAction} className="space-y-4">
          <div>
            <Label htmlFor="title">Movie Title</Label>
            <Input id="title" name="title" placeholder="e.g., The Matrix" required />
            {state?.errors?.title && <p className="text-sm text-destructive mt-1">{state.errors.title[0]}</p>}
          </div>
          <div>
            <Label htmlFor="description">Description</Label>
            <Textarea id="description" name="description" placeholder="A short summary of the movie." required />
            {state?.errors?.description && <p className="text-sm text-destructive mt-1">{state.errors.description[0]}</p>}
          </div>
          <div>
            <Label htmlFor="imageUrl">Poster Image URL</Label>
            <Input id="imageUrl" name="imageUrl" placeholder="https://..." type="url" required />
             {state?.errors?.imageUrl && <p className="text-sm text-destructive mt-1">{state.errors.imageUrl[0]}</p>}
          </div>
          <div>
            <Label htmlFor="embedCode">Video Embed Code</Label>
            <Textarea id="embedCode" name="embedCode" placeholder="<iframe ...></iframe>" required />
             {state?.errors?.embedCode && <p className="text-sm text-destructive mt-1">{state.errors.embedCode[0]}</p>}
          </div>
          <div>
            <Label htmlFor="download720p">Download Link (720p)</Label>
            <Input id="download720p" name="download720p" placeholder="https://... (optional)" type="url" />
            {state?.errors?.download720p && <p className="text-sm text-destructive mt-1">{state.errors.download720p[0]}</p>}
          </div>
          <div>
            <Label htmlFor="download1080p">Download Link (1080p)</Label>
            <Input id="download1080p" name="download1080p" placeholder="https://... (optional)" type="url" />
            {state?.errors?.download1080p && <p className="text-sm text-destructive mt-1">{state.errors.download1080p[0]}</p>}
          </div>
          <SubmitButton />
        </form>
      </CardContent>
    </Card>
  );
}
