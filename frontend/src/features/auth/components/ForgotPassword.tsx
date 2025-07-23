import { ChangeEvent, FC, ReactElement, useState } from 'react';
import { FaTimes, FaCheckCircle, FaArrowLeft } from 'react-icons/fa';
import Alert from 'src/shared/alert/Alert';
import Button from 'src/shared/button/Button';
import TextInput from 'src/shared/inputs/TextInput';
import { IModalBgProps } from 'src/shared/modals/interfaces/modal.interface';
import ModalBg from 'src/shared/modals/ModalBg';
import { IResponse } from 'src/shared/shared.interface';
import { AUTH_FETCH_STATUS } from '../interfaces/auth.interface';
import { useForgotPasswordMutation } from '../services/auth.service';

const ForgotPasswordModal: FC<IModalBgProps> = ({ onClose, onToggle }): ReactElement => {
  const [alertMessage, setAlertMessage] = useState<string>('');
  const [status, setStatus] = useState<string>(AUTH_FETCH_STATUS.IDLE);
  const [email, setEmail] = useState<string>('');
  const [forgotPassword, { isLoading }] = useForgotPasswordMutation();

  const isValidEmail = (email: string): boolean => {
    const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    return emailRegex.test(email);
  };

  const isEmailTouched = email !== '';
  const isEmailValid = isEmailTouched && isValidEmail(email);

  const onHandleSubmit = async (): Promise<void> => {
    try {
      if (!isValidEmail(email)) {
        setAlertMessage('Ju lutemi shkruani një email të vlefshëm');
        setStatus(AUTH_FETCH_STATUS.ERROR);
        return;
      }
      const result: IResponse = await forgotPassword(email).unwrap();
      setAlertMessage(result.message ?? 'Email për rivendosjen e fjalëkalimit u dërgua me sukses');
      setStatus(AUTH_FETCH_STATUS.SUCCESS);
      setEmail('');
    } catch (error: any) {
      setAlertMessage(error?.data?.message ?? 'Diçka shkoi keq. Ju lutemi provoni përsëri.');
      setStatus(AUTH_FETCH_STATUS.ERROR);
    }
  };

  return (
    <ModalBg>
      <div className="relative mx-auto w-full max-w-md rounded-lg bg-white shadow-xl z-[100] mt-20">
        <div className="p-6 sm:p-8">
          <div className="mb-6 flex items-center justify-between">
            <button
              onClick={onClose}
              className="rounded-full p-2 text-gray-500 transition-colors hover:bg-gray-100 hover:text-gray-700"
            >
              <FaTimes className="h-5 w-5" />
            </button>
            <h1 className="text-xl font-bold text-gray-900">Harruat Fjalëkalimin?</h1>
            <div className="w-9"></div> {/* Spacer for alignment */}
          </div>

          {status !== AUTH_FETCH_STATUS.SUCCESS ? (
            <>
              <div className="mb-6">
                <div className="relative">
                  <div className="absolute left-0 top-0 flex h-full w-full justify-center">
                    <div className="h-full w-px bg-gray-200"></div>
                  </div>
                  <div className="relative flex justify-between">
                    <div className="flex flex-col items-center">
                      <div className="flex h-8 w-8 items-center justify-center rounded-full bg-green-600 text-white">
                        <span className="text-sm font-medium">1</span>
                      </div>
                      <span className="mt-2 text-xs font-medium text-gray-600">Hapi 1</span>
                    </div>
                    <div className="flex flex-col items-center">
                      <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gray-200 text-gray-600">
                        <span className="text-sm font-medium">2</span>
                      </div>
                      <span className="mt-2 text-xs font-medium text-gray-600">Hapi 2</span>
                    </div>
                  </div>
                </div>
              </div>

              {alertMessage && (
                <div className={`mb-6 rounded-md p-4 ${
                  status === AUTH_FETCH_STATUS.SUCCESS 
                    ? 'bg-green-50 text-green-800' 
                    : 'bg-red-50 text-red-800'
                }`}>
                  <Alert 
                    type={status === AUTH_FETCH_STATUS.SUCCESS ? 'success' : 'error'} 
                    message={alertMessage} 
                  />
                </div>
              )}

              <p className="mb-6 text-sm text-gray-600">
                Ju lutemi shkruani adresën tuaj email dhe ne do t'ju dërgojmë një lidhje për të rivendosur fjalëkalimin.
              </p>

              <div className="space-y-4">
                <div>
                  <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1">
                    Adresa Email
                  </label>
                  <TextInput
                    id="email"
                    name="email"
                    type="email"
                    value={email}
                    className="block w-full rounded-md border-gray-300 shadow-sm focus:border-green-500 focus:ring-green-500 sm:text-sm"
                    placeholder="Shkruani email-in tuaj"
                    onChange={(event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setEmail(event.target.value)}
                  />
                  {isEmailTouched && (
                    <div className="mt-1 flex items-center text-xs">
                      {isEmailValid ? (
                        <>
                          <FaCheckCircle className="mr-1.5 h-3 w-3 text-green-500" />
                          <span className="text-green-600">Email i vlefshëm</span>
                        </>
                      ) : (
                        <>
                          <FaTimes className="mr-1.5 h-3 w-3 text-red-500" />
                          <span className="text-red-500">Ju lutemi shkruani një email të vlefshëm</span>
                        </>
                      )}
                    </div>
                  )}
                </div>

                <Button
                  disabled={!email || !isEmailValid || isLoading}
                  className={`w-full justify-center rounded-md border border-transparent bg-green-600 py-2 px-4 text-sm font-medium text-white shadow-sm hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2 ${
                    (!email || !isEmailValid) ? 'opacity-60 cursor-not-allowed' : ''
                  }`}
                  label={isLoading ? 'Po dërgohet lidhja...' : 'Dërgo Lidhjen'}
                  onClick={onHandleSubmit}
                />
              </div>
            </>
          ) : (
            <div className="text-center">
              <div className="mx-auto mb-6 flex h-12 w-12 items-center justify-center rounded-full bg-green-100">
                <FaCheckCircle className="h-6 w-6 text-green-600" />
              </div>

              <div className="mb-6 rounded-md bg-green-50 p-4 text-green-800">
                <Alert type="success" message={alertMessage} />
              </div>

              <p className="mb-6 text-sm text-gray-600">
                Ju lutemi kontrolloni email-in tuaj për lidhjen për rivendosjen e fjalëkalimit.
              </p>

              <a
                href="https://mail.google.com"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex w-full justify-center rounded-md border border-transparent bg-green-600 py-2 px-4 text-sm font-medium text-white shadow-sm hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2"
              >
                Hap Gmail
              </a>
            </div>
          )}

          <div className="mt-6 pt-6 border-t border-gray-200 text-center">
            <button
              onClick={() => onToggle?.(true)}
              className="text-sm font-medium text-green-600 hover:text-green-500 hover:underline"
            >
              <span className="inline-flex items-center">
                <FaArrowLeft className="mr-1 h-3 w-3" />
                Kthehu te Hyrja
              </span>
            </button>
          </div>
        </div>
      </div>
    </ModalBg>
  );
};

export default ForgotPasswordModal;