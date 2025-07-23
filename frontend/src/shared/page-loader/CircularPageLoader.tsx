import { FC, ReactElement } from 'react';
import { FaCircleNotch } from 'react-icons/fa';
 // Dedicated CSS

const CircularPageLoader: FC = (): ReactElement => {
  return (
    <div className="circular-page-loader">
      <div className="loader-container">
        <FaCircleNotch className="loader-icon" size={48} />
      </div>
    </div>
  );
};

export default CircularPageLoader;