import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Users, Car, BarChart3, Shield } from 'lucide-react';

interface AppDeveloperDashboardProps {
  onNavigate?: (page: 'user-management' | 'auto-management' | 'reports') => void;
}

export default function AppDeveloperDashboard({ onNavigate }: AppDeveloperDashboardProps) {
  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-12 h-12 rounded-lg bg-emerald-100 dark:bg-emerald-900 flex items-center justify-center">
            <Shield className="h-6 w-6 text-emerald-600 dark:text-emerald-400" />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-foreground">Developer Dashboard</h1>
            <p className="text-muted-foreground">System administration and management</p>
          </div>
        </div>
      </div>

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        <Card className="hover:shadow-lg transition-shadow cursor-pointer" onClick={() => onNavigate?.('user-management')}>
          <CardHeader>
            <div className="w-12 h-12 rounded-lg bg-emerald-100 dark:bg-emerald-900 flex items-center justify-center mb-2">
              <Users className="h-6 w-6 text-emerald-600 dark:text-emerald-400" />
            </div>
            <CardTitle>User Management</CardTitle>
            <CardDescription>Create and manage agency owners</CardDescription>
          </CardHeader>
          <CardContent>
            <Button variant="outline" className="w-full">
              Manage Users
            </Button>
          </CardContent>
        </Card>

        <Card className="hover:shadow-lg transition-shadow cursor-pointer" onClick={() => onNavigate?.('auto-management')}>
          <CardHeader>
            <div className="w-12 h-12 rounded-lg bg-amber-100 dark:bg-amber-900 flex items-center justify-center mb-2">
              <Car className="h-6 w-6 text-amber-600 dark:text-amber-400" />
            </div>
            <CardTitle>Auto Management</CardTitle>
            <CardDescription>Add and manage auto listings</CardDescription>
          </CardHeader>
          <CardContent>
            <Button variant="outline" className="w-full">
              Manage Autos
            </Button>
          </CardContent>
        </Card>

        <Card className="hover:shadow-lg transition-shadow cursor-pointer" onClick={() => onNavigate?.('reports')}>
          <CardHeader>
            <div className="w-12 h-12 rounded-lg bg-slate-100 dark:bg-slate-800 flex items-center justify-center mb-2">
              <BarChart3 className="h-6 w-6 text-slate-600 dark:text-slate-400" />
            </div>
            <CardTitle>Reports</CardTitle>
            <CardDescription>View all collection reports</CardDescription>
          </CardHeader>
          <CardContent>
            <Button variant="outline" className="w-full">
              View Reports
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
