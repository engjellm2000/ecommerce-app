import { ChangeEvent, FC, ReactElement, useState } from 'react';
import { motion } from 'framer-motion';
import { useDeviceData, useMobileOrientation } from 'react-device-detect';
import { FaEye, FaEyeSlash, FaTimes } from 'react-icons/fa';
import { useNavigate } from 'react-router-dom';
import Alert from 'src/shared/alert/Alert';
import Button from 'src/shared/button/Button';
import { updateCategoryContainer } from 'src/shared/header/reducers/category.reducer';
import { updateHeader } from 'src/shared/header/reducers/header.reducer';
import TextInput from 'src/shared/inputs/TextInput';
import { IModalBgProps } from 'src/shared/modals/interfaces/modal.interface';
import ModalBg from 'src/shared/modals/ModalBg';
import { IResponse } from 'src/shared/shared.interface';
import { saveToSessionStorage } from 'src/shared/utils/utils.service';
import { useAppDispatch } from 'src/store/store';
import { useAuthSchema } from '../hooks/useAuthSchema';
import { ISignInPayload } from '../interfaces/auth.interface';
import { addAuthUser } from '../reducers/auth.reducer';
import { updateLogout } from '../reducers/logout.reducer';
import { loginUserSchema } from '../schemes/auth.schema';
import { useSignInMutation } from '../services/auth.service';
import { addBuyer } from 'src/features/buyer/reducers/buyer.reducer';

const LoginModal: FC<IModalBgProps> = ({ onClose, onToggle, onTogglePassword }): ReactElement => {
  const mobileOrientation = useMobileOrientation();
  const deviceData = useDeviceData(window.navigator.userAgent);
  const [alertMessage, setAlertMessage] = useState<string>('');
  const [passwordType, setPasswordType] = useState<string>('password');
  const [userInfo, setUserInfo] = useState<ISignInPayload>({
    username: '',
    password: '',
    browserName: deviceData.browser.name,
    deviceType: mobileOrientation.isLandscape ? 'browser' : 'mobile',
  });
  const [validationErrors, setValidationErrors] = useState<{ username?: string; password?: string }>({});
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const [schemaValidation] = useAuthSchema({ schema: loginUserSchema, userInfo });
  const [signIn, { isLoading }] = useSignInMutation();

  const validateField = (value: string, field: string): string => {
    if (!value) {
      return `${field} është e detyrueshme`;
    }
    if (value.length < 5) {
      return `${field} duhet të ketë të paktën 5 karaktere`;
    }
    return '';
  };

  const handleInputChange = (
    event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
    field: keyof ISignInPayload
  ) => {
    const value = event.target.value;
    setUserInfo({ ...userInfo, [field]: value });
    setValidationErrors({
      ...validationErrors,
      [field]: validateField(value, field === 'username' ? 'Email' : 'Fjalëkalimi'),
    });
  };

  const onLoginUser = async (): Promise<void> => {
    try {
      const errors: { username?: string; password?: string } = {};
      if (!userInfo.username || userInfo.username.length < 5) {
        errors.username = validateField(userInfo.username, 'Email');
      }
      if (!userInfo.password || userInfo.password.length < 5) {
        errors.password = validateField(userInfo.password, 'Fjalëkalimi');
      }

      setValidationErrors(errors);

      if (Object.keys(errors).length > 0) return;

      const isValid: boolean = await schemaValidation();
      if (isValid) {
        const result: IResponse = await signIn(userInfo).unwrap();
        if (result && (result.browserName || result.deviceType)) {
          navigate('/verify_otp');
        } else {
          setAlertMessage('');
          dispatch(addAuthUser({ authInfo: result.user }));
          dispatch(updateLogout(false));
          dispatch(updateHeader('home'));
          dispatch(addBuyer(result.user));
          dispatch(updateCategoryContainer(true));
          saveToSessionStorage(JSON.stringify(true), JSON.stringify(result.user?.username));
        }
      }
    } catch (error) {
      setAlertMessage(error?.data.message);
    }
  };

  return (
    <ModalBg>
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        transition={{ duration: 0.3, ease: 'easeOut' }}
        className="relative top-[10%] mx-auto w-11/12 max-w-md rounded-xl bg-white shadow-xl backdrop-blur-sm md:top-[15%]"
      >
        <div className="relative px-8 py-8">
          {/* Header */}
          <div className="mb-8 flex items-center justify-between">
            <div className="w-full text-center">
              <motion.h2 
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
                className="text-2xl font-bold text-gray-900"
              >
                Mirë se vini përsëri
              </motion.h2>
              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.2 }}
                className="mt-1 text-sm text-gray-500"
              >
                Hyni në llogarinë tuaj për të vazhduar
              </motion.p>
            </div>
            <motion.button
              whileHover={{ rotate: 90, scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              onClick={onClose}
              className="absolute right-4 top-4 rounded-full p-2 text-gray-400 hover:bg-gray-100 hover:text-gray-600"
              aria-label="Close"
            >
              <FaTimes className="h-5 w-5" />
            </motion.button>
          </div>

          {/* Alert Message */}
          {alertMessage && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="mb-6"
            >
              <Alert type="error" message={alertMessage} />
            </motion.div>
          )}

          {/* Form */}
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3 }}
            className="space-y-6"
          >
            {/* Email Field */}
            <div>
              <label htmlFor="username" className="block text-sm font-medium text-gray-700">
                Email
              </label>
              <motion.div 
                whileHover={{ scale: 1.01 }}
                className="mt-1 relative">
                <TextInput
                  id="username"
                  name="username"
                  type="text"
                  value={userInfo.username}
                  className={`block w-full rounded-md border-gray-300 shadow-sm focus:border-green-500 focus:ring-green-500 ${
                    validationErrors.username ? 'border-red-500' : 'border-gray-300'
                  }`}
                  placeholder="email@example.com"
                  onChange={(event) => handleInputChange(event, 'username')}
                />
                {validationErrors.username && (
                  <motion.p 
                    initial={{ opacity: 0, y: -5 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="mt-1 text-sm text-red-600"
                  >
                    {validationErrors.username}
                  </motion.p>
                )}
              </motion.div>
            </div>

            {/* Password Field */}
            <div>
              <label htmlFor="password" className="block text-sm font-medium text-gray-700">
                Fjalëkalimi
              </label>
              <motion.div 
                whileHover={{ scale: 1.01 }}
                className="mt-1 relative">
                <div className="relative">
                  <TextInput
                    id="password"
                    name="password"
                    type={passwordType}
                    value={userInfo.password}
                    className={`block w-full rounded-md border-gray-300 shadow-sm focus:border-green-500 focus:ring-green-500 ${
                      validationErrors.password ? 'border-red-500' : 'border-gray-300'
                    }`}
                    placeholder="••••••••"
                    onChange={(event) => handleInputChange(event, 'password')}
                  />
                  <button
                    type="button"
                    onClick={() => setPasswordType(passwordType === 'password' ? 'text' : 'password')}
                    className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-gray-600"
                  >
                    {passwordType === 'password' ? (
                      <FaEyeSlash className="h-5 w-5" />
                    ) : (
                      <FaEye className="h-5 w-5" />
                    )}
                  </button>
                </div>
                {validationErrors.password && (
                  <motion.p 
                    initial={{ opacity: 0, y: -5 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="mt-1 text-sm text-red-600"
                  >
                    {validationErrors.password}
                  </motion.p>
                )}
              </motion.div>
            </div>

            {/* Forgot Password */}
            <div className="flex items-center justify-end">
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => onTogglePassword?.(true)}
                className="text-sm font-medium text-green-600 hover:text-green-500"
              >
                Harruat fjalëkalimin?
              </motion.button>
            </div>

            {/* Submit Button */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
            >
              <Button
                testId="submit"
                disabled={!userInfo.username || !userInfo.password || isLoading}
                className={`w-full justify-center rounded-md border border-transparent py-3 px-4 text-sm font-medium text-white shadow-sm focus:outline-none focus:ring-2 focus:ring-offset-2 ${
                  isLoading || !userInfo.username || !userInfo.password
                    ? 'bg-green-400 cursor-not-allowed'
                    : 'bg-green-600 hover:bg-green-700 focus:ring-green-500'
                }`}
                label={isLoading ? 'Duke hyrë...' : 'Hyni'}
                onClick={onLoginUser}
              />
            </motion.div>
          </motion.div>

          {/* Divider */}
          <div className="my-6">
            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-gray-300" />
              </div>
              <div className="relative flex justify-center text-sm">
                <span className="bg-white px-2 text-gray-500">Ose</span>
              </div>
            </div>
          </div>

          {/* Sign Up Link */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5 }}
            className="text-center text-sm text-gray-600"
          >
            <span>Nuk keni një llogari? </span>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => onToggle?.(true)}
              className="font-medium text-green-600 hover:text-green-500"
            >
              Regjistrohuni
            </motion.button>
          </motion.div>
        </div>
      </motion.div>
    </ModalBg>
  );
};

export default LoginModal;