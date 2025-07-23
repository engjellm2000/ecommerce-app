import { FC, ReactElement, useContext } from 'react';
import { useParams } from 'react-router-dom';
import { GigContext } from 'src/features/gigs/context/GigContext';
import { IGigViewReviewsProps } from 'src/features/gigs/interfaces/gig.interface';
import { IRatingCategories, IRatingCategoryItem, IReviewDocument } from 'src/features/order/interfaces/review.interface';
import { useGetReviewsByGigIdQuery } from 'src/features/order/services/review.service';
import StarRating from 'src/shared/rating/StarRating';
import { ratingTypes } from 'src/shared/utils/static-data';
import { TimeAgo } from 'src/shared/utils/timeago.utils';
import { rating, shortenLargeNumbers } from 'src/shared/utils/utils.service';
import { v4 as uuidv4 } from 'uuid';

const GigViewReviews: FC<IGigViewReviewsProps> = ({ showRatings, reviews, hasFetchedReviews }): ReactElement => {
  const { gigId } = useParams<string>();
  const { gig } = useContext(GigContext);
  const { data, isSuccess } = useGetReviewsByGigIdQuery(`${gigId}`, { skip: hasFetchedReviews });
  if (isSuccess && !hasFetchedReviews) {
    reviews = data.reviews as IReviewDocument[];
  }

  const percentage = (partialValue: number, totalValue: number): number => {
    return (100 * partialValue) / totalValue;
  };

  return (
    <div className="bg-white rounded-lg border border-gray-200 p-6">
      {showRatings && gig && (
        <div className="border-b border-gray-200 pb-6 mb-6">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-4">
            <h2 className="text-xl font-bold text-gray-900">Vleresimet</h2>
            <div className="flex items-center gap-2 mt-2 md:mt-0">
              <div className="flex items-center">
                <StarRating value={rating(gig.ratingsCount || 0)} size={16} />
                <span className="ml-2 text-sm font-medium text-gray-700">
                  {rating(gig.ratingsCount || 0)} ({shortenLargeNumbers(gig.ratingsCount || 0)} ratings)
                </span>
              </div>
            </div>
          </div>
          
          <div className="space-y-3">
            {Object.entries(gig?.ratingCategories as IRatingCategories).map((ratingItem: [string, IRatingCategoryItem]) => (
              <div key={uuidv4()} className="flex items-center gap-4">
                <div className="flex items-center gap-2 min-w-[100px]">
                  <span className="text-sm font-medium text-gray-600">
                    {ratingTypes[`${ratingItem[0]}`]}
                  </span>
                  <div className="flex">
                    <StarRating value={parseInt(ratingItem[0])} size={12} />
                  </div>
                </div>
                
                <div className="flex-1 flex items-center gap-3">
                  <div className="flex-1 bg-gray-200 rounded-full h-2 overflow-hidden">
                    <div
                      className="h-full bg-yellow-400 rounded-full"
                      style={{ width: `${percentage(ratingItem[1].value, parseInt(`${gig?.ratingSum}`))}%` }}
                    ></div>
                  </div>
                  <span className="text-sm text-gray-500 min-w-[40px] text-right">
                    ({shortenLargeNumbers(ratingItem[1].count)})
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-semibold text-gray-900">
            Vleresimet e klientit ({reviews?.length || 0})
          </h3>
        </div>

        <div className="space-y-6">
          {reviews && reviews.length > 0 ? (
            reviews.map((item: IReviewDocument) => (
              <div key={uuidv4()} className="border-b border-gray-100 pb-6 last:border-b-0 last:pb-0">
                <div className="flex gap-4">
                  <div className="flex-shrink-0">
                    <img
                      className="h-10 w-10 rounded-full object-cover"
                      src={item.reviewerImage}
                      alt="Reviewer"
                    />
                  </div>
                  
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between mb-2">
                      <div>
                        <h4 className="text-sm font-semibold text-gray-900">
                          {item.reviewerUsername}
                        </h4>
                        <p className="text-xs text-gray-500">
                          {item.country}
                        </p>
                      </div>
                      
                      <div className="flex flex-col items-end">
                        <div className="flex items-center gap-1 mb-1">
                          <StarRating value={rating(item.rating)} size={14} />
                          <span className="text-sm font-medium text-yellow-600">
                            {rating(item.rating)}
                          </span>
                        </div>
                        <span className="text-xs text-gray-400">
                          {TimeAgo.chatMessageTransform(`${item.createdAt}`)}
                        </span>
                      </div>
                    </div>
                    
                    <div className="mt-2">
                      <p className="text-sm text-gray-700">
                        {item.review}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            ))
          ) : (
            <div className="text-center py-8">
              <div className="text-gray-400 mb-2">
                <svg className="w-12 h-12 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                </svg>
              </div>
              <p className="text-gray-500">Nuk ka akoma vleresime per kete sherbim.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default GigViewReviews;