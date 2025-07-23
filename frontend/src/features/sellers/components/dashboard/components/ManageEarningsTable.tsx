import { FC, ReactElement } from 'react';
import { Link } from 'react-router-dom';
import { IOrderDocument, IOrderTableProps } from 'src/features/order/interfaces/order.interface';
import { updateHeader } from 'src/shared/header/reducers/header.reducer';
import { TimeAgo } from 'src/shared/utils/timeago.utils';
import { useAppDispatch } from 'src/store/store';
import { v4 as uuidv4 } from 'uuid';

const ManageEarningsTable: FC<IOrderTableProps> = ({ orders, orderTypes }): ReactElement => {
  const dispatch = useAppDispatch();

  // Platform fee percentage (adjust this based on your actual platform fee)
  const PLATFORM_FEE_PERCENTAGE = 0.2; // 20% platform fee
  const SELLER_EARNINGS_PERCENTAGE = 1 - PLATFORM_FEE_PERCENTAGE; // 80% goes to seller

  // Helper function to calculate seller earnings
  const calculateSellerEarnings = (orderPrice: number): number => {
    return orderPrice * SELLER_EARNINGS_PERCENTAGE;
  };

  // Helper function to format delivery date safely
  const formatDeliveryDate = (order: IOrderDocument): string => {
    // Try multiple possible date fields
    const deliveryDate = order.events?.orderDelivered || 
                         order.approvedAt || 
                         order.dateOrdered;
    
    if (deliveryDate) {
      return TimeAgo.dayMonthYear(`${deliveryDate}`);
    }
    
    return 'N/A';
  };

  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-lg overflow-hidden">
      {/* Header */}
      <div className="bg-gradient-to-r from-emerald-50 to-green-50 px-8 py-6 border-b border-gray-100">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold text-gray-900 mb-1">
              Të ardhurat
            </h2>
            <p className="text-gray-600 text-sm">
              {orderTypes} {orderTypes === 1 ? 'porosi' : 'porosi'} të kompletuara
            </p>
          </div>
          <div className="flex items-center space-x-2">
            <div className="bg-emerald-100 rounded-full p-3">
              <svg className="w-6 h-6 text-emerald-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1" />
              </svg>
            </div>
          </div>
        </div>
      </div>
      
      <div className="overflow-x-auto">
        <table className="w-full">
          {orderTypes > 0 ? (
            <>
              <thead>
                <tr className="bg-gray-50/50">
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                    Data
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                    Përshkrimi
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                    Klienti
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                    ID Porosia
                  </th>
                  <th className="px-6 py-4 text-right text-xs font-semibold text-gray-600 uppercase tracking-wider">
                    Çmimi Total
                  </th>
                  <th className="px-6 py-4 text-right text-xs font-semibold text-gray-600 uppercase tracking-wider">
                    Fitimi im
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {orders.map((order: IOrderDocument) => (
                  <tr
                    key={uuidv4()}
                    className="hover:bg-green-50/30 transition-colors duration-200 group"
                  >
                    <td className="px-6 py-5 whitespace-nowrap">
                      <div className="text-sm font-medium text-gray-900">
                        {formatDeliveryDate(order)}
                      </div>
                    </td>
                    <td className="px-6 py-5 whitespace-nowrap">
                      <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-emerald-100 text-emerald-800 border border-emerald-200">
                        <svg className="w-3 h-3 mr-1" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                        </svg>
                        Kompletuar
                      </span>
                    </td>
                    <td className="px-6 py-5">
                      <div className="text-sm text-gray-900 font-medium">
                        Porosia e përfunduar
                      </div>
                      <div className="text-xs text-gray-500 mt-1">
                        Pagesa e pranuar
                      </div>
                    </td>
                    <td className="px-6 py-5 whitespace-nowrap">
                      <div className="flex items-center">
                        {order.buyerImage ? (
                          <img
                            className="h-8 w-8 rounded-full border-2 border-white shadow-sm mr-3"
                            src={order.buyerImage}
                            alt={order.buyerUsername}
                          />
                        ) : (
                          <div className="h-8 w-8 rounded-full bg-gradient-to-br from-emerald-400 to-green-500 flex items-center justify-center mr-3 border-2 border-white shadow-sm">
                            <span className="text-white text-xs font-semibold">
                              {order.buyerUsername?.charAt(0).toUpperCase()}
                            </span>
                          </div>
                        )}
                        <div>
                          <div className="text-sm font-medium text-gray-900">
                            {order.buyerUsername}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-5 whitespace-nowrap">
                      <Link
                        onClick={() => dispatch(updateHeader('home'))}
                        to={`/orders/${order.orderId}/activities`}
                        className="inline-flex items-center text-emerald-600 hover:text-emerald-800 font-medium text-sm transition-colors duration-200 group-hover:underline"
                        title={`Shiko detajet e porosisë ${order.orderId}`}
                      >
                        #{order.orderId}
                        <svg className="w-4 h-4 ml-1 opacity-0 group-hover:opacity-100 transition-opacity duration-200" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                        </svg>
                      </Link>
                    </td>
                    <td className="px-6 py-5 whitespace-nowrap text-right">
                      <div className="text-sm font-semibold text-gray-900">
                        ${order.price?.toFixed(2) || '0.00'}
                      </div>
                    </td>
                    <td className="px-6 py-5 whitespace-nowrap text-right">
                      <div className="text-sm font-bold text-emerald-600">
                        ${calculateSellerEarnings(order.price || 0).toFixed(2)}
                      </div>
                      <div className="text-xs text-gray-400 mt-1">
                        {Math.round(SELLER_EARNINGS_PERCENTAGE * 100)}% fitim
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
              
              {/* Summary Row */}
              <tfoot>
                <tr className="bg-gradient-to-r from-emerald-50 to-green-50 border-t-2 border-emerald-100">
                  <td colSpan={5} className="px-6 py-6 text-right">
                    <div className="flex items-center justify-end space-x-2">
                      <svg className="w-5 h-5 text-emerald-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 7h6m0 10v-3m-3 3h.01M9 17h.01M9 14h.01M12 14h.01M15 11h.01M12 11h.01M9 11h.01M7 21h10a2 2 0 002-2V5a2 2 0 00-2-2H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
                      </svg>
                      <span className="text-lg font-bold text-gray-900">Total të ardhura:</span>
                    </div>
                  </td>
                  <td className="px-6 py-6 text-right">
                    <div className="text-lg font-bold text-gray-900">
                      ${orders.reduce((sum, order) => sum + (order.price || 0), 0).toFixed(2)}
                    </div>
                    <div className="text-xs text-gray-500">Çmimi bruto</div>
                  </td>
                  <td className="px-6 py-6 text-right">
                    <div className="text-xl font-bold text-emerald-600">
                      ${orders.reduce((sum, order) => sum + calculateSellerEarnings(order.price || 0), 0).toFixed(2)}
                    </div>
                    <div className="text-xs text-gray-500">Fitimi neto</div>
                  </td>
                </tr>
              </tfoot>
            </>
          ) : (
            <tbody>
              <tr>
                <td className="px-8 py-16 text-center" colSpan={7}>
                  <div className="flex flex-col items-center max-w-sm mx-auto">
                    <div className="bg-gradient-to-br from-emerald-100 to-green-100 rounded-full p-6 mb-6">
                      <svg className="w-12 h-12 text-emerald-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1" />
                      </svg>
                    </div>
                    <h3 className="text-xl font-semibold text-gray-900 mb-2">
                      Nuk ka të ardhura ende
                    </h3>
                    <p className="text-gray-500 text-center leading-relaxed">
                      Kur të kompletoni porosinë e parë, të ardhurat tuaja do të shfaqen këtu. 
                      Vazhdoni të punoni në projektet tuaja!
                    </p>
                    <div className="mt-6 flex items-center space-x-2 text-sm text-gray-400">
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                      <span>Të ardhurat do të përditësohen automatikisht</span>
                    </div>
                  </div>
                </td>
              </tr>
            </tbody>
          )}
        </table>
      </div>
    </div>
  );
};

export default ManageEarningsTable;