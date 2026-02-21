import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Loader2, AlertCircle, AlertTriangle } from 'lucide-react';
import { toast } from 'sonner';

export default function CreateAgencyOwnerForm() {
  const [name, setName] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isCreating, setIsCreating] = useState(false);

  const validateUsername = (value: string): string | null => {
    if (value.length < 3) return 'Username must be at least 3 characters';
    if (!/^[a-zA-Z0-9_]+$/.test(value)) return 'Username can only contain letters, numbers, and underscores';
    return null;
  };

  const validatePassword = (value: string): string | null => {
    if (value.length < 8) return 'Password must be at least 8 characters';
    return null;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!name.trim()) {
      toast.error('Please enter a name');
      return;
    }

    const usernameError = validateUsername(username);
    if (usernameError) {
      toast.error(usernameError);
      return;
    }

    const passwordError = validatePassword(password);
    if (passwordError) {
      toast.error(passwordError);
      return;
    }

    if (password !== confirmPassword) {
      toast.error('Passwords do not match');
      return;
    }

    setIsCreating(true);

    try {
      // TODO: Once backend is updated, call:
      // await actor.createAgencyOwner(username, password, name);
      
      toast.error('Backend not yet updated to support username/password authentication. Please contact the development team.');
      
      // Simulated success for UI testing:
      // toast.success(`Agency owner account created!\nUsername: ${username}\nPassword: ${password}`);
      // setName('');
      // setUsername('');
      // setPassword('');
      // setConfirmPassword('');
    } catch (error: any) {
      console.error('Create agency owner error:', error);
      let errorMessage = 'Failed to create agency owner';
      
      if (error.message) {
        if (error.message.includes('Unauthorized')) {
          errorMessage = 'You do not have permission to create agency owners';
        } else if (error.message.includes('already exists')) {
          errorMessage = 'This username already exists';
        } else {
          errorMessage = error.message;
        }
      }
      
      toast.error(errorMessage);
    } finally {
      setIsCreating(false);
    }
  };

  return (
    <div className="space-y-4">
      <Alert className="border-red-500 bg-red-50 dark:bg-red-950">
        <AlertTriangle className="h-4 w-4 text-red-600" />
        <AlertDescription className="text-red-800 dark:text-red-200 text-sm">
          <strong>Backend Update Required:</strong> The backend needs to be updated to support username/password authentication. 
          This form is ready but cannot create accounts until the backend implements the required functionality.
        </AlertDescription>
      </Alert>

      <Alert className="border-emerald-500 bg-emerald-50 dark:bg-emerald-950">
        <AlertCircle className="h-4 w-4 text-emerald-600" />
        <AlertDescription className="text-emerald-800 dark:text-emerald-200 text-sm">
          <strong>How it will work:</strong> As an App Developer, you will manually create agency owner accounts by providing a unique username and password. 
          The agency owner can then use these credentials to log in and manage their agency.
        </AlertDescription>
      </Alert>
      
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="name">Full Name</Label>
          <Input
            id="name"
            type="text"
            placeholder="Enter agency owner's full name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            disabled={isCreating}
            required
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="username">Username</Label>
          <Input
            id="username"
            type="text"
            placeholder="Enter unique username (min 3 characters)"
            value={username}
            onChange={(e) => setUsername(e.target.value.toLowerCase())}
            disabled={isCreating}
            required
          />
          <p className="text-xs text-muted-foreground">
            Letters, numbers, and underscores only. Minimum 3 characters.
          </p>
        </div>

        <div className="space-y-2">
          <Label htmlFor="password">Password</Label>
          <Input
            id="password"
            type="password"
            placeholder="Enter password (min 8 characters)"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            disabled={isCreating}
            required
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="confirmPassword">Confirm Password</Label>
          <Input
            id="confirmPassword"
            type="password"
            placeholder="Re-enter password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            disabled={isCreating}
            required
          />
        </div>

        <Button 
          type="submit" 
          className="w-full" 
          disabled={isCreating}
        >
          {isCreating ? (
            <>
              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              Creating...
            </>
          ) : (
            'Create Agency Owner Account'
          )}
        </Button>
      </form>
    </div>
  );
}
