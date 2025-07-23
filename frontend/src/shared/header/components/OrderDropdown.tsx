import { FC, ReactElement } from 'react';
import { FaEye, FaShoppingCart } from 'react-icons/fa';
import { Link } from 'react-router-dom';
import { IOrderDocument } from 'src/features/order/interfaces/order.interface';
import { useGetOrdersByBuyerIdQuery } from 'src/features/order/services/order.service';
import { lowerCase } from 'src/shared/utils/utils.service';
import { v4 as uuidv4 } from 'uuid';

import { IHomeHeaderProps } from '../interfaces/header.interface';

const OrderDropdown: FC<IHomeHeaderProps> = ({ buyer, setIsDropdownOpen }): ReactElement => {
  const { data, isSuccess } = useGetOrdersByBuyerIdQuery(`${buyer?._id}`);
  let orders: IOrderDocument[] = [];
  if (isSuccess) {
    orders = data.orders as IOrderDocument[];
  }

  // Status color mapping with Fiverr-inspired styling
  const getStatusColor = (status: string): string => {
    const normalizedStatus = status.toLowerCase().replace(/\s/g, '');
    
    // Albanian translations
    const statusMap: Record<string, { bg: string; text: string; border: string }> = {
      completed: { bg: 'bg-green-100', text: 'text-green-800', border: 'border-green-200' },
      kompletuar: { bg: 'bg-green-100', text: 'text-green-800', border: 'border-green-200' },
      përfunduar: { bg: 'bg-green-100', text: 'text-green-800', border: 'border-green-200' },
      
      inprogress: { bg: 'bg-blue-100', text: 'text-blue-800', border: 'border-blue-200' },
      neprogres: { bg: 'bg-blue-100', text: 'text-blue-800', border: 'border-blue-200' },
      nëprogres: { bg: 'bg-blue-100', text: 'text-blue-800', border: 'border-blue-200' },
      
      cancelled: { bg: 'bg-red-100', text: 'text-red-800', border: 'border-red-600' },
      anuluar: { bg: 'bg-red-100', text: 'text-red-800', border: 'border-red-600' },
      
      delivered: { bg: 'bg-indigo-100', text: 'text-indigo-800', border: 'border-indigo-200' },
      dorëzuar: { bg: 'bg-indigo-100', text: 'text-indigo-800', border: 'border-indigo-200' },
      
      revision: { bg: 'bg-orange-100', text: 'text-orange-800', border: 'border-orange-200' },
      rishikim: { bg: 'bg-orange-100', text: 'text-orange-800', border: 'border-orange-200' },
      
      pending: { bg: 'bg-yellow-100', text: 'text-yellow-800', border: 'border-yellow-200' },
      active: { bg: 'bg-purple-100', text: 'text-purple-800', border: 'border-purple-200' }
    };

    const match = Object.entries(statusMap).find(([key]) => 
      normalizedStatus.includes(key)
    );

    return match 
      ? `${match[1].bg} ${match[1].text} ${match[1].border}` 
      : 'bg-gray-100 text-gray-800 border-gray-200';
  };

  // Translate status to Albanian
  const translateStatus = (status: string): string => {
    const statusMap: Record<string, string> = {
      'completed': 'Kompletuar',
      'in progress': 'Në Progres',
      'cancelled': 'Anulluar',
      'delivered': 'Dorëzuar',
      'revision': 'Rishikim',
      'pending': 'Në Pritje',
      'active': 'Aktiv',
      'kompletuar': 'Kompletuar',
      'anulluar': 'Anulluar',
      'dorëzuar': 'Dorëzuar',
      'rishikim': 'Rishikim',
      'në pritje': 'Në Pritje'
    };

    return statusMap[lowerCase(status)] || status;
  };

  return (
    <div className="w-80 rounded-lg bg-white shadow-lg border border-gray-200 max-h-[24rem] flex flex-col overflow-hidden">
      {/* Header */}
      <div className="bg-gradient-to-r from-gray-800 to-gray-900 px-4 py-3">
        <div className="flex items-center justify-between">
          <h3 className="text-white font-semibold text-sm">Porositë e mia</h3>
          {orders.length > 0 && (
            <span className="bg-white bg-opacity-20 text-white text-xs font-medium px-2 py-1 rounded-full">
              {orders.length}
            </span>
          )}
        </div>
      </div>

      {/* Orders List */}
      <div className="flex-1 overflow-y-auto">
        {orders.length > 0 ? (
          orders.map((order: IOrderDocument) => (
            <Link
              key={uuidv4()}
              to={`/orders/${order.orderId}/activities`}
              className="block border-b border-gray-100 px-4 py-3 hover:bg-gray-50 transition-colors duration-200 group"
              onClick={() => {
                if (setIsDropdownOpen) {
                  setIsDropdownOpen(false);
                }
              }}
            >
              <div className="flex gap-3">
                {/* Order Image */}
                <div className="flex-shrink-0">
                  <img
                    className="h-12 w-16 object-cover rounded border border-gray-200 group-hover:shadow-sm transition-all"
                    src={order.gigCoverImage}
                    alt={order.gigBasicTitle}
                    onError={(e) => {
                      const target = e.target as HTMLImageElement;
                      target.src = '/placeholder-image.png';
                    }}
                  />
                </div>
                
                {/* Order Details */}
                <div className="flex-1 min-w-0">
                  <h4 className="text-sm font-medium text-gray-900 line-clamp-2 mb-1 group-hover:text-green-600 transition-colors">
                    {order.gigBasicTitle}
                  </h4>
                  
                  <div className="flex items-center justify-between">
                    <span 
                      className={`text-xs px-2 py-1 rounded-full font-medium border ${getStatusColor(order.status)}`}
                    >
                      {translateStatus(order.status)}
                    </span>
                    
                    {order.price && (
                      <span className="text-xs font-semibold text-gray-900">
                        €{order.price}
                      </span>
                    )}
                  </div>
                  
                  <div className="flex items-center gap-1 mt-1">
                    <span className="text-xs text-gray-500">nga</span>
                    <span className="text-xs font-medium text-gray-700 truncate">
                      {order.sellerUsername}
                    </span>
                  </div>
                </div>
              </div>
            </Link>
          ))
        ) : (
          <div className="flex flex-col items-center justify-center py-8 px-4 text-center">
            <FaShoppingCart className="text-gray-300 h-10 w-10 mb-3" />
            <p className="text-sm font-medium text-gray-700 mb-1">Nuk ka porosi</p>
            <p className="text-xs text-gray-500">Porositë tuaja do të shfaqen këtu</p>
          </div>
        )}
      </div>

      {/* Footer - View All Link */}
      {orders.length > 0 && (
        <div className="border-t border-gray-200 bg-gray-50">
          <Link
            to={`/users/${lowerCase(`${buyer?.username}`)}/${buyer?._id}/orders`}
            className="flex items-center justify-center py-3 text-green-600 text-sm font-medium hover:bg-green-50 transition-all duration-200"
            onClick={() => {
              if (setIsDropdownOpen) {
                setIsDropdownOpen(false);
              }
            }}
          >
            <FaEye className="mr-2 h-4 w-4" />
            <span>Shiko të gjitha porositë</span>
          </Link>
        </div>
      )}
    </div>
  );
};

export default OrderDropdown;