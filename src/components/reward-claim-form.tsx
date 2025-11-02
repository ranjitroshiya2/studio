"use client";

import { useState, useEffect, useRef } from 'react';
import { useToast } from '@/hooks/use-toast';
import { addDoc, collection, serverTimestamp } from 'firebase/firestore';
import { useFirestore } from '@/firebase';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Loader2 } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Terminal } from 'lucide-react';
import { z } from 'zod';

const claimSchema = z.object({
    name: z.string().min(1, 'Name is required'),
    phone: z.string().min(10, 'A valid phone number is required'),
    address: z.string().min(1, 'Address is required'),
    pincode: z.string().min(1, 'Pincode is required'),
});


export function RewardClaimForm({ onClaimSuccess }: { onClaimSuccess: () => void }) {
    const db = useFirestore();
    const { toast } = useToast();
    const formRef = useRef<HTMLFormElement>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [isSuccess, setIsSuccess] = useState(false);
    const [errors, setErrors] = useState<any>({});


    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setIsLoading(true);
        setErrors({});

        const formData = new FormData(e.currentTarget);
        const validatedFields = claimSchema.safeParse({
            name: formData.get('name'),
            phone: formData.get('phone'),
            address: formData.get('address'),
            pincode: formData.get('pincode'),
        });

        if (!validatedFields.success) {
            setErrors(validatedFields.error.flatten().fieldErrors);
            setIsLoading(false);
            return;
        }

        try {
            const claimsCollection = collection(db, 'claims');
            await addDoc(claimsCollection, {
                ...validatedFields.data,
                claimedAt: serverTimestamp(),
            });

            setIsSuccess(true);
            onClaimSuccess();

        } catch (err: any) {
            console.error("Error submitting claim:", err);
            toast({
                variant: 'destructive',
                title: "Error",
                description: err.message || "Could not submit claim. Please try again.",
            });
        } finally {
            setIsLoading(false);
        }
    };

    if (isSuccess) {
        return (
            <Alert>
                <Terminal className="h-4 w-4" />
                <AlertTitle>Success!</AlertTitle>
                <AlertDescription>
                    Your reward has been claimed successfully! You will be contacted shortly.
                </AlertDescription>
            </Alert>
        )
    }

    return (
        <form ref={formRef} onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                    <Label htmlFor="name">Full Name</Label>
                    <Input id="name" name="name" placeholder="Your Name" required />
                    {errors?.name && <p className="text-sm text-destructive mt-1">{errors.name[0]}</p>}
                </div>
                <div className="space-y-2">
                    <Label htmlFor="phone">Phone Number</Label>
                    <Input id="phone" name="phone" placeholder="Your Phone" required />
                    {errors?.phone && <p className="text-sm text-destructive mt-1">{errors.phone[0]}</p>}
                </div>
            </div>
            <div className="space-y-2">
                <Label htmlFor="address">Full Address</Label>
                <Input id="address" name="address" placeholder="Street, City, State" required />
                {errors?.address && <p className="text-sm text-destructive mt-1">{errors.address[0]}</p>}
            </div>
            <div className="space-y-2">
                <Label htmlFor="pincode">Pincode</Label>
                <Input id="pincode" name="pincode" placeholder="Area Pincode" required />
                {errors?.pincode && <p className="text-sm text-destructive mt-1">{errors.pincode[0]}</p>}
            </div>
            <Button type="submit" className="w-full" disabled={isLoading}>
                {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                {isLoading ? 'Submitting...' : 'Claim My Reward'}
            </Button>
        </form>
    )
}
