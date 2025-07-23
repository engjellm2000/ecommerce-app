import { FC, ReactElement } from 'react';
import { motion } from 'framer-motion';
import browseImage from 'src/assets/browse.png';
import collaborate from 'src/assets/collaborate.png';
import contact from 'src/assets/contact.png';
import create from 'src/assets/create.png';

const HowItWorks: FC = (): ReactElement => {
  return (
    <section className="w-full bg-white py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: 'easeOut' }}
          className="mb-12 text-center"
        >
          <h2 className="mb-3 text-3xl md:text-4xl font-bold text-secondary">
            Si <span className="text-primary">funksionon</span>
          </h2>
          <p className="text-gray-500 text-base md:text-lg max-w-2xl mx-auto">
            Gjeni ekspertët më të mirë për projektin tuaj akademik ose biznesor.
          </p>
        </motion.div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {[
            {
              title: 'Krijo Llogari',
              description: 'Regjistrohu në platformën tonë.',
              image: create,
            },
            {
              title: 'Shfletoni Ekspertët',
              description: 'Zgjidhni ekspertin më të përshtatshëm për punën tuaj.',
              image: browseImage,
            },
            {
              title: 'Kontaktoni Ekspertët',
              description: 'Dërgoni mesazhe direkt ekspertëve.',
              image: contact,
            },
            {
              title: 'Bashkëpunoni',
              description: 'Punoni së bashku për të përfunduar me sukses projektin tuaj.',
              image: collaborate,
            },
          ].map((step, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1, duration: 0.5, ease: 'easeOut' }}
              className="group rounded-lg border border-gray-200 bg-white p-6 text-center shadow-sm hover:shadow-md transition-all"
            >
              <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-gray-50 group-hover:bg-primary/10 transition-colors">
                <img 
                  src={step.image} 
                  alt={step.title} 
                  className="h-8 w-8 object-contain" 
                />
              </div>
              <h3 className="mb-2 text-lg font-semibold text-secondary group-hover:text-primary">{step.title}</h3>
              <p className="text-gray-500 text-sm">{step.description}</p>
            </motion.div>
          ))}
        </div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.6, duration: 0.5 }}
          className="mt-12 text-center"
        >
          <a
            href="/how-it-works"
            className="inline-flex items-center text-primary font-medium hover:underline text-sm"
          >
            Mësoni më shumë se si funksionon
            <svg className="w-4 h-4 ml-1" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
          </a>
        </motion.div>
      </div>
    </section>
  );
};

export default HowItWorks;