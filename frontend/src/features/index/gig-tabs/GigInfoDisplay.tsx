import { FC, ReactElement, Suspense, useRef, useState, useMemo, useCallback } from 'react';
import { motion } from 'framer-motion';
import { FaArrowRight, FaCircleNotch, FaRegClock, FaCheckCircle, FaStar } from 'react-icons/fa';
import { useParams } from 'react-router-dom';
import StickyBox from 'react-sticky-box';
import RegisterModal from 'src/features/auth/components/Register';
import { useGetAuthGigByIdQuery } from 'src/features/auth/services/auth.service';
import { ISellerGig } from 'src/features/gigs/interfaces/gig.interface';
import Button from 'src/shared/button/Button';
import Header from 'src/shared/header/components/Header';
import HtmlParser from 'src/shared/html-parser/HtmlParser';
import CircularPageLoader from 'src/shared/page-loader/CircularPageLoader';
import { emptyGigData } from 'src/shared/utils/static-data';
import { rating, shortenLargeNumbers } from 'src/shared/utils/utils.service';
import { v4 as uuidv4 } from 'uuid';

// Albanian translations
const translations = {
  fiverr: 'Fiverr',
  gigDetails: 'Detajet e Shërbimit',
  aboutThisGig: 'Rreth Këtij Shërbimi',
  categoriesAndTags: 'Kategoritë dhe Etiketat',
  mainCategory: 'Kategoria Kryesore',
  subcategories: 'Nënkategoritë',
  basicPackage: 'Paketa Bazike',
  delivery: 'dorëzim',
  commercialUse: 'Përdorim komercial',
  sourceFileIncluded: 'Skedari burimor përfshirë',
  support247: 'Mbështetje 24/7',
  continue: 'Vazhdo',
  safeSecureCheckout: 'Pagesë e sigurt • Garanci kthimi parash',
  reviews: 'vlerësime'
};

// Performance optimizations: Memoized animation variants
const animationVariants = {
  fadeIn: {
    initial: { opacity: 0 },
    animate: { opacity: 1 },
    transition: { duration: 0.5 }
  },
  slideUp: {
    initial: { opacity: 0, y: 30 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.8, ease: 'easeOut' }
  },
  slideDown: {
    initial: { opacity: 0, y: -20 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.6 }
  },
  scaleIn: {
    initial: { opacity: 0, scale: 0.98 },
    animate: { opacity: 1, scale: 1 },
    transition: { duration: 0.8, ease: 'easeOut' }
  }
};

const GigInfoDisplay: FC = (): ReactElement => {
  const [showRegisterModal, setShowRegisterModal] = useState(false);
  const { gigId } = useParams<string>();
  const { data, isSuccess, isLoading, error } = useGetAuthGigByIdQuery(`${gigId}`);
  const gig = useRef<ISellerGig>(emptyGigData);
  
  // Performance: Memoize gig data assignment
  if (isSuccess && data?.gig) {
    gig.current = data.gig as ISellerGig;
  }

  // Performance: Memoize modal handlers
  const handleCloseModal = useCallback(() => {
    setShowRegisterModal(false);
  }, []);

  const handleOpenModal = useCallback(() => {
    setShowRegisterModal(true);
  }, []);

  // Performance: Memoize rating calculation
  const gigRating = useMemo(() => {
    if (gig.current.ratingSum && gig.current.ratingsCount) {
      return rating(gig.current.ratingSum / gig.current.ratingsCount);
    }
    return null;
  }, [gig.current.ratingSum, gig.current.ratingsCount]);

  // Performance: Memoize reviews count
  const reviewsCount = useMemo(() => {
    if (gig.current.ratingsCount) {
      return shortenLargeNumbers(gig.current.ratingsCount);
    }
    return null;
  }, [gig.current.ratingsCount]);

  // Performance: Memoize subcategories with keys
  const subcategoriesWithKeys = useMemo(() => {
    return gig.current.subCategories?.map(category => ({ 
      id: uuidv4(), 
      name: category 
    })) || [];
  }, [gig.current.subCategories]);

  // Performance: Memoize breadcrumb items
  const breadcrumbItems = useMemo(() => [
    { label: translations.fiverr, href: '#' },
    { label: gig.current.categories, href: '#' },
    { label: translations.gigDetails, href: null }
  ], [gig.current.categories]);

  // Performance: Memoize features list
  const featuresList = useMemo(() => [
    translations.commercialUse,
    translations.sourceFileIncluded,
    translations.support247
  ], []);

  // Error handling
  if (error) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-center">
          <p className="text-red-600 text-lg">Gabim në ngarkimin e shërbimit</p>
          <p className="text-slate-500 mt-2">Ju lutemi provoni përsëri më vonë</p>
        </div>
      </div>
    );
  }

  return (
    <>
      {showRegisterModal && (
        <Suspense fallback={<div>Duke ngarkuar...</div>}>
          <RegisterModal onClose={handleCloseModal} onToggle={handleCloseModal} />
        </Suspense>
      )}

      <div className="flex min-h-screen w-full flex-col bg-gradient-to-br from-slate-50 via-white to-emerald-50/30">
        <Header
          navClass="navbar fixed top-0 z-50 w-full border-b border-emerald-100/50 bg-white/95 backdrop-blur-xl shadow-sm hover:shadow-emerald-100/50 transition-all duration-300"
        />
        
        {isLoading ? (
          <motion.div
            {...animationVariants.fadeIn}
            className="flex items-center justify-center h-screen"
          >
            <CircularPageLoader />
          </motion.div>
        ) : (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1, ease: 'easeOut' }}
            className="mx-auto w-full max-w-7xl px-4 sm:px-8 lg:px-12 pt-24 pb-16"
          >
            <main>
              {/* Breadcrumb - Optimized */}
              <motion.nav
                {...animationVariants.slideDown}
                className="mb-8 text-sm text-slate-600"
              >
                {breadcrumbItems.map((item, index) => (
                  <span key={index}>
                    {index > 0 && <span className="mx-2">/</span>}
                    <span 
                      className={
                        item.href 
                          ? "hover:text-emerald-600 cursor-pointer transition-colors" 
                          : "text-slate-800 font-medium"
                      }
                    >
                      {item.label}
                    </span>
                  </span>
                ))}
              </motion.nav>

              {/* Title */}
              <motion.h1
                initial={{ opacity: 0, y: -30, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ duration: 0.8, ease: 'easeOut' }}
                className="text-3xl sm:text-4xl lg:text-5xl font-bold text-slate-800 leading-tight tracking-tight mb-6"
              >
                {gig.current.title}
              </motion.h1>

              {/* Seller Info - Optimized */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2, duration: 0.8, ease: 'easeOut' }}
                className="mb-10 flex items-center gap-4 flex-wrap p-4 bg-white rounded-xl border border-slate-100 shadow-sm hover:shadow-emerald-100/50 transition-all duration-300"
              >
                <motion.div
                  whileHover={{ scale: 1.05 }}
                  transition={{ duration: 0.2 }}
                  className="relative"
                >
                  <img
                    src={gig.current.profilePicture}
                    alt="Shitësi"
                    className="h-14 w-14 rounded-full object-cover ring-2 ring-emerald-100"
                    loading="lazy"
                  />
                  <div className="absolute -bottom-1 -right-1 bg-emerald-500 rounded-full p-1">
                    <FaCheckCircle className="text-white text-xs" />
                  </div>
                </motion.div>
                
                <div className="flex flex-col">
                  <span className="text-lg font-semibold text-slate-800 hover:text-emerald-600 transition-colors cursor-pointer">
                    {gig.current.username}
                  </span>
                  {gigRating && reviewsCount && (
                    <div className="flex items-center gap-2 mt-1">
                      <div className="flex items-center gap-1">
                        <FaStar className="text-yellow-400 text-sm" />
                        <span className="text-sm font-semibold text-slate-700">
                          {gigRating}
                        </span>
                      </div>
                      <span className="text-sm text-slate-500">
                        ({reviewsCount} {translations.reviews})
                      </span>
                    </div>
                  )}
                </div>
              </motion.div>

              {/* Main Grid */}
              <motion.div
                {...animationVariants.slideUp}
                style={{ transitionDelay: '0.4s' }}
                className="flex flex-col gap-8 lg:flex-row lg:gap-12"
              >
                {/* Left: Gig Details */}
                <div className="w-full lg:w-2/3">
                  {/* Gig Image - Optimized */}
                  <motion.div
                    {...animationVariants.scaleIn}
                    style={{ transitionDelay: '0.5s' }}
                    className="overflow-hidden rounded-2xl bg-white shadow-lg hover:shadow-xl transition-all duration-500 border border-slate-100"
                  >
                    {!isLoading && isSuccess ? (
                      <img
                        src={gig.current.coverImage}
                        alt="Shërbimi"
                        className="aspect-video w-full object-cover transition-transform duration-700 hover:scale-105"
                        loading="lazy"
                      />
                    ) : (
                      <div className="flex h-[400px] items-center justify-center bg-slate-50">
                        <FaCircleNotch className="animate-spin text-emerald-600" size={40} />
                      </div>
                    )}
                  </motion.div>

                  {/* Description */}
                  <motion.section
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.6, duration: 0.8, ease: 'easeOut' }}
                    className="mt-10 bg-white rounded-2xl p-8 shadow-sm border border-slate-100 hover:shadow-emerald-100/50 transition-all duration-300"
                  >
                    <h2 className="text-2xl font-bold text-slate-800 mb-6 pb-3 border-b border-slate-100">
                      {translations.aboutThisGig}
                    </h2>
                    <div className="text-slate-700 leading-relaxed text-base space-y-4">
                      <HtmlParser input={gig.current.description ?? ''} />
                    </div>
                  </motion.section>

                  {/* Categories - Optimized */}
                  <motion.section
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.7, duration: 0.8, ease: 'easeOut' }}
                    className="mt-8 bg-white rounded-2xl p-8 shadow-sm border border-slate-100 hover:shadow-emerald-100/50 transition-all duration-300"
                  >
                    <h3 className="text-xl font-bold text-slate-800 mb-6">{translations.categoriesAndTags}</h3>
                    <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                      <div>
                        <p className="text-sm font-medium text-slate-500 uppercase tracking-wide mb-2">
                          {translations.mainCategory}
                        </p>
                        <span className="inline-block bg-emerald-50 text-emerald-700 px-4 py-2 rounded-full text-sm font-semibold border border-emerald-100">
                          {gig.current.categories}
                        </span>
                      </div>
                      <div>
                        <p className="text-sm font-medium text-slate-500 uppercase tracking-wide mb-2">
                          {translations.subcategories}
                        </p>
                        <div className="flex flex-wrap gap-2">
                          {subcategoriesWithKeys.map((category) => (
                            <span
                              key={category.id}
                              className="inline-block bg-slate-100 text-slate-700 px-3 py-1 rounded-full text-sm font-medium hover:bg-emerald-50 hover:text-emerald-700 transition-colors cursor-pointer"
                            >
                              {category.name}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>
                  </motion.section>
                </div>

                {/* Right: Pricing Card - Optimized */}
                <div className="w-full lg:w-1/3">
                  <StickyBox offsetTop={100}>
                    <motion.div
                      initial={{ opacity: 0, y: 30 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.8, duration: 0.8, ease: 'easeOut' }}
                      className="rounded-2xl border-2 border-emerald-100 bg-white shadow-xl hover:shadow-2xl hover:border-emerald-200 transition-all duration-500 overflow-hidden"
                    >
                      {/* Pricing Header */}
                      <div className="bg-gradient-to-r from-emerald-500 to-teal-600 p-6 text-white">
                        <div className="text-3xl font-bold mb-2">${gig.current.price}</div>
                        <div className="text-emerald-100 text-sm">{translations.basicPackage}</div>
                      </div>

                      {/* Package Details */}
                      <div className="p-6 space-y-6">
                        <div>
                          <h4 className="text-lg font-bold text-slate-800 mb-3">{gig.current.basicTitle}</h4>
                          <p className="text-slate-600 text-sm leading-relaxed">{gig.current.basicDescription}</p>
                        </div>

                        <div className="flex items-center gap-3 text-slate-600">
                          <div className="flex items-center justify-center w-8 h-8 bg-emerald-50 rounded-full">
                            <FaRegClock className="text-emerald-600 text-sm" />
                          </div>
                          <span className="font-medium">{gig.current.expectedDelivery} {translations.delivery}</span>
                        </div>

                        {/* Features List - Optimized */}
                        <div className="space-y-3 py-4 border-t border-slate-100">
                          {featuresList.map((feature, index) => (
                            <div key={index} className="flex items-center gap-3 text-sm text-slate-700">
                              <FaCheckCircle className="text-emerald-500 text-xs flex-shrink-0" />
                              <span>{feature}</span>
                            </div>
                          ))}
                        </div>

                        <Button
                          className="w-full bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white font-bold py-4 px-6 rounded-xl transition-all duration-300 transform hover:scale-105 hover:shadow-lg flex items-center justify-center gap-3"
                          onClick={handleOpenModal}
                          label={
                            <>
                              <span>{translations.continue}</span>
                              <FaArrowRight className="text-sm" />
                            </>
                          }
                        />

                        <div className="text-center pt-4 border-t border-slate-100">
                          <p className="text-xs text-slate-500">
                            {translations.safeSecureCheckout}
                          </p>
                        </div>
                      </div>
                    </motion.div>
                  </StickyBox>
                </div>
              </motion.div>
            </main>
          </motion.div>
        )}
      </div>
    </>
  );
};

export default GigInfoDisplay;