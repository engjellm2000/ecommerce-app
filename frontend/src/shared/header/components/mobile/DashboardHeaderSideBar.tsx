import { FC, ReactElement } from 'react';
import { Link, NavigateFunction, useNavigate } from 'react-router-dom';
import { applicationLogout } from 'src/shared/utils/utils.service';
import { useAppDispatch, useAppSelector } from 'src/store/store';
import { IReduxState } from 'src/store/store.interface';

import { IHeaderSideBarProps } from '../../interfaces/header.interface';
import { updateCategoryContainer } from '../../reducers/category.reducer';
import { updateHeader } from '../../reducers/header.reducer';

const DashboardHeaderSideBar: FC<IHeaderSideBarProps> = ({ setOpenSidebar }): ReactElement => {
  const authUser = useAppSelector((state: IReduxState) => state.authUser);
  const seller = useAppSelector((state: IReduxState) => state.seller);
  const dispatch = useAppDispatch();
  const navigate: NavigateFunction = useNavigate();

  const onLogout = async (): Promise<void> => {
    await applicationLogout(dispatch, navigate);
    if (setOpenSidebar) {
      setOpenSidebar(false);
    }
  };

  return (
    <div
      className="fixed left-0 top-0 z-[150] flex h-screen w-full bg-black/40 transition-all duration-500"
      onClick={() => setOpenSidebar && setOpenSidebar(false)}
    >
      <div className="absolute left-0 top-0 flex h-screen w-[250px] flex-col items-start justify-start gap-4 bg-white p-6">
        <div className="sticky top-0 flex w-full flex-col items-start justify-start gap-6 bg-white">
          <div className="flex items-center gap-4 py-3">
            <img
              src={authUser?.profilePicture ?? ''}
              alt="profile"
              className="h-10 w-10 rounded-full object-cover"
            />
            <span className="text-sm font-medium text-gray-600">{authUser?.username}</span>
          </div>
          <Link
            className="text-sm text-gray-600 hover:text-indigo-600 transition-all duration-300"
            to={`/${authUser?.username?.toLowerCase() ?? ''}/${seller?._id ?? ''}/seller_dashboard`}
            onClick={() => {
              if (setOpenSidebar) {
                setOpenSidebar(false);
                dispatch(updateHeader({ type: 'UPDATE_HEADER', payload: 'sellerDashboard' }));
                dispatch(updateCategoryContainer({ type: 'UPDATE_CATEGORY', payload: true }));
              }
            }
          }
          >
            Kryefaqja për ofertuesin
          </Link>
          <Link
            to={`/${authUser?.username?.toLowerCase() ?? ''}/${seller?._id ?? ''}/manage_orders`}
            onClick={() => {
              if (setOpenSidebar) {
                setOpenSidebar(false);
              }
            }}
            className="text-sm text-gray-600 hover:text-indigo-600 transition-all duration-200"
          >
            Porositë
          </Link>
          <Link
            to={`/${authUser?.username?.toLowerCase() ?? ''}/${seller?._id ?? ''}/manage_earnings`}
            onClick={() => {
              if (setOpenSidebar) {
                setOpenSidebar(false);
              }
            }}
            className="text-sm text-gray-600 hover:text-indigo-600 transition-all duration-200"
          >
            Fitimet
          </Link>
          <Link
            to="/"
            onClick={() => {
              if (setOpenSidebar) {
                setOpenSidebar(false);
                dispatch(updateHeader({ type: 'UPDATE_HEADER', payload: 'home' }));
                dispatch(updateCategoryContainer({ type: 'UPDATE_CATEGORY', payload: true }));
              }
            }}
            className="text-sm text-gray-600 hover:text-indigo-600 transition-all duration-200"
          >
            Kalo në blerje
          </Link>
          <Link
            to={`/${authUser?.username?.toLowerCase() ?? ''}/edit`}
            onClick={() => {
              if (setOpenSidebar) {
                setOpenSidebar(false);
                dispatch(updateHeader({ type: 'UPDATE_HEADER', payload: 'home' }));
                dispatch(updateCategoryContainer({ type: 'UPDATE_CATEGORY', payload: true }));
              }
            }}
            className="text-sm text-gray-600 hover:text-indigo-600 transition-all duration-200"
          >
            Parametrat
          </Link>
          <div
            onClick={onLogout}
            className="text-sm text-gray-600 hover:text-red-600 transition-all duration-200"
          >
            Shkyçu
          </div>
        </div>
      </div>
    </div>
  );
};

export default DashboardHeaderSideBar;