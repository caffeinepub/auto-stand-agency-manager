import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Loader2, CheckCircle2 } from 'lucide-react';
import { Principal } from '@dfinity/principal';
import { useCreateFieldStaff } from '@/hooks/useQueries';
import { validatePassword } from '@/utils/passwordValidation';
import PasswordStrengthIndicator from '@/components/PasswordStrengthIndicator';
import { toast } from 'sonner';

export default function CreateFieldStaffForm() {
  const [name, setName] = useState('');
  const [principalText, setPrincipalText] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const createFieldStaffMutation = useCreateFieldStaff();

  const passwordValidation = validatePassword(password);
  const passwordsMatch = password === confirmPassword && confirmPassword !== '';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!name.trim()) {
      toast.error('Please enter a name');
      return;
    }

    let principal: Principal;
    try {
      principal = Principal.fromText(principalText.trim());
    } catch (error) {
      toast.error('Invalid principal ID format');
      return;
    }

    if (!passwordValidation.isValid) {
      toast.error('Password does not meet requirements');
      return;
    }

    if (!passwordsMatch) {
      toast.error('Passwords do not match');
      return;
    }

    try {
      await createFieldStaffMutation.mutateAsync({
        fieldStaffPrincipal: principal,
        name: name.trim(),
        initialPassword: password,
      });
      toast.success(`Field staff account created for ${name}`);
      setName('');
      setPrincipalText('');
      setPassword('');
      setConfirmPassword('');
    } catch (error: any) {
      console.error('Create field staff error:', error);
      let errorMessage = 'Failed to create field staff';

      if (error.message) {
        if (error.message.includes('Unauthorized')) {
          errorMessage = 'You do not have permission to create field staff';
        } else if (error.message.includes('Only Agency Owners')) {
          errorMessage = 'Only Agency Owners can create field staff';
        } else if (error.message.includes('already has a profile')) {
          errorMessage = 'This user already has an account';
        } else if (error.message.includes('Password must be')) {
          errorMessage = error.message;
        } else {
          errorMessage = error.message;
        }
      }

      toast.error(errorMessage);
    }
  };

  return (
    <div className="space-y-4">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="name">Full Name</Label>
          <Input
            id="name"
            type="text"
            placeholder="Enter field staff's full name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            disabled={createFieldStaffMutation.isPending}
            required
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="principal">Principal ID</Label>
          <Input
            id="principal"
            type="text"
            placeholder="Enter user's principal ID"
            value={principalText}
            onChange={(e) => setPrincipalText(e.target.value)}
            disabled={createFieldStaffMutation.isPending}
            required
          />
          <p className="text-xs text-muted-foreground">
            The user's Internet Identity principal ID
          </p>
        </div>

        <div className="space-y-2">
          <Label htmlFor="password">Initial Password</Label>
          <Input
            id="password"
            type="password"
            placeholder="Enter initial password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            disabled={createFieldStaffMutation.isPending}
            required
          />
          {password && <PasswordStrengthIndicator password={password} />}
        </div>

        <div className="space-y-2">
          <Label htmlFor="confirmPassword">Confirm Password</Label>
          <Input
            id="confirmPassword"
            type="password"
            placeholder="Re-enter password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            disabled={createFieldStaffMutation.isPending}
            required
          />
          {confirmPassword && (
            <div className="flex items-center gap-2 text-sm">
              {passwordsMatch ? (
                <>
                  <CheckCircle2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                  <span className="text-emerald-600 dark:text-emerald-400">
                    Passwords match
                  </span>
                </>
              ) : (
                <span className="text-destructive">Passwords do not match</span>
              )}
            </div>
          )}
        </div>

        {createFieldStaffMutation.isError && (
          <Alert variant="destructive">
            <AlertDescription>
              {createFieldStaffMutation.error?.message || 'Failed to create field staff'}
            </AlertDescription>
          </Alert>
        )}

        <Button
          type="submit"
          className="w-full"
          disabled={
            createFieldStaffMutation.isPending ||
            !passwordValidation.isValid ||
            !passwordsMatch
          }
        >
          {createFieldStaffMutation.isPending ? (
            <>
              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              Creating...
            </>
          ) : (
            'Create Field Staff Account'
          )}
        </Button>
      </form>
    </div>
  );
}
