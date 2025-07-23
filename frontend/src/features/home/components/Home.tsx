import { FC, ReactElement, useEffect, useMemo, useCallback } from 'react';
import { motion } from 'framer-motion';
import { ISellerGig } from 'src/features/gigs/interfaces/gig.interface';
import {
  useGetGigsByCategoryQuery,
  useGetTopRatedGigsByCategoryQuery
} from 'src/features/gigs/services/gigs.service';
import { ISellerDocument } from 'src/features/sellers/interfaces/seller.interface';
import { useGetRandomSellersQuery } from 'src/features/sellers/services/seller.service';
import TopGigsView from 'src/shared/gigs/TopGigsView';
import { lowerCase } from 'src/shared/utils/utils.service';
import { socketService } from 'src/sockets/socket.service';
import { useAppSelector } from 'src/store/store';
import { IReduxState } from 'src/store/store.interface';

import FeaturedExperts from './FeaturedExperts';
import HomeGigsView from './HomeGigsView';
import HomeSlider from './HomeSlider';
import React from 'react';

// Albanian translations
const albanianTexts = {
  topRatedServices: 'Shërbimet më të vlerësuara në',
  highestRatedTalents: 'Talentet më të vlerësuara për të gjitha nevojat tuaja të',
  becauseYouViewed: 'Sepse keni parë një shërbim në',
  featuredExperts: 'Ekspertët e Zgjedhur'
};

// Simplified BackgroundLayer component
const BackgroundLayer = React.memo(() => {
  return (
    <div className="fixed inset-0 z-0 overflow-hidden">
      {/* Static gradient background */}
      <div 
        className="absolute inset-0"
        style={{
          background: `
            linear-gradient(135deg, 
              rgba(248, 250, 252, 1) 0%, 
              rgba(255, 255, 255, 0.98) 30%, 
              rgba(241, 245, 249, 1) 70%, 
              rgba(248, 250, 252, 1) 100%
            )
          `,
        }}
      />

      {/* Subtle static accent */}
      <div 
        className="absolute inset-0 opacity-20 pointer-events-none"
        style={{
          background: `
            radial-gradient(circle at 25% 20%, rgba(16, 185, 129, 0.05) 0%, transparent 60%),
            radial-gradient(circle at 75% 80%, rgba(20, 184, 166, 0.03) 0%, transparent 50%)
          `,
        }}
      />
    </div>
  );
});

BackgroundLayer.displayName = 'BackgroundLayer';

// Simplified section separator
const SectionSeparator = React.memo(() => (
  <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-6">
    <div className="flex items-center justify-center">
      <div className="flex-1 h-px bg-gradient-to-r from-transparent via-emerald-200/20 to-transparent"></div>
    </div>
  </div>
));

SectionSeparator.displayName = 'SectionSeparator';

const Home: FC = (): ReactElement => {
  const authUser = useAppSelector((state: IReduxState) => state.authUser);
  
  const { 
    data: sellersData, 
    isSuccess: isSellersSuccess,
    isLoading: isSellersLoading,
  } = useGetRandomSellersQuery('10');
  
  const { 
    data: categoryData, 
    isSuccess: isCategorySuccess,
    isLoading: isCategoryLoading,
  } = useGetGigsByCategoryQuery(`${authUser?.username || ''}`, {
    skip: !authUser?.username
  });
  
  const { 
    data: topGigsData, 
    isSuccess: isTopGigsSuccess,
    isLoading: isTopGigsLoading,
  } = useGetTopRatedGigsByCategoryQuery(`${authUser?.username || ''}`, {
    skip: !authUser?.username
  });

  const processedData = useMemo(() => {
    const sellers: ISellerDocument[] = isSellersSuccess && sellersData?.sellers 
      ? sellersData.sellers as ISellerDocument[] 
      : [];
    
    const categoryGigs: ISellerGig[] = isCategorySuccess && categoryData?.gigs 
      ? categoryData.gigs as ISellerGig[] 
      : [];
    
    const topGigs: ISellerGig[] = isTopGigsSuccess && topGigsData?.gigs 
      ? topGigsData.gigs as ISellerGig[] 
      : [];

    return { sellers, categoryGigs, topGigs };
  }, [
    isSellersSuccess, sellersData,
    isCategorySuccess, categoryData,
    isTopGigsSuccess, topGigsData
  ]);

  useEffect(() => {
    let isConnected = false;
    
    const setupSocket = async () => {
      try {
        if (!isConnected) {
          await socketService.setupSocketConnection();
          isConnected = true;
        }
      } catch (error) {
        console.error('Failed to setup socket connection:', error);
      }
    };

    setupSocket();

    return () => {
      isConnected = false;
    };
  }, []);

  // Simplified animation variants
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.05,
      },
    },
  };

  const sectionVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        duration: 0.3,
      },
    },
  };

  const SectionWrapper = useCallback(({ children, className = "" }: { 
    children: React.ReactNode; 
    className?: string; 
  }) => (
    <motion.section 
      variants={sectionVariants}
      className={`relative py-12 ${className}`}
    >
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-sm p-6 lg:p-10">
          {children}
        </div>
      </div>
    </motion.section>
  ), []);

  const isLoading = isSellersLoading || isCategoryLoading || isTopGigsLoading;

  return (
    <div className="relative min-h-screen bg-slate-50">
      {/* Optimized Background Layer */}
      <BackgroundLayer />

      {/* Content Layer */}
      <motion.div 
        className="relative z-10 min-h-screen"
        variants={containerVariants}
        initial="hidden"
        animate="visible"
      >
        {/* Hero Section */}
        <motion.section className="relative" variants={sectionVariants}>
          <HomeSlider />
        </motion.section>

        <div className="bg-white/80 backdrop-blur-sm">
          {/* Top Rated Services Section */}
          {processedData.topGigs.length > 0 && (
            <SectionWrapper>
              <TopGigsView
                gigs={processedData.topGigs}
                title={albanianTexts.topRatedServices}
                subTitle={`${albanianTexts.highestRatedTalents} ${lowerCase(processedData.topGigs[0].categories)}.`}
                category={processedData.topGigs[0].categories}
                width="w-72"
                type="home"
              />
            </SectionWrapper>
          )}

          {/* Category Gigs Section */}
          {processedData.categoryGigs.length > 0 && (
            <SectionWrapper>
              <HomeGigsView 
                gigs={processedData.categoryGigs} 
                title={albanianTexts.becauseYouViewed} 
                subTitle="" 
                category={processedData.categoryGigs[0].categories} 
              />
            </SectionWrapper>
          )}

          {/* Featured Experts Section */}
          <SectionWrapper>
            <FeaturedExperts sellers={processedData.sellers} />
          </SectionWrapper>

          <SectionSeparator />
        </div>
      </motion.div>

      {isLoading && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-white/80">
          <div className="flex flex-col items-center gap-3">
            <div className="w-8 h-8 border-3 border-emerald-200 border-t-emerald-500 rounded-full animate-spin" />
            <p className="text-slate-600 text-sm">Duke ngarkuar...</p>
          </div>
        </div>
      )}
    </div>
  );
};

export default Home;