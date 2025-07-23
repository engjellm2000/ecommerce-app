// ChatOffer.tsx
import { FC, ReactElement } from 'react';
import { FaRegClock, FaCheckCircle, FaTimesCircle } from 'react-icons/fa';
import { createSearchParams, NavigateFunction, useNavigate } from 'react-router-dom';
import { IOffer } from 'src/features/order/interfaces/order.interface';
import Button from 'src/shared/button/Button';
import { showErrorToast } from 'src/shared/utils/utils.service';
import { IChatMessageProps } from 'src/features/chat/interfaces/chat.interface';
import { useUpdateOfferMutation } from 'src/features/chat/services/chat.service';

const ChatOffer: FC<IChatMessageProps> = ({ message, seller, gig }): ReactElement => {
  const navigate: NavigateFunction = useNavigate();
  const [updateOffer] = useUpdateOfferMutation();
  const messageOffer: IOffer = message.offer as IOffer;

  const updateBuyerOffer = async (messageId: string, type: string): Promise<void> => {
  try {
    await updateOffer({ messageId, type }).unwrap();
    if (type === 'accepted' && message.gigId) { 
      const offerParams: IOffer = {
        gigTitle: messageOffer.gigTitle,
        description: messageOffer.description,
        price: parseFloat(messageOffer.price as unknown as string), // Ensure price is a number
        deliveryInDays: parseInt(messageOffer.deliveryInDays as unknown as string, 10), // Ensure deliveryInDays is a number
        oldDeliveryDate: messageOffer.oldDeliveryDate,
        newDeliveryDate: messageOffer.newDeliveryDate,
        accepted: messageOffer.accepted,
        cancelled: messageOffer.cancelled
      };
      navigate(`/gig/checkout/${message.gigId}?${createSearchParams({ offer: JSON.stringify(offerParams) })}`, {
        state: gig
      });
    }
  } catch (error) {
    showErrorToast('Error updating buyer offer.');
  }
};

  const getStatusBadge = () => {
    if (messageOffer.accepted) {
      return (
        <div className="flex items-center gap-1 rounded-full bg-green-100 px-2 py-0.5 text-xs font-medium text-green-800">
          <FaCheckCircle className="text-green-500" size={12} />
          Accepted
        </div>
      );
    }
    if (messageOffer.cancelled) {
      return (
        <div className="flex items-center gap-1 rounded-full bg-red-100 px-2 py-0.5 text-xs font-medium text-red-800">
          <FaTimesCircle className="text-red-500" size={12} />
          Cancelled
        </div>
      );
    }
    return null;
  };

  return (
    <div className="mt-2 rounded-md border border-gray-200 bg-white p-3">
      <div className="mb-2">
        <div className="flex items-start justify-between">
          <h3 className="text-sm font-semibold">{messageOffer.gigTitle ?? ''}</h3>
          <div className="text-sm font-bold">${messageOffer.price ?? 0}</div>
        </div>
        {getStatusBadge()}
      </div>

      <div className="mb-2 text-xs">
        <p className="whitespace-pre-line">{messageOffer.description ?? ''}</p>
      </div>

      <div className="flex items-center gap-1 text-xs text-gray-500">
        <FaRegClock size={12} />
        <span>
          {typeof messageOffer.deliveryInDays === 'number' 
            ? messageOffer.deliveryInDays 
            : parseInt(messageOffer.deliveryInDays || '0', 10)} Day
          {parseInt(String(messageOffer.deliveryInDays)) > 1 ? 's' : ''} Delivery
        </span>
      </div>

      {!messageOffer.accepted && !messageOffer.cancelled && (
        <div className="mt-3 flex justify-end gap-2">
          <Button
            className={`rounded px-3 py-1.5 text-xs font-medium ${
              messageOffer.accepted || messageOffer.cancelled
                ? 'cursor-not-allowed bg-gray-200 text-gray-500'
                : 'bg-red-500 text-white hover:bg-red-600'
            }`}
            disabled={messageOffer.accepted || messageOffer.cancelled}
            label="Decline"
            onClick={() => updateBuyerOffer(message._id ?? '', 'cancelled')}
          />
          {seller && seller._id !== message.sellerId && (
            <Button
              className={`rounded px-3 py-1.5 text-xs font-medium ${
                messageOffer.accepted || messageOffer.cancelled
                  ? 'cursor-not-allowed bg-gray-200 text-gray-500'
                  : 'bg-[#108a00] text-white hover:bg-[#0d7a00]'
              }`}
              disabled={messageOffer.accepted || messageOffer.cancelled}
              label="Accept Offer"
              onClick={() => updateBuyerOffer(message._id ?? '', 'accepted')}
            />
          )}
        </div>
      )}
    </div>
  );
};

export default ChatOffer;