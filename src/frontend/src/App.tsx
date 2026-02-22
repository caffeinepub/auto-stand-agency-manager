import { useEffect } from 'react';
import { RouterProvider, createRouter, createRoute, createRootRoute, Outlet } from '@tanstack/react-router';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { InternetIdentityProvider, useInternetIdentity } from './hooks/useInternetIdentity';
import { useGetCallerUserProfile } from './hooks/useQueries';
import { Toaster } from '@/components/ui/sonner';
import { ThemeProvider } from 'next-themes';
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
import ChangePasswordPage from './pages/ChangePasswordPage';
import VersionNotification from './components/VersionNotification';
import SessionTimeoutWarning from './components/SessionTimeoutWarning';
import { useSessionTimeout } from './hooks/useSessionTimeout';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 5,
      refetchOnWindowFocus: false,
    },
  },
});

function Layout() {
  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}

function AuthenticatedApp() {
  const { identity } = useInternetIdentity();
  const { data: userProfile, isLoading: profileLoading, isFetched } = useGetCallerUserProfile();
  const { showWarning, timeRemaining, extendSession } = useSessionTimeout();

  const isAuthenticated = !!identity;

  if (!isAuthenticated) {
    return <LoginPage />;
  }

  if (profileLoading || !isFetched) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  const showProfileSetup = isAuthenticated && !profileLoading && isFetched && userProfile === null;

  if (showProfileSetup) {
    return <ProfileSetup />;
  }

  return (
    <>
      <Layout />
      <SessionTimeoutWarning
        open={showWarning}
        timeRemaining={timeRemaining}
        onExtend={extendSession}
      />
    </>
  );
}

function DashboardRouter() {
  const { data: userProfile } = useGetCallerUserProfile();
  const role = userProfile?.role;
  const isManager = userProfile?.isManager || role === 'Manager';

  if (isManager) {
    return <AppDeveloperDashboard />;
  } else if (role === 'AgencyOwner') {
    return <AgencyOwnerDashboard />;
  } else {
    return <FieldStaffDashboard />;
  }
}

const rootRoute = createRootRoute({
  component: AuthenticatedApp,
});

const indexRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/',
  component: DashboardRouter,
});

const userManagementRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/users',
  component: UserManagement,
});

const autoManagementRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/autos',
  component: AutoManagement,
});

const collectionTrackingRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/collections',
  component: CollectionTracking,
});

const reportsRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/reports',
  component: Reports,
});

const changePasswordRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/change-password',
  component: ChangePasswordPage,
});

const routeTree = rootRoute.addChildren([
  indexRoute,
  userManagementRoute,
  autoManagementRoute,
  collectionTrackingRoute,
  reportsRoute,
  changePasswordRoute,
]);

const router = createRouter({ routeTree });

declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router;
  }
}

export default function App() {
  return (
    <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
      <QueryClientProvider client={queryClient}>
        <InternetIdentityProvider>
          <RouterProvider router={router} />
          <Toaster />
          <VersionNotification />
        </InternetIdentityProvider>
      </QueryClientProvider>
    </ThemeProvider>
  );
}
