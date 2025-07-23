import { PDFDownloadLink } from '@react-pdf/renderer';
import { FC, ReactElement, useRef, useState, useCallback, useMemo } from 'react';
import { 
  FaBox, 
  FaChevronDown, 
  FaChevronUp, 
  FaDownload, 
  FaCalendarAlt, 
  FaUser, 
  FaClock, 
  FaHashtag,
  FaCheckCircle,
  FaExclamationTriangle,
  FaSpinner,
  FaCopy,
  FaEye
} from 'react-icons/fa';
import { Link } from 'react-router-dom';
import { TimeAgo } from 'src/shared/utils/timeago.utils';

import { OrderContext } from '../context/OrderContext';
import { IOrderInvoice, IOrderProps } from '../interfaces/order.interface';
import Invoice from './Invoice/Invoice';

// Enhanced types for better type safety
interface OrderCalculations {
  serviceFee: number;
  basePrice: number;
  totalPrice: number;
  formattedServiceFee: string;
  formattedBasePrice: string;
  formattedTotalPrice: string;
}

// Order status mapping
const ORDER_STATUS_CONFIG = {
  pending: { 
    label: 'Në Pritje', 
    color: 'bg-yellow-100 text-yellow-800 border-yellow-200', 
    icon: FaClock 
  },
  completed: { 
    label: 'E Përfunduar', 
    color: 'bg-green-100 text-green-800 border-green-200', 
    icon: FaCheckCircle 
  },
  cancelled: { 
    label: 'E Anuluar', 
    color: 'bg-red-100 text-red-800 border-red-200', 
    icon: FaExclamationTriangle 
  },
  in_progress: { 
    label: 'Në Proces', 
    color: 'bg-blue-100 text-blue-800 border-blue-200', 
    icon: FaSpinner 
  }
} as const;

const OrderDetailsTable: FC<IOrderProps> = ({ order, authUser }): ReactElement => {
  const [showOrderDetailsPanel, setShowOrderDetailsPanel] = useState<boolean>(false);
  const [copiedOrderId, setCopiedOrderId] = useState<boolean>(false);
  
  // Optimized toggle function
  const toggleOrderDetails = useCallback(() => {
    setShowOrderDetailsPanel(prev => !prev);
  }, []);

  // Copy order ID to clipboard
  const copyOrderId = useCallback(async () => {
    if (order?.orderId) {
      try {
        await navigator.clipboard.writeText(order.orderId.toString());
        setCopiedOrderId(true);
        setTimeout(() => setCopiedOrderId(false), 2000);
      } catch (err) {
        console.error('Failed to copy order ID:', err);
      }
    }
  }, [order?.orderId]);

  // Enhanced type-safe calculations
  const orderCalculations = useMemo((): OrderCalculations | null => {
    if (!order) return null;
    
    // Type-safe number conversion with proper fallbacks
    const parsePrice = (value: unknown): number => {
      if (typeof value === 'number') return value;
      if (typeof value === 'string') return parseFloat(value) || 0;
      return 0;
    };
    
    const serviceFee = parsePrice(order.serviceFee);
    const basePrice = parsePrice(order.price);
    const totalPrice = basePrice + serviceFee;
    
    return {
      serviceFee,
      basePrice,
      totalPrice,
      formattedServiceFee: serviceFee.toFixed(2),
      formattedBasePrice: basePrice.toFixed(2),
      formattedTotalPrice: totalPrice.toFixed(2)
    };
  }, [order?.serviceFee, order?.price]);

  // Enhanced invoice data with better type safety
  const orderInvoice = useRef<IOrderInvoice>({} as IOrderInvoice);
  
  useMemo(() => {
    if (order && Object.keys(order).length > 0 && orderCalculations) {
      orderInvoice.current = {
        invoiceId: order.orderId?.toString() ?? '',
        orderId: order.orderId?.toString() ?? '',
        date: order.dateOrdered?.toString() ?? new Date().toISOString(),
        buyerUsername: order.buyerUsername ?? '',
        orderService: [
          {
            service: order.gigMainTitle ?? 'Shërbim i Paspecifikuar',
            quantity: 1,
            price: orderCalculations.basePrice
          },
          {
            service: 'Tarifa e Shërbimit',
            quantity: 1,
            price: orderCalculations.serviceFee
          }
        ]
      };
    }
  }, [order, orderCalculations]);

  // Check if user is the buyer
  const isBuyer = useMemo(() => 
    order?.buyerUsername === authUser?.username, 
    [order?.buyerUsername, authUser?.username]
  );

  // Format delivery days text
  const formatDeliveryDays = useCallback((days: number) => {
    if (days === 1) return '1 ditë';
    return `${days} ditë`;
  }, []);

  // Get order status configuration
  const orderStatus = useMemo(() => {
    const status = (order?.status as keyof typeof ORDER_STATUS_CONFIG) || 'pending';
    return ORDER_STATUS_CONFIG[status] || ORDER_STATUS_CONFIG.pending;
  }, [order?.status]);

  // Enhanced loading state
  if (!order || !orderCalculations) {
    return (
      <div className="flex rounded-xl bg-gray-50 px-6 py-8 border border-gray-200 animate-pulse">
        <div className="w-full text-center">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-gray-300 mx-auto mb-4">
            <FaBox size={24} className="text-gray-400" />
          </div>
          <div className="h-4 bg-gray-300 rounded w-3/4 mx-auto mb-2"></div>
          <div className="h-3 bg-gray-200 rounded w-1/2 mx-auto"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-white via-blue-50/30 to-white border border-blue-200 shadow-lg hover:shadow-xl transition-all duration-300 mx-4 my-4">
      {/* Enhanced decorative background pattern */}
      <div className="absolute inset-0 opacity-5">
        <div className="absolute inset-0 bg-gradient-to-r from-blue-500 via-purple-500 to-cyan-500 transform rotate-12 scale-150"></div>
        <div className="absolute top-0 right-0 w-40 h-40 bg-gradient-to-br from-blue-400 to-cyan-400 rounded-full opacity-20 transform translate-x-16 -translate-y-16"></div>
        <div className="absolute bottom-0 left-0 w-32 h-32 bg-gradient-to-tr from-purple-400 to-pink-400 rounded-full opacity-20 transform -translate-x-8 translate-y-8"></div>
      </div>
      
      <div className="relative p-6">
        <div className="flex items-start gap-4">
          {/* Enhanced icon with status indicator */}
          <div className="flex-shrink-0">
            <div className="relative">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-500 to-blue-600 shadow-lg">
                <FaBox size={20} className="text-white" />
              </div>
              <div className="absolute -bottom-1 -right-1 h-4 w-4 bg-green-400 rounded-full border-2 border-white shadow-sm"></div>
            </div>
          </div>
          
          <div className="flex-1 min-w-0">
            {/* Enhanced Header with Status */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
              <div className="flex items-center gap-4">
                <div>
                  <h3 className="text-xl font-bold text-gray-900 mb-1">Detajet e Porosisë</h3>
                  <div className="h-0.5 w-16 bg-gradient-to-r from-blue-500 to-cyan-500 rounded-full"></div>
                </div>
                
                {/* Order Status Badge */}
                <div className={`inline-flex items-center gap-2 px-3 py-1 rounded-full border text-sm font-medium ${orderStatus.color}`}>
                  <orderStatus.icon size={12} />
                  <span>{orderStatus.label}</span>
                </div>
              </div>
              
              <div className="flex items-center gap-2">
                {/* View Details Button */}
                <button
                  onClick={toggleOrderDetails}
                  className="group flex items-center gap-2 px-4 py-2 bg-white/80 backdrop-blur-sm border border-blue-200 rounded-xl shadow-sm hover:shadow-md transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-opacity-50"
                  aria-expanded={showOrderDetailsPanel}
                  aria-label={showOrderDetailsPanel ? "Mbyll detajet" : "Shfaq detajet"}
                >
                  <FaEye size={12} className="text-gray-500 group-hover:text-blue-600 transition-colors" />
                  <span className="text-sm font-medium text-gray-700 group-hover:text-blue-600">
                    {showOrderDetailsPanel ? 'Mbyll' : 'Shfaq'}
                  </span>
                  {showOrderDetailsPanel ? (
                    <FaChevronUp size={12} className="text-gray-500 group-hover:text-blue-600 transition-colors" />
                  ) : (
                    <FaChevronDown size={12} className="text-gray-500 group-hover:text-blue-600 transition-colors" />
                  )}
                </button>
              </div>
            </div>

            {/* Quick Order Summary (Always Visible) */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
              <div className="bg-white/60 backdrop-blur-sm rounded-xl p-4 border border-blue-100">
                <div className="flex items-center gap-2 text-sm text-gray-600 mb-1">
                  <FaHashtag size={12} />
                  <span>ID Porosie</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="font-mono font-bold text-gray-900">
                    #{order.orderId ?? 'N/A'}
                  </span>
                  <button
                    onClick={copyOrderId}
                    className="text-gray-400 hover:text-blue-500 transition-colors"
                    title="Kopjo ID-në"
                  >
                    {copiedOrderId ? (
                      <FaCheckCircle size={12} className="text-green-500" />
                    ) : (
                      <FaCopy size={12} />
                    )}
                  </button>
                </div>
              </div>
              
              <div className="bg-white/60 backdrop-blur-sm rounded-xl p-4 border border-blue-100">
                <div className="flex items-center gap-2 text-sm text-gray-600 mb-1">
                  <FaCalendarAlt size={12} />
                  <span>Data</span>
                </div>
                <div className="font-bold text-gray-900">
                  {order.dateOrdered ? TimeAgo.dayMonthYear(order.dateOrdered.toString()) : 'E paspecifikuar'}
                </div>
              </div>
              
              <div className="bg-white/60 backdrop-blur-sm rounded-xl p-4 border border-blue-100">
                <div className="flex items-center gap-2 text-sm text-gray-600 mb-1">
                  <span>💰</span>
                  <span>Totali</span>
                </div>
                <div className="font-bold text-xl text-green-600">
                  ${orderCalculations.formattedTotalPrice}
                </div>
              </div>
            </div>

            {/* Expanded Details Panel */}
            {showOrderDetailsPanel && (
              <div className="space-y-6 animate-in slide-in-from-top duration-300">
                {/* Enhanced Order Summary Header */}
                <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 p-6 bg-gradient-to-r from-white/80 to-blue-50/50 backdrop-blur-sm rounded-xl border border-blue-100 shadow-sm">
                  <div className="flex flex-col sm:flex-row gap-6 text-sm">
                    {/* Buyer Info */}
                    <div className="flex items-center gap-3">
                      <div className="flex h-8 w-8 items-center justify-center rounded-full bg-blue-100">
                        <FaUser className="text-blue-600" size={12} />
                      </div>
                      <div>
                        <span className="text-gray-600 block text-xs">Blerësi</span>
                        <Link 
                          to="#" 
                          className="font-bold text-blue-600 hover:text-blue-800 hover:underline transition-colors"
                        >
                          {order.buyerUsername}
                        </Link>
                      </div>
                    </div>
                    
                    {/* Order Date */}
                    <div className="flex items-center gap-3">
                      <div className="flex h-8 w-8 items-center justify-center rounded-full bg-purple-100">
                        <FaCalendarAlt className="text-purple-600" size={12} />
                      </div>
                      <div>
                        <span className="text-gray-600 block text-xs">Data e Porosisë</span>
                        <span className="font-bold text-gray-800">
                          {order.dateOrdered ? TimeAgo.dayMonthYear(order.dateOrdered.toString()) : 'E paspecifikuar'}
                        </span>
                      </div>
                    </div>
                  </div>
                  
                  {/* Enhanced PDF Download Button */}
                  {isBuyer && (
                    <div className="flex-shrink-0">
                      <PDFDownloadLink
                        document={
                          <OrderContext.Provider value={{ orderInvoice: orderInvoice.current }}>
                            <Invoice />
                          </OrderContext.Provider>
                        }
                        fileName={`fatura-${orderInvoice.current.invoiceId}.pdf`}
                        className="group inline-flex items-center gap-3 px-6 py-3 bg-gradient-to-r from-green-600 via-green-700 to-emerald-700 text-white font-semibold rounded-xl shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 transition-all duration-300 focus:outline-none focus:ring-4 focus:ring-green-300 focus:ring-opacity-50 cursor-pointer no-underline"
                      >
                        <div className="flex h-8 w-8 items-center justify-center rounded-full bg-white/20">
                          <FaDownload 
                            size={14} 
                            className="group-hover:scale-110 transition-transform" 
                          />
                        </div>
                        <div>
                          <div className="text-sm font-bold">Shkarkoni Faturën</div>
                          <div className="text-xs opacity-90">PDF Format</div>
                        </div>
                      </PDFDownloadLink>
                    </div>
                  )}
                </div>

                {/* Enhanced Order Table with better styling */}
                <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead>
                        <tr className="bg-gradient-to-r from-gray-50 via-blue-50/50 to-gray-50 border-b border-gray-200">
                          <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-wider">
                            <div className="flex items-center gap-2">
                              <FaBox size={12} />
                              <span>Artikulli</span>
                            </div>
                          </th>
                          <th className="px-6 py-4 text-center text-xs font-bold text-gray-700 uppercase tracking-wider">
                            Sasia
                          </th>
                          <th className="px-6 py-4 text-center text-xs font-bold text-gray-700 uppercase tracking-wider">
                            <div className="flex items-center justify-center gap-2">
                              <FaClock size={12} />
                              <span>Kohëzgjatja</span>
                            </div>
                          </th>
                          <th className="px-6 py-4 text-right text-xs font-bold text-gray-700 uppercase tracking-wider">
                            Çmimi
                          </th>
                        </tr>
                      </thead>
                      <tbody className="bg-white divide-y divide-gray-100">
                        {/* Main Service Row */}
                        <tr className="hover:bg-gradient-to-r hover:from-blue-50/30 hover:to-transparent transition-all duration-200">
                          <td className="px-6 py-6">
                            <div className="space-y-3">
                              <div className="font-bold text-gray-900 leading-tight text-lg">
                                {order.offer?.gigTitle || order.gigMainTitle || 'Shërbim i Paspecifikuar'}
                              </div>
                              {order.offer?.description && (
                                <div className="text-sm text-gray-600 leading-relaxed bg-gray-50 p-3 rounded-lg border-l-4 border-blue-300">
                                  {order.offer.description}
                                </div>
                              )}
                            </div>
                          </td>
                          <td className="px-6 py-6 text-center">
                            <div className="inline-flex items-center justify-center w-10 h-10 bg-gradient-to-br from-blue-100 to-blue-200 text-blue-800 font-bold rounded-full text-sm shadow-sm">
                              {order.quantity || 1}
                            </div>
                          </td>
                          <td className="px-6 py-6 text-center">
                            <div className="inline-flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-orange-100 to-orange-200 text-orange-800 font-medium rounded-full text-sm shadow-sm">
                              <FaClock size={12} />
                              <span>{formatDeliveryDays(order.offer?.deliveryInDays || 0)}</span>
                            </div>
                          </td>
                          <td className="px-6 py-6 text-right">
                            <div className="inline-flex items-center gap-2 px-4 py-2 bg-gray-50 rounded-lg">
                              <span className="text-xl font-bold text-gray-900">
                                ${orderCalculations.formattedBasePrice}
                              </span>
                            </div>
                          </td>
                        </tr>
                      </tbody>
                      
                      {/* Enhanced Footer */}
                      <tfoot className="bg-gradient-to-r from-gray-50 via-blue-50/30 to-gray-50">
                        <tr className="border-t-2 border-gray-200">
                          <td className="px-6 py-4 font-semibold text-gray-700 text-lg">
                            Tarifa e Shërbimit
                          </td>
                          <td className="px-6 py-4"></td>
                          <td className="px-6 py-4"></td>
                          <td className="px-6 py-4 text-right">
                            <div className="inline-flex items-center gap-2 px-4 py-2 bg-gray-100 rounded-lg">
                              <span className="font-bold text-gray-900 text-lg">
                                ${orderCalculations.formattedServiceFee}
                              </span>
                            </div>
                          </td>
                        </tr>
                        <tr className="border-t-2 border-gray-300 bg-gradient-to-r from-green-50 via-emerald-50 to-green-50">
                          <td className="px-6 py-6">
                            <div className="flex items-center gap-3">
                              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-green-100">
                                <span className="text-green-600 font-bold">💰</span>
                              </div>
                              <div>
                                <div className="font-bold text-gray-900 text-xl">Totali i Përgjithshëm</div>
                                <div className="text-sm text-gray-600">Përfshirë të gjitha taksat</div>
                              </div>
                            </div>
                          </td>
                          <td className="px-6 py-6"></td>
                          <td className="px-6 py-6"></td>
                          <td className="px-6 py-6 text-right">
                            <div className="inline-flex items-center gap-3 px-6 py-3 bg-gradient-to-r from-green-600 via-green-700 to-emerald-700 text-white font-bold rounded-xl shadow-lg">
                              <div className="text-2xl">${orderCalculations.formattedTotalPrice}</div>
                              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-white/20">
                                <FaCheckCircle size={14} />
                              </div>
                            </div>
                          </td>
                        </tr>
                      </tfoot>
                    </table>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default OrderDetailsTable;