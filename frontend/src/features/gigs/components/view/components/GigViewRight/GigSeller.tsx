import { FC, ReactElement, useContext, useState } from 'react';
import { FaArrowRight, FaMapMarkerAlt, FaCalendar, FaClock, FaGlobe, FaUser } from 'react-icons/fa';
import { Link } from 'react-router-dom';
import { createPortal } from 'react-dom';
import ChatBox from 'src/features/chat/components/chatbox/ChatBox';
import { IChatBuyerProps, IChatSellerProps } from 'src/features/chat/interfaces/chat.interface';
import { GigContext } from 'src/features/gigs/context/GigContext';
import { ILanguage } from 'src/features/sellers/interfaces/seller.interface';
import Button from 'src/shared/button/Button';
import ApprovalModal from 'src/shared/modals/ApprovalModal';
import { IApprovalModalContent } from 'src/shared/modals/interfaces/modal.interface';
import StarRating from 'src/shared/rating/StarRating';
import { TimeAgo } from 'src/shared/utils/timeago.utils';
import { lowerCase, rating, shortenLargeNumbers } from 'src/shared/utils/utils.service';
import { useAppSelector } from 'src/store/store';
import { IReduxState } from 'src/store/store.interface';
import { v4 as uuidv4 } from 'uuid';

const GigSeller: FC = (): ReactElement => {
  const authUser = useAppSelector((state: IReduxState) => state.authUser);
  const buyer = useAppSelector((state: IReduxState) => state.buyer);
  const { gig, seller } = useContext(GigContext);
  const [approvalModalContent, setApprovalModalContent] = useState<IApprovalModalContent>();
  const [showModal, setShowModal] = useState<boolean>(false);
  const [showChatBox, setShowChatBox] = useState<boolean>(false);
  const chatSeller: IChatSellerProps = {
    username: `${seller.username}`,
    _id: `${seller._id}`,
    profilePicture: `${seller.profilePicture}`,
    responseTime: parseInt(`${seller.responseTime}`),
    isOnline: false
  };
  const chatBuyer: IChatBuyerProps = {
    username: `${buyer.username}`,
    _id: `${buyer._id}`,
    profilePicture: `${buyer.profilePicture}`
  };

  return (
    <>
      <div className="bg-white">
        {/* Header */}
        <div className="bg-gray-50 px-6 py-4 border-b border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900 flex items-center">
            <FaUser className="mr-3 text-gray-600" size={16} />
            <span>Rreth shitesit</span>
          </h3>
        </div>

        <div className="p-6">
          {/* Seller Profile */}
          <div className="flex items-start space-x-4 mb-6">
            <div className="relative flex-shrink-0">
              <img
                className="w-16 h-16 rounded-full object-cover border-2 border-white shadow-sm"
                src={gig.profilePicture || '/default-avatar.png'}
                alt={gig.username || 'Perdoruesi'}
              />
              <div className="absolute bottom-0 right-0 w-4 h-4 bg-green-500 rounded-full border-2 border-white"></div>
            </div>

            <div className="flex-1 min-w-0">
              <div className="mb-2">
                <Link
                  to={`/seller_profile/${lowerCase(`${gig.username}`)}/${gig.sellerId}/view`}
                  className="text-lg font-bold text-gray-900 hover:text-green-500 transition-colors no-underline"
                >
                  {gig.username || 'duke ngarkuar...'}
                </Link>
              </div>

              {seller.oneliner && (
                <p className="text-sm text-gray-600 mb-3">{seller.oneliner}</p>
              )}

              <div className="flex items-center">
                <div className="flex items-center bg-yellow-50 rounded-full px-3 py-1">
                  <StarRating value={rating(parseInt(`${gig.ratingSum}`) / parseInt(`${gig.ratingsCount}`))} size={14} />
                  <span className="ml-2 text-sm font-semibold text-yellow-700">
                    {rating(parseInt(`${gig.ratingSum}`) / parseInt(`${gig.ratingsCount}`)).toFixed(1)}
                  </span>
                  <span className="ml-1 text-xs text-gray-500">({shortenLargeNumbers(gig?.ratingsCount)})</span>
                </div>
              </div>
            </div>
          </div>

          {/* Seller Stats */}
          <div className="space-y-3 mb-6">
            <div className="flex items-center justify-between py-2">
              <div className="flex items-center text-gray-600">
                <FaMapMarkerAlt className="mr-3 text-gray-400" size={14} />
                <span className="text-sm">Nga</span>
              </div>
              <span className="text-sm font-medium text-gray-900">{seller.country || 'N/A'}</span>
            </div>

            <div className="flex items-center justify-between py-2">
              <div className="flex items-center text-gray-600">
                <FaCalendar className="mr-3 text-gray-400" size={14} />
                <span className="text-sm">Anetare nga</span>
              </div>
              <span className="text-sm font-medium text-gray-900">
                {seller.createdAt ? TimeAgo.formatDateToMonthAndYear(`${seller.createdAt}`) : 'N/A'}
              </span>
            </div>

            <div className="flex items-center justify-between py-2">
              <div className="flex items-center text-gray-600">
                <FaClock className="mr-3 text-gray-400" size={14} />
                <span className="text-sm">Koha mesatare e pergjigjes</span>
              </div>
              <span className="text-sm font-medium text-gray-900">
                {seller.responseTime || 1} ore{`${(seller.responseTime || 1) > 1 ? 's' : ''}`}
              </span>
            </div>

            {seller?.languages && seller.languages.length > 0 && (
              <div className="pt-3">
                <div className="flex items-center text-gray-600 mb-2">
                  <FaGlobe className="mr-3 text-gray-400" size={14} />
                  <span className="text-sm">Gjuhet</span>
                </div>
                <div className="flex flex-wrap gap-2 ml-6">
                  {seller.languages.map((language: ILanguage) => (
                    <span
                      className="inline-block bg-gray-100 text-gray-700 text-xs px-2.5 py-1 rounded-full font-medium"
                      key={uuidv4()}
                    >
                      {language.language}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Contact Button */}
          <Button
            disabled={authUser.username === gig.username}
            className={`
              w-full flex items-center justify-center space-x-2 px-4 py-3 rounded-md font-semibold text-white transition-all
              ${authUser.username === gig.username
                ? 'bg-gray-300 cursor-not-allowed'
                : 'bg-green-500 hover:bg-green-600'
              }
            `}
            label={
              <div className="flex items-center space-x-2">
                <span>Kontakto</span>
                <FaArrowRight className="text-sm" />
              </div>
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
                setShowChatBox((item: boolean) => !item);
              }
            }}
          />
        </div>
      </div>

      {/* Chat Box */}
      {showChatBox && (
        <div className="fixed bottom-0 right-0 md:right-6 w-full md:w-96 bg-white border border-gray-200 rounded-t-lg shadow-xl z-50">
          <ChatBox
            seller={chatSeller}
            buyer={chatBuyer}
            gigId={`${gig.id}`}
            onClose={() => setShowChatBox(false)}
          />
        </div>
      )}

      {/* Modal */}
      {showModal &&
        approvalModalContent &&
        createPortal(
          <ApprovalModal
            approvalModalContent={approvalModalContent}
            hideCancel={true}
            onClick={() => setShowModal(false)}
          />,
          document.body
        )}
    </>
  );
};

export default GigSeller;