import { ChangeEvent, FC, FormEvent, ReactElement, useState } from 'react';
import { FaEye, FaEyeSlash, FaCheckCircle, FaTimesCircle } from 'react-icons/fa';
import { NavigateFunction, useNavigate } from 'react-router-dom';
import Alert from 'src/shared/alert/Alert';
import Button from 'src/shared/button/Button';
import TextInput from 'src/shared/inputs/TextInput';
import { PASSWORD_TYPE } from 'src/shared/utils/static-data';
import { applicationLogout, isFetchBaseQueryError, showErrorToast } from 'src/shared/utils/utils.service';
import { useAppDispatch } from 'src/store/store';
import { useChangePasswordMutation } from '../services/settings.service';

interface IPasswordItem {
  currentPassword: string;
  newPassword: string;
  confirmNewPassword: string;
  passwordType: string;
}

const ChangePassword: FC = (): ReactElement => {
  const [passwordItem, setPasswordItem] = useState<IPasswordItem>({
    currentPassword: '',
    newPassword: '',
    confirmNewPassword: '',
    passwordType: PASSWORD_TYPE.PASSWORD
  });
  const [alertMessage, setAlertMessage] = useState<string>('');
  const [validationErrors, setValidationErrors] = useState<{
    currentPassword?: string;
    newPassword?: { message: string; strength: '' | 'weak' | 'medium' | 'strong' };
    confirmNewPassword?: string;
  }>({});
  const navigate: NavigateFunction = useNavigate();
  const dispatch = useAppDispatch();
  const [changePassword, { isLoading }] = useChangePasswordMutation();

  const validatePassword = (password: string): { strength: '' | 'weak' | 'medium' | 'strong'; message: string } => {
    const hasLength = password.length >= 8;
    const hasLetters = /[a-zA-Z]/.test(password);
    const hasNumbers = /\d/.test(password);
    const hasSpecial = /[!@#$%^&*(),.?":{}|<>]/.test(password);

    const strength: '' | 'weak' | 'medium' | 'strong' =
      hasLength && hasLetters && hasNumbers && hasSpecial
        ? 'strong'
        : password.length > 4
        ? 'medium'
        : password.length > 0
        ? 'weak'
        : '';

    let message = '';
    if (!password) {
      message = 'Fjalëkalimi i ri është i detyrueshëm';
    } else if (!hasLength) {
      message = 'Të paktën 8 karaktere';
    } else if (!hasLetters) {
      message = 'Përmban shkronja';
    } else if (!hasNumbers) {
      message = 'Përmban numra';
    } else if (!hasSpecial) {
      message = 'Përmban karaktere speciale';
    }

    return { strength, message };
  };

  const validateForm = () => {
    const errors: typeof validationErrors = {};
    if (!passwordItem.currentPassword) {
      errors.currentPassword = 'Fjalëkalimi aktual është i detyrueshëm';
    }
    const passwordValidation = validatePassword(passwordItem.newPassword);
    if (passwordValidation.message) {
      errors.newPassword = passwordValidation; // Only add if there's an error message
    }
    if (passwordItem.confirmNewPassword && passwordItem.newPassword !== passwordItem.confirmNewPassword) {
      errors.confirmNewPassword = 'Fjalëkalimet nuk përputhen';
    }
    setValidationErrors(errors);
    console.log('validateForm result:', { errors, isValid: Object.keys(errors).length === 0 });
    return Object.keys(errors).length === 0;
  };

  const updatePassword = async (event: FormEvent): Promise<void> => {
    event.preventDefault();
    console.log('Form submission:', {
      ...passwordItem,
      newPasswordChars: passwordItem.newPassword.split('').map(c => c.charCodeAt(0)),
      confirmNewPasswordChars: passwordItem.confirmNewPassword.split('').map(c => c.charCodeAt(0))
    });
    const isValid = validateForm();
    console.log('Validation result:', { isValid, validationErrors });
    if (!isValid) {
      setAlertMessage('Ju lutem korrigjoni gabimet në formë');
      return;
    }
    try {
      console.log('Sending to backend:', {
        currentPassword: passwordItem.currentPassword,
        newPassword: passwordItem.newPassword
      });
      await changePassword({
        currentPassword: passwordItem.currentPassword,
        newPassword: passwordItem.newPassword
      }).unwrap();
      setAlertMessage('Fjalëkalimi u përditësua me sukses');
      // Reset form
      setPasswordItem({
        currentPassword: '',
        newPassword: '',
        confirmNewPassword: '',
        passwordType: PASSWORD_TYPE.PASSWORD
      });
      setValidationErrors({});
      setTimeout(() => {
        applicationLogout(dispatch, navigate);
      }, 3000);
    } catch (error) {
      if (isFetchBaseQueryError(error)) {
        setAlertMessage(error?.data?.message || 'Fjalëkalimi aktual është i pasaktë ose diçka shkoi keq.');
        showErrorToast(error?.data?.message || 'Diçka shkoi keq. Ju lutem provoni përsëri.');
        console.log('Backend error:', error);
      }
    }
  };

  const handleInputChange = (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>): void => {
    const { name, value } = event.target;
    if (value !== value.trim()) {
      setAlertMessage('Fjalëkalimet nuk mund të përmbajnë hapësira në fillim ose fund');
    } else if (alertMessage === 'Fjalëkalimet nuk mund të përmbajnë hapësira në fillim ose fund') {
      setAlertMessage(''); // Clear space warning if resolved
    }
    setPasswordItem({ ...passwordItem, [name]: value });
    validateForm(); // Validate immediately
  };

  const togglePasswordVisibility = () => {
    setPasswordItem({
      ...passwordItem,
      passwordType: passwordItem.passwordType === PASSWORD_TYPE.PASSWORD ? PASSWORD_TYPE.TEXT : PASSWORD_TYPE.PASSWORD
    });
  };

  // Compute passwordStrength directly from validatePassword
  const { strength: passwordStrength } = validatePassword(passwordItem.newPassword);
  const passwordColor = {
    weak: 'text-pink-400',
    medium: 'text-yellow-400',
    strong: 'text-gray-800',
    '': 'text-pink-400'
  }[passwordStrength] || 'text-pink-400';
  const strengthBarWidth = {
    weak: 'w-1/3',
    medium: 'w-2/3',
    strong: 'w-full',
    '': 'w-0'
  }[passwordStrength] || 'w-0';
  const strengthBarColor = {
    weak: 'bg-pink-400',
    medium: 'bg-yellow-400',
    strong: 'bg-gray-800',
    '': 'bg-gray-300'
  }[passwordStrength] || 'bg-gray-300';

  const passwordRequirements = [
    { test: passwordItem.newPassword.length >= 8, label: 'Të paktën 8 karaktere' },
    { test: /[a-zA-Z]/.test(passwordItem.newPassword), label: 'Përmban shkronja' },
    { test: /\d/.test(passwordItem.newPassword), label: 'Përmban numra' },
    { test: /[!@#$%^&*(),.?":{}|<>]/.test(passwordItem.newPassword), label: 'Përmban karaktere speciale' }
  ];

  const isCurrentPasswordTouched = passwordItem.currentPassword !== '';
  const isNewPasswordTouched = passwordItem.newPassword !== '';
  const isConfirmNewPasswordTouched = passwordItem.confirmNewPassword !== '';
  const isNewPasswordValid = isNewPasswordTouched && passwordStrength === 'strong';
  const isConfirmNewPasswordValid = isConfirmNewPasswordTouched && passwordItem.newPassword === passwordItem.confirmNewPassword;

  // Enhanced debug logging
  console.log({
    currentPassword: passwordItem.currentPassword,
    newPassword: passwordItem.newPassword,
    confirmNewPassword: passwordItem.confirmNewPassword,
    newPasswordChars: passwordItem.newPassword.split('').map(c => c.charCodeAt(0)),
    confirmNewPasswordChars: passwordItem.confirmNewPassword.split('').map(c => c.charCodeAt(0)),
    isCurrentPasswordTouched,
    isNewPasswordTouched,
    passwordStrength,
    isNewPasswordValid,
    isConfirmNewPasswordTouched,
    isConfirmNewPasswordValid,
    disabled: !isCurrentPasswordTouched || !isNewPasswordValid || !isConfirmNewPasswordValid,
    disabledReasons: {
      currentPasswordEmpty: !isCurrentPasswordTouched,
      newPasswordInvalid: !isNewPasswordValid,
      confirmPasswordMismatch: !isConfirmNewPasswordValid
    },
    validationErrors
  });

  return (
    <div
      style={{
        maxWidth: '28rem',
        margin: '0 auto',
        padding: '1.5rem',
        borderRadius: '0.5rem',
        boxShadow: '0 2px 12px rgba(255, 105, 180, 0.25)',
        background: '#ffffff',
      }}
    >
      {alertMessage && <Alert type={alertMessage.includes('sukses') ? 'success' : 'error'} message={alertMessage} />}
      <form onSubmit={updatePassword} style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
        <div>
          <label
            htmlFor="currentPassword"
            style={{
              display: 'block',
              fontSize: '0.875rem',
              fontWeight: '700',
              color: '#1a1a1a',
              marginBottom: '0.5rem',
              textTransform: 'uppercase',
              letterSpacing: '0.05em',
            }}
          >
            Fjalëkalimi i tanishëm
          </label>
          <TextInput
            id="currentPassword"
            name="currentPassword"
            type={passwordItem.passwordType}
            value={passwordItem.currentPassword}
            className="mb-2 mt-2 flex h-10 w-full items-center rounded border border-gray-300 pl-3 text-sm font-normal text-gray-600 focus:border focus:border-sky-500/50 focus:outline-none"
            placeholder="Shkruaj fjalëkalimin aktual"
            onChange={handleInputChange}
          />
          {isCurrentPasswordTouched && !validationErrors.currentPassword && (
            <div className="my-1 flex items-center text-sm text-gray-800">
              <FaCheckCircle className="mr-2" />
              Fjalëkalimi aktual është futur
            </div>
          )}
          {isCurrentPasswordTouched && validationErrors.currentPassword && (
            <span className="mt-1 text-sm text-pink-400">{validationErrors.currentPassword}</span>
          )}
        </div>
        <div>
          <label
            htmlFor="newPassword"
            style={{
              display: 'block',
              fontSize: '0.875rem',
              fontWeight: '700',
              color: '#1a1a1a',
              marginBottom: '0.5rem',
              textTransform: 'uppercase',
              letterSpacing: '0.05em',
            }}
          >
            Fjalëkalimi i ri
          </label>
          <div style={{ position: 'relative' }}>
            <TextInput
              id="newPassword"
              name="newPassword"
              type={passwordItem.passwordType}
              value={passwordItem.newPassword}
              className="mb-2 mt-2 flex h-10 w-full items-center rounded border border-gray-300 pl-3 text-sm font-normal text-gray-600 focus:border focus:border-sky-500/50 focus:outline-none"
              placeholder="Shkruaj fjalëkalimin e ri"
              onChange={handleInputChange}
            />
            <div
              style={{
                position: 'absolute',
                right: '0.75rem',
                top: '50%',
                transform: 'translateY(-50%)',
                cursor: 'pointer',
                color: '#ff69b4',
                transition: 'color 0.2s ease-in-out',
              }}
              onMouseEnter={(e) => (e.currentTarget.style.color = '#ff85c0')}
              onMouseLeave={(e) => (e.currentTarget.style.color = '#ff69b4')}
              onClick={togglePasswordVisibility}
            >
              {passwordItem.passwordType === PASSWORD_TYPE.PASSWORD ? (
                <FaEyeSlash style={{ width: '1.25rem', height: '1.25rem' }} />
              ) : (
                <FaEye style={{ width: '1.25rem', height: '1.25rem' }} />
              )}
            </div>
          </div>
          {isNewPasswordTouched && (
            <div className="mt-2">
              <span className={`text-sm ${passwordColor}`}>{validationErrors.newPassword?.message || ''}</span>
              <div className="mt-1 h-2 w-full rounded bg-gray-200">
                <div className={`h-full rounded ${strengthBarWidth} ${strengthBarColor}`}></div>
              </div>
              <div className="mt-2 flex flex-col text-sm">
                {passwordRequirements.map((req, index) => (
                  <div key={index} className="flex items-center">
                    {req.test ? (
                      <FaCheckCircle className="mr-2 text-gray-800" />
                    ) : (
                      <FaTimesCircle className="mr-2 text-pink-400" />
                    )}
                    <span className={req.test ? 'text-gray-800' : 'text-pink-400'}>{req.label}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
          {isNewPasswordValid && (
            <div className="my-1 flex items-center text-sm text-gray-800">
              <FaCheckCircle className="mr-2" />
              Fjalëkalimi i ri është i fortë
            </div>
          )}
        </div>
        <div>
          <label
            htmlFor="confirmNewPassword"
            style={{
              display: 'block',
              fontSize: '0.875rem',
              fontWeight: '700',
              color: '#1a1a1a',
              marginBottom: '0.5rem',
              textTransform: 'uppercase',
              letterSpacing: '0.05em',
            }}
          >
            Konfirmoni fjalëkalimin e ri
          </label>
          <TextInput
            id="confirmNewPassword"
            name="confirmNewPassword"
            type={passwordItem.passwordType}
            value={passwordItem.confirmNewPassword}
            className="mb-2 mt-2 flex h-10 w-full items-center rounded border border-gray-300 pl-3 text-sm font-normal text-gray-600 focus:border focus:border-sky-500/50 focus:outline-none"
            placeholder="Shkruaj fjalëkalimin e ri për konfirmim"
            onChange={handleInputChange}
          />
          {isConfirmNewPasswordTouched && !isConfirmNewPasswordValid && (
            <span className="mt-1 text-sm text-pink-400">{validationErrors.confirmNewPassword}</span>
          )}
          {isConfirmNewPasswordValid && (
            <div className="my-1 flex items-center text-sm text-gray-800">
              <FaCheckCircle className="mr-2" />
              Fjalëkalimet përputhen
            </div>
          )}
        </div>
        <div
          style={{
            display: 'flex',
            justifyContent: 'center',
            background: !isCurrentPasswordTouched || !isNewPasswordValid || !isConfirmNewPasswordValid
              ? 'rgba(255, 105, 180, 0.5)'
              : 'linear-gradient(90deg, #ff69b4, #ff85c0)',
            padding: '2px',
            borderRadius: '0.25rem',
            overflow: 'hidden',
          }}
        >
          <Button
            type="submit"
            disabled={!isCurrentPasswordTouched || !isNewPasswordValid || !isConfirmNewPasswordValid}
            className={`text-md block w-full rounded px-8 py-2 text-center font-bold text-black focus:outline-none ${
              !isCurrentPasswordTouched || !isNewPasswordValid || !isConfirmNewPasswordValid
                ? 'cursor-not-allowed bg-pink-200'
                : 'bg-pink-500 cursor-pointer'
            }`}
            label={isLoading ? 'DUKE PËRDITËSUAR FJALËKALIMIN...' : 'RUAJ NDRYSHIMET'}
          />
        </div>
        {/* Debug UI */}
        <div style={{ marginTop: '1rem', fontSize: '0.75rem', color: '#666' }}>
          <p><strong>Debug Info:</strong></p>
          <p>Current Password Touched: {isCurrentPasswordTouched.toString()}</p>
          <p>New Password Valid: {isNewPasswordValid.toString()} (Strength: {passwordStrength})</p>
          <p>Confirm Password Valid: {isConfirmNewPasswordValid.toString()}</p>
          <p>Button Disabled: {(!isCurrentPasswordTouched || !isNewPasswordValid || !isConfirmNewPasswordValid).toString()}</p>
          <p>Disabled Reasons: {JSON.stringify({
            currentPasswordEmpty: !isCurrentPasswordTouched,
            newPasswordInvalid: !isNewPasswordValid,
            confirmPasswordMismatch: !isConfirmNewPasswordValid
          })}</p>
          <p>Validation Errors: {JSON.stringify(validationErrors)}</p>
          <p>New Password Chars: {JSON.stringify(passwordItem.newPassword.split('').map(c => c.charCodeAt(0)))}</p>
          <p>Confirm Password Chars: {JSON.stringify(passwordItem.confirmNewPassword.split('').map(c => c.charCodeAt(0)))}</p>
        </div>
      </form>
    </div>
  );
};

export default ChangePassword;