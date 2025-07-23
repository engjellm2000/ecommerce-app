import { Transition } from '@headlessui/react';
import { find } from 'lodash';
import { FC, ReactElement, useEffect, useState } from 'react';
import { FaBars, FaTimes, FaUser } from 'react-icons/fa';
import { LazyLoadImage } from 'react-lazy-load-image-component';
import { Link } from 'react-router-dom';
import Button from 'src/shared/button/Button';
import { socket, socketService } from 'src/sockets/socket.service';
import { useAppSelector } from 'src/store/store';
import { IReduxState } from 'src/store/store.interface';
import DashboardHeaderSideBar from './mobile/DashboardHeaderSideBar';
import SettingsDropdown from './SettingsDropdown';

const DashboardHeader: FC = (): ReactElement => {
  const seller = useAppSelector((state: IReduxState) => state.seller);
  const buyer = useAppSelector((state: IReduxState) => state.buyer);
  const authUser = useAppSelector((state: IReduxState) => state.authUser);
  const [isDropdownOpen, setIsDropdownOpen] = useState<boolean>(false);
  const [authUsername, setAuthUsername] = useState<string>('');
  const [openSidebar, setOpenSidebar] = useState<boolean>(false);

  useEffect(() => {
    socketService.setupSocketConnection();
    socket.emit('getLoggedInUsers', '');
    socket.on('online', (data: string[]) => {
      const username = find(data, (name: string) => name === authUser.username);
      setAuthUsername(`${username}`);
    });
  }, [authUser.username]);

  return (
    <>
      {openSidebar && <DashboardHeaderSideBar setOpenSidebar={setOpenSidebar} />}
      <header className="sticky top-0 z-50 bg-white border-b border-gray-100 shadow-sm">
        <nav className="relative">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between h-16">
              {/* Left section with logo and mobile menu */}
              <div className="flex items-center gap-4 flex-1">
                {/* Mobile menu button */}
                <div className="lg:hidden">
                  <Button
                    className="p-2 text-gray-600 hover:text-green-500 hover:bg-gray-50 rounded-full transition-colors duration-200"
                    onClick={() => setOpenSidebar(!openSidebar)}
                    label={
                      <>
                        {openSidebar ? (
                          <FaTimes className="h-5 w-5" />
                        ) : (
                          <FaBars className="h-5 w-5" />
                        )}
                      </>
                    }
                    aria-label={openSidebar ? "Mbyll menunë" : "Hap menunë"}
                  />
                </div>

                {/* Logo */}
                <Link
                  to={`/${seller?.username.toLowerCase()}/${seller?._id}/seller_dashboard`}
                  className="flex items-center text-2xl font-bold text-gray-800 hover:text-green-500 transition-colors duration-200 lg:text-3xl"
                >
                  <span className="text-green-500">FreelanceHub</span>
                  <span className="ml-2 text-sm font-medium text-gray-500 hidden sm:block">
                    Dashboard
                  </span>
                </Link>
              </div>

              {/* Desktop Navigation */}
              <div className="hidden lg:flex items-center space-x-2">
                <nav className="flex items-center space-x-2">
                  {/* Orders Link */}
                  <Link
                    to={`/${seller?.username.toLowerCase()}/${seller?._id}/manage_orders`}
                    className="group relative px-4 py-2 text-sm font-medium text-gray-600 hover:text-green-500 transition-colors duration-200 rounded-lg hover:bg-gray-50"
                  >
                    <span>Porositë</span>
                    <div className="absolute bottom-0 left-1/2 h-0.5 w-0 bg-green-500 transition-all duration-300 group-hover:w-8 group-hover:-translate-x-1/2"></div>
                  </Link>

                  {/* Earnings Link */}
                  <Link
                    to={`/${seller?.username.toLowerCase()}/${seller?._id}/manage_earnings`}
                    className="group relative px-4 py-2 text-sm font-medium text-gray-600 hover:text-green-500 transition-colors duration-200 rounded-lg hover:bg-gray-50"
                  >
                    <span>Fitimet</span>
                    <div className="absolute bottom-0 left-1/2 h-0.5 w-0 bg-green-500 transition-all duration-300 group-hover:w-8 group-hover:-translate-x-1/2"></div>
                  </Link>

                  {/* Profile Dropdown */}
                  <div className="relative ml-2">
                    <Button
                      className="flex items-center p-1 rounded-full hover:bg-gray-50 transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2"
                      onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                      label={
                        <div className="relative">
                          <LazyLoadImage
                            src={seller?.profilePicture}
                            alt="Imazhi i profilit"
                            className="h-9 w-9 rounded-full object-cover border-2 border-gray-200 hover:border-green-300 transition-colors duration-200"
                            placeholderSrc="https://placehold.co/36x36?text=P"
                            effect="blur"
                          />
                          {/* Online indicator */}
                          {authUsername === authUser.username && (
                            <span className="absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full border-2 border-white bg-green-500 ring-1 ring-green-500/30">
                              <span className="absolute inset-0 rounded-full bg-green-500 animate-ping opacity-75"></span>
                            </span>
                          )}
                        </div>
                      }
                      aria-label="Hap menunë e profilit"
                    />

                    {/* Dropdown Menu */}
                    <Transition
                      show={isDropdownOpen}
                      enter="transition ease-out duration-200"
                      enterFrom="opacity-0 scale-95 translate-y-1"
                      enterTo="opacity-100 scale-100 translate-y-0"
                      leave="transition ease-in duration-150"
                      leaveFrom="opacity-100 scale-100 translate-y-0"
                      leaveTo="opacity-0 scale-95 translate-y-1"
                    >
                      <div className="absolute right-0 mt-3 w-80 z-50">
                        <SettingsDropdown
                          seller={seller}
                          buyer={buyer}
                          authUser={authUser}
                          type="shitës"
                          setIsDropdownOpen={setIsDropdownOpen}
                        />
                      </div>
                    </Transition>
                  </div>
                </nav>
              </div>

              {/* Mobile profile button */}
              <div className="lg:hidden">
                <Button
                  className="flex items-center p-1 rounded-full hover:bg-gray-50 transition-colors duration-200"
                  onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                  label={
                    <div className="relative">
                      {seller?.profilePicture ? (
                        <LazyLoadImage
                          src={seller.profilePicture}
                          alt="Profili"
                          className="h-8 w-8 rounded-full object-cover border-2 border-gray-200"
                          placeholderSrc="https://placehold.co/32x32?text=P"
                          effect="blur"
                        />
                      ) : (
                        <div className="h-8 w-8 rounded-full bg-gray-100 flex items-center justify-center">
                          <FaUser className="h-4 w-4 text-gray-600" />
                        </div>
                      )}
                      {authUsername === authUser.username && (
                        <span className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full border border-white bg-green-500"></span>
                      )}
                    </div>
                  }
                />

                {/* Mobile Dropdown */}
                <Transition
                  show={isDropdownOpen}
                  enter="transition ease-out duration-200"
                  enterFrom="opacity-0 scale-95"
                  enterTo="opacity-100 scale-100"
                  leave="transition ease-in duration-150"
                  leaveFrom="opacity-100 scale-100"
                  leaveTo="opacity-0 scale-95"
                >
                  <div className="absolute right-4 mt-2 w-72 z-50">
                    <SettingsDropdown
                      seller={seller}
                      buyer={buyer}
                      authUser={authUser}
                      type="shitës"
                      setIsDropdownOpen={setIsDropdownOpen}
                    />
                  </div>
                </Transition>
              </div>
            </div>
          </div>
        </nav>
      </header>
    </>
  );
};

export default DashboardHeader;