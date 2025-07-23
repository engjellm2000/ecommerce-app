import {
  FC,
  lazy,
  LazyExoticComponent,
  ReactElement,
  useState
} from 'react';
import { FaBars, FaTimes } from 'react-icons/fa';
import { Link } from 'react-router-dom';
import ForgotPasswordModal from 'src/features/auth/components/ForgotPassword';
import LoginModal from 'src/features/auth/components/Login';
import RegisterModal from 'src/features/auth/components/Register';
import { IButtonProps } from 'src/shared/shared.interface';
import { saveToLocalStorage } from 'src/shared/utils/utils.service';

import { IHeader, IHeaderModalProps } from '../interfaces/header.interface';
import HeaderSideBar from './mobile/HeaderSideBar';

const Button: LazyExoticComponent<FC<IButtonProps>> = lazy(() => import('src/shared/button/Button'));

const Header: FC<IHeader> = ({ navClass }): ReactElement => {
  const [showModal, setShowModal] = useState<IHeaderModalProps>({
    login: false,
    register: false,
    forgotPassword: false
  });
  const [openSidebar, setOpenSidebar] = useState<boolean>(false);

  return (
    <>
      {showModal.login && (
        <LoginModal
          onClose={() => setShowModal((item) => ({ ...item, login: false }))}
          onToggle={() => setShowModal((item) => ({ ...item, login: false, register: true }))}
          onTogglePassword={() => setShowModal((item) => ({ ...item, login: false, forgotPassword: true }))}
        />
      )}
      {showModal.register && (
        <RegisterModal
          onClose={() => setShowModal((item) => ({ ...item, register: false }))}
          onToggle={() => setShowModal((item) => ({ ...item, login: true, register: false }))}
        />
      )}
      {showModal.forgotPassword && (
        <ForgotPasswordModal
          onClose={() => setShowModal((item) => ({ ...item, forgotPassword: false }))}
          onToggle={() => setShowModal((item) => ({ ...item, login: true, forgotPassword: false }))}
        />
      )}
      {openSidebar && (
        <HeaderSideBar
          setShowLoginModal={setShowModal}
          setShowRegisterModal={setShowModal}
          setOpenSidebar={setOpenSidebar}
        />
      )}

      <header className="sticky top-0 z-50 bg-white border-b border-gray-100 shadow-sm">
        <nav className={`${navClass}`}>
          <div className="max-w-screen-xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between h-16">
              <Link
                to="/"
                className="text-3xl font-bold text-green-500 hover:text-green-600 transition-colors duration-200"
              >
                FreelanceHub
              </Link>

              <div className="lg:hidden">
                <Button
                  className="text-gray-600 hover:text-green-500 transition-colors"
                  onClick={() => setOpenSidebar(!openSidebar)}
                  label={
                    <>{openSidebar ? <FaTimes className="w-6 h-6" /> : <FaBars className="w-6 h-6" />}</>
                  }
                />
              </div>

              <div className="hidden lg:flex items-center space-x-6">
                <button
                  onClick={() => {
                    setShowModal((item) => ({ ...item, register: true }));
                    saveToLocalStorage('becomeASeller', JSON.stringify(true));
                  }}
                  className="text-sm font-medium text-gray-600 hover:text-green-500 transition-colors"
                >
                  Bëhu ofertues
                </button>

                <button
                  onClick={() => setShowModal((item) => ({ ...item, login: true }))}
                  className="text-sm font-semibold text-gray-600 hover:text-green-500 transition-colors"
                >
                  Kyçu
                </button>

                <button
                  onClick={() => setShowModal((item) => ({ ...item, register: true }))}
                  className="bg-green-500 hover:bg-green-600 text-white text-sm font-semibold px-5 py-2 rounded-full transition-colors duration-200"
                >
                  Regjistrohu
                </button>
              </div>
            </div>
          </div>
        </nav>
      </header>
    </>
  );
};

export default Header;