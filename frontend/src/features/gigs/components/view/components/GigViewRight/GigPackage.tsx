import { FC, ReactElement, useContext, useState } from 'react';
import { FaArrowRight, FaRegClock, FaCheck } from 'react-icons/fa';
import { createSearchParams, NavigateFunction, useNavigate } from 'react-router-dom';
import { GigContext } from 'src/features/gigs/context/GigContext';
import { IOffer } from 'src/features/order/interfaces/order.interface';
import Button from 'src/shared/button/Button';
import ApprovalModal from 'src/shared/modals/ApprovalModal';
import { IApprovalModalContent } from 'src/shared/modals/interfaces/modal.interface';
import { useAppSelector } from 'src/store/store';
import { IReduxState } from 'src/store/store.interface';

const GigPackage: FC = (): ReactElement => {
  const authUser = useAppSelector((state: IReduxState) => state.authUser);
  const { gig } = useContext(GigContext);
  const [approvalModalContent, setApprovalModalContent] = useState<IApprovalModalContent>();
  const [showModal, setShowModal] = useState<boolean>(false);
  const navigate: NavigateFunction = useNavigate();

  const continueToCheck = () => {
    const deliveryInDays: number = parseInt(gig.expectedDelivery.split(' ')[0]);
    const newDate: Date = new Date();
    newDate.setDate(newDate.getDate() + deliveryInDays);
    const offerParams: IOffer = {
      gigTitle: gig.title,
      description: gig.basicDescription,
      price: gig.price,
      deliveryInDays,
      oldDeliveryDate: `${newDate}`,
      newDeliveryDate: `${newDate}`,
      accepted: false,
      cancelled: false
    };
    navigate(`/gig/checkout/${gig.id}?${createSearchParams({ offer: JSON.stringify(offerParams) })}`, { state: gig });
  };

  return (
    <>
      {showModal && <ApprovalModal approvalModalContent={approvalModalContent} hideCancel={true} onClick={() => setShowModal(false)} />}
      <div className="bg-white">
        {/* Price Header */}
        <div className="bg-green-50 px-6 py-4 border-b border-gray-200">
          <h4 className="text-2xl font-bold text-gray-900">
            <span className="text-green-500">${gig.price}</span>
          </h4>
        </div>

        <div className="p-6 space-y-4">
          {/* Package Title */}
          <div className="mb-4">
            <h5 className="text-lg font-semibold text-gray-900 mb-2">{gig.basicTitle}</h5>
            <p className="text-gray-600 text-sm leading-relaxed">{gig.basicDescription}</p>
          </div>

          {/* Delivery Time */}
          <div className="flex items-center p-3 bg-gray-50 rounded-lg border border-gray-100">
            <FaRegClock className="text-gray-500 mr-3" />
            <span className="text-sm font-medium text-gray-700">Dorezim: {gig.expectedDelivery}</span>
          </div>

          {/* Features List */}
          <div className="space-y-3">
            <div className="flex items-center text-sm text-gray-600">
              <FaCheck className="text-green-500 mr-2 text-xs" />
              <span>Zhvillim profesional</span>
            </div>
            <div className="flex items-center text-sm text-gray-600">
              <FaCheck className="text-green-500 mr-2 text-xs" />
              <span>Dizajne responsive</span>
            </div>
            <div className="flex items-center text-sm text-gray-600">
              <FaCheck className="text-green-500 mr-2 text-xs" />
              <span>Kod burimor transparent</span>
            </div>
          </div>

          {/* Continue Button */}
          <Button
            disabled={authUser.username === gig.username}
            className={`
              w-full mt-6 flex items-center justify-center space-x-2 px-6 py-3 rounded-md font-semibold text-white transition-all duration-200
              ${authUser.username === gig.username 
                ? 'bg-gray-300 cursor-not-allowed' 
                : 'bg-green-500 hover:bg-green-600 hover:shadow-md'
              }
            `}
            label={
              <>
                <span>Vashdo</span>
                <FaArrowRight className="text-sm" />
              </>
            }
            onClick={() => {
              if (authUser && !authUser.emailVerified) {
                setApprovalModalContent({
                  header: 'Email Verification Notice',
                  body: 'Please verify your email before proceeding.',
                  btnText: 'OK',
                  btnColor: 'bg-sky-500 hover:bg-sky-400'
                });
                setShowModal(true);
              } else {
                continueToCheck();
              }
            }}
          />
        </div>
      </div>
    </>
  );
};

export default GigPackage;