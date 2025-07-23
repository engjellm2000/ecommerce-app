import { FC, ReactElement, useContext } from 'react';
import { MapPin, Clock, Calendar } from 'lucide-react';
import { SellerContext } from 'src/features/sellers/context/SellerContext';
import { TimeAgo } from 'src/shared/utils/timeago.utils';

const AboutMe: FC = (): ReactElement => {
  const { sellerProfile } = useContext(SellerContext);

  if (!sellerProfile) {
    return (
      <div className="text-center py-8 text-gray-500">
        <div className="w-16 h-16 mx-auto mb-4 bg-gray-100 rounded-full flex items-center justify-center">
          <span className="text-2xl">👤</span>
        </div>
        <p className="text-sm">Nuk ka informacion</p>
      </div>
    );
  }

  const infoItems = [
    {
      icon: MapPin,
      label: 'Prej',
      value: sellerProfile.country,
      color: 'text-green-600',
      bgColor: 'bg-green-50'
    },
    {
      icon: Calendar,
      label: 'Anetar nga',
      value: TimeAgo.formatDateToMonthAndYear(`${sellerProfile.createdAt}`),
      color: 'text-blue-600',
      bgColor: 'bg-blue-50'
    },
    {
      icon: Clock,
      label: 'Koha mesatare e pergjigjes',
      value: `${sellerProfile.responseTime} ore${sellerProfile.responseTime === 1 ? '' : ''}`,
      color: 'text-purple-600',
      bgColor: 'bg-purple-50'
    }
  ];

  return (
    <div className="space-y-4">
      {infoItems.map((item, index) => (
        <div key={index} className="flex items-center p-4 bg-gray-50 rounded-lg border border-gray-200 hover:border-green-300 hover:bg-green-50 transition-all duration-200">
          <div className={`flex-shrink-0 w-10 h-10 ${item.bgColor} rounded-lg flex items-center justify-center mr-4`}>
            <item.icon className={`w-5 h-5 ${item.color}`} />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-gray-900 truncate">
                {item.label}
              </p>
              <p className="text-sm text-gray-600 font-semibold">
                {item.value}
              </p>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};

export default AboutMe;