import { useState } from 'react';
import { usePurchaseCredits } from '../hooks/useQueries';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Loader2, IndianRupee, Info } from 'lucide-react';
import { toast } from 'sonner';

export default function PurchaseCreditsForm() {
  const [amount, setAmount] = useState('');
  const purchaseCredits = usePurchaseCredits();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const amountNum = parseFloat(amount);
    
    if (!amount || isNaN(amountNum) || amountNum <= 0) {
      toast.error('Please enter a valid amount');
      return;
    }

    try {
      await purchaseCredits.mutateAsync(amountNum);
      toast.success(`${amountNum} credits added successfully!`);
      setAmount('');
    } catch (error: any) {
      toast.error(error.message || 'Failed to purchase credits');
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Purchase Credits</CardTitle>
        <CardDescription>Add credits to your account</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <Alert>
          <Info className="h-4 w-4" />
          <AlertDescription className="text-xs">
            Exchange rate: ₹1 = 1 credit. Contact the app developer for payment processing.
          </AlertDescription>
        </Alert>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="purchaseAmount">Amount (₹)</Label>
            <div className="relative">
              <IndianRupee className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                id="purchaseAmount"
                type="number"
                step="0.01"
                placeholder="Enter amount"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                disabled={purchaseCredits.isPending}
                className="pl-10"
              />
            </div>
            {amount && !isNaN(parseFloat(amount)) && (
              <p className="text-xs text-muted-foreground">
                You will receive {parseFloat(amount).toFixed(2)} credits
              </p>
            )}
          </div>
          <Button type="submit" className="w-full" disabled={purchaseCredits.isPending}>
            {purchaseCredits.isPending ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                Processing...
              </>
            ) : (
              'Request Credits'
            )}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
