import { FC, ReactElement, useEffect, useState, useRef, useCallback, useMemo } from 'react';
import { FaGem } from 'react-icons/fa';


interface SliderContent {
  title: string;
  subtitle: string;
  accent: string;
  gradient: string;
}

const sliderTexts: SliderContent[] = [
  {
    title: "Gjeni Oferta Perfekte",
    subtitle: "Zbuloni shërbime cilësore nga freelancerët më të mirë të botës me teknologji të avancuar",
    accent: "perfekte",
    gradient: "from-green-400 via-green-500 to-green-600"
  },
  {
    title: "Shfaqni Talentet Tuaja",
    subtitle: "Ofroni shërbimet tuaja profesionale dhe ndërtoni karrierën tuaj të suksesshme me ekspertë globalë",
    accent: "talentet",
    gradient: "from-green-500 via-green-600 to-green-700"
  },
  {
    title: "Krijoni Projekte të Shkëlqyera",
    subtitle: "Bashkëpunoni me ekspertë ndërkombëtarë për të realizuar vizionin tuaj me rezultate të jashtëzakonshme",
    accent: "shkëlqyera",
    gradient: "from-green-600 via-green-500 to-green-400"
  },
  {
    title: "Punoni nga Kudo",
    subtitle: "Përfitoni nga liria e freelancing-ut për një jetë më fleksibël dhe mundësi të pafundme globale",
    accent: "kudo",
    gradient: "from-green-400 via-green-500 to-green-600"
  },
  {
    title: "Rrituni me Çdo Projekt",
    subtitle: "Maksimizoni potencialin tuaj me mundësi të reja çdo ditë dhe rrjetëzim me profesionistë botërorë",
    accent: "rrituni",
    gradient: "from-green-500 via-green-600 to-green-700"
  }
];

const HomeSlider: FC = (): ReactElement => {
  const [currentTextIndex, setCurrentTextIndex] = useState<number>(0);
  const [isVideoLoaded, setIsVideoLoaded] = useState<boolean>(false);
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });
  
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const textIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);

 
  const currentText = sliderTexts[currentTextIndex];

  // Mouse tracking for parallax effects
  const handleMouseMove = useCallback((e: MouseEvent) => {
    if (containerRef.current) {
      const rect = containerRef.current.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width;
      const y = (e.clientY - rect.top) / rect.height;
      setMousePosition({ x, y });
    }
  }, []);

  useEffect(() => {
    const container = containerRef.current;
    if (container) {
      container.addEventListener('mousemove', handleMouseMove);
      return () => container.removeEventListener('mousemove', handleMouseMove);
    }
  }, [handleMouseMove]);

  // Diamond particles with better performance
  const diamondParticles = useMemo(() => 
    Array.from({ length: 12 }, (_, i) => ({
      id: i,
      left: 10 + Math.random() * 80,
      top: 10 + Math.random() * 80,
      delay: Math.random() * 4,
      duration: 6 + Math.random() * 3,
      size: 8 + Math.random() * 12,
      rotation: Math.random() * 360,
    })), 
  []);

  // Floating elements
  const floatingElements = useMemo(() => 
    Array.from({ length: 6 }, (_, i) => ({
      id: i,
      left: 15 + Math.random() * 70,
      top: 15 + Math.random() * 70,
      delay: Math.random() * 3,
      duration: 8 + Math.random() * 4,
    })), 
  []);

  // Navigate to seller dashboard
  const navigateToSellerDashboard = useCallback(() => {
    window.location.href = '/seller/dashboard';
  }, []);

  // Video handlers
  const handleVideoLoad = useCallback(() => {
    setIsVideoLoaded(true);
    if (videoRef.current) {
      videoRef.current.play().catch(console.error);
    }
  }, []);

  // Text rotation effect
  useEffect(() => {
    textIntervalRef.current = setInterval(() => {
      setCurrentTextIndex((prev) => (prev + 1) % sliderTexts.length);
    }, 4500);

    return () => {
      if (textIntervalRef.current) {
        clearInterval(textIntervalRef.current);
      }
    };
  }, []);

  // Cleanup
  useEffect(() => {
    return () => {
      if (videoRef.current) {
        videoRef.current.pause();
      }
    };
  }, []);

  return (
    <div 
      ref={containerRef}
      className="relative w-full min-h-screen overflow-hidden bg-white"
    >
      {/* Video Background */}
      <div className="absolute inset-0 w-full h-full">
        <video
          ref={videoRef}
          className="absolute inset-0 w-full h-full object-cover"
          muted
          loop
          autoPlay
          playsInline
          preload="auto"
          onCanPlay={handleVideoLoad}
          style={{ 
            filter: 'brightness(0.7) contrast(1.1) saturate(1.1)',
          }}
        >
          <source src="https://cdn.pixabay.com/video/2016/02/12/2127-155244168_tiny.mp4" type="video/mp4" />
        </video>
        
        {/* Gradient overlays */}
        <div className="absolute inset-0 bg-gradient-to-br from-green-500/10 via-green-600/20 to-green-700/30" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/10 via-transparent to-green-900/10" />
      </div>

      {/* Animated Background Elements */}
      <div className="absolute inset-0 overflow-hidden">
        {/* Diamond Particles */}
        {diamondParticles.map((particle) => (
          <div
            key={`diamond-${particle.id}`}
            className="absolute animate-pulse"
            style={{
              left: `${particle.left}%`,
              top: `${particle.top}%`,
              transform: `rotate(${particle.rotation}deg) translate(${mousePosition.x * 5}px, ${mousePosition.y * 5}px)`,
              animation: `float ${particle.duration}s ease-in-out infinite ${particle.delay}s`,
            }}
          >
            <FaGem 
              className="text-green-300/30 drop-shadow-lg" 
              style={{ fontSize: `${particle.size}px` }}
            />
          </div>
        ))}

        {/* Floating Elements */}
        {floatingElements.map((element) => (
          <div
            key={`float-${element.id}`}
            className="absolute"
            style={{
              left: `${element.left}%`,
              top: `${element.top}%`,
              transform: `translate(${mousePosition.x * 8}px, ${mousePosition.y * 8}px)`,
              animation: `bounce ${element.duration}s ease-in-out infinite ${element.delay}s`,
            }}
          >
            <div className="w-2 h-2 bg-gradient-to-br from-green-400 to-green-500 rounded-full shadow-lg opacity-30" />
          </div>
        ))}

        {/* Mesh Gradient */}
        <div className="absolute inset-0 opacity-10">
          <div 
            className="absolute inset-0 bg-gradient-to-br from-green-500/20 via-transparent to-green-600/20"
            style={{
              transform: `translate(${mousePosition.x * 10}px, ${mousePosition.y * 10}px)`,
            }}
          />
        </div>
      </div>

      {/* Main Content */}
      <div className="absolute inset-0 flex flex-col justify-center items-center px-6 sm:px-8 lg:px-12 text-center z-30">
        <div className="max-w-6xl w-full">
          {/* Animated Text Content */}
          <div className="mb-8 sm:mb-12">
            <h1
              className={`text-5xl sm:text-6xl md:text-7xl lg:text-8xl font-black leading-tight mb-6 bg-gradient-to-r ${currentText.gradient} bg-clip-text text-transparent`}
              style={{
                textShadow: '0 0 20px rgba(0, 0, 0, 0.1)',
                filter: 'drop-shadow(0 4px 10px rgba(0, 0, 0, 0.1))',
              }}
            >
              {currentText.title}
            </h1>
            
            <p
              className="text-xl sm:text-2xl md:text-3xl lg:text-4xl font-medium max-w-5xl mx-auto leading-relaxed text-green-700"
              style={{ 
                textShadow: '0 1px 5px rgb(0, 0, 0)',
              }}
            >
              {currentText.subtitle}
            </p>
          </div>
          
          {/* CTA Button */}
          <div className="mb-12">
            <button
              className="group relative inline-flex items-center gap-4 bg-green-500 hover:bg-green-600 text-white px-10 py-5 rounded-lg font-bold text-xl shadow-lg hover:shadow-green-500/30 transition-all duration-300 overflow-hidden"
              onClick={navigateToSellerDashboard}
            >
              <div className="absolute inset-0 bg-gradient-to-r from-white/20 via-transparent to-white/20 -translate-x-full group-hover:translate-x-full transition-transform duration-700" />
              <FaGem className="h-6 w-6 animate-pulse" />
              <span>Filloni Tani</span>
              <span className="text-2xl group-hover:translate-x-1 transition-transform duration-300">→</span>
            </button>
          </div>
          
          {/* Progress Indicators */}
          <div className="flex justify-center gap-3">
            {sliderTexts.map((_, index) => (
              <button
                key={index}
                className={`h-2 rounded-full transition-all duration-500 ${
                  currentTextIndex === index
                    ? 'w-12 bg-green-500 shadow-md'
                    : 'w-3 bg-green-200 hover:bg-gray-400 hover:w-6'
                }`}
                onClick={() => setCurrentTextIndex(index)}
              />
            ))}
          </div>
        </div>
      </div>

      {/* Custom Styles */}
      <style>{`
        @keyframes float {
          0%, 100% { transform: translateY(0px) rotate(0deg); }
          50% { transform: translateY(-15px) rotate(180deg); }
        }
        
        @keyframes bounce {
          0%, 100% { transform: translateY(0px) scale(1); }
          50% { transform: translateY(-10px) scale(1.1); }
        }
        
        .animate-pulse {
          animation: pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite;
        }
        
        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.5; }
        }
      `}</style>
    </div>
  );
};

export default HomeSlider;