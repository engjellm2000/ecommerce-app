import { FC, ReactElement, useRef } from 'react';
import { useParams } from 'react-router-dom';
import { ISellerDocument } from 'src/features/sellers/interfaces/seller.interface';
import { useGetSellerByIdQuery } from 'src/features/sellers/services/seller.service';
import TopGigsView from 'src/shared/gigs/TopGigsView';
import CircularPageLoader from 'src/shared/page-loader/CircularPageLoader';
import StarRating from 'src/shared/rating/StarRating';
import { emptyGigData, emptySellerData } from 'src/shared/utils/static-data';
import { rating } from 'src/shared/utils/utils.service';
import { shortenLargeNumbers } from 'src/shared/utils/utils.service';
import { GigContext } from '../../context/GigContext';
import { ISellerGig } from '../../interfaces/gig.interface';
import { useGetGigByIdQuery, useGetMoreGigsLikeThisQuery } from '../../services/gigs.service';
import GigViewLeft from './components/GigViewLeft';
import GigViewRight from './components/GigViewRight';

const GigView: FC = (): ReactElement => {
  const { gigId, sellerId } = useParams<string>();
  const { data: gigData, isSuccess: isGigDataSuccess, isLoading: isGigLoading } = useGetGigByIdQuery(`${gigId}`);
  const { data: sellerData, isSuccess: isSellerDataSuccess, isLoading: isSellerLoading } = useGetSellerByIdQuery(`${sellerId}`);
  const { data: moreGigsData, isSuccess: isMoreGigsSuccess, isLoading: isMoreGigsLoading } = useGetMoreGigsLikeThisQuery(`${gigId}`);
  const gig = useRef<ISellerGig>(emptyGigData);
  const seller = useRef<ISellerDocument>(emptySellerData);
  const moreGigs = useRef<ISellerGig[]>([]);

  const isLoading = isGigLoading || isSellerLoading || isMoreGigsLoading;

  const handleShareClick = () => {
    if (navigator.share) {
      navigator.share({
        title: gig.current.title || 'Shërbim në Fiverr',
        text: 'Shiko këtë shërbim interesant në Fiverr',
        url: window.location.href,
      })
      .catch((error) => console.log('Error sharing:', error));
    } else {
      // Fallback for browsers that don't support the Web Share API
      navigator.clipboard.writeText(window.location.href)
        .then(() => {
          alert('Linku u kopjua në clipboard!'); // Albanian message
        })
        .catch((error) => {
          console.error('Could not copy text: ', error);
          const tempInput = document.createElement('input');
          tempInput.value = window.location.href;
          document.body.appendChild(tempInput);
          tempInput.select();
          document.execCommand('copy');
          document.body.removeChild(tempInput);
          alert('Linku u kopjua në clipboard!'); // Albanian message
        });
    }
  };

  if (isGigDataSuccess) {
    gig.current = gigData.gig as ISellerGig;
  }

  if (isSellerDataSuccess) {
    seller.current = sellerData.seller as ISellerDocument;
  }

  if (isMoreGigsSuccess) {
    moreGigs.current = moreGigsData.gigs as ISellerGig[];
  }

  return (
    <>
      {isLoading ? (
        <div className="w-full bg-gray-50 flex items-center justify-center">
          <div className="text-center">
            <CircularPageLoader />
            <div className="mt-4 text-gray-600 font-medium">Duke ngarkuar detajet e shërbimit...</div>
          </div>
        </div>
      ) : (
        <div className="w-full bg-gray-50">
          <div className="max-w-6xl mx-auto px-4 py-6">
            {/* Header Section */}
            <div className="bg-white rounded-lg border border-gray-200 mb-6">
              <div className="p-6">
                {/* Main Title */}
                <h1 className="text-2xl font-semibold text-gray-900 mb-4 leading-tight">
                  {gig.current.title || 'Duke ngarkuar...'}
                </h1>

                {/* Seller Info Bar */}
                <div className="flex items-center justify-between pb-4 border-b border-gray-100">
                  <div className="flex items-center space-x-4">
                    {/* Avatar */}
                    <div className="relative">
                      <img
                        className="w-12 h-12 rounded-full object-cover border-2 border-gray-200"
                        src={gig.current.profilePicture || '/default-avatar.png'}
                        alt={gig.current.username || 'User'}
                        loading="lazy"
                      />
                      <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-green-500 rounded-full border-2 border-white"></div>
                    </div>

                    {/* Seller Details */}
                    <div>
                      <div className="flex items-center space-x-3">
                        <h3 className="text-lg font-medium text-gray-900 hover:text-green-600 cursor-pointer transition-colors">
                          {gig.current.username || 'Duke ngarkuar...'}
                        </h3>
                        <span className="px-2 py-1 bg-green-100 text-green-700 text-xs font-medium rounded">
                          Vlerësuar Më Së Miri
                        </span>
                      </div>
                      <div className="flex items-center space-x-4 text-sm text-gray-600 mt-1">
                        <span>Shitës Niveli 2</span>
                        <span>•</span>
                        <span>Koha e përgjigjes: 1 orë</span>
                      </div>
                    </div>
                  </div>

                  {/* Rating & Actions */}
                  <div className="flex items-center space-x-4">
                    {gig.current.ratingSum && gig.current.ratingsCount && gig.current.ratingSum >= 1 && gig.current.ratingsCount >= 1 && (
                      <div className="flex items-center space-x-2">
                        <StarRating value={rating(gig.current.ratingSum / gig.current.ratingsCount)} size={16} />
                        <span className="font-medium text-gray-900">
                          {rating(gig.current.ratingSum / gig.current.ratingsCount)}
                        </span>
                        <span className="text-gray-600">
                          ({shortenLargeNumbers(gig.current.ratingsCount)} vlerësime)
                        </span>
                      </div>
                    )}

                    <div className="flex space-x-2">
                      <button className="flex items-center space-x-1 px-3 py-2 text-gray-600 hover:text-red-600 hover:bg-red-50 rounded transition-all">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                        </svg>
                        <span className="text-sm font-medium">Ruaj</span>
                      </button>

                      <button 
                        onClick={handleShareClick}
                        className="flex items-center space-x-1 px-3 py-2 text-gray-600 hover:text-blue-600 hover:bg-blue-50 rounded transition-all"
                      >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.367 2.684 3 3 0 00-5.367-2.684z" />
                        </svg>
                        <span className="text-sm font-medium">Shpërnda</span>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Main Content Grid */}
            <GigContext.Provider value={{ gig: gig.current, seller: seller.current, isSuccess: isGigDataSuccess, isLoading: isGigLoading }}>
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Left Column - Main Content */}
                <div className="lg:col-span-2">
                  <div className="bg-white rounded-lg border border-gray-200 p-6">
                    <GigViewLeft />
                  </div>
                </div>

                {/* Right Column - Pricing */}
                <div className="lg:col-span-1">
                  <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
                    <GigViewRight />
                  </div>
                </div>
              </div>
            </GigContext.Provider>

            {/* Recommended Gigs Section */}
            {moreGigs.current.length > 0 && (
              <div className="mt-12">
                <div className="bg-white rounded-lg border border-gray-200 p-6">
                  <div className="mb-6">
                    <h2 className="text-xl font-semibold text-gray-900 mb-2">
                      Më shumë shërbime si ky
                    </h2>
                    <p className="text-gray-600">
                      Eksploroni shërbime të ngjashme nga freelancerët tanë të talentuar
                    </p>
                  </div>
                  
                  <TopGigsView
                    gigs={moreGigs.current}
                    title=""
                    subTitle=""
                    width="w-64"
                    type="home"
                  />
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
};

export default GigView;