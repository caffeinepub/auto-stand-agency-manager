import { useState } from 'react';
import { useMarkCollection } from '../hooks/useQueries';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Loader2, IndianRupee } from 'lucide-react';
import { toast } from 'sonner';
import type { Auto } from '../backend';

interface MarkCollectionModalProps {
  auto: Auto;
  open: boolean;
  onClose: () => void;
}

export default function MarkCollectionModal({ auto, open, onClose }: MarkCollectionModalProps) {
  const [amount, setAmount] = useState('');
  const markCollection = useMarkCollection();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const amountNum = parseFloat(amount);
    
    if (!amount || isNaN(amountNum) || amountNum <= 0) {
      toast.error('Please enter a valid amount');
      return;
    }

    try {
      await markCollection.mutateAsync({ autoCode: auto.code, amount: amountNum });
      toast.success('Collection marked successfully!');
      onClose();
      setAmount('');
    } catch (error: any) {
      toast.error(error.message || 'Failed to mark collection');
    }
  };

  return (
    <Dialog open={open} onOpenChange={(open) => !open && onClose()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Mark Collection</DialogTitle>
          <DialogDescription>
            Recording collection for {auto.code} - {auto.driverName}
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="amount">Amount Collected (₹)</Label>
            <div className="relative">
              <IndianRupee className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                id="amount"
                type="number"
                step="0.01"
                placeholder="Enter amount"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                disabled={markCollection.isPending}
                className="pl-10"
              />
            </div>
            <p className="text-xs text-muted-foreground">
              This action cannot be undone once confirmed
            </p>
          </div>
          <div className="flex gap-2">
            <Button
              type="button"
              variant="outline"
              className="flex-1"
              onClick={onClose}
              disabled={markCollection.isPending}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              className="flex-1 bg-emerald-600 hover:bg-emerald-700"
              disabled={markCollection.isPending}
            >
              {markCollection.isPending ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Marking...
                </>
              ) : (
                'Confirm Collection'
              )}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
