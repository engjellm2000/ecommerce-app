import { FC, ReactElement } from 'react';
import { NavigateFunction, useNavigate } from 'react-router-dom';
import Button from 'src/shared/button/Button';

const Error: FC = (): ReactElement => {
  const navigate: NavigateFunction = useNavigate();

  return (
    <div className="relative min-h-screen bg-white dark:bg-gray-900">
      {/* Main content with proper spacing */}
      <div className="container mx-auto flex h-screen flex-col items-center justify-center px-4">
        <div className="w-full max-w-md rounded-xl bg-white p-8 shadow-lg border border-gray-200 dark:border-gray-700 dark:bg-gray-800 animate-fade-in">
          <div className="text-center">
            {/* Fiverr-style error illustration */}
            <div className="mx-auto mb-6 flex h-24 w-24 items-center justify-center rounded-full bg-red-100 dark:bg-red-900/50">
              <span className="text-4xl font-bold text-red-500 dark:text-red-400">!</span>
            </div>
            
            {/* Error title */}
            <h1 className="text-5xl font-bold text-gray-800 dark:text-white sm:text-6xl">404</h1>
            
            {/* Error message */}
            <p className="mt-4 text-lg font-medium text-gray-600 dark:text-gray-300 sm:text-xl">
              Gabim: Faqja që kërkuat nuk u gjet
            </p>
            
            {/* Additional helpful text */}
            <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
              Faqja mund të jetë zhvendosur ose e fshirë
            </p>
            
            {/* Fiverr-style button */}
            <div className="mt-8">
              <Button
                onClick={() => navigate(-1)}
                disabled={false}
                className="w-full rounded-lg bg-green-500 px-6 py-3 text-sm font-semibold text-white shadow-sm transition-all duration-200 hover:bg-green-600 focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2 dark:focus:ring-offset-gray-800"
                label="Kthehu mbrapa"
              />
              
              {/* Alternative home button */}
              <Button
                onClick={() => navigate('/')}
                disabled={false}
                className="mt-3 w-full rounded-lg border border-gray-300 bg-white px-6 py-2.5 text-sm font-medium text-gray-700 shadow-sm transition-all duration-200 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2 dark:border-gray-600 dark:bg-gray-700 dark:text-white dark:hover:bg-gray-600 dark:focus:ring-offset-gray-800"
                label="Kthehu në faqen kryesore"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Error;