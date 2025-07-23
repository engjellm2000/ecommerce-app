import { findIndex } from 'lodash';
import { FC, ReactElement, useCallback, useEffect, useMemo, useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import { IOrderDocument } from 'src/features/order/interfaces/order.interface';
import { shortenLargeNumbers } from 'src/shared/utils/utils.service';
import { socket } from 'src/sockets/socket.service';

import { SellerContextType } from '../../interfaces/seller.interface';
import ManageOrdersTable from './components/ManageOrdersTable';

type OrderTab = 'active' | 'delivered' | 'completed' | 'cancelled';

// Normalized status constants to match API responses
const SELLER_GIG_STATUS = {
  ACTIVE: 'ne progres',
  COMPLETED: 'kompletuar', 
  CANCELLED: 'anuluar',
  IN_PROGRESS: 'ne progres',
  DELIVERED: 'dorezuar'
} as const;

// Create alternative status mappings for flexibility
const STATUS_ALIASES: Record<string, string> = {
  'in progress': 'ne progres',
  'inprogress': 'ne progres',
  'neprogres': 'ne progres',
  'active': 'ne progres',
  'completed': 'kompletuar',
  'complete': 'kompletuar',
  'finished': 'kompletuar',
  'delivered': 'dorezuar',
  'delivery': 'dorezuar',
  'cancelled': 'anuluar',
  'canceled': 'anuluar',
  'cancel': 'anuluar'
};

const TAB_LABELS: Record<OrderTab, { label: string; icon: JSX.Element; description: string; color: string }> = {
  active: {
    label: 'Aktive',
    icon: (
      <div className="w-5 h-5 rounded-full bg-gradient-to-r from-emerald-400 to-teal-500 flex items-center justify-center mr-2 shadow-lg">
        <div className="w-2 h-2 bg-white rounded-full animate-pulse"></div>
      </div>
    ),
    description: 'Porositë që janë në proces',
    color: 'emerald'
  },
  delivered: {
    label: 'Dorëzuara',
    icon: (
      <div className="w-5 h-5 rounded-full bg-gradient-to-r from-blue-400 to-cyan-500 flex items-center justify-center mr-2 shadow-lg">
        <svg className="w-3 h-3 text-white" fill="currentColor" viewBox="0 0 20 20">
          <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
        </svg>
      </div>
    ),
    description: 'Porositë që janë dorëzuar dhe presin aprovim',
    color: 'blue'
  },
  completed: {
    label: 'Të Përfunduara',
    icon: (
      <div className="w-5 h-5 rounded-full bg-gradient-to-r from-green-400 to-emerald-500 flex items-center justify-center mr-2 shadow-lg">
        <svg className="w-3 h-3 text-white" fill="currentColor" viewBox="0 0 20 20">
          <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
        </svg>
      </div>
    ),
    description: 'Porositë e përfunduara me sukses',
    color: 'green'
  },
  cancelled: {
    label: 'Anuluara',
    icon: (
      <div className="w-5 h-5 rounded-full bg-gradient-to-r from-red-400 to-pink-500 flex items-center justify-center mr-2 shadow-lg">
        <svg className="w-3 h-3 text-white" fill="currentColor" viewBox="0 0 20 20">
          <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
        </svg>
      </div>
    ),
    description: 'Porositë e anuluara',
    color: 'red'
  }
};

const ManageOrders: FC = (): ReactElement => {
  const [type, setType] = useState<OrderTab>('active');
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const { orders } = useOutletContext<SellerContextType>();
  const [ordersState, setOrdersState] = useState<IOrderDocument[]>([]);

  // Normalize status to handle different formats
  const normalizeStatus = useCallback((status: string): string => {
    const normalized = status.toLowerCase().trim().replace(/\s+/g, '');
    return STATUS_ALIASES[normalized] || STATUS_ALIASES[status.toLowerCase()] || status;
  }, []);

  // Enhanced order filtering with normalized status
  const getOrdersByStatus = useCallback((targetStatus: string, orders: IOrderDocument[]): IOrderDocument[] => {
    return orders.filter(order => {
      const orderStatus = normalizeStatus(order.status);
      const normalizedTarget = normalizeStatus(targetStatus);
      return orderStatus === normalizedTarget;
    });
  }, [normalizeStatus]);

  // Enhanced order counting with normalized status

  // Initialize orders state with loading state
  useEffect(() => {
    setIsLoading(true);
    try {
      console.log('Initializing orders:', orders.length);
      setOrdersState([...orders]);
    } catch (error) {
      console.error('Error initializing orders:', error);
    } finally {
      setIsLoading(false);
    }
  }, [orders]);

  // Enhanced socket handling with error recovery
  const handleOrderUpdate = useCallback((order: IOrderDocument) => {
    console.log('Received order update:', order.orderId, order.status);
    
    setOrdersState(prevOrders => {
      try {
        const newOrders = [...prevOrders];
        const index = findIndex(newOrders, ['orderId', order.orderId]);
        
        if (index > -1) {
          // Update existing order
          newOrders.splice(index, 1, { ...newOrders[index], ...order });
          console.log('Updated existing order:', order.orderId);
        } else {
          // Add new order if not found
          newOrders.push(order);
          console.log('Added new order:', order.orderId);
        }
        
        return newOrders;
      } catch (error) {
        console.error('Error updating order:', error);
        return prevOrders; // Return previous state on error
      }
    });
  }, []);

  const handleOrderRemoval = useCallback((orderId: string) => {
    console.log('Removing order:', orderId);
    
    setOrdersState(prevOrders => {
      return prevOrders.filter(order => order.orderId !== orderId);
    });
  }, []);

  // Socket event handlers
  useEffect(() => {
    const handleOrderNotification = (data: IOrderDocument) => {
      handleOrderUpdate(data);
    };

    const handleOrderCancellation = (data: { orderId: string }) => {
      handleOrderRemoval(data.orderId);
    };

    // Register socket event listeners
    socket.on('order notification', handleOrderNotification);
    socket.on('order cancelled', handleOrderCancellation);
    socket.on('order updated', handleOrderNotification);
    socket.on('order delivered', handleOrderNotification);
    socket.on('order completed', handleOrderNotification);
    
    return () => {
      // Cleanup socket listeners
      socket.off('order notification', handleOrderNotification);
      socket.off('order cancelled', handleOrderCancellation);
      socket.off('order updated', handleOrderNotification);
      socket.off('order delivered', handleOrderNotification);
      socket.off('order completed', handleOrderNotification);
    };
  }, [handleOrderUpdate, handleOrderRemoval]);

  // Memoized order lists for each tab with improved filtering
  const ordersByStatus = useMemo(() => {
    console.log('Computing orders by status, total orders:', ordersState.length);
    
    const result = {
      active: getOrdersByStatus(SELLER_GIG_STATUS.IN_PROGRESS, ordersState),
      delivered: getOrdersByStatus(SELLER_GIG_STATUS.DELIVERED, ordersState),
      completed: getOrdersByStatus(SELLER_GIG_STATUS.COMPLETED, ordersState),
      cancelled: getOrdersByStatus(SELLER_GIG_STATUS.CANCELLED, ordersState)
    };

    console.log('Orders by status:', {
      active: result.active.length,
      delivered: result.delivered.length,
      completed: result.completed.length,
      cancelled: result.cancelled.length
    });

    return result;
  }, [ordersState, getOrdersByStatus]);

  // Memoized order counts for each tab
  const orderCounts = useMemo(() => {
    return {
      active: ordersByStatus.active.length,
      delivered: ordersByStatus.delivered.length,
      completed: ordersByStatus.completed.length,
      cancelled: ordersByStatus.cancelled.length
    };
  }, [ordersByStatus]);

  const handleTabChange = useCallback((tabKey: OrderTab) => {
    console.log('Changing tab to:', tabKey);
    setType(tabKey);
  }, []);

  // Debug information for development
  useEffect(() => {
    if (process.env.NODE_ENV === 'development') {
      console.log('Current orders state:', {
        total: ordersState.length,
        statuses: ordersState.reduce((acc, order) => {
          const status = order.status;
          acc[status] = (acc[status] || 0) + 1;
          return acc;
        }, {} as Record<string, number>)
      });
    }
  }, [ordersState]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-emerald-50">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="flex flex-col items-center justify-center h-96">
            <div className="relative">
              <div className="w-16 h-16 border-4 border-emerald-100 rounded-full animate-spin">
                <div className="absolute top-0 left-0 w-16 h-16 border-4 border-transparent border-t-emerald-500 rounded-full animate-spin"></div>
              </div>
              <div className="absolute inset-0 w-16 h-16 border-4 border-transparent border-r-teal-400 rounded-full animate-spin animation-delay-150"></div>
            </div>
            <div className="mt-6 text-center">
              <h3 className="text-lg font-semibold text-gray-800 mb-2">Duke ngarkuar porositë...</h3>
              <p className="text-gray-600">Ju lutem prisni ndërsa ngarkojmë të dhënat tuaja</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-emerald-50">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header Section */}
        <div className="mb-12">
          <div className="text-center mb-8">
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold bg-gradient-to-r from-emerald-600 via-teal-600 to-green-600 bg-clip-text text-transparent mb-4">
              Menaxho Porositë
            </h1>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto leading-relaxed">
              Menaxho dhe gjurmoni të gjitha porositë tuaja në një vend me kontrollin e plotë dhe transparencë të plotë
            </p>
          </div>
          
          {/* Stats Cards */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
            {(Object.keys(TAB_LABELS) as OrderTab[]).map((tabKey) => {
              const count = orderCounts[tabKey];
              const config = TAB_LABELS[tabKey];
              
              return (
                <div
                  key={tabKey}
                  className="bg-white/80 backdrop-blur-sm rounded-xl p-4 border border-gray-100 shadow-sm hover:shadow-md transition-all duration-300 hover:scale-105"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-2xl font-bold text-gray-800">{shortenLargeNumbers(count)}</p>
                      <p className="text-sm text-gray-600 font-medium">{config.label}</p>
                    </div>
                    {config.icon}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="bg-white/90 backdrop-blur-md rounded-2xl shadow-xl border border-white/20 mb-8 overflow-hidden">
          <div className="p-2">
            <div className="flex flex-col sm:flex-row">
              {(Object.keys(TAB_LABELS) as OrderTab[]).map((tabKey, index) => {
                const orderCount = orderCounts[tabKey];
                const isActive = type === tabKey;
                const config = TAB_LABELS[tabKey];
                
                return (
                  <button
                    key={tabKey}
                    className={`group relative flex-1 flex items-center justify-center px-6 py-4 text-sm font-semibold rounded-xl transition-all duration-300 transform hover:scale-105 focus:outline-none focus:ring-2 focus:ring-emerald-400 focus:ring-offset-2 ${
                      isActive
                        ? 'bg-gradient-to-r from-emerald-500 to-teal-500 text-white shadow-lg shadow-emerald-200'
                        : 'text-gray-600 hover:text-gray-800 hover:bg-gradient-to-r hover:from-gray-50 hover:to-emerald-50'
                    } ${index < Object.keys(TAB_LABELS).length - 1 ? 'mb-2 sm:mb-0 sm:mr-2' : ''}`}
                    onClick={() => handleTabChange(tabKey)}
                    aria-pressed={isActive}
                    aria-label={`Show ${config.label} orders`}
                    title={config.description}
                  >
                    <div className="flex items-center space-x-3">
                      <div className={`transform transition-transform duration-300 ${isActive ? 'scale-110' : 'group-hover:scale-105'}`}>
                        {config.icon}
                      </div>
                      <span className="font-bold tracking-wide">
                        {config.label}
                      </span>
                      {orderCount > 0 && (
                        <span className={`inline-flex items-center justify-center px-3 py-1 rounded-full text-xs font-bold transition-all duration-300 ${
                          isActive 
                            ? 'bg-white/20 text-white backdrop-blur-sm' 
                            : 'bg-emerald-100 text-emerald-700 group-hover:bg-emerald-200'
                        }`}>
                          {shortenLargeNumbers(orderCount)}
                        </span>
                      )}
                    </div>
                    
                    {/* Active Tab Indicator */}
                    {isActive && (
                      <div className="absolute inset-0 rounded-xl ring-2 ring-white/30 ring-inset pointer-events-none"></div>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Content Section */}
        <div className="bg-white/70 backdrop-blur-sm rounded-2xl shadow-xl border border-white/20 overflow-hidden">
          <div className="p-6">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center space-x-3">
                {TAB_LABELS[type].icon}
                <h2 className="text-2xl font-bold text-gray-800">
                  {TAB_LABELS[type].label}
                </h2>
                <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-semibold bg-gradient-to-r from-emerald-100 to-teal-100 text-emerald-700">
                  {orderCounts[type]} porosi
                </span>
              </div>
              
              {orderCounts[type] > 0 && (
                <div className="hidden sm:flex items-center text-sm text-gray-500">
                  <svg className="w-4 h-4 mr-1" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-12a1 1 0 10-2 0v4a1 1 0 00.293.707l2.828 2.829a1 1 0 101.415-1.415L10 9.586V6z" clipRule="evenodd" />
                  </svg>
                  Përditësuar tani
                </div>
              )}
            </div>

            <ManageOrdersTable
              type={type}
              orders={ordersByStatus[type]}
              orderTypes={orderCounts[type]}
            />
          </div>
        </div>

        {/* Empty State Enhancement */}
        {orderCounts[type] === 0 && (
          <div className="text-center py-16">
            <div className="w-24 h-24 mx-auto mb-6 bg-gradient-to-br from-emerald-100 to-teal-100 rounded-full flex items-center justify-center">
              {TAB_LABELS[type].icon}
            </div>
            <h3 className="text-xl font-semibold text-gray-800 mb-2">
              Nuk ka porosi {TAB_LABELS[type].label.toLowerCase()}
            </h3>
            <p className="text-gray-600 max-w-md mx-auto">
              {TAB_LABELS[type].description}
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default ManageOrders;