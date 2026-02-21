import { useEffect, useState } from 'react';
import { useInternetIdentity } from './hooks/useInternetIdentity';
import { useGetCallerUserProfile } from './hooks/useQueries';
import { UserProfile } from './backend';
import Header from './components/Header';
import Footer from './components/Footer';
import LoginPage from './pages/LoginPage';
import ProfileSetup from './pages/ProfileSetup';
import AppDeveloperDashboard from './pages/AppDeveloperDashboard';
import AgencyOwnerDashboard from './pages/AgencyOwnerDashboard';
import FieldStaffDashboard from './pages/FieldStaffDashboard';
import UserManagement from './pages/UserManagement';
import AutoManagement from './pages/AutoManagement';
import CollectionTracking from './pages/CollectionTracking';
import Reports from './pages/Reports';
import VersionNotification from './components/VersionNotification';
import { Toaster } from '@/components/ui/sonner';

type Page = 
  | 'dashboard' 
  | 'user-management' 
  | 'auto-management' 
  | 'collection-tracking' 
  | 'reports';

export default function App() {
  const { identity, isInitializing } = useInternetIdentity();
  const { data: userProfile, isLoading: profileLoading, isFetched } = useGetCallerUserProfile();
  const [currentPage, setCurrentPage] = useState<Page>('dashboard');

  const isAuthenticated = !!identity;

  // Reset to dashboard when logging out
  useEffect(() => {
    if (!isAuthenticated) {
      setCurrentPage('dashboard');
    }
  }, [isAuthenticated]);

  // Show loading state while initializing
  if (isInitializing || (isAuthenticated && profileLoading && !isFetched)) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  // Show login page if not authenticated
  if (!isAuthenticated) {
    return (
      <>
        <LoginPage />
        <Toaster />
        <VersionNotification />
      </>
    );
  }

  // Show profile setup if authenticated but no profile (skip for Manager role)
  const showProfileSetup = isAuthenticated && !profileLoading && isFetched && userProfile === null;
  
  if (showProfileSetup) {
    return (
      <>
        <ProfileSetup />
        <Toaster />
        <VersionNotification />
      </>
    );
  }

  // Main application with role-based routing
  const renderPage = () => {
    if (!userProfile) return null;

    const role = userProfile.role;

    switch (currentPage) {
      case 'dashboard':
        if (role === 'Manager' || role === 'AppDeveloper') return <AppDeveloperDashboard />;
        if (role === 'AgencyOwner') return <AgencyOwnerDashboard />;
        if (role === 'FieldStaff') return <FieldStaffDashboard />;
        return null;

      case 'user-management':
        if (role === 'Manager' || role === 'AppDeveloper' || role === 'AgencyOwner') {
          return <UserManagement />;
        }
        return null;

      case 'auto-management':
        if (role === 'Manager' || role === 'AppDeveloper' || role === 'AgencyOwner') {
          return <AutoManagement />;
        }
        return null;

      case 'collection-tracking':
        return <CollectionTracking />;

      case 'reports':
        if (role === 'Manager' || role === 'AppDeveloper' || role === 'AgencyOwner') {
          return <Reports />;
        }
        return null;

      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Header 
        userProfile={userProfile as UserProfile} 
        currentPage={currentPage}
        onNavigate={setCurrentPage}
      />
      <main className="flex-1">
        {renderPage()}
      </main>
      <Footer />
      <Toaster />
      <VersionNotification />
    </div>
  );
}
