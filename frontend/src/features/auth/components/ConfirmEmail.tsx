import { FC, ReactElement, useCallback, useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import Alert from 'src/shared/alert/Alert';
import { IResponse } from 'src/shared/shared.interface';
import { useAppDispatch } from 'src/store/store';
import { AUTH_FETCH_STATUS } from '../interfaces/auth.interface';
import { addAuthUser } from '../reducers/auth.reducer';
import { useVerifyEmailMutation } from '../services/auth.service';
import { FaCheckCircle, FaHome } from 'react-icons/fa';

const ConfirmEmail: FC = (): ReactElement => {
  const [alertMessage, setAlertMessage] = useState<string>('');
  const [status, setStatus] = useState<string>(AUTH_FETCH_STATUS.IDLE);
  const [searchParams] = useSearchParams({});
  const dispatch = useAppDispatch();
  const [verifyEmail] = useVerifyEmailMutation();

  const onVerifyEmail = useCallback(async (): Promise<void> => {
    try {
      const result: IResponse = await verifyEmail(`${searchParams.get('v_token')}`).unwrap();
      setAlertMessage('Emaili juaj u verifikua me sukses');
      setStatus(AUTH_FETCH_STATUS.SUCCESS);
      dispatch(addAuthUser({ authInfo: result.user }));
    } catch (error: any) {
      setStatus(AUTH_FETCH_STATUS.ERROR);
      setAlertMessage(error?.data?.message ?? 'Diçka shkoi gabim. Ju lutem provoni përsëri.');
    }
  }, [dispatch, searchParams, verifyEmail]);

  useEffect(() => {
    onVerifyEmail();
  }, [onVerifyEmail]);

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-md bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
        <div className="p-6 sm:p-8 text-center">
          {status === AUTH_FETCH_STATUS.SUCCESS ? (
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-green-100 mb-4">
              <FaCheckCircle className="h-8 w-8 text-green-600" />
            </div>
          ) : (
            <div className="mx-auto h-16 w-16 mb-4">
              <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-b-4 border-green-500"></div>
            </div>
          )}

          <h1 className="text-xl font-bold text-gray-900 mb-2">
            {status === AUTH_FETCH_STATUS.SUCCESS ? 'Email i Verifikuar' : 'Duke Verifikuar Emailin...'}
          </h1>
          
          <p className="text-sm text-gray-600 mb-6">
            {status === AUTH_FETCH_STATUS.SUCCESS 
              ? 'Adresa juaj e emailit është verifikuar me sukses.' 
              : 'Ju lutem prisni ndërsa po verifikojmë adresën tuaj të emailit.'}
          </p>

          {alertMessage && (
            <div className={`mb-6 rounded-md p-4 ${
              status === AUTH_FETCH_STATUS.SUCCESS 
                ? 'bg-green-50 text-green-800' 
                : status === AUTH_FETCH_STATUS.ERROR 
                  ? 'bg-red-50 text-red-800' 
                  : 'bg-blue-50 text-blue-800'
            }`}>
              <Alert 
                type={
                  status === AUTH_FETCH_STATUS.SUCCESS 
                    ? 'success' 
                    : status === AUTH_FETCH_STATUS.ERROR 
                      ? 'error' 
                      : 'warning'
                } 
                message={alertMessage} 
              />
            </div>
          )}

          {status === AUTH_FETCH_STATUS.SUCCESS && (
            <Link
              to="/"
              className="inline-flex items-center justify-center w-full rounded-md border border-transparent bg-green-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2"
            >
              <FaHome className="mr-2 h-4 w-4" />
              Vazhdo në Faqen Kryesore
            </Link>
          )}
        </div>
      </div>
    </div>
  );
};

export default ConfirmEmail;