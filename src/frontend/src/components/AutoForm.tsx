import { useState, useEffect } from 'react';
import { useAddAuto, useEditAuto } from '../hooks/useQueries';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Loader2, AlertCircle } from 'lucide-react';
import { toast } from 'sonner';
import type { Auto } from '../backend';

interface AutoFormProps {
  auto?: Auto;
  onSuccess?: () => void;
}

export default function AutoForm({ auto, onSuccess }: AutoFormProps) {
  const [code, setCode] = useState(auto?.code || '');
  const [driverName, setDriverName] = useState(auto?.driverName || '');
  const [autoNumber, setAutoNumber] = useState(auto?.autoNumber || '');
  const [codeError, setCodeError] = useState('');
  
  const addAuto = useAddAuto();
  const editAuto = useEditAuto();

  const isEditing = !!auto;
  const mutation = isEditing ? editAuto : addAuto;

  useEffect(() => {
    if (auto) {
      setCode(auto.code);
      setDriverName(auto.driverName);
      setAutoNumber(auto.autoNumber);
    }
  }, [auto]);

  const validateCode = (value: string): boolean => {
    if (!value.trim()) {
      setCodeError('Auto code is required');
      return false;
    }
    const codePattern = /^[A-Z]-\d+$/;
    if (!codePattern.test(value.trim())) {
      setCodeError('Code must be in format: K-123 (letter-number)');
      return false;
    }
    setCodeError('');
    return true;
  };

  const handleCodeChange = (value: string) => {
    const upperValue = value.toUpperCase();
    setCode(upperValue);
    if (upperValue.trim() && !isEditing) {
      validateCode(upperValue);
    } else if (!upperValue.trim()) {
      setCodeError('');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!code.trim() || !driverName.trim() || !autoNumber.trim()) {
      toast.error('Please fill in all fields');
      return;
    }

    if (!isEditing && !validateCode(code)) {
      return;
    }

    try {
      await mutation.mutateAsync({
        code: code.trim(),
        driverName: driverName.trim(),
        autoNumber: autoNumber.trim(),
      });
      
      toast.success(isEditing ? 'Auto updated successfully!' : 'Auto added successfully!');
      
      if (!isEditing) {
        setCode('');
        setDriverName('');
        setAutoNumber('');
        setCodeError('');
      }
      
      // Call onSuccess callback after successful mutation
      if (onSuccess) {
        onSuccess();
      }
    } catch (error: any) {
      console.error('Auto form error:', error);
      let errorMessage = `Failed to ${isEditing ? 'update' : 'add'} auto`;
      
      if (error.message) {
        if (error.message.includes('Unauthorized')) {
          errorMessage = 'You do not have permission to manage autos';
        } else if (error.message.includes('already exists')) {
          errorMessage = 'An auto with this code already exists';
        } else if (error.message.includes('not found')) {
          errorMessage = 'Auto not found';
        } else {
          errorMessage = error.message;
        }
      }
      
      toast.error(errorMessage);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="code">Auto Code</Label>
        <Input
          id="code"
          type="text"
          placeholder="e.g., K-123"
          value={code}
          onChange={(e) => handleCodeChange(e.target.value)}
          disabled={mutation.isPending || isEditing}
          className={codeError ? 'border-destructive' : ''}
        />
        {codeError && (
          <div className="flex items-center gap-1 text-xs text-destructive">
            <AlertCircle className="h-3 w-3" />
            <span>{codeError}</span>
          </div>
        )}
        <p className="text-xs text-muted-foreground">Format: K-123 (letter-number)</p>
      </div>
      <div className="space-y-2">
        <Label htmlFor="driverName">Driver Name</Label>
        <Input
          id="driverName"
          type="text"
          placeholder="Enter driver's name"
          value={driverName}
          onChange={(e) => setDriverName(e.target.value)}
          disabled={mutation.isPending}
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="autoNumber">Auto Number</Label>
        <Input
          id="autoNumber"
          type="text"
          placeholder="Enter auto registration number"
          value={autoNumber}
          onChange={(e) => setAutoNumber(e.target.value)}
          disabled={mutation.isPending}
        />
      </div>
      <Button 
        type="submit" 
        className="w-full" 
        disabled={mutation.isPending || (!isEditing && !!codeError)}
      >
        {mutation.isPending ? (
          <>
            <Loader2 className="h-4 w-4 mr-2 animate-spin" />
            {isEditing ? 'Updating...' : 'Adding...'}
          </>
        ) : (
          isEditing ? 'Update Auto' : 'Add Auto'
        )}
      </Button>
    </form>
  );
}
