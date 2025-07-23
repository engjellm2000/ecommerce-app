import { filter } from 'lodash';
import { FC, Fragment, ReactElement, useState, useCallback, useMemo } from 'react';
import { FaMapMarkerAlt, FaRegClock, FaUserAlt, FaCheckCircle, FaPause, FaClock, FaStar, FaTrophy, FaShieldAlt, FaChartLine, FaGift } from 'react-icons/fa';
import { useOutletContext } from 'react-router-dom';
import StickyBox from 'react-sticky-box';
import { ISellerGig } from 'src/features/gigs/interfaces/gig.interface';
import { SellerContextType } from 'src/features/sellers/interfaces/seller.interface';
import GigCardItem from 'src/shared/gigs/GigCardItem';
import StarRating from 'src/shared/rating/StarRating';
import { TimeAgo } from 'src/shared/utils/timeago.utils';
import { rating, sellerOrderList } from 'src/shared/utils/utils.service';
import ActiveOrderTable from './ActiveOrderTable';

// Albanian translations
const translations = {
  // Tab labels
  activeGigs: 'Shërbimet Aktive',
  pausedGigs: 'Shërbimet e Pushuar',
  activeOrders: 'Porositë Aktive',
  
  // Tab descriptions
  manageServices: 'Menaxho ofertat e tua të shërbimeve në direct',
  temporarilyUnavailable: 'Shërbimet e papërdorshme përkohësisht',
  ordersInProgress: 'Porositë aktualisht në progres',
  
  // Profile section
  profileStatistics: 'Statistikat e Profilit',
  from: 'Nga',
  global: 'Global',
  memberSince: 'Anëtar që nga',
  responseTime: 'Koha e përgjigjes',
  lastDelivery: 'Dorëzimi i fundit',
  ordersCompleted: 'Porositë e Kompletuara',
  activeGigsCount: 'Shërbimet Aktive',
  
  // Seller levels
  topRatedSeller: 'Shitës me Vlerësim të Lartë',
  level2Seller: 'Shitës Niveli 2',
  level1Seller: 'Shitës Niveli 1',
  newSeller: 'Shitës i Ri',
  
  // Rating section
  reviews: 'vlerësime',
  noReviewsYet: 'Akoma pa vlerësime',
  completeFirstOrder: 'Kompletoni porosinë e parë për të marrë vlerësim',
  
  // Empty states
  readyToStartSelling: 'Gati për të Filluar Shitjen?',
  createFirstGig: 'Krijoni shërbimin tuaj të parë dhe filloni të ofroni shërbimet tuaja të mrekullueshme për blerësit në mbarë botën.',
  createYourFirstGig: 'Krijoni Shërbimin tuaj të Parë',
  allGigsActive: 'Të Gjitha Shërbimet Aktive',
  noRecentDeliveries: 'Nuk ka dorëzime të fundit',
  noPausedGigs: 'Nuk keni shërbime të pushuar në këtë moment. Të gjitha shërbimet tuaja janë aktive dhe gati për porosi!',
  
  // Items count
  items: 'artikuj',
  hours: 'orë',
  
  // Placeholders
  professionalFreelancer: 'Freelancer profesional gati për t\'ju ndihmojë të suksesoni'
};

// Performance: Memoized seller level configuration
interface SellerLevelThreshold {
  jobs: number;
  rating: number;
}

interface SellerLevelConfigWithThreshold {
  threshold: SellerLevelThreshold;
  level: string;
  badge: string;
  icon: JSX.Element;
}

interface SellerLevelConfigWithoutThreshold {
  level: string;
  badge: string;
  icon: JSX.Element;
}

type SellerLevelConfig = SellerLevelConfigWithThreshold | SellerLevelConfigWithoutThreshold;

// Performance: Memoized seller level configuration with proper typing
const sellerLevelConfig: Record<string, SellerLevelConfig> = {
  topRated: {
    threshold: { jobs: 120, rating: 4.8 },
    level: 'topRatedSeller',
    badge: 'bg-gradient-to-r from-purple-500 to-purple-600 text-white',
    icon: <FaTrophy className="w-3 h-3" />
  },
  level2: {
    threshold: { jobs: 60, rating: 4.7 },
    level: 'level2Seller',
    badge: 'bg-gradient-to-r from-blue-500 to-blue-600 text-white',
    icon: <FaShieldAlt className="w-3 h-3" />
  },
  level1: {
    threshold: { jobs: 10, rating: 4.0 },
    level: 'level1Seller',
    badge: 'bg-gradient-to-r from-emerald-500 to-emerald-600 text-white',
    icon: <FaChartLine className="w-3 h-3" />
  },
  newSeller: {
    level: 'newSeller',
    badge: 'bg-gradient-to-r from-slate-400 to-slate-500 text-white',
    icon: <FaGift className="w-3 h-3" />
  }
};

const DashboardMain: FC = (): ReactElement => {
  const [type, setType] = useState<string>('active');
  const { gigs, pausedGigs, orders, seller, updateGigInContext, removeGigFromContext } = useOutletContext<SellerContextType>();
  
  // Performance: Memoize active gigs calculation
  const activeGigs: ISellerGig[] = useMemo(() => {
    console.log('Recalculating activeGigs, total gigs:', gigs.length);
    const active = filter(gigs, (gig: ISellerGig) => gig.active === true);
    console.log('Active gigs count:', active.length);
    return active;
  }, [gigs]);

  // Performance: Memoize last delivery calculation
  const lastDelivery = useMemo(() => {
    return seller?.recentDelivery
      ? TimeAgo.dateInDays(`${seller.recentDelivery}`)
      : translations.noRecentDeliveries;
  }, [seller?.recentDelivery]);

  // Performance: Memoize seller rating calculation
  const sellerRating = useMemo(() => {
    return seller?.ratingSum && seller?.ratingsCount && seller.ratingsCount > 0
      ? rating(seller.ratingSum / seller.ratingsCount)
      : 0;
  }, [seller?.ratingSum, seller?.ratingsCount]);

  // Performance: Memoize seller level calculation
  const getSellerLevel = useCallback((completedJobs: number, avgRating: number) => {
  // Check configurations with thresholds first
  const configsWithThreshold = Object.values(sellerLevelConfig).filter(
    (config): config is SellerLevelConfigWithThreshold => 'threshold' in config
  );
  
  for (const config of configsWithThreshold) {
    if (completedJobs >= config.threshold.jobs && avgRating >= config.threshold.rating) {
      return {
        level: translations[config.level as keyof typeof translations] as string,
        badge: config.badge,
        icon: config.icon
      };
    }
  }
  
  // Return newSeller as default
  const newSellerConfig = sellerLevelConfig.newSeller as SellerLevelConfigWithoutThreshold;
  return {
    level: translations.newSeller,
    badge: newSellerConfig.badge,
    icon: newSellerConfig.icon
  };
}, []);

  const sellerLevel = useMemo(() => {
    return getSellerLevel(seller?.completedJobs || 0, sellerRating);
  }, [getSellerLevel, seller?.completedJobs, sellerRating]);

  // Performance: Memoized callback handlers
  const handleGigUpdate = useCallback((updatedGig: ISellerGig) => {
    console.log('DashboardMain handleGigUpdate called with:', updatedGig);
    if (updateGigInContext) {
      updateGigInContext(updatedGig);
    }
    
    // Auto-switch to the appropriate tab after the gig update
    if (updatedGig.active) {
      console.log('Switching to active tab after gig activation');
      setType('active');
    } else {
      console.log('Switching to paused tab after gig pause');
      setType('paused');
    }
  }, [updateGigInContext]);

  const handleGigDelete = useCallback((gigId: string) => {
    console.log('DashboardMain handleGigDelete called with:', gigId);
    if (removeGigFromContext) {
      removeGigFromContext(gigId);
    }
  }, [removeGigFromContext]);

  const handleCreateFirstGig = useCallback(() => {
    // Navigate to gig creation - you can implement the navigation logic here
    console.log('Navigate to create gig page');
  }, []);

  // Performance: Memoize active orders calculation
  const activeOrdersCount = useMemo(() => {
    return sellerOrderList('ne progres', orders).length;
  }, [orders]);

  // Performance: Memoize tab configuration
  const tabs = useMemo(() => [
    { 
      label: translations.activeGigs, 
      value: 'active', 
      icon: <FaCheckCircle className="w-4 h-4" />,
      count: activeGigs.length,
      color: 'emerald'
    },
    { 
      label: translations.pausedGigs, 
      value: 'paused', 
      icon: <FaPause className="w-4 h-4" />,
      count: pausedGigs.length,
      color: 'amber'
    },
    { 
      label: translations.activeOrders, 
      value: 'orders', 
      icon: <FaClock className="w-4 h-4" />,
      count: activeOrdersCount,
      color: 'blue'
    }
  ], [activeGigs.length, pausedGigs.length, activeOrdersCount]);

  // Performance: Memoize profile stats
  const profileStats = useMemo(() => [
    {
      icon: <FaMapMarkerAlt className="w-4 h-4 text-emerald-600" />,
      bgColor: 'bg-emerald-100',
      label: translations.from,
      value: seller?.country || translations.global
    },
    {
      icon: <FaUserAlt className="w-4 h-4 text-blue-600" />,
      bgColor: 'bg-blue-100',
      label: translations.memberSince,
      value: TimeAgo.formatDateToMonthAndYear(`${seller?.createdAt || new Date()}`)
    },
    {
      icon: <FaRegClock className="w-4 h-4 text-purple-600" />,
      bgColor: 'bg-purple-100',
      label: translations.responseTime,
      value: `${seller?.responseTime || '24'}${translations.hours}`
    },
    {
      icon: <FaRegClock className="w-4 h-4 text-amber-600" />,
      bgColor: 'bg-amber-100',
      label: translations.lastDelivery,
      value: lastDelivery
    }
  ], [seller?.country, seller?.createdAt, seller?.responseTime, lastDelivery]);

  // Performance: Memoize success metrics
  const successMetrics = useMemo(() => [
    {
      value: seller?.completedJobs || 0,
      label: translations.ordersCompleted,
      bgColor: 'bg-emerald-50',
      textColor: 'text-emerald-600',
      labelColor: 'text-emerald-700'
    },
    {
      value: activeGigs.length,
      label: translations.activeGigsCount,
      bgColor: 'bg-blue-50',
      textColor: 'text-blue-600',
      labelColor: 'text-blue-700'
    }
  ], [seller?.completedJobs, activeGigs.length]);

  // Debug: Log the current state
  console.log('DashboardMain render:', { 
    currentTab: type, 
    totalGigs: gigs.length, 
    activeGigsCount: activeGigs.length, 
    pausedGigsCount: pausedGigs.length 
  });

  // Performance: Memoize tab click handler
  const handleTabClick = useCallback((tabValue: string) => {
    setType(tabValue);
  }, []);

  return (
    <div className="bg-gradient-to-br from-slate-50 via-white to-emerald-50/20 min-h-screen">
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="flex flex-col lg:flex-row gap-8">
          {/* Enhanced Sidebar */}
          <div className="lg:w-80 flex-shrink-0">
            <StickyBox offsetTop={20} offsetBottom={20}>
              <div className="bg-white rounded-2xl shadow-xl border border-slate-100 overflow-hidden hover:shadow-2xl transition-all duration-500">
                {/* Profile Header with Gradient */}
                <div className="bg-gradient-to-br from-emerald-500 via-teal-500 to-cyan-500 p-8 text-white relative overflow-hidden">
                  <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -translate-y-16 translate-x-16"></div>
                  <div className="absolute bottom-0 left-0 w-24 h-24 bg-white/10 rounded-full translate-y-12 -translate-x-12"></div>
                  
                  <div className="relative z-10 flex flex-col items-center text-center">
                    <div className="relative mb-4">
                      <img
                        className="w-24 h-24 rounded-full object-cover border-4 border-white/20 shadow-2xl backdrop-blur-sm"
                        src={seller?.profilePicture || 'https://placehold.co/400x400/e5e7eb/6b7280?text=User'}
                        alt="Profili i Shitësit"
                        loading="lazy"
                      />
                      <div className="absolute -bottom-1 -right-1 w-7 h-7 bg-white border-3 border-emerald-500 rounded-full flex items-center justify-center">
                        <div className="w-3 h-3 bg-emerald-500 rounded-full"></div>
                      </div>
                    </div>
                    
                    <h2 className="text-2xl font-bold mb-2">{seller?.username || 'Username'}</h2>
                    
                    {/* Seller Level Badge */}
                    <div className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm font-bold mb-4 shadow-lg ${sellerLevel.badge}`}>
                      {sellerLevel.icon}
                      {sellerLevel.level}
                    </div>
                    
                    <p className="text-emerald-100 text-sm leading-relaxed">
                      {seller?.oneliner || translations.professionalFreelancer}
                    </p>
                  </div>
                </div>

                {/* Rating Section */}
                <div className="p-6 border-b border-slate-100 bg-gradient-to-r from-white to-slate-50/50">
                  {seller?.ratingSum && seller?.ratingsCount && seller.ratingsCount > 0 ? (
                    <div className="flex items-center justify-center gap-3">
                      <div className="flex items-center gap-1">
                        <StarRating value={sellerRating} size={18} />
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-2xl font-bold text-slate-800">{sellerRating.toFixed(1)}</span>
                        <div className="flex items-center gap-1 text-slate-500">
                          <FaStar className="w-3 h-3 text-yellow-400" />
                          <span className="text-sm">({seller.ratingsCount} {translations.reviews})</span>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="text-center">
                      <div className="text-slate-400 text-sm mb-2">{translations.noReviewsYet}</div>
                      <div className="text-xs text-slate-500">{translations.completeFirstOrder}</div>
                    </div>
                  )}
                </div>

                {/* Enhanced Stats Section */}
                <div className="p-6">
                  <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider mb-6 flex items-center gap-2">
                    <div className="w-2 h-2 bg-emerald-500 rounded-full"></div>
                    {translations.profileStatistics}
                  </h3>
                  <div className="space-y-5">
                    {profileStats.map((stat, index) => (
                      <div key={index} className="flex justify-between items-center p-3 bg-slate-50/50 rounded-xl hover:bg-emerald-50/50 transition-colors">
                        <div className="flex items-center gap-3 text-slate-600">
                          <div className={`w-8 h-8 ${stat.bgColor} rounded-lg flex items-center justify-center`}>
                            {stat.icon}
                          </div>
                          <span className="text-sm font-medium">{stat.label}</span>
                        </div>
                        <span className="text-sm font-bold text-slate-900">{stat.value}</span>
                      </div>
                    ))}
                  </div>

                  {/* Success Metrics */}
                  <div className="mt-6 pt-6 border-t border-slate-100">
                    <div className="grid grid-cols-2 gap-4">
                      {successMetrics.map((metric, index) => (
                        <div key={index} className={`text-center p-3 ${metric.bgColor} rounded-xl`}>
                          <div className={`text-2xl font-bold ${metric.textColor}`}>{metric.value}</div>
                          <div className={`text-xs ${metric.labelColor} font-medium`}>{metric.label}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </StickyBox>
          </div>

          {/* Enhanced Main Content */}
          <div className="flex-1">
            <div className="bg-white rounded-2xl shadow-xl border border-slate-100 overflow-hidden">
              {/* Enhanced Tabs Header */}
              <div className="border-b border-slate-100 bg-gradient-to-r from-white via-slate-50/30 to-white">
                <nav className="flex">
                  {tabs.map((tab, index) => (
                    <button
                      key={tab.value}
                      onClick={() => handleTabClick(tab.value)}
                      className={`relative flex items-center gap-3 px-8 py-5 text-sm font-semibold transition-all duration-300 ${
                        type === tab.value
                          ? 'text-emerald-700 bg-emerald-50 border-b-3 border-emerald-500'
                          : 'text-slate-600 hover:text-slate-800 hover:bg-slate-50'
                      } ${index === 0 ? 'rounded-tl-2xl' : ''}`}
                    >
                      <div className={`p-2 rounded-lg transition-colors ${
                        type === tab.value ? 'bg-emerald-100' : 'bg-slate-100'
                      }`}>
                        {tab.icon}
                      </div>
                      
                      <div className="flex flex-col items-start">
                        <span>{tab.label}</span>
                        {tab.count > 0 && (
                          <span className={`text-xs px-2 py-0.5 rounded-full font-bold ${
                            type === tab.value
                              ? 'bg-emerald-200 text-emerald-800'
                              : 'bg-slate-200 text-slate-600'
                          }`}>
                            {tab.count} {translations.items}
                          </span>
                        )}
                      </div>
                      
                      {type === tab.value && (
                        <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-emerald-500 to-teal-500 rounded-t-full"></div>
                      )}
                    </button>
                  ))}
                </nav>
              </div>

              {/* Enhanced Tab Content */}
              <div className="p-8">
                {type === 'active' && (
                  <div>
                    <div className="mb-8">
                      <div className="flex items-center gap-3 mb-3">
                        <div className="w-10 h-10 bg-emerald-100 rounded-xl flex items-center justify-center">
                          <FaCheckCircle className="w-5 h-5 text-emerald-600" />
                        </div>
                        <div>
                          <h2 className="text-2xl font-bold text-slate-900">{translations.activeGigs}</h2>
                          <p className="text-slate-600">{translations.manageServices}</p>
                        </div>
                      </div>
                    </div>
                    
                    {activeGigs.length > 0 ? (
                      <div className="grid gap-6 sm:grid-cols-1 md:grid-cols-2 lg:grid-cols-2 xl:grid-cols-3">
                        {activeGigs.map((gig: ISellerGig) => (
                          <Fragment key={`active-${gig.id}`}>
                            <GigCardItem 
                              gig={gig} 
                              onGigUpdate={handleGigUpdate}
                              onGigDelete={handleGigDelete}
                            />
                          </Fragment>
                        ))}
                      </div>
                    ) : (
                      <div className="text-center py-16">
                        <div className="w-24 h-24 mx-auto mb-6 bg-gradient-to-br from-emerald-100 to-teal-100 rounded-2xl flex items-center justify-center">
                          <FaCheckCircle className="w-12 h-12 text-emerald-500" />
                        </div>
                        <h3 className="text-xl font-bold text-slate-900 mb-3">{translations.readyToStartSelling}</h3>
                        <p className="text-slate-600 mb-6 max-w-md mx-auto">{translations.createFirstGig}</p>
                        <button 
                          onClick={handleCreateFirstGig}
                          className="px-8 py-4 bg-gradient-to-r from-emerald-600 to-teal-600 text-white rounded-xl hover:from-emerald-700 hover:to-teal-700 transition-all duration-300 font-semibold shadow-lg hover:shadow-xl transform hover:scale-105"
                        >
                          {translations.createYourFirstGig}
                        </button>
                      </div>
                    )}
                  </div>
                )}

                {type === 'paused' && (
                  <div>
                    <div className="mb-8">
                      <div className="flex items-center gap-3 mb-3">
                        <div className="w-10 h-10 bg-amber-100 rounded-xl flex items-center justify-center">
                          <FaPause className="w-5 h-5 text-amber-600" />
                        </div>
                        <div>
                          <h2 className="text-2xl font-bold text-slate-900">{translations.pausedGigs}</h2>
                          <p className="text-slate-600">{translations.temporarilyUnavailable}</p>
                        </div>
                      </div>
                    </div>
                    
                    {pausedGigs.length > 0 ? (
                      <div className="grid gap-6 sm:grid-cols-1 md:grid-cols-2 lg:grid-cols-2 xl:grid-cols-3">
                        {pausedGigs.map((gig: ISellerGig) => (
                          <Fragment key={`paused-${gig.id}`}>
                            <GigCardItem 
                              gig={gig} 
                              onGigUpdate={handleGigUpdate}
                              onGigDelete={handleGigDelete}
                            />
                          </Fragment>
                        ))}
                      </div>
                    ) : (
                      <div className="text-center py-16">
                        <div className="w-24 h-24 mx-auto mb-6 bg-gradient-to-br from-amber-100 to-orange-100 rounded-2xl flex items-center justify-center">
                          <FaPause className="w-12 h-12 text-amber-500" />
                        </div>
                        <h3 className="text-xl font-bold text-slate-900 mb-3">{translations.allGigsActive}</h3>
                        <p className="text-slate-600">{translations.noPausedGigs}</p>
                      </div>
                    )}
                  </div>
                )}

                {type === 'orders' && (
                  <div>
                    <div className="mb-8">
                      <div className="flex items-center gap-3 mb-3">
                        <div className="w-10 h-10 bg-blue-100 rounded-xl flex items-center justify-center">
                          <FaClock className="w-5 h-5 text-blue-600" />
                        </div>
                        <div>
                          <h2 className="text-2xl font-bold text-slate-900">{translations.activeOrders}</h2>
                          <p className="text-slate-600">{translations.ordersInProgress}</p>
                        </div>
                      </div>
                    </div>
                    <div className="bg-white rounded-xl border border-slate-100 overflow-hidden">
                      <ActiveOrderTable activeOrders={sellerOrderList('ne progres', orders)} />
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DashboardMain;