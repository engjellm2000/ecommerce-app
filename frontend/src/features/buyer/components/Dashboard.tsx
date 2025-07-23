import { FC, ReactElement, useCallback, useEffect, useMemo, useState } from 'react';
import { useParams } from 'react-router-dom';
import { IOrderDocument } from 'src/features/order/interfaces/order.interface';
import { useGetOrdersByBuyerIdQuery } from 'src/features/order/services/order.service';
import { orderTypes, sellerOrderList, shortenLargeNumbers } from 'src/shared/utils/utils.service';
import { socket, socketService } from 'src/sockets/socket.service';
import { findIndex } from 'lodash';

import BuyerTable from './BuyerTable';

type OrderTab = 'active' | 'completed' | 'cancelled';

// Aligned status constants to match the seller side (Albanian status values)
const BUYER_GIG_STATUS = {
  ACTIVE: 'ne progres',
  COMPLETED: 'kompletuar',
  CANCELLED: 'anuluar',
  IN_PROGRESS: 'ne progres',
  DELIVERED: 'kompletuar'
} as const;

const TAB_LABELS: Record<OrderTab, { label: string; icon: JSX.Element; color: string }> = {
  active: {
    label: 'Porosi aktive',
    icon: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
    ),
    color: 'text-orange-600'
  },
  completed: {
    label: 'Porosi të përfunduara',
    icon: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
    ),
    color: 'text-green-600'
  },
  cancelled: {
    label: 'Porosi të anuluara',
    icon: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
    ),
    color: 'text-red-600'
  }
};

const BuyerDashboard: FC = (): ReactElement => {
  const [type, setType] = useState<OrderTab>('active');
  const { buyerId } = useParams<string>();
  const { data, isSuccess, isLoading } = useGetOrdersByBuyerIdQuery(`${buyerId}`);
  const [ordersState, setOrdersState] = useState<IOrderDocument[]>([]);

  // Initialize orders from API data
  useEffect(() => {
    if (isSuccess && data?.orders) {
      setOrdersState([...data.orders]);
    }
  }, [data, isSuccess]);

  // Handle socket updates
  const handleOrderUpdate = useCallback((order: IOrderDocument) => {
    setOrdersState(prevOrders => {
      const newOrders = [...prevOrders];
      const index = findIndex(newOrders, ['orderId', order.orderId]);
      if (index > -1) {
        newOrders.splice(index, 1, order);
      } else {
        newOrders.push(order);
      }
      return newOrders;
    });
  }, []);

  useEffect(() => {
    socketService.setupSocketConnection();
    socket.emit('getLoggedInUsers', '');
    
    socket.on('order notification', handleOrderUpdate);
    
    return () => {
      socket.off('order notification', handleOrderUpdate);
    };
  }, [handleOrderUpdate]);

  // Memoized order lists for each tab
  const ordersByStatus = useMemo(() => {
    return {
      active: sellerOrderList(BUYER_GIG_STATUS.IN_PROGRESS, ordersState),
      completed: sellerOrderList(BUYER_GIG_STATUS.DELIVERED, ordersState),
      cancelled: sellerOrderList(BUYER_GIG_STATUS.CANCELLED, ordersState)
    };
  }, [ordersState]);

  // Memoized order counts for each tab
  const orderCounts = useMemo(() => {
    return {
      active: orderTypes(BUYER_GIG_STATUS.IN_PROGRESS, ordersState),
      completed: orderTypes(BUYER_GIG_STATUS.DELIVERED, ordersState),
      cancelled: orderTypes(BUYER_GIG_STATUS.CANCELLED, ordersState)
    };
  }, [ordersState]);

  const handleTabChange = useCallback((tabKey: OrderTab) => {
    setType(tabKey);
  }, []);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="flex items-center space-x-3">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-600"></div>
          <span className="text-gray-600 font-medium">Duke ngarkuar porositë...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white w-full">
      {/* Header Section */}
      <div className="border-b border-gray-200 w-full">
        <div className="w-full px-4 sm:px-6 lg:px-8">
          <div className="py-8">
            <h1 className="text-3xl font-bold text-gray-900 mb-2">
              Menaxho porositë
            </h1>
            <p className="text-gray-600">
              Gjurmo dhe menaxho të gjitha porositë e tua në platformë
            </p>
          </div>
        </div>
      </div>

      <div className="w-full px-4 sm:px-6 lg:px-8">
        {/* Tab Navigation - Full Width */}
        <div className="border-b border-gray-200 w-full overflow-x-auto">
          <nav className="flex space-x-8 min-w-full" aria-label="Order tabs">
            {(Object.keys(TAB_LABELS) as OrderTab[]).map((tabKey) => {
              const config = TAB_LABELS[tabKey];
              const count = orderCounts[tabKey];
              const isActive = type === tabKey;
              
              return (
                <button
                  key={tabKey}
                  onClick={() => handleTabChange(tabKey)}
                  className={`
                    flex items-center py-4 px-1 border-b-2 font-medium text-sm transition-colors duration-200 whitespace-nowrap
                    ${isActive
                      ? 'border-green-500 text-green-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                    }
                  `}
                  aria-pressed={isActive}
                  aria-label={`Shfaq ${config.label}`}
                >
                  {config.icon}
                  <span className="ml-2">{config.label}</span>
                  {count > 0 && (
                    <span className={`
                      ml-3 px-2.5 py-0.5 rounded-full text-xs font-semibold
                      ${isActive 
                        ? 'bg-green-100 text-green-800' 
                        : 'bg-gray-100 text-gray-600'
                      }
                    `}>
                      {shortenLargeNumbers(count)}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Filters and Sort - Full Width */}
        <div className="py-6 border-b border-gray-200 w-full">
          <div className="flex items-center justify-between w-full">
            <div className="flex items-center space-x-4">
              <button className="inline-flex items-center px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 transition-colors duration-200">
                <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z" />
                </svg>
                Filtro
              </button>
              <button className="inline-flex items-center px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 transition-colors duration-200">
                <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16V4m0 0L3 8m4-4l4 4m6 0v12m0 0l4-4m-4 4l-4-4" />
                </svg>
                Rendit sipas: Aktiviteti i fundit
              </button>
            </div>
            <div className="text-sm text-gray-500">
              {orderCounts[type]} {orderCounts[type] === 1 ? 'porosi' : 'porosi'}
            </div>
          </div>
        </div>

        {/* Orders Section - Full Width */}
        <div className="bg-white w-full">
          <div className="py-6 w-full">
            <div className="flex items-center justify-between mb-6 w-full">
              <div>
                <h2 className="text-xl font-semibold text-gray-900 flex items-center">
                  {TAB_LABELS[type].icon}
                  <span className="ml-2">{TAB_LABELS[type].label}</span>
                </h2>
                <p className="text-gray-600 mt-1">
                  {orderCounts[type] === 0 
                    ? `Nuk ka ${TAB_LABELS[type].label.toLowerCase()}`
                    : `${shortenLargeNumbers(orderCounts[type])} ${TAB_LABELS[type].label.toLowerCase()}`
                  }
                </p>
              </div>
            </div>

            {/* Orders Table - Full Width with no border radius on mobile */}
            <div className="w-full overflow-hidden rounded-none sm:rounded-lg border border-gray-200">
              <BuyerTable
                type={type}
                orders={ordersByStatus[type]}
                orderTypes={orderCounts[type]}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BuyerDashboard;