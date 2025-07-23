import { FC, ReactElement } from 'react';
import { Link, NavigateFunction, useNavigate } from 'react-router-dom';
import { applicationLogout } from 'src/shared/utils/utils.service';
import { useAppDispatch } from 'src/store/store';
import { IHomeHeaderProps } from '../interfaces/header.interface';
import { updateCategoryContainer } from '../reducers/category.reducer';
import { updateHeader } from '../reducers/header.reducer';

const SettingsDropdown: FC<IHomeHeaderProps> = ({ seller, authUser, buyer, type, setIsDropdownOpen }): ReactElement => {
  const navigate: NavigateFunction = useNavigate();
  const dispatch = useAppDispatch();

  const onLogout = (): void => {
    if (setIsDropdownOpen) {
      setIsDropdownOpen(false);
    }
    applicationLogout(dispatch, navigate);
  };

  const handleLinkClick = (headerType: string, categoryContainer: boolean) => {
    if (setIsDropdownOpen) {
      setIsDropdownOpen(false);
    }
    dispatch(updateHeader(headerType));
    dispatch(updateCategoryContainer(categoryContainer));
  };

  return (
    <div className="w-72 rounded-lg bg-white shadow-lg border border-gray-200 overflow-hidden">
      {/* User Info */}
      <div className="bg-gray-800 px-4 py-3">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-full bg-gradient-to-r from-green-500 to-green-700 flex items-center justify-center text-white font-semibold">
            {buyer?.username?.charAt(0).toUpperCase() || 'P'}
          </div>
          <div>
            <p className="text-white font-medium text-sm">{buyer?.username || 'Përdorues'}</p>
            <p className="text-gray-300 text-xs">{type === 'buyer' ? 'Blerës' : 'Shitës'}</p>
          </div>
        </div>
      </div>

      {/* Menu Items */}
      <div className="py-2">
        {buyer?.isSeller && (
          <div className="px-4 py-2">
            <Link
              to={`${type === 'buyer' ? `/${authUser?.username?.toLowerCase() ?? ''}/${seller?._id ?? ''}/seller_dashboard` : '/'}`}
              onClick={() => handleLinkClick('sellerDashboard', true)}
              className="block w-full text-center bg-green-600 hover:bg-green-700 text-white py-2 px-4 rounded text-sm font-medium transition-colors duration-200"
            >
              {type === 'buyer' ? 'Kalo në Shitje' : 'Kalo në Blerje'}
            </Link>
          </div>
        )}

        <ul className="text-sm">
          {buyer?.isSeller && type === 'buyer' && (
            <li>
              <Link
                to={`/manage_gigs/new/${seller?._id ?? ''}`}
                className="flex items-center px-4 py-3 hover:bg-gray-50 text-gray-700 transition-colors duration-200"
                onClick={() => handleLinkClick('home', true)}
              >
                <span className="mr-3">+</span>
                <span>Krijo një Shërbim të Ri</span>
              </Link>
            </li>
          )}

          {type === 'buyer' && (
            <li>
              <Link
                to={`/users/${buyer?.username?.toLowerCase() ?? ''}/${buyer?._id ?? ''}/orders`}
                className="flex items-center px-4 py-3 hover:bg-gray-50 text-gray-700 transition-colors duration-200"
                onClick={() => handleLinkClick('home', true)}
              >
                <span className="mr-3">📦</span>
                <span>Porositë e Mia</span>
              </Link>
            </li>
          )}

          {buyer?.isSeller && type === 'buyer' && (
            <li>
              <Link
                to={`/seller_profile/${seller?.username.toLowerCase() ?? ''}/${seller?._id ?? ''}/edit`}
                className="flex items-center px-4 py-3 hover:bg-gray-50 text-gray-700 transition-colors duration-200"
                onClick={() => handleLinkClick('home', true)}
              >
                <span className="mr-3">👤</span>
                <span>Profili i Shitësit</span>
              </Link>
            </li>
          )}

          <li>
            <Link
              to={`/${buyer?.username?.toLowerCase() ?? ''}/edit`}
              className="flex items-center px-4 py-3 hover:bg-gray-50 text-gray-700 transition-colors duration-200"
              onClick={() => handleLinkClick('home', false)}
            >
              <span className="mr-3">⚙️</span>
              <span>Cilësimet</span>
            </Link>
          </li>
        </ul>
      </div>

      {/* Logout */}
      <div className="border-t border-gray-200">
        <button
          onClick={onLogout}
          className="w-full flex items-center px-4 py-3 text-red-600 hover:bg-red-50 transition-colors duration-200"
        >
          <span className="mr-3">🚪</span>
          <span>Dil</span>
        </button>
      </div>
    </div>
  );
};

export default SettingsDropdown;