import { FC, ReactElement } from 'react';
import { FaBars } from 'react-icons/fa';
import { Link } from 'react-router-dom';
import Button from 'src/shared/button/Button';
import { useAppDispatch } from 'src/store/store';

import { IHeaderSideBarProps } from '../../interfaces/header.interface';
import { updateCategoryContainer } from '../../reducers/category.reducer';
import { updateHeader } from '../../reducers/header.reducer';
import HeaderSearchInput from '../HeaderSearchInput';

const MobileHeaderSearchInput: FC<IHeaderSideBarProps> = ({ setOpenSidebar }): ReactElement => {
  const dispatch = useAppDispatch();

  return (
    <div className="flex flex-col gap-y-2 md:hidden w-full">
      <div className="flex items-center gap-x-4">
        <label htmlFor="hamburger" className="relative z-20 cursor-pointer px-2">
          <Button
            className="rounded-full p-2 hover:bg-gray-100 transition-all duration-300"
            onClick={() => setOpenSidebar && setOpenSidebar(true)}
            label={<FaBars className="h-5 w-5 text-gray-600" />}
          />
        </label>
        <Link
          to="/"
          onClick={() => {
            dispatch(updateHeader({ type: 'UPDATE_HEADER', payload: 'home' }));
            dispatch(updateCategoryContainer({ type: 'UPDATE_CATEGORY', payload: true }));
          }}
          className="text-2xl font-bold text-gray-900 hover:text-indigo-600 transition-all duration-300"
        >
          Ecommerce
        </Link>
      </div>
      <HeaderSearchInput />
    </div>
  );
};

export default MobileHeaderSearchInput;