import { combineReducers, configureStore } from '@reduxjs/toolkit';
import { setupListeners } from '@reduxjs/toolkit/query';
import { TypedUseSelectorHook, useDispatch, useSelector } from 'react-redux';
import { Reducer } from 'redux';
import { FLUSH, PAUSE, PERSIST, persistReducer, PURGE, REGISTER, REHYDRATE } from 'redux-persist';
import storage from 'redux-persist/lib/storage';
import authReducer from 'src/features/auth/reducers/auth.reducer';
import logoutReducer from 'src/features/auth/reducers/logout.reducer';
import buyerReducer from 'src/features/buyer/reducers/buyer.reducer';
import sellerReducer from 'src/features/sellers/reducers/seller.reducer';
import categoryReducer from 'src/shared/header/reducers/category.reducer';
import headerReducer from 'src/shared/header/reducers/header.reducer';
import notificationReducer from 'src/shared/header/reducers/notification.reducer';

import { api } from './api';

// Persist configuration
const persistConfig = {
  key: 'root',
  storage: storage,
  blacklist: ['clientApi', '_persist'],
};

// Combine reducers
const combineReducer = combineReducers({
  [api.reducerPath]: api.reducer,
  authUser: authReducer,
  logout: logoutReducer,
  buyer: buyerReducer,
  seller: sellerReducer,
  header: headerReducer,
  showCategoryContainer: categoryReducer,
  notification: notificationReducer,
});

// Root reducer with logout reset logic
const rootReducers: Reducer<any> = (state, action) => {
  if (action.type === 'logout/logout') {
    state = {} as any; // Reset state on logout
  }
  return combineReducer(state, action);
};

// Persisted reducer with configuration
const persistedReducer = persistReducer(persistConfig, rootReducers);

// Create store (no need to manually specify the type here)
const store = configureStore({
  devTools: true,
  reducer: persistedReducer,
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: [FLUSH, REHYDRATE, PAUSE, PERSIST, PURGE, REGISTER],
      },
    }).concat(api.middleware), // Add api middleware
});

// Set up listeners for the store
setupListeners(store.dispatch);

// RootState is now inferred correctly after store creation
export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;

// Custom hooks for dispatch and selector
export const useAppDispatch = () => useDispatch<AppDispatch>();
export const useAppSelector: TypedUseSelectorHook<RootState> = useSelector;

export { store }; // Export store
