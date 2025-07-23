import { find, lowerCase } from 'lodash';
import { FC, ReactElement, useRef, useState } from 'react';
import { useLocation, useParams, useSearchParams } from 'react-router-dom';
import { useGetAuthGigsByCategoryQuery } from 'src/features/auth/services/auth.service';
import { IGigsProps, ISellerGig } from 'src/features/gigs/interfaces/gig.interface';
import GigPaginate from 'src/shared/gigs/GigPaginate';
import Header from 'src/shared/header/components/Header';
import CircularPageLoader from 'src/shared/page-loader/CircularPageLoader';
import PageMessage from 'src/shared/page-message/PageMessage';
import { categories, replaceAmpersandAndDashWithSpace, replaceDashWithSpaces, replaceSpacesWithDash } from 'src/shared/utils/utils.service';
import { v4 as uuidv4 } from 'uuid';

import GigIndexItem from './GigIndexItem';
import { IResponse } from 'src/shared/shared.interface';

const ITEMS_PER_PAGE = 12;

const GigsIndexDisplay: FC<IGigsProps> = ({ type }): ReactElement => {
  const [itemFrom, setItemFrom] = useState<string>('0');
  const [paginationType, setPaginationType] = useState<string>('forward');
  const gigsCurrent = useRef<ISellerGig[]>([]);
  const { category } = useParams<string>();
  const [searchParams] = useSearchParams({});
  const location = useLocation();
  let gigs: ISellerGig[] = [];
  let totalGigs = 0;
  const updatedSearchParams: URLSearchParams = new URLSearchParams(searchParams.toString());
  const queryType: string =
    type === 'search'
      ? replaceDashWithSpaces(`${updatedSearchParams}`)
      : `query=${replaceAmpersandAndDashWithSpace(`${lowerCase(`${category}`)}`)}&${updatedSearchParams.toString()}`;
  const { data, isSuccess, isLoading, isError } = useGetAuthGigsByCategoryQuery({
    query: `${queryType}`,
    from: itemFrom,
    size: `${ITEMS_PER_PAGE}`,
    type: paginationType
  }) as { data: IResponse; isSuccess: boolean; isLoading: boolean; isError: boolean };

  if (isSuccess) {
    gigs = data?.gigs as ISellerGig[];
    gigsCurrent.current = data?.gigs as ISellerGig[];
    totalGigs = data.total ?? 0;
  }

  const categoryName = find(categories(), (item: string) => location.pathname.includes(replaceSpacesWithDash(`${lowerCase(`${item}`)}`)));
  const gigCategories = categoryName ?? searchParams.get('query');

  return (
    <div className="flex w-screen flex-col bg-white">
      <Header navClass="navbar peer-checked:navbar-active z-20 w-full border-b border-gray-100 bg-white shadow-sm" />
      <div className="relative m-auto mb-10 mt-8 min-h-screen w-full px-4 sm:px-6 lg:px-8">
        {isLoading && !isSuccess ? (
          <CircularPageLoader />
        ) : (
          <>
            {!isLoading && gigs.length > 0 ? (
              <div className="container mx-auto">
                <h3 className="mb-6 text-2xl font-bold text-secondary">
                  {type === 'search' ? (
                    <>
                      Rezultate për <span className="text-primary">{gigCategories}</span>
                    </>
                  ) : (
                    gigCategories
                  )}
                </h3>
                <div className="grid gap-6 sm:grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                  {gigs.map((gig: ISellerGig) => (
                    <GigIndexItem key={uuidv4()} gig={gig} />
                  ))}
                </div>
              </div>
            ) : (
              <PageMessage
                header="Nuk u gjetën shërbime"
                body="Provoni të rregulloni kërkimin tuaj ose shfletoni kategoritë tona për të gjetur atë që ju nevojitet."
              />
            )}
          </>
        )}
        {isError && (
          <PageMessage
            header="Diçka shkoi keq"
            body="Kemi probleme me ngarkimin e shërbimeve. Ju lutemi provoni përsëri më vonë."
          />
        )}
        {gigs.length > 0 && (
          <GigPaginate
            gigs={gigsCurrent.current}
            totalGigs={totalGigs}
            showNumbers={false}
            itemsPerPage={ITEMS_PER_PAGE}
            setItemFrom={setItemFrom}
            setPaginationType={setPaginationType}
          />
        )}
      </div>
    </div>
  );
};

export default GigsIndexDisplay;