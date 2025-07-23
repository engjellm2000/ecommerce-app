import { FC, ReactElement, useMemo, useCallback } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { ArrowRightIcon, SparklesIcon } from '@heroicons/react/24/outline';
import { ISellerGig } from 'src/features/gigs/interfaces/gig.interface';
import GigCardDisplayItem from 'src/shared/gigs/GigCardDisplayItem';
import { replaceSpacesWithDash } from 'src/shared/utils/utils.service';
import { socket } from 'src/sockets/socket.service';

import { IHomeProps } from '../interfaces/home.interface';

// Albanian translations
const albanianTexts = {
  exploreCategory: 'Eksploro kategorinë',
  gigNumber: 'Shërbimi',
  viewAll: 'Shiko të gjitha',
  featured: 'Të veçuara',
  popular: 'Popullore',
  trending: 'Në trend',
  becauseYouViewed: 'Sepse shikuat një shërbim në',
  recommendedForYou: 'E rekomanduar për ju',
  basedOnYourActivity: 'Bazuar në aktivitetin tuaj',
  relatedGigs: 'Shërbime të ngjashme',
  moreFrom: 'Më shumë nga',
  topRated: 'Më të vlerësuarat',
  bestSelling: 'Më të shitura'
};

// Memoized animation variants to prevent re-creation on each render
const animationVariants = {
  container: {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
        delayChildren: 0.2,
      },
    },
  },
  header: {
    hidden: { 
      opacity: 0, 
      y: -20,
      scale: 0.95 
    },
    visible: {
      opacity: 1,
      y: 0,
      scale: 1,
      transition: {
        duration: 0.6,
        ease: [0.25, 0.1, 0.25, 1],
      },
    },
  },
  cardContainer: {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.08,
        delayChildren: 0.3,
      },
    },
  },
  card: {
    hidden: { 
      opacity: 0, 
      y: 30,
      scale: 0.95,
    },
    visible: {
      opacity: 1,
      y: 0,
      scale: 1,
      transition: {
        duration: 0.5,
        ease: [0.25, 0.1, 0.25, 1],
      },
    },
  }
};

// Memoized firework component to prevent unnecessary re-renders
const FireworkEffect = ({ 
  className, 
  size, 
  color, 
  duration, 
  delay 
}: {
  className: string;
  size: string;
  color: string;
  duration: number;
  delay: number;
}) => (
  <motion.div
    className={`absolute ${size} rounded-full ${color} shadow-lg ${className}`}
    style={{
      boxShadow: '0 0 8px rgba(255, 255, 255, 0.8), 0 0 16px rgba(16, 185, 129, 0.4)'
    }}
    animate={{
      scale: [1, 4, 1],
      opacity: [0.8, 1, 0.8],
      rotate: [0, 180, 360]
    }}
    transition={{
      duration,
      repeat: Infinity,
      repeatType: "loop" as const,
      delay
    }}
  />
);

// Memoized sparkle component
const SparkleGroup = ({ index }: { index: number }) => {
  const position = useMemo(() => ({
    left: `${10 + Math.random() * 80}%`,
    top: `${10 + Math.random() * 80}%`,
  }), [index]);

  return (
    <div
      className="absolute"
      style={position}
    >
      <motion.div
        className="absolute w-0.5 h-0.5 bg-white rounded-full shadow-sm"
        style={{
          boxShadow: '0 0 4px rgba(255, 255, 255, 0.8), 0 0 8px rgba(16, 185, 129, 0.3)'
        }}
        animate={{
          scale: [0, 1.5, 0],
          opacity: [0, 1, 0],
        }}
        transition={{
          duration: 2,
          repeat: Infinity,
          delay: index * 0.5,
          ease: "easeOut"
        }}
      />
      
      {/* Radiating sparkles */}
      {Array.from({ length: 4 }, (_, j) => (
        <motion.div
          key={j}
          className="absolute w-0.5 h-0.5 bg-emerald-100 rounded-full"
          style={{
            transformOrigin: '0 0',
            left: '1px',
            top: '1px',
          }}
          animate={{
            x: [0, Math.cos((j * 90) * Math.PI / 180) * 12],
            y: [0, Math.sin((j * 90) * Math.PI / 180) * 12],
            scale: [0, 1, 0],
            opacity: [0, 0.8, 0],
          }}
          transition={{
            duration: 1.5,
            repeat: Infinity,
            delay: index * 0.5 + 0.3,
            ease: "easeOut"
          }}
        />
      ))}
    </div>
  );
};

// Memoized floating particle component
const FloatingParticle = ({ index }: { index: number }) => {
  const position = useMemo(() => ({
    left: `${Math.random() * 100}%`,
    top: `${Math.random() * 100}%`,
  }), [index]);

  const animationProps = useMemo(() => ({
    y: [0, -30, 0],
    x: [0, Math.random() * 20 - 10, 0],
    opacity: [0.3, 0.8, 0.3],
  }), [index]);

  const transitionProps = useMemo(() => ({
    duration: 6 + Math.random() * 4,
    repeat: Infinity,
    delay: Math.random() * 3,
    ease: "easeInOut" as const
  }), [index]);

  return (
    <motion.div
      className="absolute w-0.5 h-0.5 bg-white/60 rounded-full"
      style={position}
      animate={animationProps}
      transition={transitionProps}
    />
  );
};

const HomeGigsView: FC<IHomeProps> = ({ gigs, title, subTitle, category }): ReactElement => {
  // Memoize socket event handler to prevent recreation on each render
  const handleCategoryClick = useCallback(() => {
    socket.emit('getLoggedInUsers', '');
  }, []);

  // Memoize the translated title
  const translatedTitle = useMemo(() => {
    // You can extend this logic to handle different titles
    return title;
  }, [title]);

  // Memoize the translated subtitle
  const translatedSubTitle = useMemo(() => {
    // You can extend this logic to handle different subtitles
    return subTitle;
  }, [subTitle]);

  // Memoize firework effects array to prevent recreation on each render
  const fireworkEffects = useMemo(() => [
    {
      className: "top-[20%] left-[15%]",
      size: "w-2 h-2",
      color: "bg-white",
      duration: 2.5,
      delay: 0
    },
    {
      className: "top-[60%] right-[20%]",
      size: "w-1.5 h-1.5",
      color: "bg-emerald-100",
      duration: 3,
      delay: 1
    },
    {
      className: "top-[35%] right-[10%]",
      size: "w-1 h-1",
      color: "bg-white",
      duration: 4,
      delay: 2
    },
    {
      className: "top-[80%] left-[25%]",
      size: "w-1.5 h-1.5",
      color: "bg-emerald-50",
      duration: 2.8,
      delay: 0.5
    }
  ], []);

  // Memoize sparkle groups
  const sparkleGroups = useMemo(() => 
    Array.from({ length: 6 }, (_, i) => i), 
    []
  );

  // Memoize floating particles
  const floatingParticles = useMemo(() => 
    Array.from({ length: 15 }, (_, i) => i), 
    []
  );

  return (
    <motion.div 
      className="relative mx-auto my-8 flex flex-col"
      variants={animationVariants.container}
      initial="hidden"
      animate="visible"
    >
      {/* Optimized background effects with reduced re-renders */}
      <div className="absolute inset-0 overflow-hidden opacity-90">
        {/* Main firework bursts - now memoized */}
        {fireworkEffects.map((effect, index) => (
          <FireworkEffect
            key={`firework-${index}`}
            {...effect}
          />
        ))}

        {/* Sparkle burst groups - now memoized */}
        {sparkleGroups.map((index) => (
          <SparkleGroup key={`sparkle-${index}`} index={index} />
        ))}

        {/* Floating particles - now memoized */}
        {floatingParticles.map((index) => (
          <FloatingParticle key={`particle-${index}`} index={index} />
        ))}
      </div>

      {/* Header section with Albanian translation */}
      <motion.div 
        className="relative flex items-center px-8 py-8 sm:items-start z-20"
        variants={animationVariants.header}
      >
        <div className="relative z-10 flex w-full flex-col justify-between">
          <div className="flex flex-col gap-3 md:flex-row md:items-center">
            {/* Title with icon */}
            <div className="flex items-center gap-3">
              <div className="hidden md:flex p-2 rounded-full bg-white/20 backdrop-blur-sm">
                <SparklesIcon className="h-5 w-5 text-emerald-600" />
              </div>
              <h2 className="flex self-center text-xl font-bold text-slate-800 md:text-2xl lg:text-3xl">
                {translatedTitle}
              </h2>
            </div>

            {/* Category link with Albanian text */}
            {category && (
              <motion.div
                className="flex items-center gap-2"
                whileHover={{ x: 4 }}
                transition={{ duration: 0.2 }}
              >
                <Link 
                  onClick={handleCategoryClick}
                  to={`/categories/${replaceSpacesWithDash(category)}`}
                  className="group flex items-center gap-2 px-4 py-2 rounded-full bg-white/30 backdrop-blur-sm hover:bg-white/50 transition-all duration-300 hover:shadow-lg hover:shadow-emerald-200/25"
                  aria-label={`${albanianTexts.exploreCategory} ${category}`}
                >
                  <span className="text-lg font-bold text-emerald-600 group-hover:text-emerald-700 transition-colors duration-200 md:text-xl lg:text-2xl">
                    {category}
                  </span>
                  <ArrowRightIcon className="h-4 w-4 text-emerald-500 group-hover:text-emerald-600 group-hover:translate-x-1 transition-all duration-200" />
                </Link>
              </motion.div>
            )}
          </div>

          {/* Subtitle with Albanian translation */}
          {translatedSubTitle && (
            <motion.h4 
              className="pt-3 text-center text-sm text-slate-600 font-medium sm:text-left md:text-base"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3, duration: 0.5 }}
            >
              {translatedSubTitle}
            </motion.h4>
          )}
        </div>
      </motion.div>

      {/* Optimized gigs grid section */}
      <motion.div 
        className="relative flex w-full flex-nowrap items-center justify-center overflow-x-hidden px-8 md:overflow-x-auto lg:overflow-x-hidden z-20"
        variants={animationVariants.cardContainer}
      >        
        <div className="relative w-full">
          <div className="relative z-10 grid justify-center gap-6 pt-8 pb-6 sm:h-full sm:w-full sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
            {gigs.map((gig: ISellerGig, index: number) => (
              <motion.div
                key={`gig-${gig.id || index}`} // More stable key using gig.id if available
                variants={animationVariants.card}
                className="group relative"
                whileHover={{ 
                  y: -8,
                  transition: { duration: 0.3, ease: [0.25, 0.1, 0.25, 1] }
                }}
              >
                {/* Card wrapper with improved accessibility */}
                <div 
                  className="relative overflow-hidden rounded-xl bg-white/60 backdrop-blur-sm shadow-sm hover:shadow-xl hover:shadow-emerald-200/20 transition-all duration-300 hover:bg-white/80"
                  role="article"
                  aria-label={`${albanianTexts.gigNumber} ${index + 1}`}
                >
                  {/* Hover gradient overlay */}
                  <div className="absolute inset-0 bg-gradient-to-br from-emerald-50/0 group-hover:from-emerald-50/30 to-transparent transition-all duration-300 rounded-xl" />
                  
                  {/* Corner accent */}
                  <div className="absolute top-0 right-0 w-16 h-16 bg-gradient-to-bl from-emerald-500/5 to-transparent rounded-bl-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                  
                  <div className="relative z-10">
                    <GigCardDisplayItem 
                      key={`card-${gig.id || index}`} // Consistent key
                      gig={gig} 
                      linkTarget={false} 
                      showEditIcon={false} 
                    />
                  </div>
                </div>

                {/* Floating index number with Albanian text */}
                <div 
                  className="absolute -top-2 -left-2 w-6 h-6 rounded-full bg-gradient-to-br from-emerald-600 to-teal-700 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-300 shadow-lg"
                  aria-label={`${albanianTexts.gigNumber} ${index + 1}`}
                >
                  <span className="text-xs font-bold text-white">{index + 1}</span>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </motion.div>

      {/* Bottom padding */}
      <div className="relative px-8 pb-8 z-20" />
    </motion.div>
  );
};

export default HomeGigsView;