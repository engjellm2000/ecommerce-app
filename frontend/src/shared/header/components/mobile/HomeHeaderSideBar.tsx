import { Transition } from '@headlessui/react';
import { FC, MouseEvent, ReactElement, useState } from 'react';
import {  FaChevronDown, FaChevronRight, FaChevronUp } from 'react-icons/fa';
import { Link, NavigateFunction, useNavigate } from 'react-router-dom';
import { applicationLogout, categories, lowerCase, replaceSpacesWithDash } from 'src/shared/utils/utils.service';
import { socket } from 'src/sockets/socket.service';
import { useAppDispatch, useAppSelector } from 'src/store/store';
import { IReduxState } from 'src/store/store.interface';
import { v4 as uuidv4 } from 'uuid';

import { IHeaderSideBarProps, ISettings } from '../../interfaces/header.interface';
import { updateCategoryContainer } from '../../reducers/category.reducer';
import { updateHeader } from '../../reducers/header.reducer';

const HomeHeaderSideBar: FC<IHeaderSideBarProps> = ({ setOpenSidebar }): ReactElement => {
  const authUser = useAppSelector((state: IReduxState) => state.authUser);
  const seller = useAppSelector((state: IReduxState) => state.seller);
  const buyer = useAppSelector((state: IReduxState) => state.buyer);
  const [isDropdownOpen, setIsDropdownOpen] = useState<boolean>(false);
  const [isCategoriesOpen, setIsCategoriesOpen] = useState<boolean>(false);
  const dispatch = useAppDispatch();
  const navigate: NavigateFunction = useNavigate();
  const isSeller: boolean = buyer?.isSeller ?? false;

  const settings: ISettings[] = [
    {
      id: 1,
      name: 'Shto një ofertë',
      url: `/manage_gigs/new/${seller?._id ?? ''}`,
      show: isSeller,
    },
    {
      id: 2,
      name: 'Kryefaqja',
      url: `/users/${lowerCase(buyer?.username ?? '')}/${buyer?._id ?? ''}/orders`,
      show: true,
    },
    {
      id: 3,
      name: 'Profili',
      url: `/seller_profile/${lowerCase(seller?.username ?? '')}/${seller?._id ?? ''}/edit`,
      show: isSeller,
    },
    {
      id: 4,
      name: 'Parametrat',
      url: `/${lowerCase(buyer?.username ?? '')}/edit`,
      show: true,
    },
  ];

  const toggleDropdown = (event: MouseEvent): void => {
    event.stopPropagation();
    setIsDropdownOpen((prev) => !prev);
  };

  const toggleCategories = (event: MouseEvent): void => {
    event.stopPropagation();
    setIsCategoriesOpen((prev) => !prev);
  };

  const onLogout = async (): Promise<void> => {
    await applicationLogout(dispatch, navigate);
    setOpenSidebar?.(false);
  };

  return (
    <div
      className="fixed inset-0 z-[150] flex bg-black/40 transition-opacity duration-500"
      onClick={() => setOpenSidebar?.(false)}
    >
      <div
        className="absolute left-0 top-0 h-full w-[250px] flex flex-col gap-4 bg-white p-6 shadow-lg animate-fade-in"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sticky top-0 flex flex-col gap-6">
          <div className="flex items-center gap-4 py-3 border-b border-gray-200">
            <img
              src={authUser?.profilePicture ?? 'https://via.placeholder.com/40'}
              alt="profile"
              className="h-10 w-10 rounded-full object-cover border border-indigo-200"
            />
            <span className="text-sm font-semibold text-gray-800">{authUser?.username ?? 'User'}</span>
          </div>
          <Link
            to="/"
            onClick={() => {
              setOpenSidebar?.(false);
              dispatch(updateHeader({ type: 'UPDATE_HEADER', payload: 'home' }));
              dispatch(updateCategoryContainer({ type: 'UPDATE_CATEGORY', payload: true }));
            }}
            className="text-sm font-medium text-gray-600 hover:text-indigo-600 hover:bg-indigo-50 px-3 py-2 rounded-md transition-all duration-200"
          >
            Faqe kryesore
          </Link>
          <Link
            to="/inbox"
            onClick={() => setOpenSidebar?.(false)}
            className="text-sm font-medium text-gray-600 hover:text-indigo-600 hover:bg-indigo-50 px-3 py-2 rounded-md transition-all duration-200"
          >
            Inbox-i
          </Link>
          <Link
            to={`/users/${lowerCase(buyer?.username ?? '')}/${buyer?._id ?? ''}/orders`}
            onClick={() => setOpenSidebar?.(false)}
            className="text-sm font-medium text-gray-600 hover:text-indigo-600 hover:bg-indigo-50 px-3 py-2 rounded-md transition-all duration-200"
          >
            Porositë
          </Link>
          {!isSeller && (
            <Link
              to="/seller_onboarding"
              onClick={() => {
                setOpenSidebar?.(false);
                dispatch(updateHeader({ type: 'UPDATE_HEADER', payload: 'home' }));
                dispatch(updateCategoryContainer({ type: 'UPDATE_CATEGORY', payload: true }));
              }}
              className="text-sm font-medium text-gray-600 hover:text-indigo-600 hover:bg-indigo-50 px-3 py-2 rounded-md transition-all duration-200"
            >
              Bëhu ofertues
            </Link>
          )}
          {isSeller && (
            <Link
              to={`/${lowerCase(authUser?.username ?? '')}/${seller?._id ?? ''}/seller_dashboard`}
              onClick={() => {
                setOpenSidebar?.(false);
                dispatch(updateHeader({ type: 'UPDATE_HEADER', payload: 'sellerDashboard' }));
                dispatch(updateCategoryContainer({ type: 'UPDATE_CATEGORY', payload: true }));
              }}
              className="text-sm font-medium text-gray-600 hover:text-indigo-600 hover:bg-indigo-50 px-3 py-2 rounded-md transition-all duration-200"
            >
              Kalo në oferta
            </Link>
          )}
          <div className="flex flex-col text-sm text-gray-600">
            <button
              onClick={toggleCategories}
              className="flex justify-between items-center px-3 py-2 w-full text-left hover:bg-indigo-50 rounded-md transition-all duration-200"
            >
              Eksploro kategoritë
              {isCategoriesOpen ? <FaChevronUp className="h-4 w-4" /> : <FaChevronDown className="h-4 w-4" />}
            </button>
            <Transition
              show={isCategoriesOpen}
              enter="transition ease-out duration-200 animate-fade-in"
              enterFrom="opacity-0 translate-y-1"
              enterTo="opacity-100 translate-y-0"
              leave="transition ease-in duration-150"
              leaveFrom="opacity-100 translate-y-0"
              leaveTo="opacity-0 translate-y-1"
            >
              <ul className="pl-4 mt-2 space-y-2">
                {categories().map((category: string) => (
                  <li
                    key={uuidv4()}
                    className="flex justify-between items-center text-gray-600 hover:text-indigo-600 hover:bg-indigo-50 px-3 py-2 rounded-md transition-all duration-200"
                  >
                    <Link
                      to={`/categories/${replaceSpacesWithDash(category)}`}
                      onClick={() => {
                        setOpenSidebar?.(false);
                        dispatch(updateHeader({ type: 'UPDATE_HEADER', payload: 'home' }));
                        dispatch(updateCategoryContainer({ type: 'UPDATE_CATEGORY', payload: true }));
                        socket.emit('getLoggedInUsers', '');
                      }}
                      className="flex-1"
                    >
                      {category}
                    </Link>
                    <FaChevronRight className="h-4 w-4" />
                  </li>
                ))}
              </ul>
            </Transition>
          </div>
          <div className="flex flex-col text-sm text-gray-600">
            <button
              onClick={toggleDropdown}
              className="flex justify-between items-center px-3 py-2 w-full text-left hover:bg-indigo-50 rounded-md transition-all duration-200"
            >
              Parametrat e juaja
              {isDropdownOpen ? <FaChevronUp className="h-4 w-4" /> : <FaChevronDown className="h-4 w-4" />}
            </button>
            <Transition
              show={isDropdownOpen}
              enter="transition ease-out duration-200 animate-fade-in"
              enterFrom="opacity-0 translate-y-1"
              enterTo="opacity-100 translate-y-0"
              leave="transition ease-in duration-150"
              leaveFrom="opacity-100 translate-y-0"
              leaveTo="opacity-0 translate-y-1"
            >
              <ul className="pl-4 mt-2 space-y-2">
                {settings.map((setting: ISettings) => (
                  setting.show && (
                    <li
                      key={uuidv4()}
                      className="flex items-center text-gray-600 hover:text-indigo-600 hover:bg-indigo-50 px-3 py-2 rounded-md transition-all duration-200"
                    >
                      <Link
                        to={setting.url}
                        onClick={() => {
                          setOpenSidebar?.(false);
                          dispatch(updateHeader({ type: 'UPDATE_HEADER', payload: 'home' }));
                          dispatch(updateCategoryContainer({
                            type: 'UPDATE_CATEGORY',
                            payload: setting.name !== 'Parametrat',
                          }));
                        }}
                        className="flex-1"
                      >
                        {setting.name}
                      </Link>
                      <FaChevronRight className="h-4 w-4" />
                    </li>
                  )
                ))}
              </ul>
            </Transition>
          </div>
          <button
            onClick={onLogout}
            className="text-sm font-medium text-gray-600 hover:text-red-600 hover:bg-red-50 px-3 py-2 rounded-md transition-all duration-200"
          >
            Shkyçu
          </button>
        </div>
      </div>
    </div>
  );
};

export default HomeHeaderSideBar;