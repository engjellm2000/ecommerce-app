import { FC, ReactElement } from 'react';
import GigPackage from './GigViewRight/GigPackage';
import GigRelatedTags from './GigViewRight/GigRelatedTags';
import GigSeller from './GigViewRight/GigSeller';

const GigViewRight: FC = (): ReactElement => {
  return (
    <div className="space-y-6">
      {/* Package Card */}
      <div className="bg-white rounded-lg border border-gray-200 shadow-sm">
        <GigPackage />
      </div>
      
      {/* Seller Card */}
      <div className="bg-white rounded-lg border border-gray-200 shadow-sm">
        <GigSeller />
      </div>
      
      {/* Related Tags Card */}
      <div className="bg-white rounded-lg border border-gray-200 shadow-sm">
        <GigRelatedTags />
      </div>
    </div>
  );
};

export default GigViewRight;