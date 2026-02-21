import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ClipboardList, Car } from 'lucide-react';

interface FieldStaffDashboardProps {
  onNavigate?: (page: 'collection-tracking') => void;
}

export default function FieldStaffDashboard({ onNavigate }: FieldStaffDashboardProps) {
  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-12 h-12 rounded-lg bg-slate-100 dark:bg-slate-800 flex items-center justify-center">
            <Car className="h-6 w-6 text-slate-600 dark:text-slate-400" />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-foreground">Field Staff Dashboard</h1>
            <p className="text-muted-foreground">Track and mark collections</p>
          </div>
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-6 max-w-2xl">
        <Card className="hover:shadow-lg transition-shadow cursor-pointer" onClick={() => onNavigate?.('collection-tracking')}>
          <CardHeader>
            <div className="w-12 h-12 rounded-lg bg-emerald-100 dark:bg-emerald-900 flex items-center justify-center mb-2">
              <ClipboardList className="h-6 w-6 text-emerald-600 dark:text-emerald-400" />
            </div>
            <CardTitle>Collection Tracking</CardTitle>
            <CardDescription>Mark collections in real-time</CardDescription>
          </CardHeader>
          <CardContent>
            <Button variant="outline" className="w-full">
              Start Tracking
            </Button>
          </CardContent>
        </Card>

        <Card className="border-2 border-emerald-200 dark:border-emerald-800">
          <CardHeader>
            <CardTitle className="text-emerald-700 dark:text-emerald-400">Quick Guide</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="text-sm text-muted-foreground space-y-2">
              <li>• Tap on an auto code box to mark collection</li>
              <li>• Enter the amount collected</li>
              <li>• Box turns green across all devices</li>
              <li>• Cannot undo once marked</li>
            </ul>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
