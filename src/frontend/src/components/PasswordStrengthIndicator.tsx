import { validatePassword, type PasswordValidationResult } from '@/utils/passwordValidation';
import { Check, X } from 'lucide-react';

interface PasswordStrengthIndicatorProps {
  password: string;
  showRequirements?: boolean;
}

export default function PasswordStrengthIndicator({
  password,
  showRequirements = true,
}: PasswordStrengthIndicatorProps) {
  const validation: PasswordValidationResult = validatePassword(password);

  if (!password) {
    return null;
  }

  const strengthColors = {
    weak: 'bg-red-500',
    medium: 'bg-amber-500',
    strong: 'bg-emerald-500',
  };

  const strengthTextColors = {
    weak: 'text-red-600 dark:text-red-400',
    medium: 'text-amber-600 dark:text-amber-400',
    strong: 'text-emerald-600 dark:text-emerald-400',
  };

  const strengthWidth = {
    weak: 'w-1/3',
    medium: 'w-2/3',
    strong: 'w-full',
  };

  return (
    <div className="space-y-2">
      <div className="flex items-center gap-2">
        <div className="flex-1 h-2 bg-muted rounded-full overflow-hidden">
          <div
            className={`h-full transition-all duration-300 ${strengthColors[validation.strength]} ${strengthWidth[validation.strength]}`}
          />
        </div>
        <span className={`text-xs font-medium capitalize ${strengthTextColors[validation.strength]}`}>
          {validation.strength}
        </span>
      </div>

      {showRequirements && (
        <ul className="space-y-1">
          {validation.requirements.map((req, index) => (
            <li key={index} className="flex items-center gap-2 text-xs">
              {req.met ? (
                <Check className="h-3 w-3 text-emerald-600 dark:text-emerald-400" />
              ) : (
                <X className="h-3 w-3 text-muted-foreground" />
              )}
              <span className={req.met ? 'text-emerald-600 dark:text-emerald-400' : 'text-muted-foreground'}>
                {req.label}
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
