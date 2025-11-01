import { getClaims } from '@/lib/actions';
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

export default async function RewardsPage() {
  const claims = await getClaims();
  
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
                  {claims.length > 0 ? claims.map((claim) => (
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
