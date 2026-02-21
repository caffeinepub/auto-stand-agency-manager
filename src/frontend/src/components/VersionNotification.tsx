import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { RefreshCw, X } from 'lucide-react';
import { startVersionChecking, forceReload } from '@/utils/versionCheck';

export default function VersionNotification() {
  const [showNotification, setShowNotification] = useState(false);
  const [isDismissed, setIsDismissed] = useState(false);

  useEffect(() => {
    // Start version checking
    const cleanup = startVersionChecking(() => {
      if (!isDismissed) {
        setShowNotification(true);
      }
    });

    return cleanup;
  }, [isDismissed]);

  const handleReload = () => {
    forceReload();
  };

  const handleDismiss = () => {
    setShowNotification(false);
    setIsDismissed(true);
  };

  if (!showNotification) {
    return null;
  }

  return (
    <div className="fixed bottom-4 right-4 z-50 max-w-md animate-in slide-in-from-bottom-5">
      <Alert className="border-emerald-500 bg-emerald-50 dark:bg-emerald-950 shadow-lg">
        <RefreshCw className="h-4 w-4 text-emerald-600" />
        <AlertDescription className="text-emerald-800 dark:text-emerald-200">
          <div className="flex items-start justify-between gap-2">
            <div className="flex-1">
              <strong className="block mb-1">New Version Available!</strong>
              <p className="text-sm mb-3">
                A new version of the application has been deployed. Please refresh to get the latest updates.
              </p>
              <div className="flex gap-2">
                <Button
                  size="sm"
                  onClick={handleReload}
                  className="bg-emerald-600 hover:bg-emerald-700 text-white"
                >
                  <RefreshCw className="h-3 w-3 mr-1" />
                  Refresh Now
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={handleDismiss}
                  className="border-emerald-600 text-emerald-700 hover:bg-emerald-100"
                >
                  Later
                </Button>
              </div>
            </div>
            <button
              onClick={handleDismiss}
              className="text-emerald-600 hover:text-emerald-800 transition-colors"
              aria-label="Dismiss"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </AlertDescription>
      </Alert>
    </div>
  );
}
