import { Transition } from '@headlessui/react';
import { filter, find } from 'lodash';
import { FC, ReactElement, useEffect, useRef, useState } from 'react';
import { FaAngleLeft, FaAngleRight, FaBars, FaRegBell, FaRegEnvelope, FaTimes } from 'react-icons/fa';
import { Link } from 'react-router-dom';
import { addAuthUser } from 'src/features/auth/reducers/auth.reducer';
import { useResendEmailMutation } from 'src/features/auth/services/auth.service';
import { IMessageDocument } from 'src/features/chat/interfaces/chat.interface';
import { IOrderNotifcation } from 'src/features/order/interfaces/order.interface';
import { useGetNotificationsByIdQuery } from 'src/features/order/services/notification.service';
import Banner from 'src/shared/banner/Banner';
import Button from 'src/shared/button/Button';
import useDetectOutsideClick from 'src/shared/hooks/useDetectOutsideClick';
import { IResponse } from 'src/shared/shared.interface';
import { categories, replaceSpacesWithDash, showErrorToast, showSuccessToast } from 'src/shared/utils/utils.service';
import { socket, socketService } from 'src/sockets/socket.service';
import { useAppDispatch, useAppSelector } from 'src/store/store';
import { IReduxState } from 'src/store/store.interface';
import { v4 as uuidv4 } from 'uuid';

import { IHomeHeaderProps } from '../interfaces/header.interface';
import { updateCategoryContainer } from '../reducers/category.reducer';
import { updateHeader } from '../reducers/header.reducer';
import { updateNotification } from '../reducers/notification.reducer';
import HeaderSearchInput from './HeaderSearchInput';
import MessageDropdown from './MessageDropdown';
import HomeHeaderSideBar from './mobile/HomeHeaderSideBar';
import MobileHeaderSearchInput from './mobile/MobileHeaderSearchInput';
import NotificationDropdown from './NotificationDropdown';
import OrderDropdown from './OrderDropdown';
import SettingsDropdown from './SettingsDropdown';

const HomeHeader: FC<IHomeHeaderProps> = ({ showCategoryContainer }): ReactElement => {
  const authUser = useAppSelector((state: IReduxState) => state.authUser);
  const seller = useAppSelector((state: IReduxState) => state.seller);
  const logout = useAppSelector((state: IReduxState) => state.logout);
  const buyer = useAppSelector((state: IReduxState) => state.buyer);
  const notification = useAppSelector((state: IReduxState) => state.notification);
  const settingsDropdownRef = useRef<HTMLDivElement | null>(null);
  const messageDropdownRef = useRef<HTMLDivElement | null>(null);
  const notificationDropdownRef = useRef<HTMLDivElement | null>(null);
  const orderDropdownRef = useRef<HTMLDivElement | null>(null);
  const navElement = useRef<HTMLDivElement | null>(null);
  const [openSidebar, setOpenSidebar] = useState<boolean>(false);
  const [authUsername, setAuthUsername] = useState<string>('');
  const dispatch = useAppDispatch();
  const { data, isSuccess } = useGetNotificationsByIdQuery(`${authUser.username}`, { refetchOnMountOrArgChange: true });
  const [resendEmail] = useResendEmailMutation();

  const [isSettingsDropdown, setIsSettingsDropdown] = useDetectOutsideClick(settingsDropdownRef, false);
  const [isMessageDropdownOpen, setIsMessageDropdownOpen] = useDetectOutsideClick(messageDropdownRef, false);
  const [isNotificationDropdownOpen, setIsNotificationDropdownOpen] = useDetectOutsideClick(notificationDropdownRef, false);
  const [isOrderDropdownOpen, setIsOrderDropdownOpen] = useDetectOutsideClick(orderDropdownRef, false);

  const onResendEmail = async (): Promise<void> => {
    try {
      const result: IResponse = await resendEmail({ userId: authUser.id as number, email: `${authUser.email}` }).unwrap();
      dispatch(addAuthUser({ authInfo: result.user }));
      showSuccessToast('Email-i u dërgua me sukses.');
    } catch (error) {
      showErrorToast('Gabim në dërgimin e email-it.');
    }
  };

  const toggleDropdown = (): void => {
    setIsSettingsDropdown(!isSettingsDropdown);
    setIsMessageDropdownOpen(false);
    setIsNotificationDropdownOpen(false);
    setIsOrderDropdownOpen(false);
  };

  const toggleMessageDropdown = (): void => {
    setIsMessageDropdownOpen(!isMessageDropdownOpen);
    setIsNotificationDropdownOpen(false);
    setIsOrderDropdownOpen(false);
    setIsSettingsDropdown(false);
    dispatch(updateHeader('home'));
    dispatch(updateCategoryContainer(true));
  };

  const toggleOrdersDropdown = (): void => {
    setIsOrderDropdownOpen(!isOrderDropdownOpen);
    setIsMessageDropdownOpen(false);
    setIsNotificationDropdownOpen(false);
    setIsSettingsDropdown(false);
    dispatch(updateHeader('home'));
    dispatch(updateCategoryContainer(true));
  };

  const toggleNotificationDropdown = (): void => {
    setIsNotificationDropdownOpen(!isNotificationDropdownOpen);
    setIsOrderDropdownOpen(false);
    setIsMessageDropdownOpen(false);
    setIsSettingsDropdown(false);
    dispatch(updateHeader('home'));
    dispatch(updateCategoryContainer(true));
  };

  const slideLeft = (): void => {
    if (navElement.current) {
      const maxScrollLeft = navElement.current.scrollWidth + navElement.current.clientWidth;
      navElement.current.scrollLeft = navElement.current.scrollLeft < maxScrollLeft ? navElement.current.scrollLeft - 1000 : maxScrollLeft;
    }
  };

  const slideRight = (): void => {
    if (navElement.current) {
      const maxScrollLeft = navElement.current.scrollWidth - navElement.current.clientWidth;
      navElement.current.scrollLeft = navElement.current.scrollLeft < maxScrollLeft ? navElement.current.scrollLeft + 1000 : maxScrollLeft;
    }
  };

  useEffect(() => {
    socketService.setupSocketConnection();
    socket.emit('getLoggedInUsers', '');
    if (isSuccess) {
      const list: IOrderNotifcation[] = filter(
        data.notifications,
        (item: IOrderNotifcation) => !item.isRead && item.userTo === authUser?.username
      );
      dispatch(updateNotification({ hasUnreadNotification: list.length > 0 }));
    }
  }, [isSuccess, authUser.username, data?.notifications, dispatch]);

  useEffect(() => {
    socket.on('message received', (data: IMessageDocument) => {
      if (data.receiverUsername === `${authUser.username}` && !data.isRead) {
        dispatch(updateNotification({ hasUnreadMessage: true }));
      }
    });

    socket.on('order notification', (_, data: IOrderNotifcation) => {
      if (data.userTo === `${authUser.username}` && !data.isRead) {
        dispatch(updateNotification({ hasUnreadNotification: true }));
      }
    });

    socket.on('online', (data: string[]) => {
      const username = find(data, (name: string) => name === authUser.username);
      setAuthUsername(`${username}`);
    });
  }, [authUser.username, dispatch]);

  return (
    <>
      {openSidebar && <HomeHeaderSideBar setOpenSidebar={setOpenSidebar} />}
      <header className="sticky top-0 z-[120] w-full bg-white shadow-sm">
        {!logout && authUser && !authUser.emailVerified && (
          <Banner
            bgColor="bg-yellow-100"
            textColor="text-yellow-800"
            showLink={true}
            linkText="Dërgo email-in përsëri"
            text="Ju lutemi verifikoni email-in tuaj para se të vazhdoni."
            onClick={onResendEmail}
          />
        )}
        
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex h-16 items-center justify-between">
            {/* Left section - Logo and search */}
            <div className="flex items-center">
              <Button
                className="mr-2 rounded-md p-2 text-gray-700 hover:bg-gray-100 lg:hidden"
                onClick={() => setOpenSidebar(!openSidebar)}
                label={
                  <>{openSidebar ? <FaTimes className="h-5 w-5" /> : <FaBars className="h-5 w-5" />}</>
                }
              />
              
              <Link
                to="/"
                onClick={() => {
                  dispatch(updateHeader('home'));
                  dispatch(updateCategoryContainer(true));
                }}
                className="flex items-center text-xl font-bold text-gray-900"
              >
                <span className="bg-gradient-to-r from-green-500 to-green-700 bg-clip-text text-transparent">FreelanceHub</span>
              </Link>
              
              <div className="ml-6 hidden lg:block">
                <HeaderSearchInput />
              </div>
            </div>

            {/* Right section - Navigation */}
            <div className="hidden items-center space-x-4 lg:flex">
              <div className="flex items-center space-x-4">
                {/* Notification */}
                <div className="relative">
                  <Button
                    className="relative rounded-full p-2 text-gray-700 hover:bg-gray-100"
                    onClick={toggleNotificationDropdown}
                    label={
                      <>
                        <FaRegBell className="h-5 w-5" />
                        {notification?.hasUnreadNotification && (
                          <span className="absolute right-1 top-1 h-2 w-2 rounded-full bg-red-500"></span>
                        )}
                      </>
                    }
                  />
                  <Transition
                    ref={notificationDropdownRef}
                    show={isNotificationDropdownOpen}
                    enter="transition ease-out duration-200"
                    enterFrom="opacity-0 translate-y-1"
                    enterTo="opacity-100 translate-y-0"
                    leave="transition ease-in duration-150"
                    leaveFrom="opacity-100 translate-y-0"
                    leaveTo="opacity-0 translate-y-1"
                  >
                    <div className="absolute right-0 mt-2 w-80 origin-top-right rounded-md bg-white shadow-lg ring-1 ring-black ring-opacity-5 z-50">
                      <NotificationDropdown setIsNotificationDropdownOpen={setIsNotificationDropdownOpen} />
                    </div>
                  </Transition>
                </div>

                {/* Messages */}
                <div className="relative">
                  <Button
                    className="relative rounded-full p-2 text-gray-700 hover:bg-gray-100"
                    onClick={toggleMessageDropdown}
                    label={
                      <>
                        <FaRegEnvelope className="h-5 w-5" />
                        {notification?.hasUnreadMessage && (
                          <span className="absolute right-1 top-1 h-2 w-2 rounded-full bg-red-500"></span>
                        )}
                      </>
                    }
                  />
                  <Transition
                    ref={messageDropdownRef}
                    show={isMessageDropdownOpen}
                    enter="transition ease-out duration-200"
                    enterFrom="opacity-0 translate-y-1"
                    enterTo="opacity-100 translate-y-0"
                    leave="transition ease-in duration-150"
                    leaveFrom="opacity-100 translate-y-0"
                    leaveTo="opacity-0 translate-y-1"
                  >
                    <div className="absolute right-0 mt-2 w-96 origin-top-right rounded-md bg-white shadow-lg ring-1 ring-black ring-opacity-5 z-50">
                      <MessageDropdown setIsMessageDropdownOpen={setIsMessageDropdownOpen} />
                    </div>
                  </Transition>
                </div>

                {/* Orders */}
                <div className="relative">
                  <Button
                    className="rounded-md px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100"
                    onClick={toggleOrdersDropdown}
                    label="Porosite"
                  />
                  <Transition
                    ref={orderDropdownRef}
                    show={isOrderDropdownOpen}
                    enter="transition ease-out duration-200"
                    enterFrom="opacity-0 translate-y-1"
                    enterTo="opacity-100 translate-y-0"
                    leave="transition ease-in duration-150"
                    leaveFrom="opacity-100 translate-y-0"
                    leaveTo="opacity-0 translate-y-1"
                  >
                    <div className="absolute right-0 mt-2 w-80 origin-top-right rounded-md bg-white shadow-lg ring-1 ring-black ring-opacity-5 z-50">
                      <OrderDropdown buyer={buyer} setIsOrderDropdownOpen={setIsOrderDropdownOpen} />
                    </div>
                  </Transition>
                </div>

                {/* Become Seller */}
                {buyer && !buyer.isSeller && (
                  <Link
                    to="/seller_onboarding"
                    className="ml-4 rounded-md bg-green-600 px-4 py-2 text-sm font-medium text-white hover:bg-green-700"
                  >
                    Bëhu Shitës
                  </Link>
                )}

                {/* Profile */}
                <div className="relative ml-4">
                  <Button
                    className="flex items-center space-x-2 rounded-full p-1 hover:bg-gray-100"
                    onClick={toggleDropdown}
                    label={
                      <>
                        <img 
                          src={authUser.profilePicture!} 
                          alt="profile" 
                          className="h-8 w-8 rounded-full object-cover" 
                        />
                        {authUsername === authUser.username && (
                          <span className="absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full border-2 border-white bg-green-500"></span>
                        )}
                      </>
                    }
                  />
                  <Transition
                    ref={settingsDropdownRef}
                    show={isSettingsDropdown}
                    enter="transition ease-out duration-200"
                    enterFrom="opacity-0 translate-y-1"
                    enterTo="opacity-100 translate-y-0"
                    leave="transition ease-in duration-150"
                    leaveFrom="opacity-100 translate-y-0"
                    leaveTo="opacity-0 translate-y-1"
                  >
                    <div className="absolute right-0 mt-2 w-72 origin-top-right rounded-md bg-white shadow-lg ring-1 ring-black ring-opacity-5 z-50">
                      <SettingsDropdown
                        seller={seller}
                        buyer={buyer}
                        authUser={authUser}
                        type="buyer"
                        setIsDropdownOpen={setIsSettingsDropdown}
                      />
                    </div>
                  </Transition>
                </div>
              </div>
            </div>

            {/* Mobile search */}
            <div className="flex lg:hidden">
              <MobileHeaderSearchInput setOpenSidebar={setOpenSidebar} />
            </div>
          </div>
        </div>

        {/* Categories */}
        {showCategoryContainer && (
          <div className="border-t border-gray-200 bg-white">
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
              <div className="flex h-12 items-center justify-between">
                <span onClick={slideLeft} className="flex cursor-pointer pr-2 xl:hidden">
                  <FaAngleLeft size={20} />
                </span>
                <div
                  ref={navElement}
                  className="flex h-full flex-1 items-center space-x-8 overflow-x-auto whitespace-nowrap px-2 scrollbar-hide"
                >
                  {categories().map((category: string) => (
                    <Link
                      key={uuidv4()}
                      to={`/categories/${replaceSpacesWithDash(category)}`}
                      className="text-sm font-medium text-gray-700 hover:text-green-600"
                    >
                      {category}
                    </Link>
                  ))}
                </div>
                <span onClick={slideRight} className="flex cursor-pointer pl-2 xl:hidden">
                  <FaAngleRight size={20} />
                </span>
              </div>
            </div>
          </div>
        )}
      </header>
    </>
  );
};

export default HomeHeader;