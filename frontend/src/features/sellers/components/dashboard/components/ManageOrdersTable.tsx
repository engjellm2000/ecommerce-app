import { FC, ReactElement, useRef, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { IOrderDocument, IOrderMessage, IOrderTableProps } from 'src/features/order/interfaces/order.interface';
import { useCancelOrderMutation } from 'src/features/order/services/order.service';
import Button from 'src/shared/button/Button';
import ApprovalModal from 'src/shared/modals/ApprovalModal';
import { IApprovalModalContent } from 'src/shared/modals/interfaces/modal.interface';
import { lowerCase, showErrorToast, showSuccessToast } from 'src/shared/utils/utils.service';
import { useAppDispatch } from 'src/store/store';

const ManageOrdersTable: FC<IOrderTableProps> = ({ type, orders, orderTypes }): ReactElement => {
  const dispatch = useAppDispatch();
  const [approvalModalContent, setApprovalModalContent] = useState<IApprovalModalContent>();
  const [showCancelModal, setShowCancelModal] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const selectedOrder = useRef<IOrderDocument>();
  const [cancelOrder] = useCancelOrderMutation();

  // Albanian date formatting function
  const formatDateInAlbanian = (dateString: string): string => {
    const date = new Date(dateString);
    
    const albanianMonths = [
      'Janar', 'Shkurt', 'Mars', 'Prill', 'Maj', 'Qershor',
      'Korrik', 'Gusht', 'Shtator', 'Tetor', 'Nëntor', 'Dhjetor'
    ];
    
    const day = date.getDate();
    const month = albanianMonths[date.getMonth()];
    const year = date.getFullYear();
    
    return `${day} ${month}, ${year}`;
  };

  // Validate payment intent format
  const isValidPaymentIntent = (paymentIntent: string | undefined): boolean => {
    if (!paymentIntent || typeof paymentIntent !== 'string') {
      return false;
    }
    
    const trimmed = paymentIntent.trim();
    return trimmed.length > 0 && 
           trimmed !== 'undefined' && 
           trimmed !== 'null' &&
           trimmed.startsWith('pi_') && 
           trimmed.length >= 20;
  };

  // Enhanced error message handling
  const getErrorMessage = (error: unknown): string => {
    if (error && typeof error === 'object') {
      if ('data' in error) {
        const apiError = error as { data?: { message?: string }; status?: number };
        const message = apiError.data?.message || '';
        
        if (message.includes('No such payment_intent')) {
          return 'Kjo porosi nuk mund të anulohet - pagesa nuk u gjet në sistem.';
        }
        if (message.includes('payment_intent') || message.includes('Invalid payment intent')) {
          return 'Informacioni i pagesës është i pavlefshëm.';
        }
        
        return message || `Server error (${apiError.status || 'Unknown'})`;
      }
      
      if ('message' in error) {
        const genericError = error as { message: string };
        const message = genericError.message;
        
        if (message.includes('No such payment_intent')) {
          return 'Kjo porosi nuk mund të anulohet - pagesa nuk u gjet në sistem.';
        }
        if (message.includes('Invalid payment intent')) {
          return 'Informacioni i pagesës është i pavlefshëm.';
        }
        
        return message;
      }
    }
    
    return 'Gabim i papritur gjatë anulimit. Ju lutem provoni përsëri.';
  };

  const onCancelOrder = useCallback(async (): Promise<void> => {
    if (!selectedOrder.current) {
      showErrorToast('Nuk u gjet porosia e zgjedhur.');
      return;
    }

    const order = selectedOrder.current;
    
    // Validate required fields
    if (!order.orderId) {
      showErrorToast('ID e porosisë mungon.');
      return;
    }

    if (!order.sellerId || !order.buyerId) {
      showErrorToast('Informacioni i shitësit ose blerësit mungon.');
      return;
    }

    // Validate payment intent
    if (!isValidPaymentIntent(order.paymentIntent)) {
      console.error('Invalid payment intent:', order.paymentIntent);
      showErrorToast('Kjo porosi nuk mund të anulohet - informacioni i pagesës është i pavlefshëm.');
      return;
    }

    const paymentIntent = order.paymentIntent!.trim();

    try {
      setIsLoading(true);
      setShowCancelModal(false);

      console.log('Cancelling order:', {
        orderId: order.orderId,
        paymentIntent
      });

      const orderData: IOrderMessage = {
        sellerId: String(order.sellerId),
        buyerId: String(order.buyerId),
        purchasedGigs: order.gigId
      };

      const result = await cancelOrder({
        paymentIntentId: paymentIntent,
        orderId: String(order.orderId),
        body: orderData
      }).unwrap();

      console.log('Cancel order result:', result);
      showSuccessToast('Porosia u anulua me sukses.');
      
    } catch (error) {
      console.error('Cancel order error:', error);
      const errorMessage = getErrorMessage(error);
      showErrorToast(`Gabim gjatë anulimit: ${errorMessage}`);
    } finally {
      setIsLoading(false);
    }
  }, [cancelOrder]);

  // Minimal status colors with subtle emerald theme
  const statusColors: Record<string, string> = {
    'ne progres': 'bg-emerald-50 text-emerald-700',
    'neprogres': 'bg-emerald-50 text-emerald-700',
    'inprogress': 'bg-emerald-50 text-emerald-700',
    'dorezuar': 'bg-emerald-100 text-emerald-800',
    'delivered': 'bg-emerald-100 text-emerald-800',
    'kompletuar': 'bg-emerald-100 text-emerald-800',
    'completed': 'bg-emerald-100 text-emerald-800',
    'anuluar': 'bg-gray-100 text-gray-600',
    'cancelled': 'bg-gray-100 text-gray-600'
  };

  const getStatusColor = useCallback((status: string): string => {
    const normalizedStatus = lowerCase(status.replace(/\s+/g, ''));
    return statusColors[normalizedStatus] || statusColors[status] || 'bg-gray-100 text-gray-600';
  }, []);

  // Handle cancel button click
  const handleCancelClick = useCallback((order: IOrderDocument) => {
    setApprovalModalContent({
      header: 'Anulimi i Porosisë',
      body: 'Jeni i sigurt që dëshironi të anuloni këtë porosi? Kjo veprim nuk mund të zhbëhet.',
      btnText: 'Po, Anulo',
      btnColor: 'bg-red-600 hover:bg-red-500',
    });
    setShowCancelModal(true);
    selectedOrder.current = order;
  }, []);

  // Handle modal close
  const handleModalClose = useCallback(() => {
    setShowCancelModal(false);
    selectedOrder.current = undefined;
  }, []);

  // Check if order can be cancelled
  const canCancelOrder = useCallback((order: IOrderDocument): boolean => {
    const validStatuses = ['ne progres', 'inprogress'];
    return validStatuses.includes(lowerCase(order.status)) && 
           isValidPaymentIntent(order.paymentIntent);
  }, []);

  const getTypeTitle = (type: string) => {
    switch (type) {
      case 'active': return 'Porositë Aktive';
      case 'completed': return 'Porositë e Përfunduara';
      case 'cancelled': return 'Porositë e Anuluara';
      case 'delivered': return 'Porositë e Dorëzuara';
      default: return 'Porositë';
    }
  };

  const getEmptyStateText = (type: string) => {
    switch (type) {
      case 'active': return 'aktive';
      case 'completed': return 'të përfunduara';
      case 'cancelled': return 'të anuluara';
      case 'delivered': return 'të dorëzuara';
      default: return '';
    }
  };

  return (
    <>
      {showCancelModal && (
        <ApprovalModal
          approvalModalContent={approvalModalContent}
          onClose={handleModalClose}
          onClick={onCancelOrder}
        />
      )}
      
      {/* Clean minimal container */}
      <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
        {/* Simple header with subtle emerald accent */}
        <div className="bg-white border-b border-gray-200 px-6 py-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-gray-900">
              {getTypeTitle(type)}
            </h2>
            <div className="bg-emerald-50 text-emerald-700 rounded-full px-3 py-1 text-sm font-medium">
              {orderTypes} {orderTypes === 1 ? 'porosi' : 'porosi'}
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="min-w-full">
            {orderTypes > 0 ? (
              <>
                {/* Clean minimal header */}
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Bleresi
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Oferta
                    </th>
                    <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                      {type === 'cancelled' ? 'Anuluar më' : 'Afati i Dorëzimit'}
                    </th>
                    {type === 'completed' && (
                      <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Dorëzuar më
                      </th>
                    )}
                    <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Totali
                    </th>
                    <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Statusi
                    </th>
                    {type === 'active' && (
                      <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Veprime
                      </th>
                    )}
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {orders.map((order: IOrderDocument) => (
                    <tr 
                      key={order.orderId} 
                      className="hover:bg-gray-50 transition-colors duration-150"
                    >
                      {/* Simple buyer info */}
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <img
                            className="h-10 w-10 rounded-full object-cover"
                            src={order.buyerImage}
                            alt={`${order.buyerUsername} avatar`}
                            loading="lazy"
                          />
                          <div className="ml-3">
                            <div className="text-sm font-medium text-gray-900">
                              {order.buyerUsername}
                            </div>
                          </div>
                        </div>
                      </td>
                      
                      {/* Clean gig title */}
                      <td className="px-6 py-4">
                        <div className="max-w-xs">
                          <Link
                            to={`/orders/${order.orderId}/activities`}
                            onClick={() => dispatch({ type: 'updateHeader', payload: 'home' })}
                            className="text-emerald-600 hover:text-emerald-700 hover:underline transition-colors duration-150 text-sm line-clamp-2"
                            title={order.offer.gigTitle}
                          >
                            {order.offer.gigTitle}
                          </Link>
                        </div>
                      </td>
                      
                      {/* Albanian formatted date */}
                      <td className="px-6 py-4 text-center whitespace-nowrap text-sm text-gray-700">
                        {type === 'cancelled' && order.approvedAt
                          ? formatDateInAlbanian(order.approvedAt)
                          : order.offer.newDeliveryDate
                          ? formatDateInAlbanian(order.offer.newDeliveryDate)
                          : 'N/A'}
                      </td>
                      
                      {/* Albanian formatted delivery date for completed orders */}
                      {type === 'completed' && (
                        <td className="px-6 py-4 text-center whitespace-nowrap text-sm text-gray-700">
                          {order.events.orderDelivered
                            ? formatDateInAlbanian(order.events.orderDelivered)
                            : 'N/A'}
                        </td>
                      )}
                      
                      {/* Clean price */}
                      <td className="px-6 py-4 text-center whitespace-nowrap">
                        <span className="text-sm font-semibold text-gray-900">
                          ${order.price.toFixed(2)}
                        </span>
                      </td>
                      
                      {/* Minimal status badge */}
                      <td className="px-6 py-4 text-center whitespace-nowrap">
                        <span
                          className={`inline-block rounded-full px-3 py-1 text-xs font-medium ${getStatusColor(
                            order.status
                          )}`}
                        >
                          {order.status}
                        </span>
                      </td>
                      
                      {/* Simple action button */}
                      {type === 'active' && (
                        <td className="px-6 py-4 text-center whitespace-nowrap">
                          <Button
                            className={`rounded px-4 py-2 text-sm font-medium transition-colors duration-150 ${
                              canCancelOrder(order) && !isLoading
                                ? 'bg-red-600 hover:bg-red-700 text-white'
                                : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                            }`}
                            label={isLoading ? "Anulim..." : "Anulo"}
                            disabled={!canCancelOrder(order) || isLoading}
                            onClick={() => handleCancelClick(order)}
                          />
                        </td>
                      )}
                    </tr>
                  ))}
                </tbody>
              </>
            ) : (
              /* Simple empty state */
              <tbody>
                <tr>
                  <td 
                    className="px-6 py-12 text-center text-gray-500" 
                    colSpan={type === 'active' ? 7 : type === 'completed' ? 7 : 6}
                  >
                    <div className="flex flex-col items-center">
                      <div className="text-4xl mb-3">📋</div>
                      <div className="text-base font-medium mb-1">
                        Nuk ka porosi {getEmptyStateText(type)}
                      </div>
                      <div className="text-sm text-gray-400">
                        Porositë do të shfaqen këtu kur të jenë të disponueshme.
                      </div>
                    </div>
                  </td>
                </tr>
              </tbody>
            )}
          </table>
        </div>
      </div>
    </>
  );
};

export default ManageOrdersTable;