import { useGetAgencyCredits } from '../hooks/useQueries';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Coins, Loader2 } from 'lucide-react';

export default function CreditBalance() {
  const { data: credits, isLoading } = useGetAgencyCredits();

  return (
    <Card className="border-2 border-amber-200 dark:border-amber-800">
      <CardHeader>
        <div className="flex items-center gap-2">
          <div className="w-10 h-10 rounded-lg bg-amber-100 dark:bg-amber-900 flex items-center justify-center">
            <Coins className="h-5 w-5 text-amber-600 dark:text-amber-400" />
          </div>
          <div>
            <CardTitle>Credit Balance</CardTitle>
            <CardDescription>Available credits</CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="flex items-center justify-center py-4">
            <Loader2 className="h-6 w-6 animate-spin text-primary" />
          </div>
        ) : (
          <div className="text-center">
            <p className="text-4xl font-bold text-amber-600 dark:text-amber-400">
              {credits?.toFixed(2) || '0.00'}
            </p>
            <p className="text-sm text-muted-foreground mt-1">credits</p>
            <p className="text-xs text-muted-foreground mt-2">
              0.50 credits deducted per auto at midnight
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
