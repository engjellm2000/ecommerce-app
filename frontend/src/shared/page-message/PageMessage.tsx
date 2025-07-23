import { FC, ReactElement } from 'react';
import { NavigateFunction, useNavigate } from 'react-router-dom';
import Button from '../button/Button';
import { IPageMessageProps } from '../shared.interface';

const PageMessage: FC<IPageMessageProps> = ({ header, body }): ReactElement => {
  const navigate: NavigateFunction = useNavigate();

  return (
    <div className="flex min-h-screen w-full bg-[#fafafa]">
      <div className="w-full max-w-screen-xl mx-auto flex items-center justify-center px-4 py-12">
        <div className="text-center w-full">
          <h1 className="text-3xl font-bold text-[#404145] sm:text-4xl lg:text-5xl">{header}</h1>
          <p className="mt-4 text-lg text-[#62646a] max-w-md mx-auto">{body}</p>
          <Button
            onClick={() => navigate('/')}
            disabled={false}
            className="mt-6 px-6 py-3 text-sm font-semibold text-white bg-[#1dbf73] rounded-md hover:bg-[#19a463] focus:ring-2 focus:ring-[#1dbf73] focus:ring-opacity-50 transition-all duration-200"
            label="Shko Mbrapa"
          />
        </div>
      </div>
    </div>
  );
};

export default PageMessage;