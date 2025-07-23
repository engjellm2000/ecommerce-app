import { PDFDownloadLink } from '@react-pdf/renderer';
import { ChangeEvent, FC, ReactElement, useRef, useState } from 'react';
import { NavigateFunction, useNavigate, useParams } from 'react-router';
import { useSearchParams } from 'react-router-dom';
import { ISellerGig } from 'src/features/gigs/interfaces/gig.interface';
import { useGetGigByIdQuery } from 'src/features/gigs/services/gigs.service';
import Button from 'src/shared/button/Button';
import TextAreaInput from 'src/shared/inputs/TextAreaInput';
import { IResponse } from 'src/shared/shared.interface';
import { TimeAgo } from 'src/shared/utils/timeago.utils';
import { deleteFromLocalStorage, generateRandomNumber, getDataFromLocalStorage, showErrorToast, showSuccessToast } from 'src/shared/utils/utils.service';
import { useAppSelector } from 'src/store/store';
import { IReduxState } from 'src/store/store.interface';

import { OrderContext } from '../context/OrderContext';
import { IOffer, IOrderDocument, IOrderInvoice } from '../interfaces/order.interface';
import { useCreateOrderMutation } from '../services/order.service';
import Invoice from './Invoice/Invoice';

const Requirement: FC = (): ReactElement => {
  const buyer = useAppSelector((state: IReduxState) => state.buyer);
  const [requirement, setRequirement] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [downloadAttempted, setDownloadAttempted] = useState<boolean>(false);
  
  const { gigId } = useParams<string>();
  const [searchParams] = useSearchParams({});
  const gigRef = useRef<ISellerGig>();
  const placeholder = 'https://placehold.co/330x220/1a1a2e/ffffff?text=No+Image';
  const navigate: NavigateFunction = useNavigate();
  
  // Enhanced data validation and parsing
  const parseOfferData = (): IOffer | null => {
    try {
      const offerParam = searchParams.get('offer');
      if (!offerParam) {
        showErrorToast('Mungojnë informacionet e ofertës. Ju lutem provoni përsëri.');
        return null;
      }
      return JSON.parse(offerParam);
    } catch (error) {
      console.error('Failed to parse offer data:', error);
      showErrorToast('Të dhëna të pavlefshme të ofertës. Ju lutem provoni përsëri.');
      return null;
    }
  };

  const offer = parseOfferData();
  const order_date = searchParams.get('order_date') || new Date().toISOString();
  
  if (!offer) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-red-50 to-red-100 flex items-center justify-center">
        <div className="bg-white rounded-2xl shadow-2xl p-8 text-center max-w-md">
          <div className="text-red-500 text-6xl mb-4">⚠️</div>
          <h2 className="text-2xl font-bold text-gray-800 mb-4">Të dhëna të pavlefshme të porosisë</h2>
          <p className="text-gray-600 mb-6">Pati një problem në ngarkimin e informacionit të porosisë tuaj.</p>
          <Button
            className="bg-red-500 hover:bg-red-600 text-white px-6 py-3 rounded-xl transition-all duration-300"
            label="Kthehu Mbrapa"
            onClick={() => navigate(-1)}
          />
        </div>
      </div>
    );
  }

  const serviceFee: number = offer.price < 50 ? (5.5 / 100) * offer.price + 2 : (5.5 / 100) * offer.price;
  const totalAmount = offer.price + serviceFee;
  const orderId = `JO${generateRandomNumber(11)}`;
  const invoiceId = `JI${generateRandomNumber(11)}`;
  
  const { data, isLoading, isError, isSuccess } = useGetGigByIdQuery(`${gigId}`);
  const [createOrder] = useCreateOrderMutation();

  if (isSuccess && data?.gig) {
    gigRef.current = data.gig;
  }

  // Enhanced loading state
  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center">
        <div className="bg-white rounded-2xl shadow-2xl p-12 text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-blue-500 mx-auto mb-6"></div>
          <p className="text-xl font-semibold text-gray-700">Po ngarkohen detajet e porosisë tuaj...</p>
        </div>
      </div>
    );
  }

  // Enhanced error state
  if (isError) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-red-50 to-red-100 flex items-center justify-center">
        <div className="bg-white rounded-2xl shadow-2xl p-8 text-center max-w-md">
          <div className="text-red-500 text-6xl mb-4">❌</div>
          <h2 className="text-2xl font-bold text-gray-800 mb-4">Dështim në Ngarkimin e Shërbimit</h2>
          <p className="text-gray-600 mb-6">Nuk mundëm të ngarkonim informacionin e shërbimit. Ju lutem provoni përsëri.</p>
          <Button
            className="bg-red-500 hover:bg-red-600 text-white px-6 py-3 rounded-xl transition-all duration-300"
            label="Rifresko"
            onClick={() => window.location.reload()}
          />
        </div>
      </div>
    );
  }

  const orderInvoice: IOrderInvoice = {
    invoiceId,
    orderId,
    date: new Date().toISOString(),
    buyerUsername: buyer.username || 'Blerës i Panjohur',
    orderService: [
      {
        service: gigRef?.current?.title || offer.gigTitle || 'Shërbim',
        quantity: 1,
        price: offer.price
      },
      {
        service: 'Tarifa e Shërbimit',
        quantity: 1,
        price: serviceFee
      }
    ]
  };

  const validatePaymentIntent = (paymentIntentId: any): string | null => {
    if (!paymentIntentId) {
      console.error('Payment intent ID is missing');
      return null;
    }

    let validatedId: string;

    // Handle JSON string format
    if (typeof paymentIntentId === 'string' && 
        paymentIntentId.startsWith('"') && 
        paymentIntentId.endsWith('"')) {
      try {
        validatedId = JSON.parse(paymentIntentId);
      } catch {
        console.error('Failed to parse JSON payment intent');
        return null;
      }
    } else {
      validatedId = String(paymentIntentId);
    }

    // Comprehensive validation
    if (!validatedId || 
        validatedId.trim() === '' ||
        validatedId === 'undefined' ||
        validatedId === 'null') {
      console.error('Invalid payment intent after processing');
      return null;
    }

    // Stripe format validation
    if (!validatedId.startsWith('pi_') || validatedId.length < 20) {
      console.error('Payment intent ID does not match Stripe format');
      return null;
    }

    return validatedId;
  };

  const safeToISOString = (dateValue: any, fallbackDays = 0): string => {
    if (!dateValue || dateValue === 'undefined' || dateValue === 'null' || dateValue === '') {
      const fallbackDate = new Date(Date.now() + (fallbackDays * 24 * 60 * 60 * 1000));
      return fallbackDate.toISOString();
    }
    
    const date = new Date(dateValue);
    if (isNaN(date.getTime())) {
      console.warn(`Invalid date: "${dateValue}", using fallback`);
      const fallbackDate = new Date(Date.now() + (fallbackDays * 24 * 60 * 60 * 1000));
      return fallbackDate.toISOString();
    }
    
    return date.toISOString();
  };

  const startOrder = async (): Promise<void> => {
    if (isSubmitting) return;
    
    setIsSubmitting(true);
    
    try {
      const rawPaymentIntentId = getDataFromLocalStorage('paymentIntentId');
      const validatedPaymentIntentId = validatePaymentIntent(rawPaymentIntentId);

      if (!validatedPaymentIntentId) {
        showErrorToast('Informacion i pavlefshëm pagese. Ju lutem plotësoni fillimisht pagesën.');
        return;
      }

      const order: IOrderDocument = {
        offer: {
          gigTitle: offer.gigTitle,
          price: offer.price,
          description: offer.description,
          deliveryInDays: Number(offer.deliveryInDays) || 7,
          oldDeliveryDate: safeToISOString(offer.oldDeliveryDate, 0),
          newDeliveryDate: safeToISOString(offer.newDeliveryDate, offer.deliveryInDays || 7),
          accepted: true,
          cancelled: offer.cancelled || false
        },
        gigId: String(gigId),
        sellerId: String(gigRef?.current?.sellerId || ''),
        sellerImage: String(gigRef?.current?.profilePicture || ''),
        sellerUsername: String(gigRef?.current?.username || ''),
        sellerEmail: String(gigRef?.current?.email || ''),
        gigCoverImage: String(gigRef?.current?.coverImage || ''),
        gigMainTitle: String(gigRef?.current?.title || ''),
        gigBasicTitle: String(gigRef?.current?.basicTitle || ''),
        gigBasicDescription: String(gigRef?.current?.basicDescription || ''),
        buyerId: String(buyer._id || ''),
        buyerUsername: String(buyer.username || ''),
        buyerImage: String(buyer.profilePicture || ''),
        buyerEmail: String(buyer.email || ''),
        status: 'ne progres',
        orderId,
        invoiceId,
        quantity: 1,
        dateOrdered: new Date().toISOString(),
        price: offer.price,
        requirements: requirement.trim() || 'Nuk janë dhënë kërkesa specifike.',
        paymentIntent: validatedPaymentIntentId,
        events: {
          placeOrder: order_date,
          requirements: new Date().toISOString(),
          orderStarted: new Date().toISOString()
        }
      };
      
      console.log('Creating order:', {
        orderId: order.orderId,
        paymentIntent: order.paymentIntent,
        buyerId: order.buyerId
      });
      
      const response: IResponse = await createOrder(order).unwrap();
      
      showSuccessToast('Porosia u krijua me sukses! Po ridrejtoheni...');
      
      // Small delay for better UX
      setTimeout(() => {
        navigate(`/orders/${orderId}/activities`, { state: response?.order });
        deleteFromLocalStorage('paymentIntentId');
      }, 1000);
      
    } catch (error) {
      console.error('Order creation error:', error);
      
      let errorMessage = 'Ndodhi një gabim i papritur. Ju lutem provoni përsëri.';
      
      if (error && typeof error === 'object') {
        if ('data' in error) {
          const apiError = error as { data?: { message?: string }; status?: number };
          errorMessage = apiError.data?.message || `Gabim serveri (${apiError.status})`;
        } else if ('message' in error) {
          const genericError = error as { message: string };
          errorMessage = genericError.message;
        }
      }
      
      showErrorToast(`Dështoi krijimi i porosisë: ${errorMessage}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDownload = () => {
    setDownloadAttempted(true);
    setTimeout(() => setDownloadAttempted(false), 2000);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100">
      {/* Animated background elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-gradient-to-r from-blue-400 to-purple-500 rounded-full opacity-10 animate-pulse"></div>
        <div className="absolute -bottom-40 -left-40 w-96 h-96 bg-gradient-to-r from-green-400 to-blue-500 rounded-full opacity-10 animate-pulse delay-1000"></div>
      </div>

      <div className="container mx-auto px-4 py-8 relative z-10">
        <div className="grid lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Success Message */}
            <div className="bg-gradient-to-r from-emerald-500 to-teal-600 rounded-2xl shadow-2xl p-6 text-white transform hover:scale-[1.02] transition-all duration-300">
              <div className="flex items-center space-x-4">
                <div className="flex-shrink-0">
                  <div className="w-12 h-12 bg-white bg-opacity-20 rounded-full flex items-center justify-center">
                    <span className="text-2xl">🎉</span>
                  </div>
                </div>
                <div className="flex-1">
                  <h2 className="text-2xl font-bold mb-2">Faleminderit për blerjen tuaj!</h2>
                  <div className="flex items-center space-x-2">
                    <span>Ju mund të</span>
                    <PDFDownloadLink
                      document={
                        <OrderContext.Provider value={{ orderInvoice }}>
                          <Invoice />
                        </OrderContext.Provider>
                      }
                      fileName={`${orderInvoice.invoiceId}.pdf`}
                    >
                      <button 
                        onClick={handleDownload}
                        className={`inline-flex items-center space-x-2 bg-white bg-opacity-20 hover:bg-opacity-30 px-4 py-2 rounded-xl transition-all duration-300 ${downloadAttempted ? 'animate-bounce' : ''}`}
                      >
                        <span className="text-sm font-semibold">📄 Shkarko Faturën</span>
                      </button>
                    </PDFDownloadLink>
                  </div>
                </div>
              </div>
            </div>

            {/* Requirements Section */}
            <div className="bg-white rounded-2xl shadow-xl overflow-hidden">
              <div className="bg-gradient-to-r from-indigo-600 to-purple-600 p-6 text-white">
                <h3 className="text-xl font-bold mb-2">📝 Kërkesat e Projektit</h3>
                <p className="text-indigo-100">Ndani me shitësin çdo detaj ose kërkesë specifike</p>
              </div>
              
              <div className="p-6">
                <div className="mb-6">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Informacion shtesë (Opsionale)
                  </label>
                  <TextAreaInput
                    rows={6}
                    name="requirement"
                    value={requirement}
                    placeholder="Përshkruani kërkesat e projektit tuaj, stilin e preferuar, afatet, ose çdo detaj tjetër të rëndësishëm që shitësi duhet të dijë..."
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 transition-all duration-300 resize-none"
                    onChange={(event: ChangeEvent) => setRequirement((event.target as HTMLTextAreaElement).value)}
                  />
                  <div className="mt-2 text-sm text-gray-500">
                    {requirement.length}/1000 karaktere
                  </div>
                </div>

                <Button
                  className={`w-full py-4 px-6 rounded-xl font-bold text-lg transition-all duration-300 transform ${
                    isSubmitting 
                      ? 'bg-gray-400 cursor-not-allowed' 
                      : 'bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 hover:scale-[1.02] hover:shadow-2xl text-white'
                  }`}
                  label={isSubmitting ? '⏳ Po krijohet porosia...' : '🚀 Nis Porosinë'}
                  onClick={startOrder}
                  disabled={isSubmitting}
                />
                
                {isSubmitting && (
                  <div className="mt-4 text-center">
                    <div className="inline-flex items-center space-x-2 text-gray-600">
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-indigo-600"></div>
                      <span className="text-sm">Po procesojmë porosinë tuaj...</span>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Order Summary Sidebar */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-2xl shadow-xl overflow-hidden sticky top-8">
              {/* Gig Image */}
              <div className="relative">
                <img 
                  className="w-full h-48 object-cover" 
                  src={gigRef.current?.coverImage || placeholder} 
                  alt="Gig Cover"
                  onError={(e) => {
                    (e.target as HTMLImageElement).src = placeholder;
                  }}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent"></div>
                <div className="absolute bottom-4 left-4 right-4">
                  <h4 className="text-white font-semibold text-sm line-clamp-2">
                    {offer.gigTitle}
                  </h4>
                </div>
              </div>

              {/* Order Details */}
              <div className="p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-gray-600">Statusi</span>
                  <span className="px-3 py-1 bg-gradient-to-r from-orange-400 to-red-500 text-white text-xs font-bold uppercase rounded-full">
                    ⏳ E papërfunduar
                  </span>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-gray-600">ID e Porosisë</span>
                  <span className="text-sm font-mono font-semibold text-indigo-600">#{orderId}</span>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-gray-600">Data e Porosisë</span>
                  <span className="text-sm">{TimeAgo.dayMonthYear(new Date().toISOString())}</span>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-gray-600">Sasia</span>
                  <span className="text-sm font-semibold">1x</span>
                </div>

                <div className="border-t pt-4 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-gray-600">Çmimi i Shërbimit</span>
                    <span className="text-sm font-semibold">${offer.price.toFixed(2)}</span>
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-gray-600">Tarifa e Shërbimit</span>
                    <span className="text-sm font-semibold">${serviceFee.toFixed(2)}</span>
                  </div>
                  
                  <div className="flex items-center justify-between border-t pt-2">
                    <span className="text-base font-bold text-gray-800">Totali</span>
                    <span className="text-lg font-bold text-indigo-600">${totalAmount.toFixed(2)}</span>
                  </div>
                </div>

                <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl p-4 mt-6">
                  <div className="flex items-center space-x-2 text-indigo-700">
                    <span className="text-lg">💡</span>
                    <span className="text-sm font-medium">Këshillë e Shpejtë</span>
                  </div>
                  <p className="text-xs text-indigo-600 mt-1">
                    Dhënia e kërkesave të qarta ndihmon shitësin të dorëzojë pikërisht atë që ju nevojitet!
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Requirement;