import { ChangeEvent, FC, FormEvent, ReactElement, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { FaCheckCircle, FaTimesCircle } from 'react-icons/fa';
import Alert from 'src/shared/alert/Alert';
import Button from 'src/shared/button/Button';
import Header from 'src/shared/header/components/Header';
import TextInput from 'src/shared/inputs/TextInput';
import { IResponse } from 'src/shared/shared.interface';
import { useAuthSchema } from '../hooks/useAuthSchema';
import { AUTH_FETCH_STATUS, IResetPassword } from '../interfaces/auth.interface';
import { resetPasswordSchema } from '../schemes/auth.schema';
import { useResetPasswordMutation } from '../services/auth.service';

const ResetPassword: FC = (): ReactElement => {
  const [alertMessage, setAlertMessage] = useState<string>('');
  const [status, setStatus] = useState<string>(AUTH_FETCH_STATUS.IDLE);
  const [userInfo, setUserInfo] = useState<IResetPassword>({
    password: '',
    confirmPassword: ''
  });
  const [schemaValidation, validationErrors] = useAuthSchema({ schema: resetPasswordSchema, userInfo });
  const [searchParams] = useSearchParams();
  const [resetPassword, { isLoading }] = useResetPasswordMutation();

  const onResetPassword = async (event: FormEvent): Promise<void> => {
    event.preventDefault();
    try {
      const isValid: boolean = await schemaValidation();
      if (isValid) {
        const result: IResponse = await resetPassword({
          password: userInfo.password,
          confirmPassword: userInfo.confirmPassword,
          token: searchParams.get('token') ?? ''
        }).unwrap();
        setAlertMessage(result.message ?? 'Fjalëkalimi u rivendos me sukses');
        setStatus(AUTH_FETCH_STATUS.SUCCESS);
        setUserInfo({ password: '', confirmPassword: '' });
      }
    } catch (error: any) {
      setStatus(AUTH_FETCH_STATUS.ERROR);
      setAlertMessage(error?.data?.message ?? 'Diçka shkoi gabim. Ju lutem provoni përsëri.');
    }
  };

  const handleInputChange = (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>): void => {
    const { name, value } = event.target;
    setUserInfo({ ...userInfo, [name]: value });
  };

  const passwordStrength = validationErrors.password?.strength ?? '';
  const passwordColor = {
    weak: 'text-red-500',
    medium: 'text-yellow-500',
    strong: 'text-green-500',
    '': 'text-gray-500'
  }[passwordStrength] || 'text-gray-500';
  
  const strengthBarWidth = {
    weak: 'w-1/3',
    medium: 'w-2/3',
    strong: 'w-full',
    '': 'w-0'
  }[passwordStrength] || 'w-0';
  
  const strengthBarColor = {
    weak: 'bg-red-500',
    medium: 'bg-yellow-500',
    strong: 'bg-green-500',
    '': 'bg-gray-300'
  }[passwordStrength] || 'bg-gray-300';

  const passwordRequirements = [
    { test: userInfo.password.length >= 8, label: 'Të paktën 8 karaktere' },
    { test: /[a-zA-Z]/.test(userInfo.password), label: 'Përmban shkronja' },
    { test: /\d/.test(userInfo.password), label: 'Përmban numra' },
    { test: /[!@#$%^&*(),.?":{}|<>]/.test(userInfo.password), label: 'Përmban karaktere speciale' }
  ];

  const isPasswordTouched = userInfo.password !== '';
  const isConfirmPasswordTouched = userInfo.confirmPassword !== '';
  const isConfirmPasswordValid = isConfirmPasswordTouched && userInfo.password === userInfo.confirmPassword;

  return (
    <div className="min-h-screen bg-gray-50">
      <Header navClass="navbar peer-checked:navbar-active fixed z-20 w-full border-b border-gray-100 bg-white/90 shadow-sm shadow-gray-300/5 backdrop-blur dark:border-gray-800 dark:bg-gray-900/80 dark:shadow-none" />
      
      <div className="container mx-auto px-4 pt-28 pb-10">
        <div className="mx-auto max-w-md">
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
            <div className="px-8 py-6">
              <div className="text-center mb-6">
                <h1 className="text-2xl font-bold text-gray-900">Rivendosni Fjalëkalimin</h1>
                <p className="mt-2 text-sm text-gray-600">Krijoni një fjalëkalim të ri për llogarinë tuaj</p>
              </div>
              
              {alertMessage && (
                <div className={`mb-6 rounded-md p-4 ${status === AUTH_FETCH_STATUS.SUCCESS ? 'bg-green-50 text-green-800' : 'bg-red-50 text-red-800'}`}>
                  <Alert type={status === AUTH_FETCH_STATUS.SUCCESS ? 'success' : 'error'} message={alertMessage} />
                </div>
              )}
              
              <div className="mb-6">
                <div className="relative">
                  <div className="absolute left-0 top-0 flex h-full w-full justify-center">
                    <div className="h-full w-px bg-gray-200"></div>
                  </div>
                  <div className="relative flex justify-between">
                    <div className="flex flex-col items-center">
                      <div className="flex h-8 w-8 items-center justify-center rounded-full bg-green-600 text-white">
                        <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd"></path>
                        </svg>
                      </div>
                      <span className="mt-2 text-xs font-medium text-gray-600">Hapi 1</span>
                    </div>
                    <div className="flex flex-col items-center">
                      <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gray-200 text-gray-600">
                        <span className="text-xs font-medium">2</span>
                      </div>
                      <span className="mt-2 text-xs font-medium text-gray-600">Hapi 2</span>
                    </div>
                  </div>
                </div>
              </div>

              <form className="space-y-4" onSubmit={onResetPassword}>
                <div>
                  <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-1">
                    Fjalëkalimi i Ri
                  </label>
                  <TextInput
                    id="password"
                    name="password"
                    type="password"
                    value={userInfo.password}
                    className="block w-full rounded-md border-gray-300 shadow-sm focus:border-green-500 focus:ring-green-500 sm:text-sm"
                    placeholder="Shkruani fjalëkalimin e ri"
                    onChange={handleInputChange}
                  />
                  {isPasswordTouched && (
                    <div className="mt-2 space-y-2">
                      <div className="h-1.5 w-full rounded-full bg-gray-200">
                        <div className={`h-full rounded-full ${strengthBarWidth} ${strengthBarColor}`}></div>
                      </div>
                      <p className={`text-xs ${passwordColor}`}>
                        {passwordStrength ? `Forca e fjalëkalimit: ${passwordStrength === 'weak' ? 'I dobët' : passwordStrength === 'medium' ? 'Mesatar' : 'I fortë'}` : ''}
                      </p>
                      <div className="space-y-1 text-xs">
                        {passwordRequirements.map((req, index) => (
                          <div key={index} className="flex items-center">
                            {req.test ? (
                              <FaCheckCircle className="mr-1.5 h-3 w-3 text-green-500" />
                            ) : (
                              <FaTimesCircle className="mr-1.5 h-3 w-3 text-red-500" />
                            )}
                            <span className={req.test ? 'text-gray-600' : 'text-gray-400'}>{req.label}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                <div>
                  <label htmlFor="confirmPassword" className="block text-sm font-medium text-gray-700 mb-1">
                    Konfirmoni Fjalëkalimin e Ri
                  </label>
                  <TextInput
                    id="confirmPassword"
                    name="confirmPassword"
                    type="password"
                    value={userInfo.confirmPassword}
                    className="block w-full rounded-md border-gray-300 shadow-sm focus:border-green-500 focus:ring-green-500 sm:text-sm"
                    placeholder="Konfirmoni fjalëkalimin e ri"
                    onChange={handleInputChange}
                  />
                  {isConfirmPasswordTouched && (
                    <div className="mt-1 flex items-center text-xs">
                      {isConfirmPasswordValid ? (
                        <>
                          <FaCheckCircle className="mr-1.5 h-3 w-3 text-green-500" />
                          <span className="text-green-600">Fjalëkalimet përputhen</span>
                        </>
                      ) : (
                        <>
                          <FaTimesCircle className="mr-1.5 h-3 w-3 text-red-500" />
                          <span className="text-red-500">Fjalëkalimet nuk përputhen</span>
                        </>
                      )}
                    </div>
                  )}
                </div>

                <div className="pt-2">
                  <Button
                    type="submit"
                    disabled={!isPasswordTouched || !isConfirmPasswordTouched || !isConfirmPasswordValid || isLoading}
                    className={`w-full justify-center rounded-md border border-transparent bg-green-600 py-2 px-4 text-sm font-medium text-white shadow-sm hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2 ${
                      (!isPasswordTouched || !isConfirmPasswordTouched || !isConfirmPasswordValid) ? 'opacity-60 cursor-not-allowed' : ''
                    }`}
                    label={isLoading ? 'Duke rivendosur fjalëkalimin...' : 'Rivendos Fjalëkalimin'}
                  />
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ResetPassword;