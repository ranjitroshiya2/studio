"use server";

import { z } from "zod";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { collection, addDoc, serverTimestamp, getDocs, query, orderBy, doc, getDoc, setDoc } from 'firebase/firestore';
import { getFirestore } from 'firebase/firestore';
import { revalidatePath } from 'next/cache';
import type { Movie, MovieWithDate, RewardClaimWithDate } from "./types";
import { FirestorePermissionError } from "@/firebase/errors";
import { initializeApp, getApps, getApp } from "firebase/app";
import { getAuth } from "firebase/auth";

// This is a server-side only file, so we can initialize a temporary app instance.
// Note: This is NOT the same as the client-side initialization.
const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
};

let app;
if (getApps().length === 0) {
  // Use a unique name for the server-side app to avoid conflicts
  app = initializeApp(firebaseConfig, "server-actions-app");
} else {
  app = getApp("server-actions-app");
}

const db = getFirestore(app);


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
    console.error(e);
    let errorMessage = "An unknown error occurred.";
    if (e.code === 'permission-denied') {
        errorMessage = "Permission Denied: You do not have permission to add movies.";
    } else if (e instanceof Error) {
        errorMessage = e.message;
    }
    return { message: `Database error: ${errorMessage}`, success: false };
  }
}

export async function getMovies(): Promise<MovieWithDate[]> {
    const moviesRef = collection(db, 'movies');
    const q = query(moviesRef, orderBy('createdAt', 'desc'));
    
    try {
        const querySnapshot = await getDocs(q);
        const movies = querySnapshot.docs.map(doc => {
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
        return movies;
    } catch (error: any) {
        console.error("An unexpected error occurred while fetching movies: ", error);
        // Do not throw FirestorePermissionError from server actions
        if (error.code === 'permission-denied') {
            throw new Error("Permission Denied: You do not have access to view the movie list.");
        }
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
  } catch (error: any) {
    console.error("Error fetching movie:", error);
    if (error.code === 'permission-denied') {
        throw new Error(`Permission Denied: You do not have access to view this movie.`);
    }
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

    } catch (e: any) {
        console.error(e);
        let errorMessage = 'An unknown error occurred.';
         if (e.code === 'permission-denied') {
            errorMessage = "Permission Denied: You do not have permission to submit a claim.";
        } else if (e instanceof Error) {
            errorMessage = e.message;
        }
        return {
            success: false,
            message: `Database Error: Could not submit your claim. ${errorMessage}`,
        }
    }
}


export async function getClaims(): Promise<RewardClaimWithDate[]> {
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
        console.error("Error fetching claims:", error);
         if (error.code === 'permission-denied') {
            throw new Error("Permission Denied: You do not have access to view reward claims.");
        }
        throw new Error("An unexpected error occurred. Please check the server logs.");
    }
}