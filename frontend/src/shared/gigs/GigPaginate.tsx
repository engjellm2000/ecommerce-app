import { FC, ReactElement } from 'react';
import { FaArrowLeft, FaArrowRight } from 'react-icons/fa';
import { IGigPaginateProps, ISellerGig } from 'src/features/gigs/interfaces/gig.interface';
import { v4 as uuidv4 } from 'uuid';

let itemOffset = 1;

const GigPaginate: FC<IGigPaginateProps> = ({
  gigs,
  totalGigs,
  showNumbers,
  itemsPerPage,
  setItemFrom,
  setPaginationType
}): ReactElement => {
  const paginationCount: number[] = [...Array(Math.ceil((totalGigs as number) / itemsPerPage)).keys()];

  return (
    <div className="flex w-full justify-center py-8">
      <ul className="flex items-center gap-2">
        <li>
          <button
            className={`flex h-10 w-10 items-center justify-center rounded-full ${
              itemOffset - 1 > 0 
                ? 'border border-[#e4e5e7] text-gray-900 hover:bg-[#f5f5f5]' 
                : 'cursor-not-allowed text-gray-300'
            }`}
            onClick={() => {
              if (itemOffset - 1 > 0) {
                itemOffset -= 1;
                setPaginationType('backward');
                const firstItem: ISellerGig = gigs[0];
                setItemFrom(`${firstItem.sortId}`);
              }
            }}
            disabled={itemOffset - 1 <= 0}
            aria-label="Prapa"
          >
            <FaArrowLeft className="text-sm" />
          </button>
        </li>
        
        {showNumbers &&
          paginationCount.map((_, index: number) => (
            <li key={uuidv4()}>
              <button
                className={`flex h-10 w-10 items-center justify-center rounded-full text-sm ${
                  itemOffset === index + 1
                    ? 'bg-[#1dbf73] font-bold text-white'
                    : 'border border-[#e4e5e7] text-gray-900 hover:bg-[#f5f5f5]'
                }`}
                onClick={() => {
                  const selectedPage = index + 1;
                  itemOffset = selectedPage;
                  if (itemOffset < index + 1) {
                    setPaginationType('forward');
                    setItemFrom(`${selectedPage * itemsPerPage - itemsPerPage}`);
                  } else if (itemOffset > index + 1) {
                    const selectedCount = selectedPage * itemsPerPage + 1;
                    setPaginationType('backward');
                    setItemFrom(`${selectedCount}`);
                  }
                }}
                aria-label={`Page ${index + 1}`}
              >
                {index + 1}
              </button>
            </li>
          ))}
        
        <li>
          <button
            className={`flex h-10 w-10 items-center justify-center rounded-full ${
              itemOffset === paginationCount.length 
                ? 'cursor-not-allowed text-gray-300' 
                : 'border border-[#e4e5e7] text-gray-900 hover:bg-[#f5f5f5]'
            }`}
            onClick={() => {
              if (itemOffset + 1 <= paginationCount.length) {
                itemOffset += 1;
                setPaginationType('forward');
                const lastItem: ISellerGig = gigs[gigs.length - 1];
                setItemFrom(`${lastItem.sortId}`);
              }
            }}
            disabled={itemOffset === paginationCount.length}
            aria-label="Para"
          >
            <FaArrowRight className="text-sm" />
          </button>
        </li>
      </ul>
    </div>
  );
};

export default GigPaginate;