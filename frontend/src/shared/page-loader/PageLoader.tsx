import { FC, ReactElement } from 'react';
// Dedicated CSS

const PageLoader: FC = (): ReactElement => {
  return (
    <div className="page-loader">
      <div className="loader-container">
        <div className="loader-spinner"></div>
      </div>
    </div>
  );
};

export default PageLoader;