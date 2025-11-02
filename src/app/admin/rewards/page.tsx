"use client";

import { useEffect, useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { useUser, useFirestore } from '@/firebase';
import { collection, getDocs, orderBy, query } from 'firebase/firestore';
import type { RewardClaimWithDate } from '@/lib/types';
import { AdminHeader } from '@/components/admin-header';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { format } from 'date-fns';
import { Skeleton } from '@/components/ui/skeleton';


export default function RewardsPage() {
  const { user, isUserLoading } = useUser();
  const db = useFirestore();
  const router = useRouter();
  const [claims, setClaims] = useState<RewardClaimWithDate[]>([]);
  const [isLoadingClaims, setIsLoadingClaims] = useState(true);

  const loadClaims = useCallback(async () => {
    if (user) {
        setIsLoadingClaims(true);
        try {
            const claimsRef = collection(db, 'claims');
            const q = query(claimsRef, orderBy('claimedAt', 'desc'));
            const querySnapshot = await getDocs(q);
            const fetchedClaims = querySnapshot.docs.map(doc => {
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
            setClaims(fetchedClaims);
        } catch (error) {
            console.error("Error fetching claims:", error);
        } finally {
            setIsLoadingClaims(false);
        }
    }
  }, [user, db]);

  useEffect(() => {
    if (!isUserLoading && !user) {
      router.push('/admin/login');
    }
  }, [user, isUserLoading, router]);

   useEffect(() => {
    loadClaims();
  }, [loadClaims]);

  if (isUserLoading || !user) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Skeleton className="h-screen w-full" />
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      <AdminHeader />
      <main className="p-4 sm:p-6 lg:p-8">
        <div className="max-w-7xl mx-auto">
            <h2 className="text-2xl font-bold mb-4">Reward Claims ({claims.length})</h2>
            <div className="rounded-lg border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Claimed On</TableHead>
                    <TableHead>Name</TableHead>
                    <TableHead>Phone</TableHead>
                    <TableHead>Address</TableHead>
                    <TableHead>Pincode</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {isLoadingClaims ? (
                      <TableRow>
                        <TableCell colSpan={5} className="text-center h-24">
                          Loading claims...
                        </TableCell>
                      </TableRow>
                  ) : claims.length > 0 ? claims.map((claim) => (
                    <TableRow key={claim.id}>
                      <TableCell className="font-medium text-muted-foreground whitespace-nowrap">
                        {format(claim.claimedAt, 'PPp')}
                      </TableCell>
                      <TableCell className="font-medium">{claim.name}</TableCell>
                      <TableCell>{claim.phone}</TableCell>
                      <TableCell>{claim.address}</TableCell>
                      <TableCell>{claim.pincode}</TableCell>
                    </TableRow>
                  )) : (
                    <TableRow>
                      <TableCell colSpan={5} className="text-center h-24">
                        No rewards have been claimed yet.
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </div>
        </div>
      </main>
    </div>
  );
}
