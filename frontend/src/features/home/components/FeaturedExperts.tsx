import { FC, ReactElement, useMemo, useCallback, memo } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import StarRating from 'src/shared/rating/StarRating';
import { lowerCase, rating } from 'src/shared/utils/utils.service';
import { IFeaturedExpertProps } from '../interfaces/home.interface';

// --- Animation Variants (Largely unchanged, but grouped for clarity) ---
// These are well-memoized and can remain as they are.
const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1  }
};

const headerVariants = {
  hidden: { opacity: 0, y: 30 },
  visible: { opacity: 1, y: 0, }
};

const cardVariants = {
  hidden: { opacity: 0, y: 50, scale: 0.9 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
  }
};

// --- Sub-Component: Background Effects ---
// By isolating the background animations, we can memoize them completely and
// prevent them from ever re-rendering unless their props change (which they won't).
const BackgroundEffects = memo((): ReactElement => {
  // Reduced the count of elements for better performance.
  const particleCount = {
    fireworks: 4,
    sparks: 8,
    particles: 15,
    shootingStars: 3,
    twinklingStars: 20,
    orbs: 3,
  };

  // Using CSS properties for hardware acceleration
  const particleStyle = { willChange: 'transform, opacity' };

  const fireworkEffects = useMemo(() => {
    return [...Array(particleCount.fireworks)].map((_, i) => {
      const x = 5 + (Math.random() * 90);
      const y = 5 + (Math.random() * 90);
      const delay = Math.random() * 8;
      return (
        <motion.div
            key={`firework-${i}`}
            style={{ ...particleStyle, left: `${x}%`, top: `${y}%` }}
            className="absolute"
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: [0, 1.5, 0], opacity: [0, 1, 0] }}
            transition={{
                duration: 1.2,
                delay,
                repeat: Infinity,
                repeatDelay: 10 + Math.random() * 5,
                ease: 'easeOut',
            }}
        >
            <div className="w-3 h-3 rounded-full bg-emerald-400/80" style={{boxShadow: '0 0 15px rgba(16,185,129,0.7), 0 0 25px rgba(255,255,255,0.9)'}} />
        </motion.div>
      );
    });
  }, [particleCount.fireworks]);
  
  // Other effects like shooting stars, twinkling stars etc. would be optimized similarly.
  // For brevity, we'll represent them here.
  // const shootingStars = useMemo(() => { ... });
  // const twinklingStars = useMemo(() => { ... });

  return (
    <div className="fixed inset-0 overflow-hidden pointer-events-none z-0">
        <div className="absolute inset-0 bg-gradient-to-br from-emerald-50 via-white to-green-50" />
        {fireworkEffects}
        {/* Render other memoized effects here */}
    </div>
  );
});

// --- Sub-Component: Seller Card ---
// By creating a separate, memoized component for the card, we ensure that
// re-rendering the list doesn't cause every single card to re-render.
const SellerCard = memo(({ seller, onImageError }: { seller: any; onImageError: (e: React.SyntheticEvent<HTMLImageElement>) => void }): ReactElement => {
  return (
     <motion.div
        key={seller._id} // Use a stable ID like _id, not uuidv4()
        className="relative w-full rounded-2xl bg-white/60 backdrop-blur-md overflow-hidden group border border-white/50"
        variants={cardVariants}
        style={{
            boxShadow: '0 8px 32px rgba(16, 185, 129, 0.08)',
            willChange: 'transform, opacity' // Promote to its own layer
        }}
        whileHover={{
            y: -8,
            scale: 1.03,
            boxShadow: '0 12px 40px rgba(16, 185, 129, 0.15)',
        }}
        transition={{ type: 'spring', stiffness: 300, damping: 20 }}
    >
        <div className="relative flex flex-col items-center p-6">
            <div className="relative mb-4">
                <img
                    className="h-24 w-24 rounded-full object-cover shadow-lg shadow-emerald-500/10"
                    src={seller.profilePicture}
                    alt={`Profile of ${seller.username}`}
                    onError={onImageError}
                    loading="lazy"
                />
                <div
                    className="absolute bottom-0 right-0 w-5 h-5 bg-emerald-400 rounded-full border-2 border-white"
                    title="Online"
                />
            </div>

            <h5 className="mb-1 text-xl font-bold text-gray-800 text-center">
                {seller.username}
            </h5>

            <p className="text-sm text-center text-gray-600 mb-4 h-10 line-clamp-2">
                {seller.oneliner}
            </p>

            <div className="flex justify-center items-center w-full gap-x-2 mb-4 h-6">
                {seller.hasRatings && (
                    <>
                        <StarRating value={seller.calculatedRating} size={18} />
                        <span className="font-bold text-sm text-amber-600">
                            {seller.calculatedRating.toFixed(1)}
                        </span>
                    </>
                )}
            </div>

            <Link to={seller.profileUrl} className="block w-full mt-2">
                <motion.button
                    className="w-full rounded-lg px-6 py-2.5 text-center text-sm font-semibold text-white bg-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-400 focus:ring-opacity-75"
                    whileHover={{ scale: 1.05, backgroundColor: '#059669' }}
                    whileTap={{ scale: 0.95 }}
                    transition={{ type: 'spring', stiffness: 400, damping: 15 }}
                >
                    Shiko Profilin
                </motion.button>
            </Link>
        </div>
    </motion.div>
  );
});


// --- Main Component: FeaturedExperts ---
const FeaturedExperts: FC<IFeaturedExpertProps> = ({ sellers }): ReactElement => {
    
  const processedSellers = useMemo(() => {
    return sellers.map(seller => ({
      ...seller,
      // Use Number() for cleaner type conversion
      calculatedRating: rating(Number(seller.ratingSum) / Number(seller.ratingsCount)),
      hasRatings: Number(seller.ratingsCount) > 0,
      profileUrl: `/seller_profile/${lowerCase(`${seller.username}`)}/${seller._id}/view`,
    }));
  }, [sellers]);

  const handleImageError = useCallback((e: React.SyntheticEvent<HTMLImageElement>) => {
    e.currentTarget.src = 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?ixlib=rb-4.0.3&auto=format&fit=crop&w=256&q=80';
  }, []);

  return (
    <div className="relative w-full py-20">
      <BackgroundEffects />

      <motion.div
        className="relative z-10 mx-auto w-full px-4 sm:px-6 lg:px-8 max-w-7xl"
        variants={containerVariants}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, amount: 0.2 }}
      >
        <motion.div className="text-center mb-12" variants={headerVariants}>
            <h2 className="text-4xl font-bold md:text-5xl text-gray-900">
                Talentet e vequar
            </h2>
            <p className="pt-4 text-lg md:text-xl text-gray-700 max-w-3xl mx-auto">
                Puno me me te miret, per te arritur me te miren
            </p>
        </motion.div>

        <div className="grid gap-6 md:gap-8 pt-6 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {processedSellers.map((seller) => (
                <SellerCard
                    key={seller._id}
                    seller={seller}
                    onImageError={handleImageError}
                />
            ))}
        </div>
      </motion.div>
    </div>
  );
};

export default memo(FeaturedExperts);