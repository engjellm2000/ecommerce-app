import { find } from 'lodash';
import { FC, ReactElement, useEffect, useRef } from 'react';
import { FaPencilAlt, FaRegStar, FaStar, FaHeart } from 'react-icons/fa';
import { LazyLoadImage } from 'react-lazy-load-image-component';
import { Link, NavigateFunction, useNavigate } from 'react-router-dom';
import { IGigCardItems, ISellerGig } from 'src/features/gigs/interfaces/gig.interface';
import { rating, replaceAmpersandAndDashWithSpace } from 'src/shared/utils/utils.service';
import { socket, socketService } from 'src/sockets/socket.service';
import { useAppSelector } from 'src/store/store';
import { IReduxState } from 'src/store/store.interface';
import { lowerCase, replaceSpacesWithDash } from '../utils/utils.service';

const GigCardDisplayItem: FC<IGigCardItems> = ({ gig, linkTarget, showEditIcon }): ReactElement => {
  const seller = useAppSelector((state: IReduxState) => state.seller);
  const authUser = useAppSelector((state: IReduxState) => state.authUser);
  const sellerUsername = useRef<string>('');
  const title: string = replaceSpacesWithDash(gig.title);
  const navigate: NavigateFunction = useNavigate();

  const navigateToEditGig = (gigId: string): void => {
    navigate(`/manage_gigs/edit/${gigId}`, { state: gig });
  };

  const saveGigTitle = (gig: ISellerGig): void => {
    if (authUser?.username) {
      const category: string = replaceAmpersandAndDashWithSpace(gig.categories);
      socket.emit('category', category, authUser.username);
    }
  };

  useEffect(() => {
    socketService.setupSocketConnection();
    socket.emit('getLoggedInUsers', '');
    socket.on('online', (data: string[]) => {
      sellerUsername.current = find(data, (name: string) => name === gig.username) as string;
    });
  }, [authUser.username, gig.username]);

  return (
    <div className="relative rounded border border-gray-200 bg-white transition-all duration-200 hover:shadow-md">
      {/* Heart/Favorite Icon */}
      <div className="absolute right-3 top-3 z-10 opacity-0 transition-opacity duration-200 group-hover:opacity-100">
        <button className="rounded-full bg-white p-2 shadow-sm hover:bg-gray-100">
          <FaHeart className="h-3.5 w-3.5 text-gray-400 hover:text-red-500" />
        </button>
      </div>

      {/* Edit Icon */}
      {showEditIcon && (
        <div className="absolute right-12 top-3 z-10 opacity-0 transition-opacity duration-200 group-hover:opacity-100">
          <button
            onClick={() => navigateToEditGig(`${gig.id}`)}
            className="rounded-full bg-white p-2 shadow-sm hover:bg-gray-100"
          >
            <FaPencilAlt className="h-3.5 w-3.5 text-gray-600 hover:text-blue-500" />
          </button>
        </div>
      )}

      {/* Gig Image */}
      <Link
        to={`/gig/${lowerCase(`${gig.username}`)}/${title}/${gig.sellerId}/${gig.id}/view`}
        onClick={() => saveGigTitle(gig)}
        className="block overflow-hidden"
      >
        <LazyLoadImage
          src={gig.coverImage}
          alt="Gig cover image"
          className="h-48 w-full object-cover transition-transform duration-300 group-hover:scale-105"
          wrapperClassName="bg-center"
          placeholderSrc="https://placehold.co/330x220?text=Profile+Image"
          effect="opacity"
        />
      </Link>

      {/* Card Content */}
      <div className="p-4">
        {/* Seller Info */}
        <div className="mb-3 flex items-center gap-2">
          <div className="relative">
            <LazyLoadImage
              src={gig.profilePicture}
              alt="Profile image"
              className="h-8 w-8 rounded-full object-cover"
              wrapperClassName="bg-center"
              placeholderSrc="https://placehold.co/330x220?text=Profile+Image"
              effect="opacity"
            />
            {sellerUsername.current === gig.username && (
              <span className="absolute -right-0.5 -bottom-0.5 h-2.5 w-2.5 rounded-full border-2 border-white bg-green-500"></span>
            )}
          </div>
          <div className="flex-1 truncate">
            {linkTarget ? (
              <Link
                to={`/seller_profile/${lowerCase(`${gig.username}`)}/${gig.sellerId}/${
                  seller.username === gig.username ? 'edit' : 'view'
                }`}
                className="text-sm font-medium text-gray-900 hover:text-green-500"
              >
                {gig.username}
              </Link>
            ) : (
              <span className="text-sm font-medium text-gray-900">{gig.username}</span>
            )}
          </div>
        </div>

        {/* Gig Title/Description */}
        <div className="mb-3">
          <Link
            to={`/gig/${lowerCase(`${gig.username}`)}/${title}/${gig.sellerId}/${gig.id}/view`}
            onClick={() => saveGigTitle(gig)}
            className="block"
          >
            <h3 className="line-clamp-2 text-sm font-normal text-gray-800 hover:text-green-500">
              {gig.basicDescription}
            </h3>
          </Link>
        </div>

        {/* Rating */}
        <div className="mb-3 flex items-center gap-1">
          <div className="flex items-center gap-0.5">
            {parseInt(`${gig.ratingsCount}`) > 0 ? (
              <FaStar className="h-3 w-3 text-yellow-400" />
            ) : (
              <FaRegStar className="h-3 w-3 text-gray-300" />
            )}
            <span className="text-xs font-semibold text-yellow-600">
              {rating(parseInt(`${gig.ratingSum}`) / parseInt(`${gig.ratingsCount}`))}
            </span>
          </div>
          <span className="text-xs text-gray-500">({gig.ratingsCount})</span>
        </div>

        {/* Price */}
        <div className="flex items-center justify-between">
          <div className="text-right">
            <p className="text-xs font-medium text-gray-500">Starting at</p>
            <p className="text-base font-bold text-gray-900">${gig.price}</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default GigCardDisplayItem;