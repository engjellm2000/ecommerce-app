import { FC, ReactElement, useRef, useState } from 'react';
import { FaAngleLeft, FaAngleRight } from 'react-icons/fa';
import { Link } from 'react-router-dom';
import { IGigTopProps, ISellerGig } from 'src/features/gigs/interfaces/gig.interface';
import GigIndexItem from 'src/features/index/gig-tabs/GigIndexItem';
import { socket } from 'src/sockets/socket.service';
import { v4 as uuidv4 } from 'uuid';

import { replaceSpacesWithDash } from '../utils/utils.service';
import GigCardDisplayItem from './GigCardDisplayItem';

interface IScrollProps {
  start: boolean;
  end: boolean;
}

const TopGigsView: FC<IGigTopProps> = ({ gigs, title, subTitle, category, width, type }): ReactElement => {
  const navElement = useRef<HTMLDivElement | null>(null);
  const [scroll, setScroll] = useState<IScrollProps>({
    start: false,
    end: false
  });

  const slideLeft = (): void => {
    if (navElement.current) {
      const maxScrollLeft = navElement.current.scrollWidth + navElement.current.clientWidth;
      navElement.current.scrollLeft = navElement.current.scrollLeft < maxScrollLeft ? navElement.current.scrollLeft - 1000 : maxScrollLeft;
      const maxWidth = navElement.current.scrollLeft + navElement.current.clientWidth;
      setScroll({ start: maxWidth === navElement.current.scrollWidth, end: false });
    }
  };

  const slideRight = (): void => {
    if (navElement.current) {
      const maxScrollLeft = navElement.current.scrollWidth - navElement.current.clientWidth;
      navElement.current.scrollLeft = navElement.current.scrollLeft < maxScrollLeft ? navElement.current.scrollLeft + 1000 : maxScrollLeft;
      const maxWidth = navElement.current.scrollLeft + navElement.current.clientWidth - 1000;
      setScroll({ start: true, end: maxWidth === navElement.current.clientWidth });
    }
  };

  return (
    <div className="mx-auto my-8 w-full px-4 md:px-8 lg:px-12">
      {title && (
        <div className="mb-6 flex items-center justify-between">
          <div className="flex flex-col">
            <div className="flex items-center gap-2">
              <h2 className="text-2xl font-bold text-gray-900">{title}</h2>
              {category && (
                <span className="text-2xl font-bold text-[#1dbf73] hover:text-[#19a463] hover:underline">
                  <Link 
                    onClick={() => socket.emit('getLoggedInUsers', '')} 
                    to={`/categories/${replaceSpacesWithDash(category)}`}
                  >
                    {category}
                  </Link>
                </span>
              )}
            </div>
            {subTitle && <h4 className="mt-1 text-lg text-gray-600">{subTitle}</h4>}
          </div>
        </div>
      )}

      <div className="relative">
        {scroll.start && gigs.length > 2 && (
          <button
            onClick={slideLeft}
            className="absolute left-0 top-1/2 z-10 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white shadow-lg hover:bg-gray-100 focus:outline-none"
            aria-label="Prapa"
          >
            <FaAngleLeft className="text-xl text-gray-700" />
          </button>
        )}

        <div 
          className="no-scrollbar flex h-full w-full gap-6 overflow-x-auto py-2"
          ref={navElement}
        >
          {gigs.map((gig: ISellerGig) => (
            <div key={uuidv4()} className={`flex-shrink-0 ${width || 'w-64'}`}>
              {type === 'home' ? (
                <GigCardDisplayItem gig={gig} linkTarget={false} showEditIcon={false} />
              ) : (
                <GigIndexItem gig={gig} />
              )}
            </div>
          ))}
        </div>

        {!scroll.end && gigs.length > 2 && (
          <button
            onClick={slideRight}
            className="absolute right-0 top-1/2 z-10 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white shadow-lg hover:bg-gray-100 focus:outline-none"
            aria-label="Para"
          >
            <FaAngleRight className="text-xl text-gray-700" />
          </button>
        )}
      </div>
    </div>
  );
};

export default TopGigsView;