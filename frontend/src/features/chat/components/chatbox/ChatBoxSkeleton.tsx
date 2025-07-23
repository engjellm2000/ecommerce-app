import { FC, ReactElement } from 'react';
import { v4 as uuidv4 } from 'uuid';

const ChatBoxSkeleton: FC = (): ReactElement => {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 backdrop-blur-sm">
      <div className="relative h-[85vh] w-[800px] rounded-xl bg-white shadow-2xl border border-gray-200 overflow-hidden">
        {/* Header Skeleton */}
        <div className="border-b border-gray-200 px-6 py-4 animate-pulse">
          <div className="flex items-center space-x-4">
            <div className="rounded-full bg-gray-200 h-12 w-12"></div>
            <div className="flex-1 space-y-2">
              <div className="h-5 bg-gray-200 rounded w-3/4"></div>
              <div className="flex items-center space-x-2">
                <div className="h-3 w-3 bg-gray-200 rounded-full"></div>
                <div className="h-3 bg-gray-200 rounded w-1/2"></div>
              </div>
            </div>
            <div className="flex space-x-4">
              <div className="h-5 w-5 bg-gray-200 rounded-full"></div>
              <div className="h-5 w-5 bg-gray-200 rounded-full"></div>
            </div>
          </div>
        </div>

        {/* Messages Skeleton */}
        <div className="h-full overflow-hidden bg-gradient-to-b from-white to-gray-50 p-6">
          <div className="space-y-6">
            {[1, 2, 3, 4, 5, 6, 7].map((msg: number) => (
              <div 
                key={uuidv4()} 
                className={`flex ${msg % 2 === 0 ? 'justify-end' : 'justify-start'}`}
              >
                <div className={`flex max-w-[80%] ${msg % 2 === 0 ? 'flex-row-reverse' : ''}`}>
                  {msg % 2 !== 0 && (
                    <div className="rounded-full bg-gray-200 h-10 w-10 mr-4"></div>
                  )}
                  <div
                    className={`rounded-xl px-5 py-3 ${
                      msg % 2 === 0 
                        ? 'bg-emerald-200 rounded-br-none' 
                        : 'bg-gray-200 rounded-bl-none'
                    }`}
                  >
                    <div className="h-4 bg-gray-300 rounded w-40 mb-2"></div>
                    <div className="h-3 bg-gray-300 rounded w-32"></div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Input Skeleton */}
        <div className="absolute bottom-0 left-0 right-0 border-t border-gray-200 bg-white p-5 animate-pulse">
          <div className="flex items-center gap-4">
            <div className="h-8 w-8 bg-gray-200 rounded-full"></div>
            <div className="flex-1 h-12 bg-gray-200 rounded-xl"></div>
            <div className="h-14 w-14 bg-emerald-200 rounded-xl"></div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ChatBoxSkeleton;