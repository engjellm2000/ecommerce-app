import { ChangeEvent, FC, ReactElement, useState } from 'react';
import { FaTimes } from 'react-icons/fa';
import { IMessageDocument } from 'src/features/chat/interfaces/chat.interface';
import { useSaveChatMessageMutation } from 'src/features/chat/services/chat.service';

import Button from '../button/Button';
import Dropdown from '../dropdown/Dropdown';
import TextAreaInput from '../inputs/TextAreaInput';
import TextInput from '../inputs/TextInput';
import { expectedGigDelivery, showErrorToast } from '../utils/utils.service';
import { IModalProps } from './interfaces/modal.interface';
import ModalBg from './ModalBg';

interface ISellerOffer {
  description: string;
  price: string;
  delivery: string;
  deliveryInDays: number;
  deliveryDate: string;
}

const OfferModal: FC<IModalProps> = ({ header, gigTitle, receiver, authUser, singleMessage, cancelBtnHandler }): ReactElement => {
  const [offer, setOffer] = useState<ISellerOffer>({
    description: '',
    price: '',
    delivery: 'Dorezimi i pritur',
    deliveryInDays: 0,
    deliveryDate: ''
  });
  const [saveChatMessage] = useSaveChatMessageMutation();

  const sendGigOffer = async (): Promise<void> => {
    try {
      const messageBody: IMessageDocument = {
        conversationId: `${singleMessage?.conversationId}`,
        hasConversationId: true,
        body: 'Nje oferte specifike',
        gigId: singleMessage?.gigId,
        sellerId: singleMessage?.sellerId,
        buyerId: singleMessage?.buyerId,
        senderUsername: `${authUser?.username}`,
        senderPicture: `${authUser?.profilePicture}`,
        receiverUsername: receiver?.username,
        receiverPicture: receiver?.profilePicture,
        receiverEmail: receiver?.email,
        isRead: false,
        hasOffer: true,
        offer: {
          gigTitle: `${gigTitle}`,
          price: parseInt(offer.price),
          description: offer.description,
          deliveryInDays: offer.deliveryInDays,
          oldDeliveryDate: offer.deliveryDate,
          newDeliveryDate: offer.deliveryDate,
          accepted: false,
          cancelled: false
        }
      };
      await saveChatMessage(messageBody).unwrap();
      if (cancelBtnHandler) {
        cancelBtnHandler();
      }
    } catch (error) {
      showErrorToast('Gabim gjatë dërgimit të ofertës');
    }
  };

  return (
    <ModalBg>
      <div className="fixed inset-0 flex items-center justify-center z-50">
        <div className="relative bg-white rounded-lg shadow-xl max-w-md w-full max-h-[90vh] overflow-y-auto">
          <div className="p-4 border-b border-gray-200 flex justify-between items-center">
            <h1 className="text-lg font-semibold text-gray-900">{header}</h1>
            <button
              onClick={cancelBtnHandler}
              className="text-gray-400 hover:text-gray-600 focus:outline-none"
            >
              <FaTimes size={18} />
            </button>
          </div>

          <div className="p-4">
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-1">{gigTitle}</label>
            </div>
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Përshkrimi<sup className="text-red-500 ml-1">*</sup>
              </label>
              <TextAreaInput
                className="w-full border border-gray-300 rounded-md p-3 text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
                placeholder="Jep një përshkrim..."
                name="description"
                value={offer.description}
                rows={5}
                onChange={(event: ChangeEvent) => setOffer({ ...offer, description: (event.target as HTMLInputElement).value })}
              />
            </div>
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Price<sup className="text-red-500 ml-1">*</sup>
              </label>
              <TextInput
                id="price"
                name="price"
                type="number"
                value={offer.price}
                className="w-full border border-gray-300 rounded-md p-2.5 text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
                placeholder="Fut një çmim sipas dëshirës"
                onChange={(event: ChangeEvent) => {
                  const value = (event.target as HTMLInputElement).value;
                  setOffer({ ...offer, price: parseInt(value) > 0 ? value : '' });
                }}
              />
            </div>
            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Delivery<sup className="text-red-500 ml-1">*</sup>
              </label>
              <Dropdown
                text={offer.delivery}
                maxHeight="200"
                mainClassNames="absolute bg-white z-50 shadow-lg rounded-md mt-1"
                showSearchInput={false}
                values={expectedGigDelivery().map(item => item.text)}
                onClick={(item) => {
                  const deliveryOption = expectedGigDelivery().find(opt => opt.text === item);
                  if (deliveryOption) {
                    const newDate: Date = new Date();
                    newDate.setDate(newDate.getDate() + deliveryOption.value);
                    setOffer({ 
                      ...offer, 
                      deliveryDate: `${newDate}`, 
                      delivery: item,
                      deliveryInDays: deliveryOption.value
                    });
                  }
                }}
              />
            </div>
          </div>

          <div className="p-4 border-t border-gray-200 flex justify-end">
            <Button
              className={`px-5 py-2.5 text-sm font-medium text-white rounded-md focus:outline-none focus:ring-2 focus:ring-green-500 ${
                !offer.description || !offer.price || !offer.delivery 
                  ? 'bg-gray-300 cursor-not-allowed' 
                  : 'bg-green-500 hover:bg-green-600'
              }`}
              disabled={!offer.description || !offer.price || !offer.delivery}
              label="Dergo Oferte"
              onClick={sendGigOffer}
            />
          </div>
        </div>
      </div>
    </ModalBg>
  );
};

export default OfferModal;