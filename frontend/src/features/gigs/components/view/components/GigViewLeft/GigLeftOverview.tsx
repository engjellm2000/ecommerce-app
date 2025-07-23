import { FC, ReactElement, useContext } from 'react';
import { FaCircleNotch } from 'react-icons/fa';
import { LazyLoadImage } from 'react-lazy-load-image-component';
import { GigContext } from 'src/features/gigs/context/GigContext';

const GigLeftOverview: FC = (): ReactElement => {
  const { gig, isSuccess, isLoading } = useContext(GigContext);

  return (
    <div className="relative">
      <div className="relative overflow-hidden rounded-lg bg-gray-100 shadow-sm">
        <div className="relative flex h-[480px] max-h-[480px] cursor-pointer justify-center">
          {!isLoading && isSuccess && gig?.coverImage && (
            <div className="relative w-full h-full group">
              <LazyLoadImage
                src={gig.coverImage}
                alt="Gig Image"
                className="w-full h-full object-cover transition-all duration-300 group-hover:scale-105"
                placeholderSrc="https://placehold.co/330x220?text=Profile+Image"
                effect="blur"
                wrapperClassName="w-full h-full"
                style={{ width: '100%', height: '100%' }}
              />
              <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-10 transition-all duration-300"></div>
            </div>
          )}
          
          {isLoading && !isSuccess && (
            <div className="flex h-full w-full items-center justify-center bg-gray-50">
              <div className="flex flex-col items-center gap-3">
                <FaCircleNotch className="animate-spin text-blue-500" size={32} />
                <span className="text-sm text-gray-500">Duke ngarkuar...</span>
              </div>
            </div>
          )}
          
          {!isLoading && !gig?.coverImage && (
            <div className="flex h-full w-full items-center justify-center bg-gray-100">
              <div className="text-center">
                <div className="text-gray-400 mb-2">
                  <svg className="w-16 h-16 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                </div>
                <p className="text-sm text-gray-500">Nuk ka imazh të disponueshëm</p>
              </div>
            </div>
          )}
        </div>
        
        {/* Image overlay with gig info */}
        {!isLoading && isSuccess && gig?.coverImage && (
          <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/60 via-black/20 to-transparent p-4 opacity-0 hover:opacity-100 transition-opacity duration-300">
            <div className="text-white">
              <p className="text-sm font-medium">Klikoni për të parë në madhësi të plotë</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default GigLeftOverview;