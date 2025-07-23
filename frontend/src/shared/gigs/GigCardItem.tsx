import { FC, ReactElement, useState, useCallback } from 'react';
import { FaEllipsisH, FaPauseCircle, FaPencilAlt, FaPlayCircle, FaRegStar, FaStar, FaTrashAlt } from 'react-icons/fa';
import { LazyLoadImage } from 'react-lazy-load-image-component';
import { Link, NavigateFunction, useNavigate } from 'react-router-dom';
import { IGigsProps, ISellerGig } from 'src/features/gigs/interfaces/gig.interface';
import { useDeleteGigMutation, useUpdateActiveGigMutation } from 'src/features/gigs/services/gigs.service';
import { rating } from 'src/shared/utils/utils.service';
import { useAppDispatch } from 'src/store/store';

import { updateHeader } from '../header/reducers/header.reducer';
import ApprovalModal from '../modals/ApprovalModal';
import { IApprovalModalContent } from '../modals/interfaces/modal.interface';
import { IGigCardItemModal } from '../shared.interface';
import { lowerCase, replaceSpacesWithDash, showErrorToast, showSuccessToast } from '../utils/utils.service';

interface IGigCardItemProps extends IGigsProps {
  onGigUpdate?: (updatedGig: ISellerGig) => void;
  onGigDelete?: (gigId: string) => void;
}

const GigCardItem: FC<IGigCardItemProps> = ({ gig: gigData, onGigUpdate, onGigDelete }): ReactElement => {
  const gig = gigData as ISellerGig;
  const [gigCardItemModal, setGigCardItemModal] = useState<IGigCardItemModal>({
    overlay: false,
    deleteApproval: false
  });
  const [approvalModalContent, setApprovalModalContent] = useState<IApprovalModalContent>();
  const [isUpdating, setIsUpdating] = useState<boolean>(false);
  const navigate: NavigateFunction = useNavigate();
  const dispatch = useAppDispatch();
  const title: string = replaceSpacesWithDash(gig.title);
  const [updateActiveGig] = useUpdateActiveGigMutation();
  const [deleteGig] = useDeleteGigMutation();

  const navigateToEditGig = useCallback((gigId: string): void => {
    setGigCardItemModal({ ...gigCardItemModal, overlay: false });
    dispatch(updateHeader('home'));
    navigate(`/manage_gigs/edit/${gigId}`, { state: gig });
  }, [gigCardItemModal, dispatch, navigate, gig]);

  const onToggleGig = useCallback(async (active: boolean): Promise<void> => {
    if (isUpdating) return;
    if (gig.active === active) return;
    
    setIsUpdating(true);
    setGigCardItemModal({ ...gigCardItemModal, overlay: false });
    
    try {
      await updateActiveGig({ gigId: `${gig.id}`, active }).unwrap();
      const updatedGig = { ...gig, active };
      onGigUpdate?.(updatedGig);
      showSuccessToast(`Oferta u ${active ? 'aktivizua' : 'pauzua'} me sukses`);
    } catch (error) {
      console.error('Error updating gig status:', error);
      showErrorToast('Gabim gjatë përditësimit të ofertës');
      setGigCardItemModal({ ...gigCardItemModal, overlay: true });
    } finally {
      setIsUpdating(false);
    }
  }, [gig, gigCardItemModal, isUpdating, onGigUpdate, updateActiveGig]);

  const onDeleteGig = useCallback(async (): Promise<void> => {
    try {
      await deleteGig({ gigId: `${gig.id}`, sellerId: `${gig.sellerId}` }).unwrap();
      onGigDelete?.(`${gig.id}`);
      setGigCardItemModal({ deleteApproval: false, overlay: false });
      showSuccessToast('Oferta u fshi me sukses');
    } catch (error) {
      console.error('Error deleting gig:', error);
      showErrorToast('Gabim gjatë fshirjes së ofertës');
    }
  }, [deleteGig, gig.id, gig.sellerId, onGigDelete]);

  const closeOverlay = useCallback(() => {
    setGigCardItemModal({ ...gigCardItemModal, overlay: false });
  }, [gigCardItemModal]);

  const openDeleteModal = useCallback(() => {
    setApprovalModalContent({
      header: 'Fshij këtë ofertë',
      body: 'A jeni të sigurtë që doni të vazhdoni?',
      btnText: 'Fshij',
      btnColor: 'bg-red-500 hover:bg-red-600'
    });
    setGigCardItemModal({ ...gigCardItemModal, deleteApproval: true });
  }, [gigCardItemModal]);

  const closeDeleteModal = useCallback(() => {
    setGigCardItemModal({ ...gigCardItemModal, deleteApproval: false });
  }, [gigCardItemModal]);

  const gigRating = gig.ratingsCount && parseInt(`${gig.ratingsCount}`) > 0 
    ? rating(parseInt(`${gig.ratingSum}`) / parseInt(`${gig.ratingsCount}`))
    : 0;

  const hasRatings = parseInt(`${gig.ratingsCount}`) > 0;

  return (
    <div className="relative">
      {gigCardItemModal.deleteApproval && (
        <ApprovalModal
          approvalModalContent={approvalModalContent}
          onClick={onDeleteGig}
          onClose={closeDeleteModal}
        />
      )}
      
      {/* Gig Card */}
      <div className="relative rounded border border-gray-200 bg-white transition-all duration-200 hover:shadow-md">
        {/* Status Badge */}
        <div className={`absolute left-3 top-3 z-10 rounded-full px-2 py-1 text-xs font-medium ${
          gig.active ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
        }`}>
          {gig.active ? 'Aktive' : 'Pauzuar'}
        </div>

        {/* Menu Button */}
        <button
          onClick={(e) => {
            e.stopPropagation();
            setGigCardItemModal({ ...gigCardItemModal, overlay: true });
          }}
          className="absolute right-3 top-3 z-10 rounded-full bg-white p-2 shadow-md hover:bg-gray-100 focus:outline-none"
          aria-label="Opsionet e ofertës"
        >
          <FaEllipsisH className="h-4 w-4 text-gray-600" />
        </button>

        {/* Gig Image */}
        <Link
          onClick={() => dispatch(updateHeader('home'))}
          to={`/gig/${lowerCase(`${gig.username}`)}/${title}/${gig.sellerId}/${gig.id}/view`}
          className="block overflow-hidden"
        >
          <LazyLoadImage
            src={gig.coverImage}
            alt="Foto e mbështjellës së ofertës"
            className="h-48 w-full object-cover transition-transform duration-300 hover:scale-105"
            placeholderSrc="https://placehold.co/330x220?text=Profile+Image"
          />
        </Link>

        {/* Card Content */}
        <div className="p-4">
          {/* Gig Title */}
          <Link
            onClick={() => dispatch(updateHeader('home'))}
            to={`/gig/${lowerCase(`${gig.username}`)}/${title}/${gig.sellerId}/${gig.id}/view`}
            className="block"
          >
            <h3 className="line-clamp-2 text-sm font-medium text-gray-900 hover:text-green-500">
              {gig.basicDescription}
            </h3>
          </Link>

          {/* Rating */}
          <div className="mt-2 flex items-center gap-1">
            {hasRatings ? (
              <FaStar className="h-3 w-3 text-yellow-400" />
            ) : (
              <FaRegStar className="h-3 w-3 text-gray-300" />
            )}
            <span className="text-xs font-medium text-gray-800">
              {hasRatings ? `${gigRating.toFixed(1)} (${gig.ratingsCount})` : 'Pa vlerësime'}
            </span>
          </div>

          {/* Price */}
          <div className="mt-3 flex items-center justify-between">
            <span className="text-sm text-gray-500">Duke filluar nga</span>
            <span className="text-base font-bold text-gray-900">${gig.price}</span>
          </div>
        </div>

        {/* Overlay Menu */}
        {gigCardItemModal.overlay && (
          <div className="absolute inset-0 z-20 rounded border border-gray-200 bg-white shadow-lg">
            <button
              onClick={closeOverlay}
              className="absolute right-2 top-2 rounded-full p-1 hover:bg-gray-100"
            >
              ×
            </button>
            <ul className="py-2">
              <li>
                <button
                  onClick={() => navigateToEditGig(`${gig.id}`)}
                  className="flex w-full items-center gap-3 px-4 py-2 text-left text-sm hover:bg-gray-50"
                >
                  <FaPencilAlt className="h-3.5 w-3.5 text-gray-600" />
                  <span>Ndrysho</span>
                </button>
              </li>
              <li>
                <button
                  onClick={() => onToggleGig(!gig.active)}
                  disabled={isUpdating}
                  className={`flex w-full items-center gap-3 px-4 py-2 text-left text-sm hover:bg-gray-50 ${
                    isUpdating ? 'opacity-50' : ''
                  }`}
                >
                  {gig.active ? (
                    <FaPauseCircle className="h-3.5 w-3.5 text-yellow-500" />
                  ) : (
                    <FaPlayCircle className="h-3.5 w-3.5 text-green-500" />
                  )}
                  <span>{gig.active ? 'Pauzo' : 'Aktivizo'}</span>
                  {isUpdating && <span className="ml-auto text-xs text-blue-500">Duke u përditësuar...</span>}
                </button>
              </li>
              <li>
                <button
                  onClick={openDeleteModal}
                  className="flex w-full items-center gap-3 px-4 py-2 text-left text-sm hover:bg-gray-50"
                >
                  <FaTrashAlt className="h-3.5 w-3.5 text-red-500" />
                  <span>Fshij</span>
                </button>
              </li>
            </ul>
          </div>
        )}
      </div>
    </div>
  );
};

export default GigCardItem;