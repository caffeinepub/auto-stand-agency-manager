import { useGetCallerUserProfile } from '../hooks/useQueries';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Shield, Users, AlertCircle, Loader2 } from 'lucide-react';
import CreateAgencyOwnerForm from '../components/CreateAgencyOwnerForm';
import CreateFieldStaffForm from '../components/CreateFieldStaffForm';

export default function UserManagement() {
  const { data: userProfile, isLoading } = useGetCallerUserProfile();

  if (isLoading) {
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

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-foreground mb-2">User Management</h1>
        <p className="text-muted-foreground">Create and manage user accounts</p>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {isAppDeveloper && (
          <Card>
            <CardHeader>
              <div className="flex items-center gap-2 mb-2">
                <div className="w-10 h-10 rounded-lg bg-emerald-100 dark:bg-emerald-900 flex items-center justify-center">
                  <Shield className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
                </div>
                <div>
                  <CardTitle>Create Agency Owner</CardTitle>
                  <CardDescription>Add a new agency owner account</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <CreateAgencyOwnerForm />
            </CardContent>
          </Card>
        )}

        {isAgencyOwner && (
          <Card>
            <CardHeader>
              <div className="flex items-center gap-2 mb-2">
                <div className="w-10 h-10 rounded-lg bg-amber-100 dark:bg-amber-900 flex items-center justify-center">
                  <Users className="h-5 w-5 text-amber-600 dark:text-amber-400" />
                </div>
                <div>
                  <CardTitle>Create Field Staff</CardTitle>
                  <CardDescription>Add a new field staff member</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <CreateFieldStaffForm />
            </CardContent>
          </Card>
        )}

        <Card className="border-2 border-slate-200 dark:border-slate-700">
          <CardHeader>
            <CardTitle>Instructions</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4 text-sm text-muted-foreground">
              {isAppDeveloper && (
                <div>
                  <h4 className="font-semibold text-foreground mb-2">Creating Agency Owners:</h4>
                  <ol className="list-decimal list-inside space-y-1">
                    <li>Ask the agency owner to login with Internet Identity</li>
                    <li>Copy their Principal ID from their profile</li>
                    <li>Enter the Principal ID and their name in the form</li>
                    <li>Share the login credentials with them</li>
                  </ol>
                </div>
              )}
              {isAgencyOwner && (
                <div>
                  <h4 className="font-semibold text-foreground mb-2">Creating Field Staff:</h4>
                  <ol className="list-decimal list-inside space-y-1">
                    <li>Ask the field staff to login with Internet Identity</li>
                    <li>Copy their Principal ID from their profile</li>
                    <li>Enter the Principal ID and their name in the form</li>
                    <li>They can now mark collections for your agency</li>
                  </ol>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
