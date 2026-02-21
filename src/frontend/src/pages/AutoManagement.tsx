import { useState } from 'react';
import { useGetCallerUserProfile, useGetAutos } from '../hooks/useQueries';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Car, Plus, AlertCircle, Loader2 } from 'lucide-react';
import AutoForm from '../components/AutoForm';
import AutoList from '../components/AutoList';

export default function AutoManagement() {
  const [showAddForm, setShowAddForm] = useState(false);
  const { data: userProfile, isLoading: profileLoading } = useGetCallerUserProfile();
  const { data: autos = [], isLoading: autosLoading, refetch } = useGetAutos();

  if (profileLoading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="flex items-center justify-center py-12">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      </div>
    );
  }

  if (!userProfile) {
    return (
      <div className="container mx-auto px-4 py-8">
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>Unable to load user profile. Please try again.</AlertDescription>
        </Alert>
      </div>
    );
  }

  const isAppDeveloper = userProfile.role === 'AppDeveloper';
  const isAgencyOwner = userProfile.role === 'AgencyOwner';

  if (!isAppDeveloper && !isAgencyOwner) {
    return (
      <div className="container mx-auto px-4 py-8">
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>You do not have permission to access this page.</AlertDescription>
        </Alert>
      </div>
    );
  }

  const handleAutoAdded = () => {
    setShowAddForm(false);
    // Trigger an immediate refetch
    refetch();
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground mb-2">Auto Management</h1>
          <p className="text-muted-foreground">Manage your auto fleet and track collections</p>
        </div>
        <Button onClick={() => setShowAddForm(!showAddForm)} className="gap-2">
          {showAddForm ? (
            <>
              <Car className="h-4 w-4" />
              View Autos
            </>
          ) : (
            <>
              <Plus className="h-4 w-4" />
              Add Auto
            </>
          )}
        </Button>
      </div>

      {showAddForm ? (
        <Card>
          <CardHeader>
            <CardTitle>Add New Auto</CardTitle>
            <CardDescription>Enter the details of the new auto</CardDescription>
          </CardHeader>
          <CardContent>
            <AutoForm onSuccess={handleAutoAdded} />
          </CardContent>
        </Card>
      ) : (
        <>
          {autosLoading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
          ) : (
            <AutoList autos={autos} />
          )}
        </>
      )}
    </div>
  );
}
