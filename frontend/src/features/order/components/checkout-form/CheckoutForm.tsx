import './CheckoutForm.scss';
import { PaymentElement, useElements, useStripe } from '@stripe/react-stripe-js';
import { Stripe, StripeElements, StripePaymentElement } from '@stripe/stripe-js';
import { FC, FormEvent, ReactElement, useEffect, useState } from 'react';
import { createSearchParams } from 'react-router-dom';
import { 
  FaLock, 
  FaSpinner, 
  FaCheckCircle, 
  FaExclamationTriangle,
  FaCreditCard,
  FaShieldAlt
} from 'react-icons/fa';

import { ICheckoutProps } from '../../interfaces/order.interface';
import CheckoutFormSkeleton from './CheckoutFormSkeleton';

const CLIENT_ENDPOINT = import.meta.env.VITE_CLIENT_ENDPOINT;

const CheckoutForm: FC<ICheckoutProps> = ({ gigId, offer, onPaymentProcessing }): ReactElement => {
  const [isStripeLoading, setIsStripeLoading] = useState<boolean>(true);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [message, setMessage] = useState<string>('');
  const [messageType, setMessageType] = useState<'success' | 'error' | 'processing' | ''>('');
  const stripe: Stripe | null = useStripe();
  const elements: StripeElements | null = useElements();

  useEffect(() => {
    if (elements) {
      const element = elements.getElement(PaymentElement) as StripePaymentElement;
      if (element) {
        setIsStripeLoading(false);
      }
    }
  }, [elements]);

  useEffect(() => {
    if (!stripe) {
      return;
    }
    const clientSecret: string = new URLSearchParams(window.location.search).get('payment_intent_client_secret') as string;
    if (!clientSecret) {
      return;
    }

    stripe.retrievePaymentIntent(clientSecret).then(({ paymentIntent }) => {
      switch (paymentIntent?.status) {
        case 'succeeded':
          setMessage('Pages u krye me sukses!');
          setMessageType('success');
          break;
        case 'processing':
          setMessage('Pagesa juaj eshte duke u procesuar.');
          setMessageType('processing');
          break;
        case 'requires_payment_method':
          setMessage('Pagesa juaj deshtoi, provoni perseri.');
          setMessageType('error');
          break;
        default:
          setMessage('Dicka shkoi gabim');
          setMessageType('error');
          break;
      }
    });
  }, [stripe]);

  const handleSubmit = async (event: FormEvent): Promise<void> => {
    event.preventDefault();
    if (!stripe || !elements) {
      return;
    }
    
    // Clear previous messages
    setMessage('');
    setMessageType('');
    
    // Notify parent that payment processing has started
    setIsLoading(true);
    onPaymentProcessing(true);
    
    try {
      const { error } = await stripe.confirmPayment({
        elements,
        confirmParams: {
          return_url: `${CLIENT_ENDPOINT}/gig/order/requirement/${gigId}?${createSearchParams({
            offer: JSON.stringify(offer),
            order_date: `${new Date()}`
          })}`
        }
      });

      if (error) {
        if (error.type === 'card_error' || error.type === 'validation_error') {
          setMessage(error.message || 'Payment failed');
        } else {
          setMessage('Nje gabim sapo ndodhi');
        }
        setMessageType('error');
      }
    } catch (error) {
      setMessage('Nje gabim sapo ndodhi');
      setMessageType('error');
    } finally {
      // Notify parent that payment processing has ended
      setIsLoading(false);
      onPaymentProcessing(false);
    }
  };

  const getMessageIcon = () => {
    switch (messageType) {
      case 'success':
        return <FaCheckCircle className="text-green-500" />;
      case 'error':
        return <FaExclamationTriangle className="text-red-500" />;
      case 'processing':
        return <FaSpinner className="text-blue-500 animate-spin" />;
      default:
        return null;
    }
  };

  const getMessageClasses = () => {
    const baseClasses = "flex items-center gap-3 p-4 rounded-lg border text-sm font-medium transition-all duration-200";
    switch (messageType) {
      case 'success':
        return `${baseClasses} bg-green-50 border-green-200 text-green-800`;
      case 'error':
        return `${baseClasses} bg-red-50 border-red-200 text-red-800`;
      case 'processing':
        return `${baseClasses} bg-blue-50 border-blue-200 text-blue-800`;
      default:
        return baseClasses;
    }
  };

  return (
    <div className="space-y-6">
      {/* Payment Form Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <FaCreditCard className="text-gray-600" size={18} />
          <h3 className="text-lg font-semibold text-gray-900">Detajet e Pageses</h3>
        </div>
        <div className="flex items-center gap-2 text-sm text-gray-500">
          <FaShieldAlt className="text-green-500" size={14} />
          <span>E Sigurte me Stripe</span>
        </div>
      </div>

      <form id="payment-form" onSubmit={handleSubmit} className="space-y-6">
        {/* Payment Element Container */}
        <div className="relative">
          {isStripeLoading && <CheckoutFormSkeleton />}
          <div className={`transition-opacity duration-300 ${isStripeLoading ? 'opacity-0 absolute inset-0' : 'opacity-100'}`}>
            <div className="bg-gray-50 rounded-xl p-6 border border-gray-200 focus-within:border-blue-500 focus-within:ring-2 focus-within:ring-blue-500 focus-within:ring-opacity-20 transition-all duration-200">
              <PaymentElement 
                id="payment-element" 
                onReady={() => setIsStripeLoading(false)}
                options={{
                  layout: 'tabs',
                  defaultValues: {
                    billingDetails: {
                      name: '', 
                      email: '',
                    }
                  }
                }}
              />
            </div>
          </div>
        </div>

        {/* Message Display */}
        {message && (
          <div className={getMessageClasses()}>
            {getMessageIcon()}
            <span>{message}</span>
          </div>
        )}

        {/* Payment Button */}
        <div className="space-y-4">
          <button
            id="submit"
            type="submit"
            disabled={isLoading || !stripe || !elements || isStripeLoading}
            className={`w-full py-4 px-6 rounded-xl font-semibold text-white transition-all duration-200 focus:outline-none focus:ring-4 focus:ring-opacity-50 ${
              isLoading || !stripe || !elements || isStripeLoading
                ? 'bg-gray-300 cursor-not-allowed text-gray-500'
                : 'bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 focus:ring-blue-500 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5'
            }`}
          >
            <div className="flex items-center justify-center gap-3">
              {isLoading ? (
                <>
                  <FaSpinner className="animate-spin" size={18} />
                  <span>Duke Procesuar Pagesen...</span>
                </>
              ) : (
                <>
                  <FaLock size={16} />
                  <span>Kryej Pagesen</span>
                </>
              )}
            </div>
          </button>

          {/* Payment Security Info */}
          <div className="text-center">
            <p className="text-xs text-gray-500">
              Pagesa juaj eshte e sigurte dhe e enkriptuar 
              <br />
              Do te ridirektoheni pas procesit
            </p>
          </div>
        </div>

        {/* Payment Methods Info */}
        <div className="border-t border-gray-200 pt-4">
          <div className="flex items-center justify-center gap-4 text-xs text-gray-400">
            <span>Ne pranojme</span>
            <div className="flex items-center gap-2">
              <div className="w-8 h-5 bg-blue-600 rounded text-white flex items-center justify-center text-[8px] font-bold">
                VISA
              </div>
              <div className="w-8 h-5 bg-red-500 rounded text-white flex items-center justify-center text-[8px] font-bold">
                Mastercard
              </div>
              <div className="w-8 h-5 bg-blue-500 rounded text-white flex items-center justify-center text-[8px] font-bold">
                Klarna
              </div>
              <div className="w-8 h-5 bg-orange-500 rounded text-white flex items-center justify-center text-[8px] font-bold">
                Paypal
              </div>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
};

export default CheckoutForm;