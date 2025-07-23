import { useState } from 'react';
import { ValidationError } from 'yup';
import { IUseAuthSchema } from '../interfaces/auth.interface';

interface ValidationErrorMessage {
  message: string;
  strength?: string;
}

const useAuthSchema = ({ schema, userInfo }: IUseAuthSchema): [() => Promise<boolean>, Record<string, ValidationErrorMessage>] => {
  const [validationErrors, setValidationErrors] = useState<Record<string, ValidationErrorMessage>>({});

  async function schemaValidation(): Promise<boolean> {
    try {
      await schema.validate(userInfo, { abortEarly: false });
      setValidationErrors({});
      return true;
    } catch (err) {
      const errors: Record<string, ValidationErrorMessage> = {};
      if (err instanceof ValidationError && err.inner) {
        err.inner.forEach((error: ValidationError) => {
          if (error.path && error.message) {
            errors[error.path] = {
              message: error.message,
              ...(error.path === 'password' && (error as any).strength ? { strength: (error as any).strength } : {}),
            };
          }
        });
      }
      setValidationErrors(errors);
      return false;
    }
  }

  return [schemaValidation, validationErrors];
};

export { useAuthSchema };