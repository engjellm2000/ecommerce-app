import { orderBy } from 'lodash';
import { FC, ReactElement, useEffect, useState } from 'react';
import { FaBell, FaCheck, FaExclamationTriangle, FaInfo, FaGift, FaTimes } from 'react-icons/fa';
import { NavigateFunction, useNavigate } from 'react-router-dom';
import { IOrderNotifcation } from 'src/features/order/interfaces/order.interface';
import { useGetNotificationsByIdQuery, useMarkUnreadNotificationMutation } from 'src/features/order/services/notification.service';
import { TimeAgo } from 'src/shared/utils/timeago.utils';
import { showErrorToast } from 'src/shared/utils/utils.service';
import { useAppSelector } from 'src/store/store';
import { IReduxState } from 'src/store/store.interface';
import { IHomeHeaderProps } from '../interfaces/header.interface';

const NotificationDropdown: FC<IHomeHeaderProps> = ({ setIsNotificationDropdownOpen }): ReactElement => {
  const authUser = useAppSelector((state: IReduxState) => state.authUser);
  const [notifications, setNotifications] = useState<IOrderNotifcation[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const navigate: NavigateFunction = useNavigate();
  const { data, isSuccess, isLoading: queryLoading } = useGetNotificationsByIdQuery(`${authUser.username}`, { 
    refetchOnMountOrArgChange: true 
  });
  const [markUnReadNotification] = useMarkUnreadNotificationMutation();

  const markNotificationAsRead = async (notificationId: string): Promise<void> => {
    try {
      await markUnReadNotification(notificationId).unwrap();
    } catch (error) {
      showErrorToast('Gabim gjatë shënimit të njoftimit si të lexuar');
    }
  };

  useEffect(() => {
    setIsLoading(queryLoading);
    if (isSuccess) {
      const sortedNotifications: IOrderNotifcation[] = orderBy(data.notifications, ['createdAt'], ['desc']) as IOrderNotifcation[];
      setNotifications(sortedNotifications);
      setIsLoading(false);
    }
  }, [isSuccess, data?.notifications, queryLoading]);

  const getNotificationIcon = (message: string): ReactElement => {
    const lowerMessage = message.toLowerCase();
    
    if (lowerMessage.includes('completed') || lowerMessage.includes('kompletuar')) {
      return <div className="bg-green-100 p-2 rounded-full">
        <FaCheck className="text-green-600 h-4 w-4" />
      </div>;
    }
    if (lowerMessage.includes('cancelled') || lowerMessage.includes('anuluar')) {
      return <div className="bg-red-100 p-2 rounded-full">
        <FaExclamationTriangle className="text-red-600 h-4 w-4" />
      </div>;
    }
    if (lowerMessage.includes('delivered') || lowerMessage.includes('dorezuar')) {
      return <div className="bg-indigo-100 p-2 rounded-full">
        <FaGift className="text-indigo-600 h-4 w-4" />
      </div>;
    }
    return <div className="bg-blue-100 p-2 rounded-full">
      <FaInfo className="text-blue-600 h-4 w-4" />
    </div>;
  };

  const translateNotificationMessage = (message: string): string => {
    const translations: { [key: string]: string } = {
      'placed a new order': 'bëri një porosi të re',
      'cancelled the order': 'anulloi porosinë',
      'completed the order': 'përfundoi porosinë',
      'delivered the order': 'dorëzoi porosinë',
      'requested a revision': 'kërkoi një rishikim',
      'approved the delivery': 'miratoi dorëzimin',
      'sent you a message': 'ju dërgoi një mesazh',
      'updated the order': 'përditësoi porosinë'
    };

    let translatedMessage = message;
    Object.entries(translations).forEach(([english, albanian]) => {
      translatedMessage = translatedMessage.replace(new RegExp(english, 'gi'), albanian);
    });

    return translatedMessage;
  };

  const getUnreadCount = (): number => {
    return notifications.filter(notif => !notif.isRead && notif.userTo === authUser.username).length;
  };

  return (
    <div className="w-96 rounded-xl bg-white shadow-xl border border-gray-100 max-h-[28rem] flex flex-col overflow-hidden">
      {/* Header */}
      <div className="bg-gradient-to-r from-purple-600 to-indigo-700 px-6 py-4 relative">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <FaBell className="text-white h-5 w-5" />
            <h3 className="text-white font-semibold text-lg">Njoftime</h3>
          </div>
          
          {getUnreadCount() > 0 && (
            <span className="bg-yellow-400 text-purple-900 text-xs font-bold px-2.5 py-1 rounded-full">
              {getUnreadCount()} të reja
            </span>
          )}
        </div>
        
        <button 
          onClick={() => setIsNotificationDropdownOpen?.(false)}
          className="absolute top-4 right-4 text-white hover:bg-white/10 p-1 rounded-full"
        >
          <FaTimes className="h-4 w-4" />
        </button>
        
        <div className="absolute bottom-0 left-0 w-full h-1 bg-gradient-to-r from-yellow-400 to-pink-500"></div>
      </div>

      {/* Notifications List */}
      <div className="flex-1 overflow-y-auto">
        {isLoading ? (
          <div className="flex flex-col items-center justify-center py-8">
            <div className="relative">
              <div className="w-12 h-12 rounded-full border-4 border-purple-500 border-t-transparent animate-spin"></div>
              <FaBell className="absolute top-3 left-3 text-purple-500 animate-pulse" />
            </div>
            <span className="mt-4 text-purple-600 font-medium">Duke ngarkuar njoftimet...</span>
          </div>
        ) : notifications.length > 0 ? (
          notifications.map((notification: IOrderNotifcation) => {
            const isUnread = !notification.isRead && notification.userTo === authUser.username;
            const otherUser = notification.senderUsername === authUser?.username ? notification.receiverUsername : notification.senderUsername;
            const otherUserPicture = notification.senderUsername === authUser?.username ? notification.receiverPicture : notification.senderPicture;

            return (
              <div
                key={notification._id}
                className={`px-4 py-3 border-b border-gray-100 hover:bg-purple-50/50 transition-all duration-200 cursor-pointer ${
                  isUnread ? 'bg-blue-50' : ''
                }`}
                onClick={() => {
                  if (setIsNotificationDropdownOpen) {
                    setIsNotificationDropdownOpen(false);
                  }
                  navigate(`/orders/${notification.orderId}/activities`);
                  if (notification._id && /^[a-f\d]{24}$/i.test(notification._id)) {
                    markNotificationAsRead(notification._id);
                  }
                }}
              >
                <div className="flex gap-3">
                  {/* Icon */}
                  <div className="flex-shrink-0">
                    {getNotificationIcon(notification.message)}
                  </div>
                  
                  {/* Content */}
                  <div className="flex-1 min-w-0">
                    <div className="flex justify-between items-start mb-1">
                      <div className="flex items-center gap-2">
                        <img 
                          className="h-6 w-6 rounded-full object-cover border border-gray-200" 
                          src={otherUserPicture || '/default-avatar.png'} 
                          alt={otherUser}
                          onError={(e) => {
                            const target = e.target as HTMLImageElement;
                            target.src = '/default-avatar.png';
                          }}
                        />
                        <span className="text-sm font-medium text-gray-900">{otherUser}</span>
                      </div>
                      
                      {isUnread ? (
                        <span className="flex items-center gap-1">
                          <span className="text-xs text-gray-500">
                            {notification.createdAt ? TimeAgo.transform(notification.createdAt) : 'Kohë e panjohur'}
                          </span>
                          <span className="h-2 w-2 rounded-full bg-purple-600"></span>
                        </span>
                      ) : (
                        <span className="text-xs text-gray-500">
                          {notification.createdAt ? TimeAgo.transform(notification.createdAt) : 'Kohë e panjohur'}
                        </span>
                      )}
                    </div>
                    
                    <div className={`text-sm mb-2 ${isUnread ? 'font-medium' : 'font-normal'}`}>
                      {translateNotificationMessage(notification.message)}
                    </div>
                    
                    {notification.orderId && (
                      <div className="mt-1 inline-flex items-center bg-gray-100 text-gray-600 text-xs px-2 py-1 rounded-full">
                        <span className="mr-1">#</span>
                        <span className="font-mono">{notification.orderId.slice(-6).toUpperCase()}</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })
        ) : (
          <div className="flex flex-col items-center justify-center py-10 px-4 text-center">
            <div className="relative mb-4">
              <div className="w-16 h-16 rounded-full bg-purple-100 flex items-center justify-center">
                <FaBell className="text-purple-400 h-8 w-8" />
              </div>
              <div className="absolute -top-2 -right-2 w-8 h-8 rounded-full bg-white border-2 border-purple-200 flex items-center justify-center">
                <FaTimes className="text-purple-400 h-3 w-3" />
              </div>
            </div>
            <div className="text-lg font-bold text-gray-800 mb-1">Nuk ka njoftime</div>
            <div className="text-sm text-gray-500 max-w-xs">
              Njoftimet tuaja të reja do të shfaqen këtu sapo të keni aktivitet të ri
            </div>
          </div>
        )}
      </div>

      {/* Footer - Mark all as read if there are unread notifications */}
      {notifications.length > 0 && getUnreadCount() > 0 && (
        <div className="border-t border-gray-100 bg-gray-50">
          <button
            className="w-full flex items-center justify-center py-3 text-purple-700 text-sm font-medium hover:bg-purple-50 transition-all duration-200 group"
            onClick={async () => {
              try {
                // Mark all unread notifications as read
                const unreadNotifications = notifications.filter(n => !n.isRead && n.userTo === authUser.username);
                await Promise.all(
                  unreadNotifications.map(notification => 
                    notification._id && /^[a-f\d]{24}$/i.test(notification._id) 
                      ? markUnReadNotification(notification._id) 
                      : Promise.resolve()
                  )
                );
              } catch (error) {
                showErrorToast('Gabim gjatë shënimit të njoftimeve');
              }
            }}
          >
            <FaCheck className="mr-2 h-4 w-4 group-hover:scale-110 transition-transform" />
            <span>Shëno të gjitha si të lexuara</span>
          </button>
        </div>
      )}
    </div>
  );
};

export default NotificationDropdown;