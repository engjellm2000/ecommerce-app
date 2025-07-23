import { forwardRef, ForwardRefExoticComponent, RefAttributes, useState, useCallback, useMemo } from 'react';
import ChatBox from 'src/features/chat/components/chatbox/ChatBox';
import { IChatBuyerProps, IChatSellerProps } from 'src/features/chat/interfaces/chat.interface';
import { TimeAgo } from 'src/shared/utils/timeago.utils';

import { OrderContext } from '../../context/OrderContext';
import { DivElementRefType, IOrderActivitiesProps } from '../../interfaces/order.interface';
import OrderDelivered from './components/OrderDelivered';
import OrderExtension from './components/OrderExtension';
import OrderPlaced from './components/OrderPlaced';
import OrderReview from './components/OrderReview';

// Albanian month names
const ALBANIAN_MONTHS = [
  'Janar', 'Shkurt', 'Mars', 'Prill', 'Maj', 'Qershor',
  'Korrik', 'Gusht', 'Shtator', 'Tetor', 'Nëntor', 'Dhjetor'
];

// Albanian time ago translations
const ALBANIAN_TIME_AGO = {
  prefixAgo: null,
  prefixFromNow: null,
  suffixAgo: 'më parë',
  suffixFromNow: 'nga tani',
  seconds: 'disa sekonda',
  minute: 'rreth një minutë',
  minutes: '%d minuta',
  hour: 'rreth një orë',
  hours: 'rreth %d orë',
  day: 'një ditë',
  days: '%d ditë',
  month: 'rreth një muaj',
  months: '%d muaj',
  year: 'rreth një vit',
  years: '%d vjet',
  wordSeparator: ' '
};

// Format date in Albanian
const formatAlbanianDate = (dateString: string): string => {
  const date = new Date(dateString);
  const day = date.getDate();
  const month = ALBANIAN_MONTHS[date.getMonth()];
  const year = date.getFullYear();
  return `${day} ${month} ${year}`;
};

const albanianTimeAgo = (dateString: string): string => {
  if (!dateString) return 'Data e paspecifikuar';
  try {
    const formatted = TimeAgo.format(dateString, 'sq', ALBANIAN_TIME_AGO);
    return formatted.replace('about', 'rreth');
  } catch (error) {
    console.error('Error formatting date:', error);
    return 'Data e paspecifikuar';
  }
};

const OrderActivities: ForwardRefExoticComponent<Omit<IOrderActivitiesProps, 'ref'> & RefAttributes<DivElementRefType>> = forwardRef<
  DivElementRefType,
  IOrderActivitiesProps
>((props, ref) => {
  const { order, authUser, viewDeliveryBtnClicked } = props;
  const [showChatBox, setShowChatBox] = useState(false);
  
  // Memoized user role determination
  const userRole = useMemo(() => ({
    isBuyer: authUser?.username === order?.buyerUsername,
    isSeller: authUser?.username === order?.sellerUsername
  }), [authUser?.username, order?.buyerUsername, order?.sellerUsername]);
  
  // Memoized cancellation status
  const isCancelled = useMemo(() => {
    const status = order?.status?.toLowerCase() || '';
    return status.includes('anuluar') || status.includes('cancelled');
  }, [order?.status]);
  
  // Memoized chat props with null safety
  const chatProps = useMemo(() => ({
    seller: {
      username: order?.sellerUsername || '',
      _id: order?.sellerId || '',
      profilePicture: order?.sellerImage || '',
      responseTime: 1
    } as IChatSellerProps,
    buyer: {
      username: order?.buyerUsername || '',
      _id: order?.buyerId || '',
      profilePicture: order?.buyerImage || ''
    } as IChatBuyerProps
  }), [order]);

  // Optimized toggle function
  const toggleChatBox = useCallback(() => {
    setShowChatBox(prev => !prev);
  }, []);

  const closeChatBox = useCallback(() => {
    setShowChatBox(false);
  }, []);

  // Generate role-specific contact message
  const contactMessage = useMemo(() => {
    if (userRole.isBuyer) {
      return `Për të kontaktuar shitësin ${order?.sellerUsername || 'N/A'}`;
    } else if (userRole.isSeller) {
      return `Për të kontaktuar blerësin ${order?.buyerUsername || 'N/A'}`;
    }
    return 'Për të kontaktuar palën tjetër';
  }, [userRole, order?.sellerUsername, order?.buyerUsername]);

  // Enhanced OrderCancelled component with beautiful styling
  const OrderCancelled = () => (
    <div className="relative overflow-hidden rounded-xl bg-gradient-to-br from-red-50 via-white to-red-50 border border-red-200 shadow-lg hover:shadow-xl transition-all duration-300 mx-4 my-3">
      {/* Decorative background pattern */}
      <div className="absolute inset-0 opacity-5">
        <div className="absolute inset-0 bg-gradient-to-r from-red-500 to-pink-500 transform rotate-12 scale-150"></div>
      </div>
      
      <div className="relative p-6">
        <div className="flex items-start gap-4">
          {/* Enhanced icon with animation */}
          <div className="flex-shrink-0">
            <div className="relative">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-red-500 to-red-600 shadow-lg">
                <i className="fas fa-times-circle text-white text-xl animate-pulse"></i>
              </div>
              <div className="absolute -top-1 -right-1 h-4 w-4 bg-red-400 rounded-full animate-ping"></div>
            </div>
          </div>
          
          <div className="flex-1 min-w-0">
            {/* Title with enhanced typography */}
            <div className="mb-4">
              <h3 className="text-2xl font-bold bg-gradient-to-r from-red-600 to-red-800 bg-clip-text text-transparent">
                Porosia u Anulua
              </h3>
              <div className="mt-1 h-1 w-16 bg-gradient-to-r from-red-500 to-red-600 rounded-full"></div>
            </div>
            
            {/* Enhanced order details */}
            <div className="space-y-4">
              <div className="flex items-center gap-3 p-3 bg-white/60 backdrop-blur-sm rounded-lg border border-red-100">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-red-100">
                  <i className="fas fa-calendar-alt text-red-600 text-sm"></i>
                </div>
                <div>
                  <span className="text-sm font-semibold text-gray-700">Data e Anulimit:</span>
                  <span className="ml-2 text-sm text-gray-900 font-medium">
                    {order?.approvedAt ? formatAlbanianDate(order.approvedAt) : 'E paspecifikuar'}
                  </span>
                </div>
              </div>
              
              {/* Role-specific information with enhanced styling */}
              <div className="relative p-4 bg-gradient-to-r from-red-50 to-orange-50 rounded-xl border-l-4 border-red-400 shadow-inner">
                <div className="absolute top-2 right-2">
                  <div className="h-2 w-2 bg-red-400 rounded-full animate-pulse"></div>
                </div>
                
                <div className="space-y-2">
                  <div className="flex items-center gap-2 mb-3">
                    <i className="fas fa-info-circle text-red-600"></i>
                    <span className="font-bold text-red-800">Informacion i Rëndësishëm</span>
                  </div>
                  
                  {userRole.isBuyer && (
                    <div className="space-y-2">
                      <p className="text-sm leading-relaxed text-red-800">
                        <span className="font-semibold">Për Blerësin:</span> Kjo porosi është anuluar zyrtarisht.
                      </p>
                      <p className="text-sm leading-relaxed text-red-700">
                        Nëse keni kryer pagesën, rimbursimi do të processohet automatikisht në llogarinë tuaj brenda 
                        <span className="font-semibold text-red-800"> 5-10 ditëve pune</span>.
                      </p>
                    </div>
                  )}
                  
                  {userRole.isSeller && (
                    <div className="space-y-2">
                      <p className="text-sm leading-relaxed text-red-800">
                        <span className="font-semibold">Për Shitësin:</span> Kjo porosi është anuluar zyrtarisht.
                      </p>
                      <p className="text-sm leading-relaxed text-red-700">
                        Nëse keni filluar të punoni në këtë projekt, ju lutem kontaktoni 
                        <span className="font-semibold text-red-800"> mbështetjen teknike</span> për çdo pyetje.
                      </p>
                    </div>
                  )}
                </div>
              </div>
              
              {/* Order ID with enhanced styling */}
              <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg border border-gray-200">
                <div className="flex items-center gap-2">
                  <i className="fas fa-hashtag text-gray-500 text-xs"></i>
                  <span className="text-xs font-medium text-gray-600">ID e Porosisë:</span>
                </div>
                <span className="text-xs font-mono font-bold text-gray-800 bg-white px-2 py-1 rounded border">
                  #{order?.orderId || 'N/A'}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  // Enhanced contact section
  const ContactSection = () => (
    <div className="relative overflow-hidden rounded-xl bg-gradient-to-br from-blue-50 via-white to-cyan-50 border border-blue-200 shadow-lg hover:shadow-xl transition-all duration-300 mx-4 my-3">
      {/* Decorative background */}
      <div className="absolute inset-0 opacity-10">
        <div className="absolute inset-0 bg-gradient-to-r from-blue-400 to-cyan-400 transform -rotate-12 scale-150"></div>
      </div>
      
      <div className="relative p-6">
        <div className="flex items-start gap-4">
          {/* Enhanced icon */}
          <div className="flex-shrink-0">
            <div className="relative">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-500 to-cyan-500 shadow-lg">
                <i className="fas fa-envelope text-white text-xl"></i>
              </div>
              <div className="absolute -bottom-1 -right-1 h-4 w-4 bg-green-400 rounded-full border-2 border-white"></div>
            </div>
          </div>
          
          <div className="flex-1 min-w-0">
            <div className="mb-3">
              <h3 className="text-lg font-bold text-gray-900 mb-1">Komunikim të Drejtpërdrejtë</h3>
              <div className="h-0.5 w-12 bg-gradient-to-r from-blue-500 to-cyan-500 rounded-full"></div>
            </div>
            
            <p className="text-sm text-gray-700 leading-relaxed mb-4">
              {contactMessage}, ju mund të përdorni sistemin tonë të mesazheve.
            </p>
            
            <button
              onClick={toggleChatBox}
              className="group relative inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-blue-600 to-cyan-600 text-white font-semibold rounded-xl shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 transition-all duration-300 focus:outline-none focus:ring-4 focus:ring-blue-300 focus:ring-opacity-50"
              aria-label="Hap kutinë e mesazheve"
            >
              <i className="fas fa-comments text-sm group-hover:scale-110 transition-transform"></i>
              <span>Shkoni te Mesazhet</span>
              <div className="absolute inset-0 rounded-xl bg-white opacity-0 group-hover:opacity-20 transition-opacity"></div>
            </button>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <OrderContext.Provider value={{ order, authUser, viewDeliveryBtnClicked }}>
      <div className="relative mt-6 rounded-2xl bg-white shadow-xl border border-gray-200 overflow-hidden">
        {/* Header with enhanced styling */}
        <div className="relative bg-gradient-to-r from-gray-800 to-gray-900 px-6 py-4">
          <div className="absolute inset-0 bg-black opacity-10"></div>
          <div className="relative flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-white/20 backdrop-blur-sm">
              <i className="fas fa-shopping-bag text-white"></i>
            </div>
            <div>
              <h2 className="text-lg font-bold text-white">Aktiviteti i Porosisë</h2>
              <p className="text-sm text-gray-300">
                {order?.dateOrdered ? albanianTimeAgo(order.dateOrdered) : 'Data e paspecifikuar'}
              </p>
            </div>
          </div>
        </div>
        
        {/* Content area */}
        <div className="p-2">
          {/* Contact section */}
          <ContactSection />
          
          {/* Order placed component */}
          <div className="mx-2 my-3">
            <OrderPlaced />
          </div>
          
          {/* Conditional rendering based on order status */}
          {isCancelled ? (
            <OrderCancelled />
          ) : (
            <div className="space-y-3">
              {/* Order extension component */}
              <div className="mx-2">
                <OrderExtension />
              </div>
              
              {/* Order delivery component */}
              <div className="mx-2">
                <OrderDelivered ref={ref} />
              </div>
              
              {/* Order review component */}
              <div className="mx-2">
                <OrderReview />
              </div>
            </div>
          )}
        </div>
        
        {/* Enhanced ChatBox modal */}
        {showChatBox && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
            <div className="relative m-4 w-full max-w-4xl max-h-[90vh] overflow-hidden rounded-2xl shadow-2xl">
              <ChatBox 
                seller={chatProps.seller} 
                buyer={chatProps.buyer} 
                gigId={order?.gigId || ''} 
                onClose={closeChatBox}
              />
            </div>
          </div>
        )}
      </div>
    </OrderContext.Provider>
  );
});

OrderActivities.displayName = 'OrderActivities';

export default OrderActivities;