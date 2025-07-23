import { FC, ReactElement } from 'react';
import { FaRegStar, FaStar } from 'react-icons/fa';
import { LazyLoadImage } from 'react-lazy-load-image-component';
import { Link } from 'react-router-dom';
import { IGigsProps, ISellerGig } from 'src/features/gigs/interfaces/gig.interface';
import { rating, replaceSpacesWithDash } from 'src/shared/utils/utils.service';

const GigIndexItem: FC<IGigsProps> = ({ gig }): ReactElement => {
  const gigData: ISellerGig = gig as ISellerGig;
  const title: string = replaceSpacesWithDash(gigData.title);

  return (
    <div className="group relative overflow-hidden rounded-lg border border-gray-200 transition-all duration-200 hover:shadow-md">
      <Link to={`/gig/${gigData.id}/${title}`}>
        <LazyLoadImage
          src={gigData.coverImage}
          alt="Gig cover image"
          className="h-48 w-full object-cover transition-all duration-200 group-hover:brightness-95"
          placeholderSrc="https://placehold.co/330x220?text=Profile+Image"
          effect="blur"
        />
      </Link>
      <div className="p-4">
        <div className="flex items-center gap-2">
          <LazyLoadImage
            src={gigData.profilePicture}
            alt="profile"
            className="h-6 w-6 rounded-full object-cover"
            placeholderSrc="https://placehold.co/330x220?text=Profile+Image"
            effect="blur"
          />
          <span className="truncate text-sm font-medium hover:underline">
            {gigData.username}
          </span>
        </div>
        <Link to={`/gig/${gigData.id}/${title}`}>
          <h3 className="mt-2 line-clamp-2 text-sm font-medium text-gray-900 hover:underline">
            {gigData.basicDescription}
          </h3>
        </Link>
        <div className="mt-2 flex items-center">
          {parseInt(`${gigData.ratingsCount}`) > 0 ? (
            <FaStar className="h-3 w-3 text-yellow-400" />
          ) : (
            <FaRegStar className="h-3 w-3 text-yellow-400" />
          )}
          <span className="ml-1 text-xs font-bold text-gray-700">
            {rating(parseInt(`${gigData.ratingSum}`) / parseInt(`${gigData.ratingsCount}`))}
            {parseInt(`${gigData.ratingsCount}`) > 0 && (
              <span className="font-normal text-gray-500"> ({gigData.ratingsCount})</span>
            )}
          </span>
        </div>
        <div className="mt-2">
          <span className="text-sm font-bold">Prej ${gigData.price}</span>
        </div>
      </div>
    </div>
  );
};

export default GigIndexItem;