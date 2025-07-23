import { FC, ReactElement } from 'react';
import { FaExclamationTriangle } from 'react-icons/fa';

import { IBannerProps } from '../shared.interface';

const Banner: FC<IBannerProps> = ({ bgColor, text, showLink, linkText, onClick }): ReactElement => {
  return (
    <div className={`left-0 top-0 z-50 flex w-full justify-between p-4 ${bgColor}`}>
      <div className="mx-auto flex w-full max-w-screen-xl items-center">
        <div className="flex items-center text-sm font-bold text-white">
          <span className="mr-3 flex h-6 w-6 items-center justify-center rounded-full bg-white bg-opacity-20">
            <FaExclamationTriangle className="h-3 w-3 text-white" />
          </span>
          <span className="flex items-center gap-2">
            {text}
            {showLink && (
              <button 
                onClick={onClick} 
                className="ml-2 cursor-pointer font-medium text-white underline underline-offset-4 hover:no-underline"
              >
                {linkText}
              </button>
            )}
          </span>
        </div>
      </div>
    </div>
  );
};

export default Banner;