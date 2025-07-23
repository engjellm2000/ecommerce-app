import {
  ChangeEvent,
  FC,
  FormEvent,
  ReactElement,
  RefObject,
  useEffect,
  useRef,
  useState
} from 'react';
import { FaSearch } from 'react-icons/fa';
import { createSearchParams, useNavigate } from 'react-router-dom';
import Button from 'src/shared/button/Button';
import { replaceSpacesWithDash } from 'src/shared/utils/utils.service';
import Typed from 'typed.js';
import { v4 as uuidv4 } from 'uuid';
import { motion } from 'framer-motion';

const categories = [
  'Grafikë & Dizajn',
  'Marketing Dixhital',
  'Shkrim & Përkthim',
  'Programim & Teknologji'
];

const Hero: FC = (): ReactElement => {
  const typedElement: RefObject<HTMLSpanElement> = useRef(null);
  const [searchTerm, setSearchTerm] = useState('');
  const navigate = useNavigate();

  const navigateToSearchPage = (): void => {
    const url = `/gigs/search?${createSearchParams({ query: searchTerm.trim() })}`;
    navigate(url);
  };

  useEffect(() => {
    const typed = new Typed(typedElement.current, {
      strings: [...categories, 'Video & Animacion'],
      startDelay: 300,
      typeSpeed: 80,
      backSpeed: 50,
      backDelay: 500,
      loop: true
    });

    return () => {
      typed.destroy();
    };
  }, []);

  return (
    <section className="relative w-full text-white overflow-hidden min-h-[70vh] flex items-center">
      {/* Simplified Background */}
      <div className="absolute inset-0 bg-gradient-to-r from-primary-dark to-primary z-0" />

      {/* Content */}
      <div className="relative z-10 container mx-auto px-4 sm:px-6 py-16 lg:py-24">
        <div className="max-w-4xl mx-auto text-center">
          <motion.h3
            initial={{ opacity: 0, y: -30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2, duration: 0.8, ease: 'easeOut' }}
            className="text-lg md:text-xl mb-4 text-white/90 font-medium tracking-wide"
          >
            Eksploro Kategoritë:{' '}
            <span ref={typedElement} className="font-bold text-white" />
          </motion.h3>

          <motion.h1
            initial={{ opacity: 0, y: -40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4, duration: 1, ease: 'easeOut' }}
            className="text-4xl md:text-5xl lg:text-6xl font-bold leading-tight text-white"
          >
            Gjej Ekspertët për Çdo Projekt
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6, duration: 1, ease: 'easeOut' }}
            className="mt-6 text-base md:text-lg text-white/80 font-light max-w-2xl mx-auto"
          >
            Transformo idetë e tua në realitet me shërbimet më të mira freelance.
          </motion.p>

          {/* Search Form - Fiverr-style */}
          <motion.form
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.8, duration: 1, ease: 'easeOut' }}
            className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-3 max-w-2xl mx-auto"
            onSubmit={(event: FormEvent) => {
              event.preventDefault();
              navigateToSearchPage();
            }}
          >
            <div className="relative w-full">
              <input
                type="text"
                placeholder="Kërko shërbime: dizajn, kodim, përkthim..."
                className="w-full rounded-md py-4 pl-5 pr-12 text-secondary placeholder-gray-400 text-base shadow-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent bg-white transition-all duration-200"
                value={searchTerm}
                onChange={(e: ChangeEvent<HTMLInputElement>) => setSearchTerm(e.target.value)}
              />
              <div className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400">
                <FaSearch />
              </div>
            </div>
            <Button
              type="submit"
              label="Kërko Tani"
              className="bg-primary hover:bg-primary-dark text-white font-bold rounded-md px-8 py-4 shadow-sm hover:shadow-md transition-all duration-200 whitespace-nowrap"
              onClick={navigateToSearchPage}
            />
          </motion.form>

          {/* Categories - Fiverr-style */}
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1, duration: 1, ease: 'easeOut' }}
            className="mt-12 grid grid-cols-2 sm:grid-cols-4 gap-3 justify-center max-w-2xl mx-auto"
          >
            {categories.map((category) => (
              <a
                key={uuidv4()}
                href={`/search/categories/${replaceSpacesWithDash(category)}`}
                className="bg-white/10 hover:bg-white/20 transition-all duration-200 text-sm font-medium px-4 py-3 rounded-md border border-white/20 text-white text-center hover:shadow-sm"
              >
                {category}
              </a>
            ))}
          </motion.div>
        </div>
      </div>
    </section>
  );
};

export default Hero;