import { ChangeEvent, FC, ReactElement, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { FaCamera, FaChevronLeft, FaEye, FaEyeSlash, FaTimes, FaCheckCircle } from 'react-icons/fa';
import Alert from 'src/shared/alert/Alert';
import Button from 'src/shared/button/Button';
import Dropdown from 'src/shared/dropdown/Dropdown';
import { updateCategoryContainer } from 'src/shared/header/reducers/category.reducer';
import { updateHeader } from 'src/shared/header/reducers/header.reducer';
import TextInput from 'src/shared/inputs/TextInput';
import { IModalBgProps } from 'src/shared/modals/interfaces/modal.interface';
import ModalBg from 'src/shared/modals/ModalBg';
import { IResponse } from 'src/shared/shared.interface';
import { checkImage, readAsBase64 } from 'src/shared/utils/image-utils.service';
import { countriesList, saveToSessionStorage } from 'src/shared/utils/utils.service';
import { useAppDispatch } from 'src/store/store';
import { useAuthSchema } from '../hooks/useAuthSchema';
import { ISignUpPayload } from '../interfaces/auth.interface';
import { addAuthUser } from '../reducers/auth.reducer';
import { updateLogout } from '../reducers/logout.reducer';
import { registerUserSchema } from '../schemes/auth.schema';
import { useSignUpMutation } from '../services/auth.service';

const RegisterModal: FC<IModalBgProps> = ({ onClose, onToggle }): ReactElement => {
  const [step, setStep] = useState<number>(1);
  const [alertMessage, setAlertMessage] = useState<string>('');
  const [country, setCountry] = useState<string>('Zgjidhni Shtetin');
  const [passwordType, setPasswordType] = useState<string>('password');
  const [profileImage, setProfileImage] = useState<string>('https://placehold.co/330x220?text=Profile+Image');
  const [showImageSelect, setShowImageSelect] = useState<boolean>(false);
  const [userInfo, setUserInfo] = useState<ISignUpPayload>({
    username: '',
    password: '',
    email: '',
    country: '',
    profilePicture: '',
    browserName: 'unknown',
    deviceType: 'browser'
  });
  const fileInputRef = useRef<HTMLInputElement>(null);
  const dispatch = useAppDispatch();
  const [schemaValidation, validationErrors] = useAuthSchema({ schema: registerUserSchema, userInfo });
  const [signUp, { isLoading }] = useSignUpMutation();

  const handleFileChange = async (event: ChangeEvent<HTMLInputElement>): Promise<void> => {
    try {
      const file = event.target.files?.[0];
      if (!file) {
        setAlertMessage('Nuk u zgjodh asnjë skedar.');
        return;
      }
      if (!checkImage(file, 'image')) {
        setAlertMessage('Ju lutemi zgjidhni një imazh të vlefshëm (JPEG, PNG).');
        return;
      }
      const dataImage = await readAsBase64(file);
      if (dataImage) {
        setProfileImage(dataImage as string);
        setUserInfo((prev) => ({ ...prev, profilePicture: dataImage as string }));
        await schemaValidation();
      }
    } catch (error) {
      setAlertMessage('Gabim në ngarkimin e imazhit. Ju lutemi provoni përsëri.');
      console.error('Gabim në leximin e skedarit:', error);
    } finally {
      setShowImageSelect(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const onRegisterUser = async (): Promise<void> => {
    try {
      const isValid = await schemaValidation();
      if (isValid) {
        const result: IResponse = await signUp(userInfo).unwrap();
        setAlertMessage('');
        dispatch(addAuthUser({ authInfo: result.user }));
        dispatch(updateLogout(false));
        dispatch(updateHeader('home'));
        dispatch(updateCategoryContainer(true));
        saveToSessionStorage(JSON.stringify(true), JSON.stringify(result.user?.username ?? ''));
      } else {
        setAlertMessage('Ju lutemi korrigjoni gabimet në formular para regjistrimit.');
      }
    } catch (error: any) {
      setAlertMessage(error?.data?.message ?? 'Diçka shkoi keq. Ju lutemi provoni përsëri.');
    }
  };

  const handleInputChange = async (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>): Promise<void> => {
    const { name, value } = event.target;
    setUserInfo({ ...userInfo, [name]: value });
    await schemaValidation();
  };

  const handleCountryChange = async (item: string): Promise<void> => {
    try {
      if (item && item !== 'Zgjidhni Shtetin') {
        setCountry(item);
        setUserInfo({ ...userInfo, country: item });
        await schemaValidation();
      }
    } catch (error) {
      setAlertMessage('Gabim në zgjedhjen e shtetit. Ju lutemi provoni përsëri.');
      console.error('Gabim në ndryshimin e shtetit:', error);
    }
  };

  const isValidEmail = (email: string): boolean => {
    const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    return emailRegex.test(email);
  };

  const passwordStrength = validationErrors.password?.strength ?? '';
  const strengthBarWidth = {
    weak: 'w-1/3',
    medium: 'w-2/3',
    strong: 'w-full',
    '': 'w-0'
  }[passwordStrength] || 'w-0';

  const passwordRequirements = [
    { test: userInfo.password.length >= 8, label: 'Të paktën 8 karaktere' },
    { test: /[a-zA-Z]/.test(userInfo.password), label: 'Përmban shkronja' },
    { test: /\d/.test(userInfo.password), label: 'Përmban numra' },
    { test: /[!@#$%^&*(),.?":{}|<>]/.test(userInfo.password), label: 'Përmban karaktere speciale' }
  ];

  const isUsernameValid = userInfo.username && (!validationErrors.username || validationErrors.username.message.includes('valid'));
  const isEmailValid = userInfo.email && isValidEmail(userInfo.email);
  const isCountryValid = userInfo.country && country !== 'Zgjidhni Shtetin';
  const isProfilePictureValid = userInfo.profilePicture;

  return (
    <ModalBg>
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        transition={{ duration: 0.3, ease: 'easeOut' }}
        className="relative top-[10%] mx-auto w-11/12 max-w-md rounded-xl bg-white shadow-xl md:top-[15%]"
      >
        <div className="relative px-8 py-8">
          {/* Header */}
          <div className="mb-6 flex items-center justify-between">
            {step > 1 && (
              <motion.button
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
                onClick={() => setStep(step - 1)}
                className="rounded-full p-2 text-gray-500 hover:bg-gray-100"
              >
                <FaChevronLeft className="h-5 w-5" />
              </motion.button>
            )}
            <div className="flex-1 text-center">
              <motion.h2 
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-2xl font-bold text-gray-900"
              >
                Regjistrohuni ketu
              </motion.h2>
            </div>
            <motion.button
              whileHover={{ rotate: 90, scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              onClick={onClose}
              className="rounded-full p-2 text-gray-500 hover:bg-gray-100"
            >
              <FaTimes className="h-5 w-5" />
            </motion.button>
          </div>

          {/* Progress Steps */}
          <div className="mb-8 flex justify-center">
            <div className="flex w-full max-w-xs items-center justify-between relative">
              <div className="flex flex-col items-center z-10">
                <span className={`flex h-8 w-8 items-center justify-center rounded-full ${step >= 1 ? 'bg-green-500 text-white' : 'bg-gray-200 text-gray-500'} text-sm font-bold`}>
                  1
                </span>
                <span className="mt-1 text-xs text-gray-500">Hapi 1</span>
              </div>
              <div className="absolute left-0 top-4 w-full h-1 bg-gray-200 rounded-full">
                <motion.div
                  initial={{ width: '0%' }}
                  animate={{ width: step === 1 ? '0%' : '50%' }}
                  transition={{ duration: 0.5, ease: 'easeInOut' }}
                  className="h-full rounded-full bg-green-500"
                />
              </div>
              <div className="flex flex-col items-center z-10">
                <span className={`flex h-8 w-8 items-center justify-center rounded-full ${step === 2 ? 'bg-green-500 text-white' : 'bg-gray-200 text-gray-500'} text-sm font-bold`}>
                  2
                </span>
                <span className="mt-1 text-xs text-gray-500">Hapi 2</span>
              </div>
            </div>
          </div>

          {alertMessage && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              className="mb-6"
            >
              <Alert type="error" message={alertMessage} />
            </motion.div>
          )}

          {step === 1 && (
            <motion.div
              key="step1"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.3 }}
              className="space-y-4"
            >
              {/* Username */}
              <div>
                <label htmlFor="username" className="block text-sm font-medium text-gray-700 mb-1">
                  Emri i përdoruesit
                </label>
                <TextInput
                  id="username"
                  name="username"
                  type="text"
                  value={userInfo.username}
                  className={`w-full rounded-md ${validationErrors.username ? 'border-red-500' : 'border-gray-300'} focus:border-green-500 focus:ring-green-500`}
                  placeholder="Shkruani emrin e përdoruesit"
                  onChange={handleInputChange}
                />
                {userInfo.username && isUsernameValid && (
                  <div className="mt-1 flex items-center text-xs text-green-600">
                    <FaCheckCircle className="mr-1" />
                    Emri i përdoruesit është i vlefshëm
                  </div>
                )}
                {validationErrors.username && (
                  <div className="mt-1 text-xs text-red-600">{validationErrors.username.message}</div>
                )}
              </div>

              {/* Email */}
              <div>
                <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1">
                  Email
                </label>
                <TextInput
                  id="email"
                  name="email"
                  type="email"
                  value={userInfo.email}
                  className={`w-full rounded-md ${!isEmailValid && userInfo.email ? 'border-red-500' : 'border-gray-300'} focus:border-green-500 focus:ring-green-500`}
                  placeholder="Shkruani email-in"
                  onChange={handleInputChange}
                />
                {isEmailValid && (
                  <div className="mt-1 flex items-center text-xs text-green-600">
                    <FaCheckCircle className="mr-1" />
                    Email-i është i vlefshëm
                  </div>
                )}
                {userInfo.email && !isEmailValid && (
                  <div className="mt-1 text-xs text-red-600">Ju lutemi shkruani një email të vlefshëm</div>
                )}
              </div>

              {/* Password */}
              <div>
                <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-1">
                  Fjalëkalimi
                </label>
                <div className="relative">
                  <TextInput
                    id="password"
                    name="password"
                    type={passwordType}
                    value={userInfo.password}
                    className={`w-full rounded-md ${validationErrors.password ? 'border-red-500' : 'border-gray-300'} focus:border-green-500 focus:ring-green-500`}
                    placeholder="Shkruani fjalëkalimin"
                    onChange={handleInputChange}
                  />
                  <button
                    type="button"
                    onClick={() => setPasswordType(passwordType === 'password' ? 'text' : 'password')}
                    className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-gray-600"
                  >
                    {passwordType === 'password' ? (
                      <FaEyeSlash className="h-4 w-4" />
                    ) : (
                      <FaEye className="h-4 w-4" />
                    )}
                  </button>
                </div>
                {userInfo.password && (
                  <div className="mt-2">
                    <div className="h-1 w-full bg-gray-200 rounded-full">
                      <div className={`h-full rounded-full ${strengthBarWidth} ${
                        passwordStrength === 'weak' ? 'bg-red-500' :
                        passwordStrength === 'medium' ? 'bg-yellow-500' :
                        passwordStrength === 'strong' ? 'bg-green-500' : ''
                      }`} />
                    </div>
                    <div className="mt-2 grid grid-cols-2 gap-1 text-xs">
                      {passwordRequirements.map((req, index) => (
                        <div key={index} className="flex items-center">
                          <FaCheckCircle className={`mr-1 ${req.test ? 'text-green-500' : 'text-gray-300'}`} size={12} />
                          <span className={req.test ? 'text-gray-600' : 'text-gray-400'}>{req.label}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
                {validationErrors.password && (
                  <div className="mt-1 text-xs text-red-600">{validationErrors.password.message}</div>
                )}
              </div>

              {/* Continue Button */}
              <motion.div
                whileHover={{ scale: 1.01 }}
                whileTap={{ scale: 0.99 }}
                className="pt-4"
              >
                <Button
                  disabled={!userInfo.username || !userInfo.email || !userInfo.password}
                  className={`w-full py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white ${
                    !userInfo.username || !userInfo.email || !userInfo.password
                      ? 'bg-gray-300 cursor-not-allowed'
                      : 'bg-green-600 hover:bg-green-700'
                  }`}
                  label="Vazhdo"
                  onClick={() => setStep(2)}
                />
              </motion.div>
            </motion.div>
          )}

          {step === 2 && (
            <motion.div
              key="step2"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              transition={{ duration: 0.3 }}
              className="space-y-4"
            >
              {/* Country */}
              <div>
                <label htmlFor="country" className="block text-sm font-medium text-gray-700 mb-1">
                  Shteti
                </label>
                <Dropdown
                  text={country}
                  maxHeight="200px"
                  mainClassNames="w-full border border-gray-300 rounded-md shadow-sm focus:border-green-500 focus:ring-green-500"
                  showSearchInput={true}
                  values={countriesList() || []}
                  setValue={setCountry}
                  onClick={handleCountryChange}
                />
                {isCountryValid && (
                  <div className="mt-1 flex items-center text-xs text-green-600">
                    <FaCheckCircle className="mr-1" />
                    Shteti u zgjodh
                  </div>
                )}
                {!isCountryValid && userInfo.country && (
                  <div className="mt-1 text-xs text-red-600">Ju lutemi zgjidhni një shtet të vlefshëm</div>
                )}
              </div>

              {/* Profile Picture */}
              <div>
                <label htmlFor="profilePicture" className="block text-sm font-medium text-gray-700 mb-1">
                  Foto e profilit
                </label>
                <motion.div
                  whileHover={{ scale: 1.02 }}
                  onHoverStart={() => setShowImageSelect(true)}
                  onHoverEnd={() => setShowImageSelect(false)}
                  className="relative w-24 h-24 cursor-pointer mx-auto"
                >
                  <img
                    src={profileImage}
                    alt="Profile"
                    className="w-full h-full rounded-full object-cover border-2 border-gray-300"
                    onError={(e) => {
                      e.currentTarget.src = 'https://placehold.co/330x220?text=Profile+Image';
                    }}
                  />
                  {showImageSelect && (
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      onClick={() => fileInputRef.current?.click()}
                      className="absolute inset-0 flex items-center justify-center rounded-full bg-black bg-opacity-50"
                    >
                      <FaCamera className="text-white" size={20} />
                    </motion.div>
                  )}
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/jpeg,image/png"
                    className="hidden"
                    onChange={handleFileChange}
                  />
                </motion.div>
                {isProfilePictureValid && (
                  <div className="mt-1 flex items-center justify-center text-xs text-green-600">
                    <FaCheckCircle className="mr-1" />
                    Foto e profilit u ngarkua
                  </div>
                )}
              </div>

              {/* Register Button */}
              <motion.div
                whileHover={{ scale: 1.01 }}
                whileTap={{ scale: 0.99 }}
                className="pt-4"
              >
                <Button
                  disabled={!userInfo.country || !userInfo.profilePicture || isLoading}
                  className={`w-full py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white ${
                    !userInfo.country || !userInfo.profilePicture || isLoading
                      ? 'bg-gray-300 cursor-not-allowed'
                      : 'bg-green-600 hover:bg-green-700'
                  }`}
                  label={isLoading ? 'Po regjistrohet...' : 'Regjistrohu'}
                  onClick={onRegisterUser}
                />
              </motion.div>
            </motion.div>
          )}

          {/* Footer */}
          <div className="mt-6 text-center text-sm text-gray-600">
            Jeni tashmë anëtar?{' '}
            <button
              onClick={() => onToggle?.(true)}
              className="font-medium text-green-600 hover:text-green-500"
            >
              Hyni
            </button>
          </div>
        </div>
      </motion.div>
    </ModalBg>
  );
};

export default RegisterModal;