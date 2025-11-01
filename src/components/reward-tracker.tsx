'use client';

import { useState } from 'react';
import { Gift } from 'lucide-react';
import { Progress } from '@/components/ui/progress';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { RewardClaimForm } from './reward-claim-form';

const GOAL = 5000;

export function RewardTracker({ coins }: { coins: number }) {
  const [claimed, setClaimed] = useState(() => {
    if (typeof window === 'undefined') return false;
    return localStorage.getItem('rewardClaimed') === 'true';
  });

  const progress = Math.min((coins / GOAL) * 100, 100);
  const canClaim = coins >= GOAL;

  const handleClaimSuccess = () => {
    localStorage.setItem('rewardClaimed', 'true');
    setClaimed(true);
  };

  if (claimed) {
    return (
      <div className="my-6 p-4 rounded-lg bg-green-500/10 border border-green-500/20 text-center">
        <h3 className="font-bold text-green-400">Reward Claimed!</h3>
        <p className="text-sm text-green-400/80">
          Congratulations! Your reward is being processed.
        </p>
      </div>
    );
  }

  return (
    <div className="my-6 p-4 rounded-lg bg-card border">
      <div className="flex items-center justify-between mb-2">
        <h3 className="font-semibold text-foreground">Your Reward Progress</h3>
        <span className="font-bold text-primary text-lg">
          {Math.floor(coins)} / {GOAL} Coins
        </span>
      </div>
      <Progress value={progress} className="w-full h-3" />
      <p className="text-xs text-muted-foreground mt-2">
        Watch {Math.max(50 - Math.floor(coins / 100), 0)} more movies to claim your boAt Earbuds!
      </p>

      {canClaim && (
        <Dialog>
          <DialogTrigger asChild>
            <Button className="w-full mt-4 animate-pulse" size="lg">
              <Gift className="mr-2 h-5 w-5" />
              Claim Your Reward!
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[480px]">
            <DialogHeader>
              <DialogTitle>Claim Your boAt Earbuds</DialogTitle>
              <DialogDescription>
                You've earned it! Fill out your details below to receive your reward.
              </DialogDescription>
            </DialogHeader>
            <div className="py-4">
                <RewardClaimForm onClaimSuccess={handleClaimSuccess} />
            </div>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}
