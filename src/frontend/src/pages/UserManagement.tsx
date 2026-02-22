import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Loader2, Users, UserPlus, AlertCircle } from 'lucide-react';
import { useGetCallerUserProfile } from '@/hooks/useQueries';
import CreateAgencyOwnerForm from '@/components/CreateAgencyOwnerForm';
import CreateFieldStaffForm from '@/components/CreateFieldStaffForm';

export default function UserManagement() {
  const { data: userProfile, isLoading: profileLoading } = useGetCallerUserProfile();

  if (profileLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  const isManager = userProfile?.isManager || userProfile?.role === 'Manager';
  const isAgencyOwner = userProfile?.role === 'AgencyOwner';

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto py-8 px-4">
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-12 h-12 rounded-lg bg-emerald-100 dark:bg-emerald-900 flex items-center justify-center">
              <Users className="h-6 w-6 text-emerald-600 dark:text-emerald-400" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-foreground">User Management</h1>
              <p className="text-muted-foreground">Create and manage user accounts</p>
            </div>
          </div>
        </div>

        {isManager && (
          <Card>
            <CardHeader>
              <div className="flex items-center gap-2">
                <UserPlus className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
                <CardTitle>Create Agency Owner</CardTitle>
              </div>
              <CardDescription>
                Create a new agency owner account with full agency management capabilities
              </CardDescription>
            </CardHeader>
            <CardContent>
              <CreateAgencyOwnerForm />
            </CardContent>
          </Card>
        )}

        {isAgencyOwner && (
          <Card>
            <CardHeader>
              <div className="flex items-center gap-2">
                <UserPlus className="h-5 w-5 text-amber-600 dark:text-amber-400" />
                <CardTitle>Create Field Staff</CardTitle>
              </div>
              <CardDescription>
                Create a new field staff account for collection tracking
              </CardDescription>
            </CardHeader>
            <CardContent>
              <CreateFieldStaffForm />
            </CardContent>
          </Card>
        )}

        {!isManager && !isAgencyOwner && (
          <Alert>
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>
              You do not have permission to create user accounts. Only Managers and Agency Owners can create users.
            </AlertDescription>
          </Alert>
        )}
      </div>
    </div>
  );
}
