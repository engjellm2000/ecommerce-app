import { FC, ReactElement, useState, useRef, useEffect } from 'react';
import { useGetAuthGigsByCategoryQuery } from 'src/features/auth/services/auth.service';
import { ISellerGig } from 'src/features/gigs/interfaces/gig.interface';
import TopGigsView from 'src/shared/gigs/TopGigsView';
import { categories, lowerCase, replaceAmpersandAndDashWithSpace, replaceSpacesWithDash } from 'src/shared/utils/utils.service';
import { v4 as uuidv4 } from 'uuid';

const GigTabs: FC = (): ReactElement => {
  const [activeTab, setActiveTab] = useState<string>('Programim & Teknologji');
  const tabsContainerRef = useRef<HTMLDivElement>(null);
  const [isAtStart, setIsAtStart] = useState(true);
  const [isAtEnd, setIsAtEnd] = useState(false);
  const queryType = `query=${replaceAmpersandAndDashWithSpace(`${lowerCase(activeTab)}`)}`;
  const { data, isSuccess } = useGetAuthGigsByCategoryQuery({
    query: `${queryType}`,
    from: '0',
    size: '10',
    type: 'forward'
  });
  let categoryGigs: ISellerGig[] = [];
  if (isSuccess) {
    categoryGigs = data.gigs as ISellerGig[];
  }

  const checkScrollPosition = () => {
    if (tabsContainerRef.current) {
      const { scrollLeft, scrollWidth, clientWidth } = tabsContainerRef.current;
      setIsAtStart(scrollLeft === 0);
      setIsAtEnd(scrollLeft >= scrollWidth - clientWidth - 1);
    }
  };

  useEffect(() => {
    const container = tabsContainerRef.current;
    if (container) {
      container.addEventListener('scroll', checkScrollPosition);
      return () => container.removeEventListener('scroll', checkScrollPosition);
    }
  }, []);

  const scrollLeft = () => {
    if (tabsContainerRef.current) {
      const container = tabsContainerRef.current;
      if (isAtStart) {
        // If at start, scroll to end
        container.scrollTo({
          left: container.scrollWidth,
          behavior: 'smooth'
        });
      } else {
        container.scrollBy({
          left: -200,
          behavior: 'smooth'
        });
      }
    }
  };

  const scrollRight = () => {
    if (tabsContainerRef.current) {
      const container = tabsContainerRef.current;
      if (isAtEnd) {
        // If at end, scroll to start
        container.scrollTo({
          left: 0,
          behavior: 'smooth'
        });
      } else {
        container.scrollBy({
          left: 200,
          behavior: 'smooth'
        });
      }
    }
  };

  return (
    <div className="relative m-auto mt-0 w-full px-4 sm:px-6 lg:px-8">
      <div className="mx-auto flex flex-col py-8">
        <div className="flex flex-col">
          <h2 className="mb-2 text-2xl font-bold text-secondary">Një përzgjedhje e gjerë e shërbimeve</h2>
          <h4 className="text-gray-500">Zgjidhni nga një përzgjedhje e gjerë shërbimesh nga profesionistët e pavarur</h4>
        </div>
        <div className="mt-6">
          <div className="relative">
            <button 
              onClick={scrollLeft}
              className="absolute left-0 top-0 z-10 flex h-full w-8 items-center justify-center bg-white text-gray-500 hover:text-gray-800"
            >
              &larr;
            </button>
            <div 
              ref={tabsContainerRef}
              className="flex space-x-6 overflow-x-auto whitespace-nowrap pb-2 scroll-smooth px-8 [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden"
              onScroll={checkScrollPosition}
            >
              {categories().map((category: string) => (
                <button
                  key={uuidv4()}
                  onClick={() => setActiveTab(category)}
                  className={`inline-block pb-2 text-sm font-medium transition-all duration-200 ${
                    activeTab === category
                      ? 'border-b-2 border-primary text-primary'
                      : 'text-gray-500 hover:text-gray-800'
                  }`}
                >
                  {category}
                </button>
              ))}
            </div>
            <button 
              onClick={scrollRight}
              className="absolute right-0 top-0 z-10 flex h-full w-8 items-center justify-center bg-white text-gray-500 hover:text-gray-800"
            >
              &rarr;
            </button>
          </div>
        </div>
        <div className="mt-4 h-full overflow-hidden">
          {categoryGigs.length > 0 ? (
            <div className="py-6">
              <TopGigsView gigs={categoryGigs} width="w-72" type="index" />
              <a
                className="mt-6 inline-block rounded-md border border-primary px-6 py-2 text-sm font-medium text-primary hover:bg-primary/5"
                href={`/search/categories/${replaceSpacesWithDash(activeTab)}`}
              >
                Eksploro {activeTab}
              </a>
            </div>
          ) : ( 
            <div className="flex h-64 items-center justify-center text-gray-500">
              Nuk ka shërbime të disponueshme në këtë kategori
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default GigTabs;