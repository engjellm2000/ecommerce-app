import { ChangeEvent, FC, ReactElement, useState } from 'react';
import { FaCircleNotch } from 'react-icons/fa';
import { IReviewDocument } from 'src/features/order/interfaces/review.interface';
import { useAddReviewMutation } from 'src/features/order/services/review.service';
import { showErrorToast, showSuccessToast } from 'src/shared/utils/utils.service';
import { useAppSelector } from 'src/store/store';
import { IReduxState } from 'src/store/store.interface';

import Button from '../button/Button';
import TextAreaInput from '../inputs/TextAreaInput';
import StarRating from '../rating/StarRating';
import { IModalProps } from './interfaces/modal.interface';
import ModalBg from './ModalBg';

const LOADING_STATUS = {
  IDLE: 'idle',
  LOADING: 'loading',
  SUCCESS: 'success',
  ERROR: 'error'
};

const ReviewModal: FC<IModalProps> = ({ order, type, onClose }): ReactElement => {
  const authUser = useAppSelector((state: IReduxState) => state.authUser);
  const [review, setReview] = useState<string>('');
  const [reviewRating, setReviewRating] = useState<number>(0);
  const [status, setStatus] = useState<string>(LOADING_STATUS.IDLE);
  const [addReview] = useAddReviewMutation();

  const onAddReview = async (): Promise<void> => {
    try {
      setStatus(LOADING_STATUS.LOADING);
      const reviewDocument: IReviewDocument = {
        gigId: `${order?.gigId}`,
        reviewerId: type === 'buyer-review' ? `${order?.buyerId}` : `${order?.sellerId}`,
        sellerId: `${order?.sellerId}`,
        reviewerImage: type === 'buyer-review' ? `${order?.buyerImage}` : `${order?.sellerImage}`,
        review,
        rating: reviewRating,
        orderId: `${order?.orderId}`,
        reviewType: type,
        reviewerUsername: `${authUser?.username}`,
        country: `${authUser?.username}`,
        createdAt: `${new Date()}`
      };
      await addReview({ body: reviewDocument });
      setStatus(LOADING_STATUS.SUCCESS);
      showSuccessToast('Vlerësimi u shtua me sukses!');
      if (onClose) {
        onClose();
      }
    } catch (error) {
      setStatus(LOADING_STATUS.ERROR);
      showErrorToast('Gabim gjatë shtimit të vlerësimit!');
    }
  };

  const isLoading = status === LOADING_STATUS.LOADING;

  return (
    <ModalBg>
      <div className="fixed inset-0 flex items-center justify-center z-50">
        {isLoading && (
          <div className="fixed inset-0 bg-black bg-opacity-70 flex items-center justify-center z-[60]">
            <div className="bg-white rounded-lg p-6 min-w-[320px] text-center">
              <FaCircleNotch className="animate-spin mx-auto mb-4" size={40} color="#1dbf73" />
              <span className="text-gray-800">Duke shtuar...</span>
            </div>
          </div>
        )}
        <div className="relative bg-white rounded-lg shadow-xl max-w-md w-full max-h-[90vh] overflow-y-auto">
          <div className="p-6 border-b border-gray-200">
            <h4 className="text-lg font-semibold text-gray-900">
              {type === 'buyer-review' ? 'Review Seller' : 'Review Buyer'}
            </h4>
          </div>

          <div className="p-6">
            <div className="mb-6">
              <StarRating setReviewRating={setReviewRating} size={24} />
            </div>
            <div className="mb-6">
              <TextAreaInput
                className="w-full border border-gray-300 rounded-md p-3 text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
                name="review"
                placeholder="Si ishte përvoja me shitësin?"
                value={review}
                rows={4}
                onChange={(event: ChangeEvent) => {
                  setReview((event.target as HTMLTextAreaElement).value);
                }}
              />
            </div>
            <div className="flex justify-end gap-3">
              <Button
                className="rounded-md bg-gray-200 px-5 py-2 text-sm font-medium text-gray-800 hover:bg-gray-300 focus:outline-none focus:ring-2 focus:ring-gray-500"
                onClick={onClose}
                label="Anulo"
              />
              <Button
                className={`rounded-md px-5 py-2 text-sm font-medium text-white focus:outline-none focus:ring-2 focus:ring-green-500 ${
                  !review || reviewRating === 0 
                    ? 'bg-gray-300 cursor-not-allowed' 
                    : 'bg-green-500 hover:bg-green-600'
                }`}
                disabled={!review || reviewRating === 0}
                onClick={onAddReview}
                label="Dërgo"
              />
            </div>
          </div>
        </div>
      </div>
    </ModalBg>
  );
};

export default ReviewModal;