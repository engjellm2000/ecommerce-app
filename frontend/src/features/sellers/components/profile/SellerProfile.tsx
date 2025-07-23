import { FC, ReactElement, useState } from 'react';
import { useParams } from 'react-router-dom';
import GigViewReviews from 'src/features/gigs/components/view/components/GigViewLeft/GigViewReviews';
import { ISellerGig } from 'src/features/gigs/interfaces/gig.interface';
import { useGetGigsBySellerIdQuery } from 'src/features/gigs/services/gigs.service';
import { IReviewDocument } from 'src/features/order/interfaces/review.interface';
import { useGetReviewsBySellerIdQuery } from 'src/features/order/services/review.service';
import Breadcrumb from 'src/shared/breadcrumb/Breadcrumb';
import GigCardDisplayItem from 'src/shared/gigs/GigCardDisplayItem';
import CircularPageLoader from 'src/shared/page-loader/CircularPageLoader';
import { v4 as uuidv4 } from 'uuid';

import { useGetSellerByIdQuery } from '../../services/seller.service';
import ProfileHeader from './components/ProfileHeader';
import ProfileTabs from './components/ProfileTabs';
import SellerOverview from './components/SellerOverview';

const SellerProfile: FC = (): ReactElement => {
  const [type, setType] = useState<string>('Overview');
  const { sellerId } = useParams();
  const { data: sellerData, isLoading: isSellerLoading, isSuccess: isSellerSuccess } = useGetSellerByIdQuery(`${sellerId}`);
  const { data: gigData, isSuccess: isSellerGigSuccess, isLoading: isSellerGigLoading } = useGetGigsBySellerIdQuery(`${sellerId}`);
  const {
    data: sellerReviewsData,
    isSuccess: isGigReviewSuccess,
    isLoading: isGigReviewLoading
  } = useGetReviewsBySellerIdQuery(`${sellerId}`);

  let reviews: IReviewDocument[] = [];
  if (isGigReviewSuccess) {
    reviews = sellerReviewsData.reviews as IReviewDocument[];
  }

  const isLoading: boolean =
    isSellerGigLoading && isSellerLoading && isGigReviewLoading && !isSellerSuccess && !isSellerGigSuccess && !isGigReviewSuccess;

  return (
    <div className="w-full bg-gray-50">
      {/* Header Section with Breadcrumb */}
      <div className="bg-white border-b border-gray-200">
        <div className="w-full px-6 lg:px-12 py-4">
          <Breadcrumb breadCrumbItems={['Shitësi', `${sellerData && sellerData.seller ? sellerData.seller.username : ''}`]} />
        </div>
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center min-h-[400px]">
          <CircularPageLoader />
        </div>
      ) : (
        <div className="w-full px-6 lg:px-12 py-4">
          {/* Profile Header Card */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 mb-8 overflow-hidden">
            <div className="p-8">
              <ProfileHeader
                sellerProfile={sellerData?.seller}
                showHeaderInfo={true}
                showEditIcons={false}
              />
            </div>
          </div>

          {/* Tabs Section */}
          <div className="mb-8">
            <ProfileTabs type={type} setType={setType} />
          </div>

          {/* Content Section */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
            {type === 'Overview' && (
              <div className="p-8">
                <SellerOverview sellerProfile={sellerData?.seller} showEditIcons={false} />
              </div>
            )}
            
            {type === 'Active Gigs' && (
              <div className="p-8">
                <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                  {gigData?.gigs &&
                    gigData?.gigs.map((gig: ISellerGig) => (
                      <div key={uuidv4()} className="transform transition-transform duration-200 hover:scale-105">
                        <GigCardDisplayItem gig={gig} linkTarget={false} showEditIcon={false} />
                      </div>
                    ))}
                </div>
                {(!gigData?.gigs || gigData.gigs.length === 0) && (
                  <div className="text-center py-12">
                    <div className="text-gray-400 text-lg mb-2">Nuk ka oferta aktive</div>
                    <div className="text-gray-500 text-sm">Ky shitës nuk ka oferta aktive për momentin.</div>
                  </div>
                )}
              </div>
            )}
            
            {type === 'Ratings & Reviews' && (
              <div className="p-8">
                <GigViewReviews showRatings={false} reviews={reviews} hasFetchedReviews={true} />
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default SellerProfile;