import { FC, ReactElement } from 'react';
import GigLeftAbout from './GigViewLeft/GigLeftAbout';
import GigLeftOverview from './GigViewLeft/GigLeftOverview';
import GigViewReviews from './GigViewLeft/GigViewReviews';

const GigViewLeft: FC = (): ReactElement => {
  return (
    <div className="space-y-6">
      <GigLeftOverview />
      <GigLeftAbout />
      <GigViewReviews showRatings={true} hasFetchedReviews={false} />
    </div>
  );
};

export default GigViewLeft;