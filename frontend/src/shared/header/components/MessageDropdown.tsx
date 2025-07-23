import { orderBy } from 'lodash';
import { FC, ReactElement, useEffect, useState } from 'react';
import { FaEye, FaRegEnvelope, FaRegEnvelopeOpen, FaCircle } from 'react-icons/fa';
import { NavigateFunction, useNavigate } from 'react-router-dom';
import { IMessageDocument } from 'src/features/chat/interfaces/chat.interface';
import { useGetConversationListQuery, useMarkMessagesAsReadMutation } from 'src/features/chat/services/chat.service';
import { TimeAgo } from 'src/shared/utils/timeago.utils';
import { lowerCase, showErrorToast } from 'src/shared/utils/utils.service';
import { useAppSelector } from 'src/store/store';
import { IReduxState } from 'src/store/store.interface';
import { v4 as uuidv4 } from 'uuid';
import { IHomeHeaderProps } from '../interfaces/header.interface';

const MessageDropdown: FC<IHomeHeaderProps> = ({ setIsMessageDropdownOpen }): ReactElement => {
  const seller = useAppSelector((state: IReduxState) => state.seller);
  const authUser = useAppSelector((state: IReduxState) => state.authUser);
  const navigate: NavigateFunction = useNavigate();
  const [conversations, setConversations] = useState<IMessageDocument[]>([]);
  const { data, isSuccess } = useGetConversationListQuery(`${authUser.username}`, { refetchOnMountOrArgChange: true });
  const [markMessagesAsRead] = useMarkMessagesAsReadMutation();

  useEffect(() => {
    if (isSuccess) {
      const sortedConversations: IMessageDocument[] = orderBy(data.conversations, ['createdAt'], ['desc']) as IMessageDocument[];
      setConversations(sortedConversations);
    }
  }, [isSuccess, data?.conversations]);

  const selectInboxMessage = async (message: IMessageDocument): Promise<void> => {
    try {
      const chatUsername: string = (
        message.receiverUsername !== authUser.username ? message.receiverUsername : message.senderUsername
      ) as string;
      navigate(`/inbox/${lowerCase(chatUsername)}/${message.conversationId}`);
      if (message.receiverUsername === seller?.username && !message.isRead) {
        await markMessagesAsRead(`${message._id}`);
      }
    } catch (error) {
      showErrorToast('Ndodhi një gabim gjatë leximit të mesazhit');
    }
  };

  const truncateMessage = (text: string, maxLength: number = 60): string => {
    if (text.length <= maxLength) return text;
    return text.substring(0, maxLength) + '...';
  };

  const getDisplayName = (message: IMessageDocument): string => {
    return message.receiverUsername !== authUser.username 
      ? message.receiverUsername || 'Përdorues i panjohur'
      : message.senderUsername || 'Përdorues i panjohur';
  };

  const getProfilePicture = (message: IMessageDocument): string => {
    const picture = message.receiverUsername !== authUser.username 
      ? message.receiverPicture 
      : message.senderPicture;
    return picture || '/default-avatar.png';
  };

  return (
    <div className="w-96 rounded-lg bg-white shadow-lg border border-gray-200 max-h-[28rem] flex flex-col overflow-hidden">
      {/* Header */}
      <div className="bg-green-600 px-4 py-3">
        <div className="flex items-center justify-between">
          <h3 className="text-white font-semibold text-sm">Mesazhet</h3>
          {conversations.length > 0 && (
            <span className="bg-white bg-opacity-20 text-white text-xs font-medium px-2 py-1 rounded-full">
              {conversations.length} Të reja
            </span>
          )}
        </div>
      </div>

      {/* Messages List */}
      <div className="flex-1 overflow-y-auto">
        {conversations.length > 0 ? (
          <div className="divide-y divide-gray-100">
            {conversations.map((message: IMessageDocument) => (
              <div
                key={uuidv4()}
                className={`px-4 py-3 hover:bg-gray-50 cursor-pointer transition-colors duration-200 ${
                  !message.isRead ? 'bg-green-50' : ''
                }`}
                onClick={() => {
                  selectInboxMessage(message);
                  if (setIsMessageDropdownOpen) {
                    setIsMessageDropdownOpen(false);
                  }
                }}
              >
                <div className="flex gap-3">
                  {/* Avatar */}
                  <div className="relative flex-shrink-0">
                    <img
                      className="h-10 w-10 rounded-full object-cover border border-gray-200"
                      src={getProfilePicture(message)}
                      alt={getDisplayName(message)}
                    />
                    {!message.isRead && (
                      <span className="absolute top-0 right-0 block h-2.5 w-2.5 rounded-full bg-green-500 ring-2 ring-white"></span>
                    )}
                  </div>

                  {/* Message Content */}
                  <div className="flex-1 min-w-0">
                    <div className="flex justify-between items-start mb-1">
                      <h4 className={`text-sm font-medium truncate ${
                        !message.isRead ? 'text-gray-900' : 'text-gray-700'
                      }`}>
                        {getDisplayName(message)}
                      </h4>
                      <span className="text-xs text-gray-500 ml-2">
                        {message.createdAt ? TimeAgo.transform(message.createdAt) : ''}
                      </span>
                    </div>

                    <div className={`text-sm truncate ${
                      !message.isRead ? 'text-gray-800 font-medium' : 'text-gray-600'
                    }`}>
                      {message.receiverUsername === authUser?.username ? '' : 'Ti: '}
                      {message.body ? truncateMessage(message.body) : 'Nuk ka përmbajtje mesazhi'}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-8 px-4 text-center">
            <FaRegEnvelope className="text-gray-300 h-10 w-10 mb-3" />
            <p className="text-sm font-medium text-gray-700 mb-1">Asnjë mesazh akoma</p>
            <p className="text-xs text-gray-500">Mesazhet tuaja do të shfaqen këtu</p>
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="border-t border-gray-200">
        <button
          className="w-full flex items-center justify-center py-3 text-green-600 text-sm font-medium hover:bg-gray-50 transition-colors duration-200"
          onClick={() => {
            navigate('/inbox');
            if (setIsMessageDropdownOpen) {
              setIsMessageDropdownOpen(false);
            }
          }}
        >
          <FaEye className="mr-2" />
          Shiko të gjitha mesazhet
        </button>
      </div>
    </div>
  );
};

export default MessageDropdown;