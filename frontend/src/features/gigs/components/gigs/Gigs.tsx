import { find } from 'lodash';
import { FC, useRef, useState } from 'react';
import { Location, useLocation, useParams, useSearchParams } from 'react-router-dom';
import GigCardDisplayItem from 'src/shared/gigs/GigCardDisplayItem';
import GigPaginate from 'src/shared/gigs/GigPaginate';
import CircularPageLoader from 'src/shared/page-loader/CircularPageLoader';
import PageMessage from 'src/shared/page-message/PageMessage';
import {
  categories,
  getDataFromLocalStorage,
  lowerCase,
  replaceAmpersandAndDashWithSpace,
  replaceDashWithSpaces,
  replaceSpacesWithDash,
  saveToLocalStorage
} from 'src/shared/utils/utils.service';
import { v4 as uuidv4 } from 'uuid';

import { IGigsProps, ISellerGig } from '../../interfaces/gig.interface';
import { useSearchGigsQuery } from '../../services/search.service';
import BudgetDropdown from './components/BudgetDropdown';
import DeliveryTimeDropdown from './components/DeliveryTimeDropdown';

const ITEMS_PER_PAGE = 10;

const Gigs: FC<IGigsProps> = ({ type }) => {
  const [itemFrom, setItemFrom] = useState<string>('0');
  const [paginationType, setPaginationType] = useState<string>('forward');
  const [searchParams] = useSearchParams();
  const { category } = useParams<string>();
  const location: Location = useLocation();
  const updatedSearchParams: URLSearchParams = new URLSearchParams(searchParams.toString());
  const queryType: string =
    type === 'search'
      ? replaceDashWithSpaces(`${updatedSearchParams}`)
      : `query=${replaceAmpersandAndDashWithSpace(`${lowerCase(`${category}`)}`)}&${updatedSearchParams.toString()}`;
  const { data, isSuccess, isLoading, isError } = useSearchGigsQuery({
    query: `${queryType}`,
    from: itemFrom,
    size: `${ITEMS_PER_PAGE}`,
    type: paginationType
  });
  const gigs = useRef<ISellerGig[]>([]);
  let totalGigs = 0;
  const filterApplied = getDataFromLocalStorage('filterApplied');
  const categoryName = find(categories(), (item: string) => location.pathname.includes(replaceSpacesWithDash(`${lowerCase(`${item}`)}`)));
  const gigCategories = categoryName ?? searchParams.get('query');

  if (isSuccess) {
    gigs.current = data.gigs as ISellerGig[];
    totalGigs = data.total ?? 0;
    saveToLocalStorage('filterApplied', JSON.stringify(false));
  }

  return (
    <div className="bg-white min-h-screen">
      {isLoading && !isSuccess ? (
        <CircularPageLoader />
      ) : (
        <div className="container mx-auto px-4 py-8">
          {!isLoading && data && data.gigs && data?.gigs.length > 0 ? (
            <div className="max-w-7xl mx-auto">
              <div className="mb-8">
                <h3 className="mb-5 text-2xl md:text-3xl font-bold text-gray-900">
                  {type === 'search' && <span className="font-normal">Rezultatet për </span>}
                  <span>{gigCategories}</span>
                </h3>
                
                <div className="flex flex-wrap gap-3 mb-6">
                  <BudgetDropdown />
                  <DeliveryTimeDropdown />
                </div>

                <div className="flex items-center justify-between mb-6">
                  <span className="text-sm text-gray-600">{data.total} shërbime të disponueshme</span>
                </div>
              </div>

              {filterApplied ? (
                <CircularPageLoader />
              ) : (
                <>
                  <div className="grid gap-6 sm:grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                    {data &&
                      data.gigs &&
                      data?.gigs.map((gig: ISellerGig) => (
                        <GigCardDisplayItem 
                          key={uuidv4()} 
                          gig={gig} 
                          linkTarget={true} 
                          showEditIcon={false} 
                        />
                      ))}
                  </div>

                  {isSuccess && !filterApplied && data && data.gigs && data.gigs.length > 0 && (
                    <div className="mt-10">
                      <GigPaginate
                        gigs={gigs.current}
                        totalGigs={totalGigs}
                        showNumbers={true}
                        itemsPerPage={ITEMS_PER_PAGE}
                        setItemFrom={setItemFrom}
                        setPaginationType={setPaginationType}
                      />
                    </div>
                  )}
                </>
              )}
            </div>
          ) : (
            <div className="max-w-3xl mx-auto py-12">
              <PageMessage
                header="Nuk u gjetën shërbime për kërkimin tuaj"
                body="Provoni një kërkim të ri ose merrni një ofertë falas për projektin tuaj nga komuniteti ynë i freelancerëve."
              />
            </div>
          )}
          {isError && (
            <div className="max-w-3xl mx-auto py-12">
              <PageMessage 
                header="Çështje me shërbimet" 
                body="Ndodhi një problem me rrjetin. Provoni përsëri më vonë." 
              />
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default Gigs;