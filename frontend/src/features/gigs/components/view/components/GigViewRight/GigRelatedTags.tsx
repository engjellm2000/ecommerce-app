import { FC, ReactElement, useContext } from 'react';
import { createSearchParams, Link } from 'react-router-dom';
import { FaTags } from 'react-icons/fa';
import { GigContext } from 'src/features/gigs/context/GigContext';
import { replaceSpacesWithDash } from 'src/shared/utils/utils.service';
import { v4 as uuidv4 } from 'uuid';

const GigRelatedTags: FC = (): ReactElement => {
  const { gig } = useContext(GigContext);

  return (
    <div className="bg-white">
      {/* Header */}
      <div className="bg-gray-50 px-6 py-4 border-b border-gray-200">
        <h4 className="text-lg font-semibold text-gray-900 flex items-center">
          <FaTags className="mr-3 text-gray-600" size={16} />
          <span>Tagjet</span>
        </h4>
      </div>

      {/* Tags */}
      <div className="p-6">
        <div className="flex flex-wrap gap-2">
          {gig?.tags.map((tag: string) => (
            <Link 
              key={uuidv4()} 
              to={`/search/gigs?${createSearchParams({ query: `${replaceSpacesWithDash(`${tag}`.trim())}` })}`}
              className="group"
            >
              <span className="inline-block bg-gray-100 hover:bg-green-100 text-gray-700 hover:text-green-700 text-sm px-3 py-1.5 rounded-full font-medium transition-colors duration-200">
                #{tag}
              </span>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
};

export default GigRelatedTags;