"use server";

import { z } from "zod";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { collection, addDoc, serverTimestamp, getDocs, query, orderBy, doc, getDoc } from 'firebase/firestore';
import { db } from './firebase';
import { revalidatePath } from 'next/cache';
import type { Movie, MovieWithDate, RewardClaimWithDate } from "./types";
import { FirestorePermissionError } from "@/firebase/errors";

// --- Login Action ---

export async function login(prevState: { error: string } | undefined, formData: FormData) {
  const username = formData.get("username");
  const password = formData.get("password");

  // WARNING: This is an insecure way to handle authentication.
  // This should be replaced with a proper authentication system.
  if (username === "STRANGER" && password === "Nilu@1999") {
    const expires = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000); // 7 days
    cookies().set("mkv-zone-session", "authenticated", {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      expires,
      path: "/",
      sameSite: "strict",
    });
    redirect("/admin");
  }

  return { error: "Invalid username or password." };
}

export async function logout() {
  cookies().delete("mkv-zone-session");
  redirect("/admin/login");
}


// --- Movie Actions ---

const movieSchema = z.object({
  title: z.string().min(1, "Title is required."),
  description: z.string().min(1, "Description is required."),
  imageUrl: z.string().url("Must be a valid URL."),
  embedCode: z.string().min(1, "Embed code is required."),
  download720p: z.string().url("Must be a valid URL.").optional().or(z.literal('')),
  download1080p: z.string().url("Must be a valid URL.").optional().or(z.literal('')),
});

export type MovieFormState = {
  message: string;
  errors?: {
    title?: string[];
    description?: string[];
    imageUrl?: string[];
    embedCode?: string[];
    download720p?: string[];
    download1080p?: string[];
  };
  success: boolean;
};

export async function addMovie(
  prevState: MovieFormState,
  formData: FormData
): Promise<MovieFormState> {
  // This is a server action, but we need to ensure we have an admin session
  const session = cookies().get('mkv-zone-session');
  if (!session) {
    return {
      message: 'Authentication error: You must be logged in to add a movie.',
      success: false
    }
  }
  
  const validatedFields = movieSchema.safeParse({
    title: formData.get("title"),
    description: formData.get("description"),
    imageUrl: formData.get("imageUrl"),
    embedCode: formData.get("embedCode"),
    download720p: formData.get("download720p"),
    download1080p: formData.get("download1080p"),
  });

  if (!validatedFields.success) {
    return {
      message: "Failed to add movie. Please check the errors.",
      errors: validatedFields.error.flatten().fieldErrors,
      success: false,
    };
  }
  
  try {
    const moviesCollection = collection(db, 'movies');
    await addDoc(moviesCollection, {
      ...validatedFields.data,
      createdAt: serverTimestamp(),
    });

    revalidatePath('/');
    revalidatePath('/admin');
    
    return { message: "Movie added successfully!", success: true, errors: {} };
  } catch (e: any) {
    if (e.code === 'permission-denied') {
        // This is where you would ideally have the full request context.
        // For a server action, getting the user's auth context is more complex
        // than on the client. For now, we return a clear message.
        return { 
          message: `Permission Denied: Your account does not have permission to add movies. Please contact support.`, 
          success: false 
        };
    }
    console.error(e);
    const errorMessage = e instanceof Error ? e.message : "An unknown error occurred.";
    return { message: `Database error: Failed to add movie. ${errorMessage}`, success: false };
  }
}

export async function getMovies(): Promise<MovieWithDate[]> {
    const moviesRef = collection(db, 'movies');
    const q = query(moviesRef, orderBy('createdAt', 'desc'));
    
    try {
        const querySnapshot = await getDocs(q);
        const movies = querySnapshot.docs.map(doc => {
            const data = doc.data();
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
        return movies;
    } catch (error: any) {
        if (error.code === 'permission-denied') {
             throw new FirestorePermissionError({
                path: moviesRef.path,
                operation: 'list',
            });
        }
        console.error("An unexpected error occurred while fetching movies: ", error);
        throw new Error("An unexpected error occurred. Please check the server logs.");
    }
}

export async function getMovie(id: string): Promise<Movie | null> {
  try {
    const docRef = doc(db, 'movies', id);
    const docSnap = await getDoc(docRef);

    if (docSnap.exists()) {
      return { id: docSnap.id, ...docSnap.data() } as Movie;
    } else {
      return null;
    }
  } catch (error) {
    if (error instanceof Error && 'code' in error && (error as any).code === 'permission-denied') {
      throw new FirestorePermissionError({
        path: doc(db, 'movies', id).path,
        operation: 'get',
      });
    }
    console.error("Error fetching movie:", error);
    throw new Error("Could not fetch movie. Please check server logs.");
  }
}


// --- Reward Actions ---
const claimSchema = z.object({
    name: z.string().min(1, 'Name is required'),
    phone: z.string().min(10, 'A valid phone number is required'),
    address: z.string().min(1, 'Address is required'),
    pincode: z.string().min(1, 'Pincode is required'),
});

export type ClaimFormState = {
    message: string;
    errors?: {
        name?: string[];
        phone?: string[];
        address?: string[];
        pincode?: string[];
    },
    success: boolean;
}

export async function submitClaim(prevState: ClaimFormState, formData: FormData): Promise<ClaimFormState> {
    const validatedFields = claimSchema.safeParse({
        name: formData.get('name'),
        phone: formData.get('phone'),
        address: formData.get('address'),
        pincode: formData.get('pincode'),
    });

    if (!validatedFields.success) {
        return {
            success: false,
            message: 'Invalid form data. Please check the errors.',
            errors: validatedFields.error.flatten().fieldErrors,
        }
    }

    try {
        const claimsCollection = collection(db, 'claims');
        await addDoc(claimsCollection, {
            ...validatedFields.data,
            claimedAt: serverTimestamp(),
        });

        revalidatePath('/admin/rewards');

        return {
            success: true,
            message: 'Your reward has been claimed successfully! You will be contacted shortly.',
            errors: {},
        }

    } catch (e) {
        console.error(e);
        const errorMessage = e instanceof Error ? e.message : 'An unknown error occurred.';
        return {
            success: false,
            message: `Database Error: Could not submit your claim. ${errorMessage}`,
        }
    }
}


export async function getClaims(): Promise<RewardClaimWithDate[]> {
    // This is a server action, but we need to ensure we have an admin session
    const session = cookies().get('mkv-zone-session');
    if (!session) {
      // This will be caught by middleware on navigation, but it's good practice
      // to secure the action itself.
      return [];
    }

    const claimsRef = collection(db, 'claims');
    const q = query(claimsRef, orderBy('claimedAt', 'desc'));
    
    try {
        const querySnapshot = await getDocs(q);
        return querySnapshot.docs.map(doc => {
            const data = doc.data();
            return {
                id: doc.id,
                name: data.name,
                phone: data.phone,
                address: data.address,
                pincode: data.pincode,
                claimedAt: data.claimedAt.toDate(),
            } as RewardClaimWithDate;
        });
    } catch (error: any) {
        if (error.code === 'permission-denied') {
            console.error("Permission denied when fetching claims. Ensure admin user has read access to the 'claims' collection in Firestore rules.");
        } else {
            console.error("Error fetching claims:", error);
        }
        return [];
    }
}
