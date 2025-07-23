import { FC, ReactElement } from 'react';
import { motion } from 'framer-motion';
import { categories } from 'src/shared/utils/static-data';
import { v4 as uuidv4 } from 'uuid';

const Categories: FC = (): ReactElement => {
  return (
    <section className="py-16 bg-white">
      <div className="container mx-auto px-4 sm:px-6">
        <motion.h2
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: 'easeOut' }}
          className="text-3xl sm:text-4xl font-bold text-center text-secondary mb-10"
        >
          Shfletoni <span className="text-primary">Kategoritë</span>
        </motion.h2>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
          {categories.map((category: any, index: number) => (
            <motion.a
              key={uuidv4()}
              href={`/search/categories/${category.name.toLowerCase().replace(/\s+/g, '-')}`}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05, duration: 0.4, ease: 'easeOut' }}
              whileHover={{ y: -3 }}
              className="group flex flex-col items-center text-center p-4 bg-white border border-gray-200 rounded-lg hover:border-primary/50 hover:shadow-md transition-all duration-200"
            >
              <div className="w-14 h-14 flex items-center justify-center mb-3 bg-gray-50 rounded-full group-hover:bg-primary/10 transition-colors">
                <img 
                  src={category.icon} 
                  alt={category.name} 
                  className="h-6 w-6 object-contain" 
                />
              </div>
              <h3 className="text-sm font-medium text-secondary group-hover:text-primary transition-colors">
                {category.name}
              </h3>
              <p className="text-xs text-gray-500 mt-1">{category.count}+ shërbime</p>
            </motion.a>
          ))}
        </div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5, duration: 0.5 }}
          className="mt-12 text-center"
        >
          <a
            href="/categories"
            className="inline-block text-primary font-medium hover:underline text-sm"
          >
            Shikoni të gjitha kategoritë →
          </a>
        </motion.div>
      </div>
    </section>
  );
};

export default Categories;