import { FC, ReactElement, useEffect, useState } from 'react';
import equal from 'react-fast-compare';
import { useParams } from 'react-router-dom';
import GigViewReviews from 'src/features/gigs/components/view/components/GigViewLeft/GigViewReviews';
import { ISellerGig } from 'src/features/gigs/interfaces/gig.interface';
import { useGetGigsBySellerIdQuery } from 'src/features/gigs/services/gigs.service';
import { IReviewDocument } from 'src/features/order/interfaces/review.interface';
import { useGetReviewsBySellerIdQuery } from 'src/features/order/services/review.service';
import Breadcrumb from 'src/shared/breadcrumb/Breadcrumb';
import Button from 'src/shared/button/Button';
import GigCardDisplayItem from 'src/shared/gigs/GigCardDisplayItem';
import CircularPageLoader from 'src/shared/page-loader/CircularPageLoader';
import { IResponse } from 'src/shared/shared.interface';
import { showErrorToast, showSuccessToast } from 'src/shared/utils/utils.service';
import { useAppDispatch, useAppSelector } from 'src/store/store';
import { IReduxState } from 'src/store/store.interface';
import { v4 as uuidv4 } from 'uuid';

import { ISellerDocument } from '../../interfaces/seller.interface';
import { addSeller } from '../../reducers/seller.reducer';
import { useUpdateSellerMutation, useGetSellerByIdQuery } from '../../services/seller.service';
import ProfileHeader from './components/ProfileHeader';
import ProfileTabs from './components/ProfileTabs';
import SellerOverview from './components/SellerOverview';

const CurrentSellerProfile: FC = (): ReactElement => {
  const seller = useAppSelector((state: IReduxState) => state.seller);
  const [sellerProfile, setSellerProfile] = useState<ISellerDocument>(seller);
  const [showEdit, setShowEdit] = useState<boolean>(true);
  const [type, setType] = useState<string>('Overview');
  const { sellerId } = useParams();
  const dispatch = useAppDispatch();
  
  // Add query to fetch current seller data
  const { data: currentSellerData, isSuccess: isSellerSuccess, isLoading: isSellerLoading } = useGetSellerByIdQuery(`${sellerId}`);
  const { data, isSuccess: isSellerGigSuccess, isLoading: isSellerGigLoading } = useGetGigsBySellerIdQuery(`${sellerId}`);
  const { data: sellerData, isSuccess: isGigReviewSuccess, isLoading: isGigReviewLoading } = useGetReviewsBySellerIdQuery(`${sellerId}`);
  const [updateSeller, { isLoading }] = useUpdateSellerMutation();
  
  let reviews: IReviewDocument[] = [];
  if (isGigReviewSuccess) {
    reviews = sellerData.reviews as IReviewDocument[];
  }

  const isDataLoading: boolean = isSellerGigLoading && isGigReviewLoading && isSellerLoading && !isSellerGigSuccess && !isGigReviewSuccess && !isSellerSuccess;

  // Update local state and Redux when fresh seller data is fetched
  useEffect(() => {
    if (isSellerSuccess && currentSellerData?.seller) {
      const freshSellerData = currentSellerData.seller as ISellerDocument;
      setSellerProfile(freshSellerData);
      dispatch(addSeller(freshSellerData));
    }
  }, [isSellerSuccess, currentSellerData, dispatch]);

  const onUpdateSeller = async (): Promise<void> => {
    try {
      const response: IResponse = await updateSeller({ sellerId: `${sellerId}`, seller: sellerProfile }).unwrap();
      dispatch(addSeller(response.seller));
      setSellerProfile(response.seller as ISellerDocument);
      setShowEdit(false);
      showSuccessToast('Profili i shitësit u përditësua me sukses.');
    } catch (error) {
      showErrorToast('Gabim në përditësimin e profilit.');
    }
  };

  useEffect(() => {
    const isEqual: boolean = equal(sellerProfile, seller);
    setShowEdit(isEqual);
  }, [seller, sellerProfile]);

  return (
    <div className="w-full bg-gray-50">
      {/* Full-width breadcrumb section - Upwork style */}
      <div className="w-full bg-white border-b border-gray-200">
        <div className="w-full mx-auto px-4 sm:px-6 lg:px-8">
          <div className="py-4">
            <Breadcrumb breadCrumbItems={['Shitës', `${seller.username}`]} />
          </div>
        </div>
      </div>

      {isLoading || isDataLoading ? (
        <div className="flex justify-center items-center min-h-96 w-full">
          <div className="flex flex-col items-center space-y-4">
            <CircularPageLoader />
            <p className="text-gray-500 text-lg">Duke ngarkuar profilin...</p>
          </div>
        </div>
      ) : (
        <>
          {/* Full-width profile header section - Fiverr/Upwork style */}
          <div className="w-full bg-white border-b border-gray-200">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="py-8">
                {/* Action Buttons - Positioned at top right for edit mode */}
                {!showEdit && (
                  <div className="flex justify-end mb-6 space-x-3">
                    <Button
                      className="inline-flex items-center px-6 py-2.5 text-sm font-medium rounded-md text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 transition-colors duration-200"
                      label="Ruaj ndryshimet"
                      onClick={onUpdateSeller}
                    />
                    <Button
                      className="inline-flex items-center px-6 py-2.5 text-sm font-medium rounded-md text-gray-700 bg-white border border-gray-300 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-colors duration-200"
                      label="Anulo"
                      onClick={() => {
                        setShowEdit(false);
                        setSellerProfile(seller);
                        dispatch(addSeller(seller));
                      }}
                    />
                  </div>
                )}

                {/* Profile Header - Full container width */}
                <div className="w-full">
                  <ProfileHeader 
                    sellerProfile={sellerProfile} 
                    setSellerProfile={setSellerProfile} 
                    showHeaderInfo={true} 
                    showEditIcons={true} 
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Full-width content section */}
          <div className="w-full">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              {/* Navigation Tabs - Clean Upwork style */}
              <div className="border-b border-gray-200 bg-white sticky top-0 z-10">
                <div className="py-0">
                  <ProfileTabs type={type} setType={setType} />
                </div>
              </div>

              {/* Content Area */}
              <div className="py-8">
                {type === 'Overview' && (
                  <div className="w-full">
                    <div className="mb-6">
                      <h2 className="text-2xl font-bold text-gray-900 mb-2">Përmbledhje e Profilit</h2>
                      <div className="w-12 h-0.5 bg-green-500"></div>
                    </div>
                    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                      <SellerOverview 
                        sellerProfile={sellerProfile} 
                        setSellerProfile={setSellerProfile} 
                        showEditIcons={true} 
                      />
                    </div>
                  </div>
                )}
                
                {type === 'Active Gigs' && (
                  <div className="w-full">
                    <div className="mb-6">
                      <h2 className="text-2xl font-bold text-gray-900 mb-2">Shërbimet Aktive</h2>
                      <div className="w-12 h-0.5 bg-green-500 mb-3"></div>
                      <p className="text-gray-600">Zbuloni dhe eksploroni shërbimet e mia profesionale</p>
                    </div>
                    
                    {data?.gigs && data.gigs.length > 0 ? (
                      <div className="grid gap-6 sm:grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                        {data.gigs.map((gig: ISellerGig) => (
                          <div key={uuidv4()} className="bg-white rounded-lg shadow-sm border border-gray-200 hover:shadow-md transition-shadow duration-200">
                            <GigCardDisplayItem 
                              gig={gig} 
                              linkTarget={false} 
                              showEditIcon={true} 
                            />
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="text-center py-16 bg-white rounded-lg shadow-sm border border-gray-200">
                        <div className="mx-auto h-24 w-24 text-gray-300 mb-4">
                          <svg fill="none" stroke="currentColor" viewBox="0 0 24 24" className="w-full h-full">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" />
                          </svg>
                        </div>
                        <h3 className="text-xl font-semibold text-gray-900 mb-2">Asnjë Shërbim Aktiv Akoma</h3>
                        <p className="text-gray-500 max-w-md mx-auto mb-6">Filloni udhëtimin tuaj të freelancing duke krijuar shërbimin tuaj të parë profesional për të treguar talentet dhe shërbimet tuaja për klientët potencial.</p>
                        <button className="inline-flex items-center px-6 py-3 bg-green-600 text-white font-medium rounded-md hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 transition-colors duration-200">
                          <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                          </svg>
                          Krijo Shërbimin tënd të Parë
                        </button>
                      </div>
                    )}
                  </div>
                )}
                
                {type === 'Ratings & Reviews' && (
                  <div className="w-full">
                    <div className="mb-6">
                      <h2 className="text-2xl font-bold text-gray-900 mb-2">Vlerësimet & Komentet</h2>
                      <div className="w-12 h-0.5 bg-green-500 mb-3"></div>
                      <p className="text-gray-600">Feedback autentik nga klientë të kënaqur</p>
                    </div>
                    
                    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                      <GigViewReviews 
                        showRatings={false} 
                        reviews={reviews} 
                        hasFetchedReviews={true} 
                      />
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Call-to-action footer section */}
          <div className="bg-gray-900 mt-12">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
              <div className="text-center">
                <h3 className="text-2xl font-bold text-white mb-4">Gati për të punuar së bashku?</h3>
                <p className="text-gray-300 mb-8">Le të krijojmë diçka të mrekullueshme për biznesin tuaj</p>
                <button className="inline-flex items-center px-8 py-3 bg-green-600 text-white font-medium rounded-md hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 transition-colors duration-200">
                  Filloni Tani
                  <svg className="w-5 h-5 ml-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                  </svg>
                </button>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default CurrentSellerProfile;