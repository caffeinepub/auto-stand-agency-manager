import { useGetAutos } from '../hooks/useQueries';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Loader2, ClipboardList } from 'lucide-react';
import CollectionGrid from '../components/CollectionGrid';

export default function CollectionTracking() {
  const { data: autos, isLoading } = useGetAutos();

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-12 h-12 rounded-lg bg-emerald-100 dark:bg-emerald-900 flex items-center justify-center">
            <ClipboardList className="h-6 w-6 text-emerald-600 dark:text-emerald-400" />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-foreground">Collection Tracking</h1>
            <p className="text-muted-foreground">Real-time synchronized collection status</p>
          </div>
        </div>
      </div>

      <Card className="mb-6 border-2 border-emerald-200 dark:border-emerald-800">
        <CardHeader>
          <CardTitle className="text-emerald-700 dark:text-emerald-400">How it works</CardTitle>
          <CardDescription>
            Tap any uncollected auto box to mark collection. Changes sync instantly across all devices.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center gap-4 text-sm">
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 rounded bg-slate-200 dark:bg-slate-700 border-2 border-slate-300 dark:border-slate-600"></div>
              <span className="text-muted-foreground">Uncollected</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 rounded bg-emerald-500"></div>
              <span className="text-muted-foreground">Collected</span>
            </div>
          </div>
        </CardContent>
      </Card>

      {isLoading ? (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      ) : (
        <CollectionGrid autos={autos || []} />
      )}
    </div>
  );
}
