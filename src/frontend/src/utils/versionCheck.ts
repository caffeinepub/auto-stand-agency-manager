/**
 * Version Check Utility
 * Helps detect when a new version is deployed and prompts users to refresh
 */

const CURRENT_VERSION = '5.0';
const VERSION_CHECK_INTERVAL = 5 * 60 * 1000; // 5 minutes

export interface VersionInfo {
  version: string;
  buildTime: string;
  isLatest: boolean;
}

/**
 * Get current version information from the HTML meta tags
 */
export function getCurrentVersion(): VersionInfo {
  const metaVersion = document.querySelector('meta[name="app-version"]')?.getAttribute('content') || CURRENT_VERSION;
  const metaBuildTime = document.querySelector('meta[name="build-timestamp"]')?.getAttribute('content') || new Date().toISOString();
  
  return {
    version: metaVersion,
    buildTime: metaBuildTime,
    isLatest: metaVersion === CURRENT_VERSION,
  };
}

/**
 * Check if a new version is available by fetching the index.html
 * and comparing version meta tags
 */
export async function checkForNewVersion(): Promise<boolean> {
  try {
    // Fetch index.html with cache-busting query parameter
    const response = await fetch(`/?v=${Date.now()}`, {
      method: 'GET',
      cache: 'no-cache',
      headers: {
        'Cache-Control': 'no-cache, no-store, must-revalidate',
        'Pragma': 'no-cache',
      },
    });
    
    if (!response.ok) {
      console.warn('Version check failed: HTTP', response.status);
      return false;
    }
    
    const html = await response.text();
    
    // Extract version from HTML
    const versionMatch = html.match(/name="app-version"\s+content="([^"]+)"/);
    const buildTimeMatch = html.match(/name="build-timestamp"\s+content="([^"]+)"/);
    
    if (versionMatch) {
      const latestVersion = versionMatch[1];
      const latestBuildTime = buildTimeMatch?.[1] || '';
      const currentInfo = getCurrentVersion();
      
      console.log('🔍 Version Check:', {
        current: currentInfo.version,
        latest: latestVersion,
        currentBuildTime: currentInfo.buildTime,
        latestBuildTime,
      });
      
      // Check if version or build time has changed
      const hasNewVersion = latestVersion !== currentInfo.version;
      const hasNewBuild = latestBuildTime !== currentInfo.buildTime && latestBuildTime !== 'BUILD_TIMESTAMP_PLACEHOLDER';
      
      return hasNewVersion || hasNewBuild;
    }
    
    return false;
  } catch (error) {
    console.error('Version check error:', error);
    return false;
  }
}

/**
 * Start periodic version checking
 * Returns a cleanup function to stop checking
 */
export function startVersionChecking(onNewVersion: () => void): () => void {
  console.log('🔄 Starting version check service...');
  
  const checkVersion = async () => {
    const hasNewVersion = await checkForNewVersion();
    if (hasNewVersion) {
      console.log('🎉 New version detected!');
      onNewVersion();
    }
  };
  
  // Check immediately
  checkVersion();
  
  // Then check periodically
  const intervalId = setInterval(checkVersion, VERSION_CHECK_INTERVAL);
  
  // Return cleanup function
  return () => {
    console.log('🛑 Stopping version check service');
    clearInterval(intervalId);
  };
}

/**
 * Force reload the application, bypassing cache
 */
export function forceReload(): void {
  console.log('🔄 Force reloading application...');
  
  // Clear service worker cache if available
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.getRegistrations().then(registrations => {
      registrations.forEach(registration => registration.unregister());
    });
  }
  
  // Clear browser cache for this page
  if ('caches' in window) {
    caches.keys().then(names => {
      names.forEach(name => caches.delete(name));
    });
  }
  
  // Hard reload with cache bypass
  window.location.reload();
}

/**
 * Get cache status information for debugging
 */
export function getCacheStatus(): Record<string, string> {
  const navigation = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming;
  
  return {
    navigationType: navigation?.type || 'unknown',
    cacheControl: document.querySelector('meta[http-equiv="Cache-Control"]')?.getAttribute('content') || 'not set',
    pragma: document.querySelector('meta[http-equiv="Pragma"]')?.getAttribute('content') || 'not set',
    expires: document.querySelector('meta[http-equiv="Expires"]')?.getAttribute('content') || 'not set',
  };
}
