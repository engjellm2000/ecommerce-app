import { Elements } from '@stripe/react-stripe-js';
import { loadStripe, StripeElementsOptions, StripeElementLocale } from '@stripe/stripe-js';
import { FC, ReactElement, useEffect, useMemo, useState, useCallback } from 'react';
import { 
  FaCog, 
  FaRegClock, 
  FaRegMoneyBillAlt, 
  FaShieldAlt, 
  FaCheckCircle, 
  FaSpinner,
  FaLock,
  FaCreditCard,
  FaInfoCircle,
  FaArrowLeft,
  FaCalendarAlt,
  FaTag,
  FaReceipt
} from 'react-icons/fa';
import { useLocation, useParams, useSearchParams, useNavigate } from 'react-router-dom';
import { ISellerGig } from 'src/features/gigs/interfaces/gig.interface';
import { IResponse } from 'src/shared/shared.interface';
import { saveToLocalStorage, showErrorToast, showSuccessToast } from 'src/shared/utils/utils.service';

import { IOffer } from '../interfaces/order.interface';
import { useCreateOrderIntentMutation } from '../services/order.service';
import CheckoutForm from './checkout-form/CheckoutForm';

// Enhanced service fee calculation
const calculateServiceFee = (price: number): number => {
  if (price < 50) {
    return (5.5 / 100) * price + 2;
  }
  return (5.5 / 100) * price;
};

// Price breakdown interface
interface PriceBreakdown {
  basePrice: number;
  serviceFee: number;
  total: number;
  formattedBasePrice: string;
  formattedServiceFee: string;
  formattedTotal: string;
}

const Checkout: FC = (): ReactElement => {
  const stripePromise = useMemo(() => loadStripe(import.meta.env.VITE_STRIPE_KEY), []);
  const [clientSecret, setClientSecret] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string>('');
  const [paymentProcessing, setPaymentProcessing] = useState<boolean>(false);
  
  const { gigId } = useParams<string>();
  const [searchParams] = useSearchParams({});
  const { state }: { state: ISellerGig } = useLocation();
  const navigate = useNavigate();
  const [offer] = useState<IOffer>(JSON.parse(`${searchParams.get('offer')}`));
  const [createOrderIntent] = useCreateOrderIntentMutation();

  // Calculate price breakdown
  const priceBreakdown = useMemo((): PriceBreakdown => {
    const basePrice = offer.price;
    const serviceFee = calculateServiceFee(basePrice);
    const total = basePrice + serviceFee;

    return {
      basePrice,
      serviceFee,
      total,
      formattedBasePrice: basePrice.toFixed(2),
      formattedServiceFee: serviceFee.toFixed(2),
      formattedTotal: total.toFixed(2)
    };
  }, [offer.price]);

  // Enhanced order intent creation
  const createBuyerOrderIntent = useCallback(async (): Promise<void> => {
    try {
      setIsLoading(true);
      setError('');
      
      const response: IResponse = await createOrderIntent(offer.price).unwrap();
      
      if (!response.clientSecret) {
        throw new Error('No client secret received from server');
      }
      
      setClientSecret(response.clientSecret);
      
      // Enhanced payment intent ID handling
      const paymentIntentId = response.paymentIntentId;
      if (paymentIntentId && paymentIntentId !== 'undefined' && paymentIntentId !== 'null') {
        saveToLocalStorage('paymentIntentId', JSON.stringify(paymentIntentId));
        console.log('Payment intent created successfully:', paymentIntentId);
        showSuccessToast('Pagesa u konfigurua me sukses!');
      } else {
        throw new Error('Invalid payment intent ID received');
      }
    } catch (error: any) {
      console.error('Error creating payment intent:', error);
      const errorMessage = error?.data?.message || error?.message || 'Dështoi inicializimi i pagesës. Ju lutem provoni përsëri.';
      setError(errorMessage);
      showErrorToast(errorMessage);
    } finally {
      setIsLoading(false);
    }
  }, [offer.price, createOrderIntent]);

  // Go back handler
  const handleGoBack = useCallback(() => {
    navigate(-1);
  }, [navigate]);

  // Retry payment setup
  const retryPaymentSetup = useCallback(() => {
    createBuyerOrderIntent();
  }, [createBuyerOrderIntent]);

  useEffect(() => {
    createBuyerOrderIntent();
  }, [createBuyerOrderIntent]);

  const options: StripeElementsOptions = {
  clientSecret,
  locale: 'sq' as StripeElementLocale, // Type assertion here
  appearance: {
    theme: 'stripe',
    variables: {
      colorPrimary: '#2563eb',
      colorBackground: '#ffffff',
      colorText: '#1f2937',
      colorDanger: '#ef4444',
      borderRadius: '8px',
      fontFamily: 'system-ui, sans-serif',
    },
  },
};

  // Loading state
  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
        <div className="container mx-auto px-4 py-8">
          <div className="flex items-center justify-center min-h-[60vh]">
            <div className="text-center">
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-blue-100 mx-auto mb-4 animate-spin">
                <FaSpinner size={24} className="text-blue-600" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Po përgatitet pagesa juaj...</h3>
              <p className="text-gray-600">Ju lutem prisni ndërsa përgatitim procesin e pagesës.</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
        <div className="container mx-auto px-4 py-8">
          <div className="flex items-center justify-center min-h-[60vh]">
            <div className="text-center max-w-md">
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-red-100 mx-auto mb-4">
                <FaInfoCircle size={24} className="text-red-600" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Dështim në Konfigurimin e Pagesës</h3>
              <p className="text-gray-600 mb-6">{error}</p>
              <div className="flex flex-col sm:flex-row gap-3 justify-center">
                <button
                  onClick={retryPaymentSetup}
                  className="px-6 py-3 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-opacity-50"
                >
                  Provoni Përsëri
                </button>
                <button
                  onClick={handleGoBack}
                  className="px-6 py-3 bg-gray-100 text-gray-700 font-medium rounded-lg hover:bg-gray-200 transition-colors focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-opacity-50"
                >
                  Kthehu Mbrapa
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-4 mb-6">
            <button
              onClick={handleGoBack}
              className="flex items-center gap-2 px-4 py-2 text-gray-600 hover:text-gray-800 hover:bg-white rounded-lg transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-opacity-50"
            >
              <FaArrowLeft size={16} />
              <span>Mbrapa</span>
            </button>
            <div className="h-6 w-px bg-gray-300"></div>
            <h1 className="text-2xl font-bold text-gray-900">Pagesë e Sigurt</h1>
          </div>
          
          {/* Security Badge */}
          <div className="flex items-center gap-2 text-sm text-gray-600">
            <FaShieldAlt className="text-green-500" />
            <span>Informacioni juaj i pagesës është i sigurt dhe i enkriptuar</span>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Payment Form */}
          <div className="lg:col-span-2 order-2 lg:order-1">
            <div className="bg-white rounded-2xl shadow-lg border border-gray-200 overflow-hidden">
              <div className="bg-gradient-to-r from-blue-600 to-purple-600 px-6 py-4">
                <div className="flex items-center gap-3 text-white">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-white/20">
                    <FaCreditCard size={20} />
                  </div>
                  <div>
                    <h2 className="text-xl font-semibold">Informacioni i Pagesës</h2>
                    <p className="text-blue-100 text-sm">Plotësoni pagesën tuaj të sigurt</p>
                  </div>
                </div>
              </div>
              
              <div className="p-6">
                {clientSecret && (
                  <Elements options={options} key={clientSecret} stripe={stripePromise}>
                    <CheckoutForm 
                      gigId={`${gigId}`} 
                      offer={offer} 
                      onPaymentProcessing={setPaymentProcessing}
                    />
                  </Elements>
                )}
              </div>
            </div>

            {/* Security Information */}
            <div className="mt-6 bg-white rounded-xl p-6 border border-gray-200">
              <div className="flex items-start gap-3">
                <FaLock className="text-green-500 mt-1" size={20} />
                <div>
                  <h3 className="font-semibold text-gray-900 mb-2">Pagesa juaj është e mbrojtur</h3>
                  <ul className="text-sm text-gray-600 space-y-1">
                    <li>• Lidhje e sigurt e enkriptuar me SSL</li>
                    <li>• Procesim pagesash në përputhje me PCI DSS</li>
                    <li>• Pagesë 100% e sigurt nga Stripe</li>
                    <li>• Detajet e kartës tuaj nuk ruhen kurrë në serverat tanë</li>
                  </ul>
                </div>
              </div>
            </div>
          </div>

          {/* Order Summary */}
          <div className="order-1 lg:order-2">
            <div className="bg-white rounded-2xl shadow-lg border border-gray-200 overflow-hidden sticky top-8">
              {/* Order Header */}
              <div className="bg-gradient-to-r from-gray-50 to-blue-50 px-6 py-4 border-b border-gray-200">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-100">
                    <FaReceipt size={16} className="text-blue-600" />
                  </div>
                  <div>
                    <h2 className="text-lg font-semibold text-gray-900">Përmbledhje e Porosisë</h2>
                    <p className="text-sm text-gray-600">Shqyrtoni blerjen tuaj</p>
                  </div>
                </div>
              </div>

              {/* Gig Preview */}
              <div className="p-6 border-b border-gray-200">
                <div className="flex gap-4">
                  <div className="flex-shrink-0">
                    <img 
                      className="w-20 h-14 object-cover rounded-lg border border-gray-200 shadow-sm" 
                      src={state.coverImage} 
                      alt="Gig Cover" 
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold text-gray-900 text-sm leading-tight mb-2">
                      {state.title}
                    </h3>
                    <p className="text-xs text-gray-600 line-clamp-2">
                      {state.description}
                    </p>
                  </div>
                </div>
              </div>

              {/* Order Details */}
              <div className="p-6 space-y-4">
                {/* Delivery Time */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-sm text-gray-600">
                    <FaCalendarAlt size={14} />
                    <span>Kohë Dorëzimi</span>
                  </div>
                  <div className="flex items-center gap-1 px-2 py-1 bg-blue-100 text-blue-800 rounded-full text-sm font-medium">
                    <FaRegClock size={12} />
                    <span>
                      {offer.deliveryInDays} ditë{offer.deliveryInDays > 1 ? '' : ''}
                    </span>
                  </div>
                </div>

                {/* Package Details */}
                <div className="bg-gray-50 rounded-lg p-4">
                  <h4 className="font-medium text-gray-900 mb-2 flex items-center gap-2">
                    <FaTag size={14} />
                    Detajet e Paketës
                  </h4>
                  <p className="text-sm text-gray-600">
                    {offer.description || 'Paketë standarde'}
                  </p>
                </div>
              </div>

              {/* Price Breakdown */}
              <div className="border-t border-gray-200 p-6">
                <div className="space-y-3">
                  {/* Base Price */}
                  <div className="flex justify-between items-center">
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                      <FaRegMoneyBillAlt size={14} />
                      <span>Çmimi i Shërbimit</span>
                    </div>
                    <span className="text-sm font-medium text-gray-900">
                      ${priceBreakdown.formattedBasePrice}
                    </span>
                  </div>

                  {/* Service Fee */}
                  <div className="flex justify-between items-center">
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                      <FaCog size={14} />
                      <span>Tarifa e Shërbimit</span>
                    </div>
                    <span className="text-sm font-medium text-gray-900">
                      ${priceBreakdown.formattedServiceFee}
                    </span>
                  </div>

                  {/* Divider */}
                  <div className="border-t border-gray-200 pt-3">
                    <div className="flex justify-between items-center">
                      <div className="flex items-center gap-2 text-base font-semibold text-gray-900">
                        <FaCheckCircle size={16} className="text-green-500" />
                        <span>Totali</span>
                      </div>
                      <div className="text-right">
                        <div className="text-xl font-bold text-gray-900">
                          ${priceBreakdown.formattedTotal}
                        </div>
                        <div className="text-xs text-gray-500">
                          Të gjitha tarifat përfshirë
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Payment Processing Indicator */}
              {paymentProcessing && (
                <div className="border-t border-gray-200 bg-blue-50 p-4">
                  <div className="flex items-center gap-3 text-blue-700">
                    <FaSpinner className="animate-spin" size={16} />
                    <span className="text-sm font-medium">Po procesojmë pagesën tuaj...</span>
                  </div>
                </div>
              )}
            </div>

            {/* Money Back Guarantee */}
            <div className="mt-6 bg-green-50 border border-green-200 rounded-xl p-4">
              <div className="flex items-start gap-3">
                <FaShieldAlt className="text-green-600 mt-0.5" size={20} />
                <div>
                  <h3 className="font-semibold text-green-900 mb-1">Garancia e Kthimit të Parave</h3>
                  <p className="text-sm text-green-700">
                    Nëse nuk jeni të kënaqur me porosinë tuaj, ne ofrojmë rimbursim të plotë brenda 7 ditëve nga dorëzimi.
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

export default Checkout;