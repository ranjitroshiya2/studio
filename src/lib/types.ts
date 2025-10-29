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
