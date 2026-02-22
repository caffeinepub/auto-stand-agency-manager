export interface PasswordRequirement {
  label: string;
  met: boolean;
}

export interface PasswordValidationResult {
  isValid: boolean;
  requirements: PasswordRequirement[];
  strength: 'weak' | 'medium' | 'strong';
}

export function validatePassword(password: string): PasswordValidationResult {
  const requirements: PasswordRequirement[] = [
    {
      label: 'At least 8 characters',
      met: password.length >= 8,
    },
    {
      label: 'One uppercase letter',
      met: /[A-Z]/.test(password),
    },
    {
      label: 'One lowercase letter',
      met: /[a-z]/.test(password),
    },
    {
      label: 'One number',
      met: /[0-9]/.test(password),
    },
    {
      label: 'One special character',
      met: /[^A-Za-z0-9]/.test(password),
    },
  ];

  const metCount = requirements.filter((r) => r.met).length;
  const isValid = metCount === requirements.length;

  let strength: 'weak' | 'medium' | 'strong' = 'weak';
  if (metCount >= 5) {
    strength = 'strong';
  } else if (metCount >= 3) {
    strength = 'medium';
  }

  return {
    isValid,
    requirements,
    strength,
  };
}

export function getPasswordErrorMessage(password: string): string | null {
  const validation = validatePassword(password);
  
  if (validation.isValid) {
    return null;
  }

  const unmetRequirements = validation.requirements
    .filter((r) => !r.met)
    .map((r) => r.label);

  return `Password must include: ${unmetRequirements.join(', ')}`;
}
