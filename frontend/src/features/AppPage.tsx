import { FC, ReactElement, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import HomeHeader from 'src/shared/header/components/HomeHeader';
import CircularPageLoader from 'src/shared/page-loader/CircularPageLoader';
import { useAppDispatch, useAppSelector } from 'src/store/store';
import { IReduxState } from 'src/store/store.interface';
import { useCheckCurrentUserQuery } from './auth/services/auth.service';
import { addAuthUser } from './auth/reducers/auth.reducer';
import { addBuyer } from './buyer/reducers/buyer.reducer';
import { addSeller } from './sellers/reducers/seller.reducer';
import { useGetCurrentBuyerByUsernameQuery } from './buyer/services/buyer.service';
import { useGetSellerByUsernameQuery } from './sellers/services/seller.service';
import { getDataFromLocalStorage, saveToSessionStorage } from 'src/shared/utils/utils.service';
import Home from './home/components/Home';
import Index from './index/Index';
import { socket } from 'src/sockets/socket.service';

const AppPage: FC = (): ReactElement => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();

  const authUser = useAppSelector((state: IReduxState) => state.authUser);
  const logoutState = useAppSelector((state: IReduxState) => state.logout);
  const showCategoryContainer = useAppSelector((state: IReduxState) => state.showCategoryContainer);

  const { data: currentUserData, isError, isLoading: isUserLoading } = useCheckCurrentUserQuery(undefined, {
    skip: !authUser?.id
  });
  const { data: buyerData, isLoading: isBuyerLoading } = useGetCurrentBuyerByUsernameQuery(undefined, {
    skip: !authUser?.id
  });
  const { data: sellerData, isLoading: isSellerLoading } = useGetSellerByUsernameQuery(`${authUser?.username}`, {
    skip: !authUser?.id
  });

  const [initialized, setInitialized] = useState(false);

  // Process user state
  useEffect(() => {
    if (authUser?.id && currentUserData?.user) {
      dispatch(addAuthUser({ authInfo: currentUserData.user }));
      dispatch(addBuyer(buyerData?.buyer));
      dispatch(addSeller(sellerData?.seller));
      saveToSessionStorage(JSON.stringify(true), JSON.stringify(currentUserData.user.username));

      const becomeASeller = getDataFromLocalStorage('becomeASeller');
      if (becomeASeller) navigate('/seller_onboarding');

      // Fix: Validate username before emitting
      if (currentUserData.user.username && typeof currentUserData.user.username === 'string' && currentUserData.user.username.trim() !== '') {
        socket.emit('loggedInUsers', currentUserData.user.username);
      }

      setInitialized(true);
    }

    if (!authUser?.id || isError || logoutState) {
      // User is logged out or session invalid
      setInitialized(false);
    }
  }, [authUser?.id, currentUserData, buyerData, sellerData, isError, logoutState, dispatch, navigate]);

  // Cleanup effect for logout
  useEffect(() => {
    return () => {
      // Cleanup when component unmounts or user logs out
      if (logoutState && currentUserData?.user?.username) {
        const username = currentUserData.user.username;
        if (username && typeof username === 'string' && username.trim() !== '') {
          socket.emit('removeLoggedInUser', username);
        }
      }
    };
  }, [logoutState, currentUserData?.user?.username]);

  // Show home if not logged in
  if (!authUser?.id || logoutState) {
    return <Index />;
  }

  // Still fetching user data
  if (!initialized || isUserLoading || isBuyerLoading || isSellerLoading) {
    return <CircularPageLoader />;
  }

  // Authenticated content
  return (
    <>
      <HomeHeader showCategoryContainer={showCategoryContainer} />
      <Home />
    </>
  );
};

export default AppPage;