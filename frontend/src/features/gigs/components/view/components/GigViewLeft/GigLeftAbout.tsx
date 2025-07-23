import { FC, ReactElement, useContext } from 'react';
import { GigContext } from 'src/features/gigs/context/GigContext';
import { v4 as uuidv4 } from 'uuid';

const GigLeftAbout: FC = (): ReactElement => {
  const { gig } = useContext(GigContext);

  return (
    <div className="bg-white">
      <div className="border-b border-gray-200 pb-8">
        <h2 className="text-xl font-bold text-gray-900 mb-6">Rreth këtij ofertuesi</h2>
        
        <div className="prose prose-sm max-w-none">
          <div className="text-gray-700 leading-relaxed">
            {gig?.description || 'Nuk ka përshkrim të disponueshëm.'}
          </div>
        </div>
      </div>

      <div className="py-8">
        <h3 className="text-lg font-semibold text-gray-900 mb-6">Detajet e shërbimit</h3>
        
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="space-y-2">
            <div className="flex flex-col">
              <span className="text-sm font-medium text-gray-500 uppercase tracking-wide mb-1">
                Kategoritë kryesore
              </span>
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                <span className="text-gray-900 font-medium">
                  {gig?.categories || 'Nuk është specifikuar'}
                </span>
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex flex-col">
              <span className="text-sm font-medium text-gray-500 uppercase tracking-wide mb-1">
                Nënkategoritë
              </span>
              <div className="flex flex-col gap-1">
                {gig?.subCategories && gig.subCategories.length > 0 ? (
                  gig.subCategories.map((category: string, index: number) => (
                    <div key={uuidv4()} className="flex items-center gap-2">
                      <div className="w-1.5 h-1.5 bg-gray-400 rounded-full"></div>
                      <span className="text-gray-700">
                        {category}
                      </span>
                    </div>
                  ))
                ) : (
                  <div className="flex items-center gap-2">
                    <div className="w-1.5 h-1.5 bg-gray-400 rounded-full"></div>
                    <span className="text-gray-500 italic">
                      Nuk ka nënkategori të specifikuara
                    </span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Additional info section */}
      <div className="border-t border-gray-200 pt-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="text-center p-4 bg-gray-50 rounded-lg">
            <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-3">
              <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <h4 className="font-semibold text-gray-900 mb-1">Cilësi e garantuar</h4>
            <p className="text-sm text-gray-600">Shërbim profesional dhe i besueshëm</p>
          </div>

          <div className="text-center p-4 bg-gray-50 rounded-lg">
            <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-3">
              <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <h4 className="font-semibold text-gray-900 mb-1">Dorëzim në kohë</h4>
            <p className="text-sm text-gray-600">Respektojmë afatet e përcaktuara</p>
          </div>

          <div className="text-center p-4 bg-gray-50 rounded-lg">
            <div className="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-3">
              <svg className="w-6 h-6 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
              </svg>
            </div>
            <h4 className="font-semibold text-gray-900 mb-1">Komunikim 24/7</h4>
            <p className="text-sm text-gray-600">Gjithmonë në dispozicion për ju</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default GigLeftAbout;