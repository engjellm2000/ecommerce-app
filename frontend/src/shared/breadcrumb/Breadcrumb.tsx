import { FC, ReactElement } from 'react';
import { FaAngleRight, FaHome } from 'react-icons/fa';
import { Link } from 'react-router-dom';
import { v4 as uuidv4 } from 'uuid';

import { IBreadCrumbProps } from '../shared.interface';

const Breadcrumb: FC<IBreadCrumbProps> = ({ breadCrumbItems }): ReactElement => {
  return (
    <nav className="flex bg-white py-3 px-4 border-b border-gray-200">
      <ol className="container mx-auto flex items-center space-x-2 text-sm">
        <li className="inline-flex items-center">
          <Link
            to="/"
            className="inline-flex items-center text-gray-600 hover:text-gray-900 transition-colors"
          >
            <FaHome className="mr-2 h-3.5 w-3.5" />
            Ballina
          </Link>
        </li>

        {breadCrumbItems.map((item: string) => (
          <div key={uuidv4()} className="flex items-center">
            <FaAngleRight className="h-3 w-3 text-gray-400" />
            <Link
              to="#"
              className="ml-2 text-gray-600 hover:text-gray-900 transition-colors"
            >
              {item}
            </Link>
          </div>
        ))}
      </ol>
    </nav>
  );
};

export default Breadcrumb;