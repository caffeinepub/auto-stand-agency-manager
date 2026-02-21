import { useGetCallerUserProfile } from '../hooks/useQueries';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { BarChart3, AlertCircle } from 'lucide-react';
import CollectionReportsTable from '../components/CollectionReportsTable';

export default function Reports() {
  const { data: userProfile } = useGetCallerUserProfile();

  if (!userProfile) {
    return null;
  }

  const canViewReports = userProfile.role === 'AppDeveloper' || userProfile.role === 'AgencyOwner';

  if (!canViewReports) {
    return (
      <div className="container mx-auto px-4 py-8">
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>You do not have permission to access this page.</AlertDescription>
        </Alert>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-12 h-12 rounded-lg bg-slate-100 dark:bg-slate-800 flex items-center justify-center">
            <BarChart3 className="h-6 w-6 text-slate-600 dark:text-slate-400" />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-foreground">Collection Reports</h1>
            <p className="text-muted-foreground">View and export collection data</p>
          </div>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>All Collections</CardTitle>
          <CardDescription>Real-time collection records with export functionality</CardDescription>
        </CardHeader>
        <CardContent>
          <CollectionReportsTable />
        </CardContent>
      </Card>
    </div>
  );
}
