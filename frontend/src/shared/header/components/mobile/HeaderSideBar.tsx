import { Transition } from '@headlessui/react';
import { FC, MouseEvent, ReactElement, useState } from 'react';
import { FaChevronDown, FaChevronRight, FaChevronUp } from 'react-icons/fa';
import { categories, saveToLocalStorage } from 'src/shared/utils/utils.service';
import { v4 as uuidv4 } from 'uuid';

import { IHeaderModalProps, IHeaderSideBarProps } from '../../interfaces/header.interface';

const HeaderSideBar: FC<IHeaderSideBarProps> = ({
  setShowRegisterModal,
  setShowLoginModal,
  setOpenSidebar,
}): ReactElement => {
  const [isDropdownOpen, setIsDropdownOpen] = useState<boolean>(false);

  const toggleDropdown = (event: MouseEvent): void => {
    event.stopPropagation();
    setIsDropdownOpen((prev) => !prev);
  };

  return (
    <div
      className="fixed inset-0 z-[150] flex bg-black/40 transition-opacity duration-500"
      onClick={() => {
        setShowRegisterModal?.((prev: IHeaderModalProps) => ({ ...prev, register: false }));
        setShowLoginModal?.((prev: IHeaderModalProps) => ({ ...prev, login: false }));
        setOpenSidebar?.(false);
      }}
    >
      <div
        className="absolute left-0 top-0 h-full w-[250px] flex flex-col gap-4 bg-white p-6 shadow-lg"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sticky top-0 flex flex-col gap-6">
          <button
            onClick={(event: MouseEvent) => {
              event.stopPropagation();
              setShowRegisterModal?.((prev: IHeaderModalProps) => ({ ...prev, register: true }));
              setShowLoginModal?.((prev: IHeaderModalProps) => ({ ...prev, login: false }));
              setOpenSidebar?.(false);
            }}
            className="rounded-full bg-indigo-600 px-6 py-3 text-sm font-medium text-white hover:bg-indigo-700 transition-all duration-200"
          >
            Bashkohu me ne
          </button>
          <button
            onClick={(event: MouseEvent) => {
              event.stopPropagation();
              setShowRegisterModal?.((prev: IHeaderModalProps) => ({ ...prev, register: true }));
              setShowLoginModal?.((prev: IHeaderModalProps) => ({ ...prev, login: false }));
              saveToLocalStorage('becomeASeller', JSON.stringify(true));
              setOpenSidebar?.(false);
            }}
            className="text-sm font-medium text-gray-600 hover:text-indigo-600 hover:bg-indigo-50 px-4 py-2 rounded-md transition-all duration-200"
          >
            Bëhu ofertues
          </button>
          <button
            onClick={(event: MouseEvent) => {
              event.stopPropagation();
              setShowRegisterModal?.((prev: IHeaderModalProps) => ({ ...prev, register: false }));
              setShowLoginModal?.((prev: IHeaderModalProps) => ({ ...prev, login: true }));
              setOpenSidebar?.(false);
            }}
            className="text-sm font-medium text-gray-600 hover:text-indigo-600 hover:bg-indigo-50 px-4 py-2 rounded-md transition-all duration-200"
          >
            Kyçu
          </button>
          <div className="flex flex-col text-sm text-gray-600">
            <button
              onClick={toggleDropdown}
              className="flex justify-between items-center px-4 py-2 w-full text-left hover:bg-indigo-50 rounded-md transition-all duration-200"
            >
              Eksploro kategoritë
              {isDropdownOpen ? <FaChevronUp className="h-4 w-4 text-gray-500" /> : <FaChevronDown className="h-4 w-4 text-gray-500" />}
            </button>
            <Transition
              show={isDropdownOpen}
              enter="transition ease-out duration-200 animateFadeIn"
              enterFrom="opacity-0 translate-y-1"
              enterTo="opacity-100 translate-y-0"
              leave="transition ease-in duration-150"
              leaveFrom="opacity-100 translate-y-0"
              leaveTo="opacity-0 translate-y-1"
            >
              <ul className="pl-4 mt-2 space-y-1">
                {categories().map((category: string) => (
                  <li
                    key={uuidv4()}
                    className="flex justify-between items-center text-gray-600 hover:text-indigo-600 hover:bg-indigo-50 px-4 py-2 rounded-md transition-all duration-200"
                  >
                    <span className="flex-1">{category}</span>
                    <FaChevronRight className="h-4 w-4 text-gray-500" />
                  </li>
                ))}
              </ul>
            </Transition>
          </div>
        </div>
      </div>
    </div>
  );
};

export default HeaderSideBar;