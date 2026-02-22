import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { Car, Shield, Users, Loader2 } from 'lucide-react';
import { useInternetIdentity } from '../hooks/useInternetIdentity';
import { toast } from 'sonner';

export default function LoginPage() {
  const { login, loginStatus } = useInternetIdentity();
  const [rememberMe, setRememberMe] = useState(false);

  const isLoggingIn = loginStatus === 'logging-in';

  const handleLogin = async () => {
    try {
      await login();
    } catch (error: any) {
      console.error('Login error:', error);
      toast.error(error.message || 'Failed to log in');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-emerald-50 to-slate-100 dark:from-slate-900 dark:to-slate-800 p-4">
      <div className="w-full max-w-5xl">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-2xl bg-gradient-to-br from-emerald-500 to-emerald-700 mb-4 shadow-lg">
            <Car className="h-10 w-10 text-white" />
          </div>
          <h1 className="text-4xl font-bold text-foreground mb-2">Auto Stand Agency Manager</h1>
          <p className="text-lg text-muted-foreground">Professional Collection Tracking System</p>
        </div>

        <div className="grid md:grid-cols-3 gap-6 mb-8">
          <Card className="border-2 border-emerald-200 dark:border-emerald-800">
            <CardHeader>
              <div className="w-12 h-12 rounded-lg bg-emerald-100 dark:bg-emerald-900 flex items-center justify-center mb-2">
                <Shield className="h-6 w-6 text-emerald-600 dark:text-emerald-400" />
              </div>
              <CardTitle className="text-emerald-700 dark:text-emerald-400">App Developer</CardTitle>
              <CardDescription>Full system control and agency management</CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="text-sm text-muted-foreground space-y-1">
                <li>• Create agency owners</li>
                <li>• Manage all autos</li>
                <li>• View all reports</li>
                <li>• System administration</li>
              </ul>
            </CardContent>
          </Card>

          <Card className="border-2 border-amber-200 dark:border-amber-800">
            <CardHeader>
              <div className="w-12 h-12 rounded-lg bg-amber-100 dark:bg-amber-900 flex items-center justify-center mb-2">
                <Users className="h-6 w-6 text-amber-600 dark:text-amber-400" />
              </div>
              <CardTitle className="text-amber-700 dark:text-amber-400">Agency Owner</CardTitle>
              <CardDescription>Manage your agency and field staff</CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="text-sm text-muted-foreground space-y-1">
                <li>• Create field staff</li>
                <li>• Manage your autos</li>
                <li>• View agency reports</li>
                <li>• Purchase credits</li>
              </ul>
            </CardContent>
          </Card>

          <Card className="border-2 border-slate-200 dark:border-slate-700">
            <CardHeader>
              <div className="w-12 h-12 rounded-lg bg-slate-100 dark:bg-slate-800 flex items-center justify-center mb-2">
                <Car className="h-6 w-6 text-slate-600 dark:text-slate-400" />
              </div>
              <CardTitle className="text-slate-700 dark:text-slate-400">Field Staff</CardTitle>
              <CardDescription>Track collections in the field</CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="text-sm text-muted-foreground space-y-1">
                <li>• Mark collections</li>
                <li>• Real-time sync</li>
                <li>• View auto status</li>
                <li>• Record amounts</li>
              </ul>
            </CardContent>
          </Card>
        </div>

        <Card className="max-w-md mx-auto">
          <CardHeader className="text-center">
            <CardTitle>Login to Continue</CardTitle>
            <CardDescription>Authenticate with Internet Identity</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center space-x-2">
              <Checkbox
                id="rememberMe"
                checked={rememberMe}
                onCheckedChange={(checked) => setRememberMe(checked === true)}
                disabled={isLoggingIn}
              />
              <Label
                htmlFor="rememberMe"
                className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 cursor-pointer"
              >
                Remember me (stay logged in for 7 days)
              </Label>
            </div>

            <Button onClick={handleLogin} className="w-full" disabled={isLoggingIn}>
              {isLoggingIn ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Logging in...
                </>
              ) : (
                'Login with Internet Identity'
              )}
            </Button>
            <p className="text-xs text-muted-foreground text-center">
              Secure authentication powered by Internet Identity
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
