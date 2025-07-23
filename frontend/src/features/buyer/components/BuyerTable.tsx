import { FC, ReactElement } from 'react';
import { Link } from 'react-router-dom';
import { IOrderDocument, IOrderTableProps } from 'src/features/order/interfaces/order.interface';
import { TimeAgo } from 'src/shared/utils/timeago.utils';
import { lowerCase } from 'src/shared/utils/utils.service';
import { useAppDispatch } from 'src/store/store';
import { v4 as uuidv4 } from 'uuid';

const BuyerTable: FC<IOrderTableProps> = ({ type, orders, orderTypes }): ReactElement => {
  const dispatch = useAppDispatch();

  // Fiverr-style status colors
  const statusColors: Record<string, string> = {
    'ne progres': 'bg-orange-50 text-orange-700 border-orange-200',
    'neprogres': 'bg-orange-50 text-orange-700 border-orange-200',
    'inprogress': 'bg-orange-50 text-orange-700 border-orange-200',
    'dorezuar': 'bg-green-50 text-green-700 border-green-200',
    'delivered': 'bg-green-50 text-green-700 border-green-200',
    'kompletuar': 'bg-green-50 text-green-700 border-green-200',
    'completed': 'bg-green-50 text-green-700 border-green-200',
    'anuluar': 'bg-red-50 text-red-700 border-red-200',
    'cancelled': 'bg-red-50 text-red-700 border-red-200'
  };

  // Helper function to get status color with fallback
  const getStatusColor = (status: string): string => {
    const normalizedStatus = lowerCase(status.replace(/ /g, ''));
    return statusColors[normalizedStatus] || statusColors[status] || 'bg-gray-50 text-gray-700 border-gray-200';
  };

  // Status icons
  const getStatusIcon = (status: string) => {
    const normalizedStatus = lowerCase(status.replace(/ /g, ''));
    if (normalizedStatus.includes('progres') || normalizedStatus.includes('progress')) {
      return (
        <svg className="w-3 h-3 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      );
    }
    if (normalizedStatus.includes('kompletuar') || normalizedStatus.includes('completed') || normalizedStatus.includes('dorezuar') || normalizedStatus.includes('delivered')) {
      return (
        <svg className="w-3 h-3 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      );
    }
    if (normalizedStatus.includes('anuluar') || normalizedStatus.includes('cancelled')) {
      return (
        <svg className="w-3 h-3 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      );
    }
    return null;
  };

  if (orderTypes === 0) {
    return (
      <div className="text-center py-16 w-full">
        <div className="w-20 h-20 mx-auto mb-6 rounded-full bg-gray-100 flex items-center justify-center">
          {type === 'active' && (
            <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          )}
          {type === 'completed' && (
            <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          )}
          {type === 'cancelled' && (
            <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          )}
        </div>
        <h3 className="text-lg font-semibold text-gray-900 mb-2">
          Nuk ka porosi {type === 'active' ? 'aktive' : type === 'completed' ? 'të përfunduara' : 'të anuluara'}
        </h3>
        <p className="text-gray-500 max-w-sm mx-auto">
          {type === 'active' && "Porositë e reja do të shfaqen këtu kur t'i bëni."}
          {type === 'completed' && "Porositë e përfunduara do të shfaqen këtu."}
          {type === 'cancelled' && "Porositë e anuluara do të shfaqen këtu."}
        </p>
      </div>
    );
  }

  return (
    <div className="w-full overflow-hidden">
      {orders.map((order: IOrderDocument) => (
        <div key={uuidv4()} className="border-b border-gray-100 hover:bg-gray-50 transition-colors duration-200 w-full">
          <div className="p-4 sm:p-6 w-full">
            <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between w-full space-y-4 lg:space-y-0">
              {/* Left side - Order info */}
              <div className="flex-1 min-w-0 w-full lg:w-auto">
                <div className="flex items-center mb-3">
                  <img
                    className="h-12 w-12 rounded-full object-cover mr-4 flex-shrink-0"
                    src={order.sellerImage}
                    alt={order.sellerUsername}
                  />
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold text-gray-900 text-base truncate">{order.sellerUsername}</p>
                    <div className="flex items-center mt-1">
                      <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium border ${getStatusColor(order.status)}`}>
                        {getStatusIcon(order.status)}
                        {order.status}
                      </span>
                    </div>
                  </div>
                </div>

                <h3 className="text-base font-medium text-gray-900 mb-3 leading-5">
                  <Link
                    to={`/orders/${order.orderId}/activities`}
                    onClick={() => dispatch({ type: 'updateHeader', payload: 'home' })}
                    className="hover:text-green-600 transition-colors duration-200 block"
                    title={order.gigBasicTitle || order.offer?.gigTitle}
                  >
                    {order.gigBasicTitle || order.offer?.gigTitle}
                  </Link>
                </h3>

                <div className="flex flex-col sm:flex-row sm:items-center text-sm text-gray-500 space-y-2 sm:space-y-0 sm:space-x-4">
                  <span className="flex items-center">
                    <svg className="w-4 h-4 mr-1 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3a1 1 0 011-1h6a1 1 0 011 1v4h-8z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 7h12a2 2 0 012 2v10a2 2 0 01-2 2H6a2 2 0 01-2-2V9a2 2 0 012-2z" />
                    </svg>
                    <span className="truncate">Porositur: {TimeAgo.dayMonthYear(`${order.dateOrdered}`)}</span>
                  </span>
                  
                  {type === 'completed' && order.events?.orderDelivered && (
                    <span className="flex items-center">
                      <svg className="w-4 h-4 mr-1 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                      <span className="truncate">Dorëzuar: {TimeAgo.dayMonthYear(`${order.events.orderDelivered}`)}</span>
                    </span>
                  )}
                  
                  {type === 'cancelled' && order.approvedAt && (
                    <span className="flex items-center">
                      <svg className="w-4 h-4 mr-1 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                      <span className="truncate">Anuluar: {TimeAgo.dayMonthYear(`${order.approvedAt}`)}</span>
                    </span>
                  )}
                  
                  {type === 'active' && order.offer?.newDeliveryDate && (
                    <span className="flex items-center">
                      <svg className="w-4 h-4 mr-1 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                      <span className="truncate">Afati: {TimeAgo.dayMonthYear(`${order.offer.newDeliveryDate}`)}</span>
                    </span>
                  )}
                </div>
              </div>

              {/* Right side - Actions and price */}
              <div className="flex flex-col sm:flex-row items-start sm:items-center space-y-4 sm:space-y-0 sm:space-x-6 lg:ml-6 w-full sm:w-auto">
                <div className="text-left sm:text-right">
                  <p className="text-xl font-bold text-gray-900">${order.price}</p>
                  {type === 'completed' && (
                    <button className="mt-2 inline-flex items-center text-sm text-green-600 hover:text-green-700 transition-colors">
                      <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                      </svg>
                      Shkarko
                    </button>
                  )}
                </div>
                
                <div className="flex flex-col space-y-2 w-full sm:w-auto">
                  <button className="w-full sm:w-auto px-4 py-2 text-sm font-medium text-green-600 border border-green-600 rounded hover:bg-green-50 transition-colors duration-200">
                    <svg className="w-4 h-4 mr-2 inline" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                    </svg>
                    Kontakto Shitësin
                  </button>
                  
                  {type === 'active' && (
                    <button className="w-full sm:w-auto px-4 py-2 text-sm font-medium text-gray-600 border border-gray-300 rounded hover:bg-gray-50 transition-colors duration-200">
                      Anulo Porosinë
                    </button>
                  )}
                  
                  {type === 'completed' && (
                    <button className="w-full sm:w-auto px-4 py-2 text-sm font-medium text-gray-600 border border-gray-300 rounded hover:bg-gray-50 transition-colors duration-200">
                      Porosi Përsëri
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};

export default BuyerTable;