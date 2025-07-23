// ChatList.tsx
import { filter, orderBy } from 'lodash';
import { FC, ReactElement, useCallback, useEffect, useRef, useState } from 'react';
import { FaCheck, FaCheckDouble, FaCircle, FaSearch } from 'react-icons/fa';
import { LazyLoadImage } from 'react-lazy-load-image-component';
import { Location, NavigateFunction, useLocation, useNavigate, useParams } from 'react-router-dom';
import { updateNotification } from 'src/shared/header/reducers/notification.reducer';
import { isFetchBaseQueryError, lowerCase, showErrorToast } from 'src/shared/utils/utils.service';
import { socket } from 'src/sockets/socket.service';
import { useAppDispatch, useAppSelector } from 'src/store/store';
import { IReduxState } from 'src/store/store.interface';
import { v4 as uuidv4 } from 'uuid';
import { IMessageDocument } from '../../interfaces/chat.interface';
import { useGetConversationListQuery, useMarkMultipleMessagesAsReadMutation } from '../../services/chat.service';
import { chatListMessageReceived, chatListMessageUpdated } from '../../services/chat.utils';
import { TimeAgo } from 'src/shared/utils/timeago.utils';

const ChatList: FC = (): ReactElement => {
  const authUser = useAppSelector((state: IReduxState) => state.authUser);
  const [selectedUser, setSelectedUser] = useState<IMessageDocument | undefined>(undefined);
  const conversationsListRef = useRef<IMessageDocument[]>([]);
  const [chatList, setChatList] = useState<IMessageDocument[]>([]);
  const [searchTerm, setSearchTerm] = useState<string>('');
  const { username, conversationId } = useParams<{ username?: string; conversationId?: string }>();
  const navigate: NavigateFunction = useNavigate();
  const location: Location = useLocation();
  const dispatch = useAppDispatch();
  const { data, isSuccess } = useGetConversationListQuery(authUser.username ?? '', { skip: !authUser.username });
  const [markMultipleMessagesAsRead] = useMarkMultipleMessagesAsReadMutation();

  const filteredChatList = chatList.filter((chat, index, self) => {
  // First filter by search term
  const otherUser = chat.receiverUsername !== authUser.username ? chat.receiverUsername : chat.senderUsername;
  const matchesSearch = otherUser?.toLowerCase().includes(searchTerm.toLowerCase());
  
  // Then ensure we only show unique conversations
  const isUnique = self.findIndex(
    (c) => c.conversationId === chat.conversationId
  ) === index;
  
  return matchesSearch && isUnique;
});

  const selectUserFromList = useCallback(
    async (user: IMessageDocument): Promise<void> => {
      try {
        setSelectedUser(user);
        const pathList: string[] = location.pathname.split('/').filter(Boolean);
        pathList.splice(-2, 2);
        const locationPathname: string = pathList.length ? `/${pathList.join('/')}` : location.pathname;
        const chatUsername: string =
          user.receiverUsername !== authUser.username ? user.receiverUsername ?? '' : user.senderUsername ?? '';
        if (!chatUsername) {
          throw new Error('Chat username is missing');
        }
        navigate(`${locationPathname}/${lowerCase(chatUsername)}/${user.conversationId}`);
        socket.emit('getLoggedInUsers', '');
        if (
          user.receiverUsername === authUser.username &&
          lowerCase(user.senderUsername ?? '') === username &&
          !user.isRead &&
          user._id &&
          user.senderUsername
        ) {
          const unreadMessages: IMessageDocument[] = filter(
            chatList,
            (item: IMessageDocument) => !item.isRead && item.receiverUsername === authUser.username
          );
          if (unreadMessages.length > 0) {
            await markMultipleMessagesAsRead({
              receiverUsername: user.receiverUsername ?? '',
              senderUsername: user.senderUsername,
              messageId: user._id
            });
          }
        }
      } catch (error) {
        if (isFetchBaseQueryError(error)) {
          showErrorToast((error as { data: { message: string } }).data?.message || 'Error selecting user.');
        } else {
          showErrorToast('Error selecting user.');
        }
      }
    },
    [authUser.username, chatList, username, navigate, location.pathname, markMultipleMessagesAsRead]
  );

  useEffect(() => {
    if (isSuccess && data?.conversations) {
      const sortedConversations: IMessageDocument[] = orderBy(data.conversations as IMessageDocument[], ['createdAt'], ['desc']);
      setChatList(sortedConversations);
      dispatch(
        updateNotification({
          hasUnreadMessage: sortedConversations.some(
            (msg: IMessageDocument) => !msg.isRead && msg.receiverUsername === authUser.username
          )
        })
      );
    }
  }, [isSuccess, data?.conversations, dispatch, authUser.username]);

  useEffect(() => {
    chatListMessageReceived(authUser.username ?? '', chatList, conversationsListRef.current, dispatch, setChatList);
    chatListMessageUpdated(authUser.username ?? '', chatList, conversationsListRef.current, dispatch, setChatList);
  }, [authUser.username, chatList, dispatch]);

  return (
    <div className="h-full w-full bg-white">
      {/* Header with search - Upwork style */}
      <div className="border-b border-gray-200 p-3">
        <h2 className="text-lg font-medium text-gray-800">Messages</h2>
        <div className="relative mt-2">
          <div className="absolute inset-y-0 left-0 flex items-center pl-3">
            <FaSearch className="text-gray-400" />
          </div>
          <input
            type="text"
            placeholder="Search messages"
            className="w-full rounded-md border border-gray-300 py-2 pl-10 pr-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#108a00] focus:border-transparent"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      {/* Conversation List - Upwork style */}
      <div className="h-[calc(100%-110px)] w-full overflow-y-auto">
        {filteredChatList.map((data: IMessageDocument) => (
          <div
            key={uuidv4()}
            onClick={() => selectUserFromList(data)}
            className={`flex cursor-pointer items-center border-b border-gray-100 p-3 hover:bg-gray-50 ${
              data.conversationId === conversationId ? 'bg-blue-50' : ''
            } ${!data.isRead && data.receiverUsername === authUser.username ? 'bg-blue-50' : ''}`}
          >
            <div className="relative mr-3">
              <LazyLoadImage
                src={data.receiverUsername !== authUser.username ? data.receiverPicture : data.senderPicture}
                alt="profile"
                className="h-10 w-10 rounded-full object-cover"
                placeholderSrc="https://placehold.co/330x220?text=Profile+Image"
                effect="blur"
              />
              {data.receiverUsername === authUser.username && !data.isRead && (
                <div className="absolute -right-1 -top-1 h-2.5 w-2.5 rounded-full bg-red-500 ring-2 ring-white"></div>
              )}
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between">
                <h3 className="truncate text-sm font-medium text-gray-900">
                  {data.receiverUsername !== authUser.username ? data.receiverUsername : data.senderUsername}
                </h3>
                <span className="text-xs text-gray-500">
                  {data.createdAt && TimeAgo.transform(String(data.createdAt))}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <p className="truncate text-xs text-gray-500">
                  {data.receiverUsername === authUser.username ? '' : 'You: '}
                  {data.body ?? ''}
                </p>
                <div className="ml-2">
                  {data.receiverUsername === authUser.username ? (
                    !data.isRead ? (
                      <FaCircle className="text-blue-500" size={10} />
                    ) : (
                      <FaCheckDouble className="text-gray-400" size={10} />
                    )
                  ) : (
                    <FaCheck className="text-gray-400" size={10} />
                  )}
                </div>
              </div>
            </div>
          </div>
        ))}

        {filteredChatList.length === 0 && (
          <div className="flex h-full flex-col items-center justify-center p-6 text-center">
            <div className="mb-4 rounded-full bg-gray-100 p-3">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-8 w-8 text-gray-400"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={1.5}
                  d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"
                />
              </svg>
            </div>
            <h3 className="text-sm font-medium text-gray-800">No conversations found</h3>
            <p className="mt-1 text-xs text-gray-500">
              {searchTerm ? 'Try a different search term' : 'Start a new conversation'}
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default ChatList;