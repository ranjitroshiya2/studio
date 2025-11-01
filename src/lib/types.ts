import type { Timestamp } from 'firebase/firestore';

export type Movie = {
  id: string;
  title: string;
  description: string;
  imageUrl: string;
  embedCode: string;
  download720p: string;
  download1080p: string;
  createdAt: Timestamp;
};

// Use this type when createdAt has been converted to a JS Date
export type MovieWithDate = Omit<Movie, 'createdAt'> & {
  id: string;
  createdAt: Date;
}

export type RewardClaim = {
    id: string;
    name: string;
    phone: string;
    address: string;
    pincode: string;
    claimedAt: Timestamp;
}

export type RewardClaimWithDate = Omit<RewardClaim, 'claimedAt'> & {
    claimedAt: Date;
}
