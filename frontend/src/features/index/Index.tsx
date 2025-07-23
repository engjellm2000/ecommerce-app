import { FC, lazy, LazyExoticComponent, ReactElement, Suspense, useEffect } from 'react';
import { IHeader } from 'src/shared/header/interfaces/header.interface';
import CircularPageLoader from 'src/shared/page-loader/CircularPageLoader';
import { saveToSessionStorage } from 'src/shared/utils/utils.service';

import Categories from './Categories';
import GigTabs from './gig-tabs/GigTabs';
import Hero from './Hero';
import HowItWorks from './HowItWorks';

const IndexHeader: LazyExoticComponent<FC<IHeader>> = lazy(() => import('src/shared/header/components/Header'));

const Index: FC = (): ReactElement => {
  useEffect(() => {
    saveToSessionStorage(JSON.stringify(false), JSON.stringify(''));
  }, []);

  return (
    <div className="flex flex-col min-h-screen bg-white text-gray-800 scroll-smooth">
      <Suspense fallback={<CircularPageLoader />}>
        <IndexHeader
          navClass="navbar peer-checked:navbar-active fixed top-0 z-20 w-full border-b border-gray-100 bg-white shadow-sm"
        />

        <main className="pt-16">
          {/* Hero Section - Fiverr-style */}
          <section className="w-full bg-primary">
            <Hero />
          </section>

          {/* Popular Services Section */}
          <section className="w-full py-12 bg-white">
            <div className="container mx-auto px-4 sm:px-6 lg:px-8">
              <div className="mb-10 text-center">
                <p className="mt-2 text-gray-500">Shërbimet më të kërkuara dhe më popullore</p>
              </div>
              <GigTabs />
            </div>
          </section>

          {/* How It Works Section */}
          <section className="w-full py-12 bg-gray-50">
            <div className="container mx-auto px-4 sm:px-6 lg:px-8">
              <div className="mb-10 text-center">
                <p className="mt-2 text-gray-500">Gjeni çfarë ju nevojitet, kur ju nevojitet</p>
              </div>
              <HowItWorks />
            </div>
          </section>

          {/* Categories Section */}
          <section className="w-full py-12 bg-white">
            <div className="container mx-auto px-4 sm:px-6 lg:px-8">
              <div className="mb-10 text-center">
                <p className="mt-2 text-gray-500">Gjeni shërbimin që ju nevojitet</p>
              </div>
              <Categories />
            </div>
          </section>
        </main>
      </Suspense>
    </div>
  );
};

export default Index;