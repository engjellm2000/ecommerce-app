import { FC, ReactElement } from 'react';

const CheckoutFormSkeleton: FC = (): ReactElement => {
  return (
    <div className="animate-pulse space-y-6">
      {/* Header Skeleton */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-5 h-5 bg-gray-200 rounded"></div>
          <div className="h-6 w-32 bg-gray-200 rounded"></div>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 bg-gray-200 rounded"></div>
          <div className="h-4 w-24 bg-gray-200 rounded"></div>
        </div>
      </div>

      {/* Payment Form Skeleton */}
      <div className="bg-gray-50 rounded-xl p-6 border border-gray-200 space-y-6">
        {/* Payment Method Tabs */}
        <div className="flex space-x-1 bg-white rounded-lg p-1 border border-gray-200">
          <div className="flex-1 h-10 bg-gray-200 rounded-md"></div>
          <div className="flex-1 h-10 bg-gray-100 rounded-md"></div>
        </div>

        {/* Card Number Field */}
        <div className="space-y-2">
          <div className="h-4 w-24 bg-gray-200 rounded"></div>
          <div className="h-12 w-full bg-white border border-gray-200 rounded-lg flex items-center px-4">
            <div className="flex items-center gap-3 w-full">
              <div className="w-8 h-5 bg-gray-200 rounded"></div>
              <div className="h-4 flex-1 bg-gray-200 rounded"></div>
            </div>
          </div>
        </div>

        {/* Expiry and CVC Fields */}
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <div className="h-4 w-16 bg-gray-200 rounded"></div>
            <div className="h-12 w-full bg-white border border-gray-200 rounded-lg flex items-center px-4">
              <div className="h-4 w-16 bg-gray-200 rounded"></div>
            </div>
          </div>
          <div className="space-y-2">
            <div className="h-4 w-12 bg-gray-200 rounded"></div>
            <div className="h-12 w-full bg-white border border-gray-200 rounded-lg flex items-center px-4">
              <div className="h-4 w-12 bg-gray-200 rounded"></div>
            </div>
          </div>
        </div>

        {/* Name on Card Field */}
        <div className="space-y-2">
          <div className="h-4 w-20 bg-gray-200 rounded"></div>
          <div className="h-12 w-full bg-white border border-gray-200 rounded-lg flex items-center px-4">
            <div className="h-4 w-32 bg-gray-200 rounded"></div>
          </div>
        </div>

        {/* Billing Address Section */}
        <div className="space-y-4 border-t border-gray-200 pt-4">
          <div className="h-4 w-28 bg-gray-200 rounded"></div>
          
          {/* Country/Region */}
          <div className="space-y-2">
            <div className="h-4 w-24 bg-gray-200 rounded"></div>
            <div className="h-12 w-full bg-white border border-gray-200 rounded-lg flex items-center px-4">
              <div className="h-4 w-24 bg-gray-200 rounded"></div>
            </div>
          </div>

          {/* Address Line */}
          <div className="space-y-2">
            <div className="h-4 w-20 bg-gray-200 rounded"></div>
            <div className="h-12 w-full bg-white border border-gray-200 rounded-lg flex items-center px-4">
              <div className="h-4 w-48 bg-gray-200 rounded"></div>
            </div>
          </div>

          {/* City and Postal Code */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <div className="h-4 w-12 bg-gray-200 rounded"></div>
              <div className="h-12 w-full bg-white border border-gray-200 rounded-lg flex items-center px-4">
                <div className="h-4 w-20 bg-gray-200 rounded"></div>
              </div>
            </div>
            <div className="space-y-2">
              <div className="h-4 w-20 bg-gray-200 rounded"></div>
              <div className="h-12 w-full bg-white border border-gray-200 rounded-lg flex items-center px-4">
                <div className="h-4 w-16 bg-gray-200 rounded"></div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Payment Button Skeleton */}
      <div className="space-y-4">
        <div className="w-full h-14 bg-gray-200 rounded-xl flex items-center justify-center">
          <div className="flex items-center gap-3">
            <div className="w-4 h-4 bg-gray-300 rounded"></div>
            <div className="h-5 w-40 bg-gray-300 rounded"></div>
          </div>
        </div>

        {/* Security Info Skeleton */}
        <div className="text-center space-y-1">
          <div className="h-3 w-64 bg-gray-200 rounded mx-auto"></div>
          <div className="h-3 w-56 bg-gray-200 rounded mx-auto"></div>
        </div>
      </div>

      {/* Payment Methods Skeleton */}
      <div className="border-t border-gray-200 pt-4">
        <div className="flex items-center justify-center gap-4">
          <div className="h-3 w-16 bg-gray-200 rounded"></div>
          <div className="flex items-center gap-2">
            <div className="w-8 h-5 bg-gray-200 rounded"></div>
            <div className="w-8 h-5 bg-gray-200 rounded"></div>
            <div className="w-8 h-5 bg-gray-200 rounded"></div>
            <div className="w-8 h-5 bg-gray-200 rounded"></div>
          </div>
        </div>
      </div>

      {/* Shimmer Effect Overlay */}
      <div className="absolute inset-0 -skew-x-12 bg-gradient-to-r from-transparent via-white/20 to-transparent animate-shimmer"></div>
    </div>
  );
};

export default CheckoutFormSkeleton;