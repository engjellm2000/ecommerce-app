import { ChangeEvent, FC, lazy, LazyExoticComponent, ReactElement, useState } from 'react';
import { useDeviceData, useMobileOrientation } from 'react-device-detect';
import { FaEnvelope, FaLock } from 'react-icons/fa';
import { useNavigate } from 'react-router-dom';
import { addBuyer } from 'src/features/buyer/reducers/buyer.reducer';
import { buyerApi } from 'src/features/buyer/services/buyer.service';
import Home from 'src/features/home/components/Home';
import { addSeller } from 'src/features/sellers/reducers/seller.reducer';
import { sellerApi } from 'src/features/sellers/services/seller.service';
import Button from 'src/shared/button/Button';
import HomeHeader from 'src/shared/header/components/HomeHeader';
import { IHeader } from 'src/shared/header/interfaces/header.interface';
import { updateCategoryContainer } from 'src/shared/header/reducers/category.reducer';
import { updateHeader } from 'src/shared/header/reducers/header.reducer';
import TextInput from 'src/shared/inputs/TextInput';
import { IResponse } from 'src/shared/shared.interface';
import { saveToSessionStorage, showErrorToast } from 'src/shared/utils/utils.service';
import { socket } from 'src/sockets/socket.service';
import { useAppDispatch, useAppSelector } from 'src/store/store';
import { IReduxState } from 'src/store/store.interface';

import { addAuthUser } from '../reducers/auth.reducer';
import { updateLogout } from '../reducers/logout.reducer';
import { useVerifyOTPMutation } from '../services/auth.service';

const IndexHeader: LazyExoticComponent<FC<IHeader>> = lazy(() => import('src/shared/header/components/Header'));

const VerifyOTP: FC = (): ReactElement => {
  const authUser = useAppSelector((state: IReduxState) => state.authUser);
  const showCategoryContainer = useAppSelector((state: IReduxState) => state.showCategoryContainer);
  const mobileOrientation = useMobileOrientation();
  const deviceData = useDeviceData(window.navigator.userAgent);
  const [otp, setOTP] = useState<string>('');
  const [hasLoaded, setHasLoaded] = useState<boolean>(false);
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const [verifyOTP, { isLoading }] = useVerifyOTPMutation();

  const onVerifyOTP = async (): Promise<void> => {
    try {
      const data = {
        otp,
        browserName: deviceData.browser.name,
        deviceType: mobileOrientation.isLandscape ? 'browser' : 'mobile'
      };
      const result: IResponse = await verifyOTP(data).unwrap();
      dispatch(addAuthUser({ authInfo: result.user }));

      const buyerResponse = await dispatch(buyerApi.endpoints.getCurrentBuyerByUsername.initiate()).unwrap();
      dispatch(addBuyer(buyerResponse.buyer));

      const sellerResponse = await dispatch(
        sellerApi.endpoints.getSellerByUsername.initiate(`${result.user?.username}`)
      ).unwrap();
      dispatch(addSeller(sellerResponse.seller));

      dispatch(updateLogout(false));
      dispatch(updateHeader('home'));
      dispatch(updateCategoryContainer(true));
      saveToSessionStorage(JSON.stringify(true), JSON.stringify(result.user?.username));
      socket.emit('loggedInUsers', `${result.user?.username}`);
      setHasLoaded(true);
      navigate('/');
    } catch (error) {
      setHasLoaded(false);
      showErrorToast(error?.data?.message ?? 'Gabim gjatë verifikimit të OTP');
    }
  };

  const renderVerifyOTP = () => {
    return (
      <div className="relative min-h-screen bg-white dark:bg-gray-900">
        {/* Header with proper z-index */}
        <div className="fixed top-0 left-0 right-0 z-20">
          <IndexHeader navClass="navbar peer-checked:navbar-active w-full border-b border-gray-100 bg-white/90 shadow-sm backdrop-blur dark:border-gray-800 dark:bg-gray-900/80" />
        </div>

        {/* Main content with proper spacing */}
        <div className="relative z-10 pt-24 pb-10">
          <div className="container mx-auto px-4">
            <div className="mx-auto max-w-md rounded-lg bg-white p-8 shadow-md dark:bg-gray-800">
              <div className="mb-6 text-center">
                <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-gray-100 dark:bg-gray-700">
                  <FaEnvelope className="text-gray-600 dark:text-gray-300" />
                </div>
                <h2 className="mb-2 text-xl font-bold text-gray-800 dark:text-white">Verifikoni Email-in Tuaj</h2>
                <p className="text-gray-600 dark:text-gray-300">
                  Ne ju kemi dërguar një kod 6-shifror në email-in tuaj. Kodi skadon në <span className="font-semibold">10 minuta</span>.
                </p>
              </div>

              <div className="mb-6">
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 flex items-center pl-3">
                    <FaLock className="text-gray-400" />
                  </div>
                  <TextInput
                    id="otp"
                    name="otp"
                    type="number"
                    value={otp}
                    className="w-full rounded-lg border border-gray-300 py-3 pl-10 pr-4 focus:border-sky-500 focus:outline-none focus:ring-1 focus:ring-sky-500 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                    placeholder="Kodi 6-shifror"
                    onChange={(event: ChangeEvent) => {
                      setOTP((event.target as HTMLInputElement).value);
                    }}
                    maxLength={6}
                  />
                </div>
              </div>

              <Button
                disabled={!otp || otp.length < 6}
                className={`w-full rounded-lg bg-green-500 py-3 px-4 text-white transition-colors hover:bg-green-600 focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2 ${
                  (!otp || otp.length < 6) ? 'cursor-not-allowed opacity-70' : ''
                }`}
                label={`${isLoading ? 'DUKE VERIFIKUAR...' : 'VERIFIKO'}`}
                onClick={onVerifyOTP}
              />
            </div>
          </div>
        </div>
      </div>
    );
  };

  if (authUser) {
    return !hasLoaded && !authUser.id ? (
      renderVerifyOTP()
    ) : (
      <div className="relative">
        <HomeHeader showCategoryContainer={showCategoryContainer} />
        <Home />
      </div>
    );
  } else {
    return renderVerifyOTP();
  }
};

export default VerifyOTP;