import { ChangeEvent, FC, FormEvent, ReactElement, useCallback, useEffect, useRef, useState } from 'react';
import { FaPaperPlane, FaTimes, FaEllipsisV, FaRegSmile, FaExclamationCircle, FaTrash, FaEnvelope, FaBell } from 'react-icons/fa';
import Button from 'src/shared/button/Button';
import TextInput from 'src/shared/inputs/TextInput';
import { IResponse } from 'src/shared/shared.interface';
import { generateRandomNumber, showErrorToast, showSuccessToast } from 'src/shared/utils/utils.service';
import { useAppSelector } from 'src/store/store';
import { IReduxState } from 'src/store/store.interface';
import { v4 as uuidv4 } from 'uuid';
import { IChatBoxProps, IConversationDocument, IMessageDocument } from '../../interfaces/chat.interface';
import { useGetConversationQuery, useGetMessagesQuery, useSaveChatMessageMutation, useMarkMessagesAsUnreadMutation, useDeleteChatMessagesMutation, useLazyGetMessagesQuery } from '../../services/chat.service';
import ChatBoxSkeleton from './ChatBoxSkeleton';
import { socket } from 'src/sockets/socket.service';
import EmojiPicker, { EmojiClickData } from 'emoji-picker-react';
import ReportModal from 'src/shared/modals/ReportModal';

const MESSAGES_PER_PAGE = 5;

// Cache for storing messages outside the component
const chatMessagesCache: Record<string, IMessageDocument[]> = {};
const conversationIdCache: Record<string, string> = {};

const ChatBox: FC<IChatBoxProps> = ({ seller, buyer, gigId, onClose }): ReactElement => {
  const authUser = useAppSelector((state: IReduxState) => state.authUser);
  const [message, setMessage] = useState<string>('');
  const conversationIdRef = useRef<string>(generateRandomNumber(15).toString());
  const [skip, setSkip] = useState<number>(0);
  const [limit] = useState<number>(MESSAGES_PER_PAGE);
  const [hasMoreMessages, setHasMoreMessages] = useState<boolean>(true);
  const [chatMessages, setChatMessages] = useState<IMessageDocument[]>([]);
  const chatMessagesRef = useRef<IMessageDocument[]>([]);
  const messagesContainerRef = useRef<HTMLDivElement | null>(null);
  const previousScrollHeightRef = useRef<number>(0);
  const previousScrollTopRef = useRef<number>(0);
  const loadingOlderMessagesRef = useRef(false);
  const isUserScrollingUpManuallyRef = useRef(false);
  const [showEmojiPicker, setShowEmojiPicker] = useState<boolean>(false);
  const [showOptionsMenu, setShowOptionsMenu] = useState<boolean>(false);
  const chatBoxRef = useRef<HTMLDivElement>(null);
  const [showReportModal, setShowReportModal] = useState<boolean>(false);
  const [reportReason, setReportReason] = useState<string>('');
  const [isLoadingInitialMessages, setIsLoadingInitialMessages] = useState<boolean>(true);
  const [shouldAutoScroll, setShouldAutoScroll] = useState<boolean>(true);
  const [totalMessagesCount, setTotalMessagesCount] = useState<number>(0);
  const backgroundFetchRef = useRef<boolean>(false);
  const [newMessageNotification, setNewMessageNotification] = useState<{count: number, lastMessage?: string} | null>(null);
  const newMessagesRef = useRef<IMessageDocument[]>([]);
  const notificationAudioRef = useRef<HTMLAudioElement | null>(null);
  const [trigger] = useLazyGetMessagesQuery();

  // Generate a unique cache key for this chat
  const cacheKey = `${seller.username}-${buyer.username}-${gigId}`;

  const { data: conversationData, isSuccess: isConversationSuccess } = useGetConversationQuery(
    { senderUsername: seller.username, receiverUsername: buyer.username },
    { skip: !seller.username || !buyer.username, refetchOnMountOrArgChange: false }
  );

  const {
    data: messageData,
    isLoading: isMessageLoading,
    isSuccess: isMessageSuccess,
    isFetching: isMessageFetching,
  } = useGetMessagesQuery(
    { senderUsername: seller.username, receiverUsername: buyer.username, skip, limit },
    { refetchOnMountOrArgChange: false, skip: !seller.username || !buyer.username }
  );

  const [saveChatMessage] = useSaveChatMessageMutation();
  const [markMessagesAsUnread] = useMarkMessagesAsUnreadMutation();
  const [deleteChatMessages] = useDeleteChatMessagesMutation();

  // Initialize notification sound
  useEffect(() => {
    notificationAudioRef.current = new Audio('/notification.mp3'); // Make sure you have this file in your public folder
    return () => {
      if (notificationAudioRef.current) {
        notificationAudioRef.current.pause();
        notificationAudioRef.current = null;
      }
    };
  }, []);

  // Load cached messages when component mounts
  useEffect(() => {
    if (chatMessagesCache[cacheKey]) {
      setChatMessages(chatMessagesCache[cacheKey]);
      chatMessagesRef.current = chatMessagesCache[cacheKey];
      setIsLoadingInitialMessages(false);
    }
    
    if (conversationIdCache[cacheKey]) {
      conversationIdRef.current = conversationIdCache[cacheKey];
    }

    // Reset new message notifications when opening modal
    setNewMessageNotification(null);
    newMessagesRef.current = [];

    // Only fetch if we don't have cached messages
    if (!chatMessagesCache[cacheKey]) {
      setSkip(0);
      setHasMoreMessages(true);
      setIsLoadingInitialMessages(true);
    }

    return () => {
      // Clean up when component unmounts
    };
  }, [cacheKey]);

  // Save messages to cache when they change
  useEffect(() => {
    if (chatMessages.length > 0) {
      chatMessagesCache[cacheKey] = chatMessages;
    }
    if (conversationIdRef.current) {
      conversationIdCache[cacheKey] = conversationIdRef.current;
    }
  }, [chatMessages, cacheKey]);

  // Handle scrolling to bottom when messages change
  const scrollToBottom = useCallback((behavior: ScrollBehavior = 'smooth') => {
    const container = messagesContainerRef.current;
    if (container && shouldAutoScroll) {
      container.scrollTo({
        top: container.scrollHeight,
        behavior
      });
    }
  }, [shouldAutoScroll]);



    //////////////////////////////////////////////////////////////////////////////////
  // Function to fetch all messages in the background
  const fetchAllMessagesInBackground = useCallback(async () => {
  if (!isMessageSuccess || !messageData?.totalMessages || backgroundFetchRef.current) return;
  
  backgroundFetchRef.current = true;
  const totalMessages = messageData.totalMessages;
  setTotalMessagesCount(totalMessages);
  
  if (totalMessages <= MESSAGES_PER_PAGE) {
    return;
  }

  const pagesToFetch = Math.ceil(totalMessages / MESSAGES_PER_PAGE) - 1;
  
  for (let page = 1; page <= pagesToFetch; page++) {
    try {
      const result = await trigger({
        senderUsername: seller.username,
        receiverUsername: buyer.username,
        skip: page * MESSAGES_PER_PAGE,
        limit: MESSAGES_PER_PAGE
      });

      // Check if data exists in the result
      if (result.data?.messages && result.data.messages.length > 0) {
        const newUniqueMessages = result.data.messages.filter(
          (msg: IMessageDocument) => !chatMessagesRef.current.some((m) => m._id === msg._id)
        );

        if (newUniqueMessages.length > 0) {
          const updatedMessages = [...newUniqueMessages, ...chatMessagesRef.current];
          updatedMessages.sort((a, b) => new Date(a.createdAt!).getTime() - new Date(b.createdAt!).getTime());
          
          setChatMessages(updatedMessages);
          chatMessagesRef.current = updatedMessages;
        }
      }
    } catch (error) {
      console.error('Error fetching messages in background:', error);
    }
  }
}, [isMessageSuccess, messageData, seller.username, buyer.username, trigger]);



  useEffect(() => {
    if (isMessageSuccess && messageData?.messages) {
      const fetchedMessages = messageData.messages;
      const totalMessages = messageData.totalMessages || 0;
      
      const newUniqueMessages = fetchedMessages.filter(
        (msg) => !chatMessagesRef.current.some((m) => m._id === msg._id)
      );

      const updatedMessages = [...newUniqueMessages, ...chatMessagesRef.current];
      updatedMessages.sort((a, b) => new Date(a.createdAt!).getTime() - new Date(b.createdAt!).getTime());
      
      setChatMessages(updatedMessages);
      chatMessagesRef.current = updatedMessages;
      setHasMoreMessages(updatedMessages.length < totalMessages);

      if (isLoadingInitialMessages && skip === 0 && newUniqueMessages.length > 0) {
        setTimeout(() => {
          scrollToBottom('auto');
          setIsLoadingInitialMessages(false);
          fetchAllMessagesInBackground();
        }, 100);
      } else if (loadingOlderMessagesRef.current) {
        const container = messagesContainerRef.current;
        if (container) {
          const newScrollHeight = container.scrollHeight;
          const scrollDifference = newScrollHeight - previousScrollHeightRef.current;
          container.scrollTop = previousScrollTopRef.current + scrollDifference;
        }
        loadingOlderMessagesRef.current = false;
      } else if (shouldAutoScroll) {
        scrollToBottom();
      }
    }
  }, [isMessageSuccess, messageData, skip, scrollToBottom, isLoadingInitialMessages, shouldAutoScroll, fetchAllMessagesInBackground]);

  // Handle new messages from socket
  useEffect(() => {
    const handleNewMessage = (data: IMessageDocument) => {
      if (data.conversationId === conversationIdRef.current) {
        const isExistingMessage = chatMessagesRef.current.some((msg) => msg._id === data._id);
        
        if (!isExistingMessage) {
          const container = messagesContainerRef.current;
          const isAtBottom = container ? 
            container.scrollHeight - (container.scrollTop + container.clientHeight) < 50 : 
            true;

          const updatedMessages = [...chatMessagesRef.current, data];
          updatedMessages.sort((a, b) => new Date(a.createdAt!).getTime() - new Date(b.createdAt!).getTime());

          setChatMessages(updatedMessages);
          chatMessagesRef.current = updatedMessages;

          // If modal is not open or user is not at bottom, show notification
          if (!chatBoxRef.current || !isAtBottom) {
            newMessagesRef.current = [...newMessagesRef.current, data];
            const count = newMessagesRef.current.length;
            setNewMessageNotification({
              count,
              lastMessage: data.body!.length > 30 ? `${data.body!.substring(0, 30)}...` : data.body
            });
            
            // Play notification sound if it's not our own message
            if (data.senderUsername !== authUser.username && notificationAudioRef.current) {
              notificationAudioRef.current.play().catch(e => console.error('Error playing notification sound:', e));
            }
          }

          if (isAtBottom || data.senderUsername === authUser.username) {
            setTimeout(() => scrollToBottom(), 0);
          }
        }
      }
    };

    socket.on('message received', handleNewMessage);
    return () => {
      socket.off('message received', handleNewMessage);
    };
  }, [scrollToBottom, authUser.username]);

  // Set conversation ID
  useEffect(() => {
    if (isConversationSuccess && conversationData?.conversations?.length) {
      conversationIdRef.current = (conversationData.conversations[0] as IConversationDocument).conversationId;
    }
  }, [isConversationSuccess, conversationData]);

  // Close modal when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (chatBoxRef.current && !chatBoxRef.current.contains(event.target as Node)) {
        onClose();
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [onClose]);

  // Handle scroll events for infinite loading
  const handleScroll = useCallback(() => {
    const container = messagesContainerRef.current;
    if (!container || isMessageFetching || loadingOlderMessagesRef.current) return;

    const distanceFromBottom = container.scrollHeight - (container.scrollTop + container.clientHeight);
    isUserScrollingUpManuallyRef.current = distanceFromBottom > 100;
    setShouldAutoScroll(distanceFromBottom < 50);

    const isAtTop = container.scrollTop <= 10;
    const isScrollingUp = container.scrollTop < previousScrollTopRef.current;

    if (isAtTop && isScrollingUp && hasMoreMessages && !isLoadingInitialMessages) {
      previousScrollHeightRef.current = container.scrollHeight;
      previousScrollTopRef.current = container.scrollTop;
      loadingOlderMessagesRef.current = true;
      setSkip((prev) => prev + MESSAGES_PER_PAGE);
    } else {
      previousScrollTopRef.current = container.scrollTop;
    }
  }, [isMessageFetching, hasMoreMessages, isLoadingInitialMessages]);

  // Add scroll event listener
  useEffect(() => {
    const container = messagesContainerRef.current;
    if (container) {
      container.addEventListener('scroll', handleScroll);
      return () => container.removeEventListener('scroll', handleScroll);
    }
  }, [handleScroll]);

  const sendMessage = useCallback(
    async (event: FormEvent): Promise<void> => {
      event.preventDefault();
      if (!message.trim()) return;

      try {
        const messageBody: IMessageDocument = {
          conversationId: conversationIdRef.current,
          hasConversationId: !!conversationData?.conversations?.length,
          body: message,
          gigId,
          sellerId: seller._id,
          buyerId: buyer._id,
          senderUsername: authUser.username === seller.username ? seller.username : buyer.username,
          senderPicture: authUser.username === seller.username ? seller.profilePicture : buyer.profilePicture,
          receiverUsername: authUser.username !== seller.username ? seller.username : buyer.username,
          receiverPicture: authUser.username !== seller.username ? seller.profilePicture : buyer.profilePicture,
          isRead: false,
          hasOffer: false,
        };
        const response: IResponse = await saveChatMessage(messageBody).unwrap();
        setMessage('');
        conversationIdRef.current = response.conversationId ?? conversationIdRef.current;

        setShowEmojiPicker(false);
        setTimeout(() => {
          scrollToBottom();
        }, 0);
      } catch (error) {
        showErrorToast('Gabim në dërgimin e mesazhit.');
      }
    },
    [message, authUser.username, seller, buyer, gigId, saveChatMessage, conversationData, scrollToBottom]
  );

  const handleInputChange = useCallback((event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>): void => {
    setMessage(event.target.value);
  }, []);

  const onEmojiClick = useCallback((emojiData: EmojiClickData) => {
    setMessage(prev => prev + emojiData.emoji);
  }, []);

  const handleMarkAsUnread = async () => {
    try {
      if (chatMessages.length > 0) {
        const messageIds = chatMessages
          .filter(msg => msg.receiverUsername === authUser.username && msg.isRead)
          .map(msg => msg._id as string);
       
        if (messageIds.length > 0) {
          await markMessagesAsUnread({ messageIds }).unwrap();
          const updatedMessages = chatMessages.map(msg => {
            if (messageIds.includes(msg._id as string)) {
              return { ...msg, isRead: false };
            }
            return msg;
          });
          setChatMessages(updatedMessages);
          chatMessagesRef.current = updatedMessages;
          showSuccessToast('Mesazhet u shënuan si të palexuar');
        } else {
          showErrorToast('Nuk ka mesazhe të lexuara për t\'i shënuar si të palexuara');
        }
      }
      setShowOptionsMenu(false);
    } catch (error) {
      showErrorToast('Gabim në shënimin e mesazheve si të palexuara');
    }
  };

  const handleClearChat = async () => {
    try {
      if (chatMessages.length > 0 && conversationIdRef.current) {
        await deleteChatMessages({ conversationId: conversationIdRef.current }).unwrap();
        setChatMessages([]);
        chatMessagesRef.current = [];
        delete chatMessagesCache[cacheKey]; // Clear cache
        showSuccessToast('Biseda u fshi me sukses');
      } else {
        showErrorToast('Nuk ka mesazhe për të fshirë');
      }
      setShowOptionsMenu(false);
    } catch (error) {
      showErrorToast('Gabim në fshirjen e bisedës');
    }
  };

  const handleReportUser = () => {
    setShowOptionsMenu(false);
    setShowReportModal(true);
  };

  const handleReportSubmit = async () => {
    try {
      showSuccessToast('Përdoruesi u raportua me sukses');
      setShowReportModal(false);
      setReportReason('');
    } catch (error) {
      showErrorToast('Gabim në raportimin e përdoruesit');
    }
  };

  const handleNotificationClick = () => {
    // Clear notification and scroll to bottom
    setNewMessageNotification(null);
    newMessagesRef.current = [];
    scrollToBottom();
  };

  if (isMessageLoading && isLoadingInitialMessages && !chatMessagesCache[cacheKey]) {
    return <ChatBoxSkeleton />;
  }

  return (
    <>
      {/* New message notification (outside modal) */}
      {newMessageNotification && (
        <div 
          className="fixed bottom-6 right-6 bg-emerald-500 text-white px-4 py-3 rounded-lg shadow-lg flex items-center cursor-pointer z-50"
          onClick={handleNotificationClick}
        >
          <FaBell className="mr-2" />
          <div>
            <div className="font-semibold">{newMessageNotification.count} new message{newMessageNotification.count > 1 ? 's' : ''}</div>
            {newMessageNotification.lastMessage && (
              <div className="text-sm opacity-80">{newMessageNotification.lastMessage}</div>
            )}
          </div>
        </div>
      )}

      {/* Chat Modal */}
      <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black bg-opacity-50 backdrop-blur-sm">
          <div
            ref={chatBoxRef}
            className="relative flex h-[85vh] w-[800px] flex-col rounded-xl bg-white shadow-2xl border border-gray-200 transform transition-all duration-300 ease-in-out overflow-hidden"
            style={{
              top: '10%', // This pushes the modal down below typical headers
              marginTop: 'env(safe-area-inset-top)' // For mobile browsers
            }}
          >
          {/* Chat Header */}
          <div className="flex items-center justify-between rounded-t-xl bg-white px-6 py-4 border-b border-gray-200">
            <div className="flex items-center space-x-4">
              <img
                src={authUser.username !== seller.username ? seller.profilePicture : buyer.profilePicture}
                className="h-12 w-12 rounded-full object-cover ring-2 ring-emerald-500"
                alt="profile"
              />
              <div>
                <div className="font-bold text-lg text-gray-800">
                  {authUser.username !== seller.username ? seller.username : buyer.username}
                </div>
                <div className="flex items-center">
                  <div className={`h-3 w-3 rounded-full ${seller.isOnline ? 'bg-emerald-500' : 'bg-gray-400'}`}></div>
                  <span className="ml-2 text-sm text-gray-500">
                    {seller.isOnline ? 'Online' : `Aktiv ${seller.responseTime} orë më parë`}
                  </span>
                </div>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <div className="relative">
                <button
                  onClick={() => setShowOptionsMenu(!showOptionsMenu)}
                  className="text-gray-500 hover:text-emerald-600 transition-colors"
                >
                  <FaEllipsisV className="text-base" />
                </button>
                {showOptionsMenu && (
                  <div className="absolute right-0 mt-2 w-48 bg-white rounded-md shadow-lg z-10 border border-gray-200">
                    <div className="py-1">
                      <button
                        onClick={handleMarkAsUnread}
                        className="flex items-center w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                      >
                        <FaEnvelope className="mr-2" />
                        Sheno si te palexuar
                      </button>
                      <button
                        onClick={handleClearChat}
                        className="flex items-center w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                      >
                        <FaTrash className="mr-2" />
                        Pastro chatin
                      </button>
                      <button
                        onClick={handleReportUser}
                        className="flex items-center w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                      >
                        <FaExclamationCircle className="mr-2" />
                        Raporto Userin
                      </button>
                    </div>
                  </div>
                )}
              </div>
              <button
                onClick={onClose}
                className="text-gray-500 hover:text-emerald-600 transition-colors"
              >
                <FaTimes className="text-base" />
              </button>
            </div>
          </div>

          {/* Messages Container */}
          <div className="flex-1 overflow-hidden bg-gradient-to-b from-white to-gray-50">
            <div
              className="h-full overflow-y-auto p-6 messages-container"
              ref={messagesContainerRef}
            >
              {isMessageFetching && skip > 0 && (
                <div className="flex justify-center py-3">
                  <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-emerald-500"></div>
                </div>
              )}

              {chatMessages.length === 0 && !isMessageFetching && !isLoadingInitialMessages ? (
                <div className="flex h-full flex-col items-center justify-center text-center px-5">
                  <div className="mb-6 h-24 w-24 rounded-full bg-emerald-100 flex items-center justify-center">
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      className="h-12 w-12 text-emerald-600"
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
                  <h3 className="text-xl font-bold text-gray-700">Asnjë mesazh akoma</h3>
                  <p className="mt-3 text-gray-500">
                    Filloni bisedën me {authUser.username !== seller.username ? seller.username : buyer.username}
                  </p>
                </div>
              ) : (
                chatMessages.map((msg: IMessageDocument) => (
                  <div
                    key={msg._id || uuidv4()}
                    className={`mb-6 flex ${msg.senderUsername === authUser.username ? 'justify-end' : 'justify-start'}`}
                  >
                    <div className={`flex max-w-[80%] ${msg.senderUsername === authUser.username ? 'flex-row-reverse' : ''}`}>
                      {msg.senderUsername !== authUser.username && (
                        <img
                          src={msg.senderUsername === buyer.username ? buyer.profilePicture : seller.profilePicture}
                          className="mr-4 h-10 w-10 rounded-full object-cover self-end mb-2 ring-1 ring-emerald-200"
                          alt="profile"
                        />
                      )}
                      <div
                        className={`rounded-xl px-5 py-3 text-sm shadow-sm ${
                          msg.senderUsername === authUser.username
                            ? 'bg-emerald-500 text-white rounded-br-none'
                            : 'bg-white text-gray-800 rounded-bl-none border border-gray-200'
                        }`}
                      >
                        <div className="whitespace-pre-wrap text-base">{msg.body}</div>
                        <div className={`text-xs mt-2 text-right ${
                          msg.senderUsername === authUser.username ? 'text-emerald-100' : 'text-gray-500'
                        }`}>
                          {new Date(msg.createdAt!).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          {!msg.isRead && msg.receiverUsername === authUser.username && (
                            <span className="ml-1 text-emerald-300">•</span>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Message Input */}
          <div className="border-t border-gray-200 bg-white p-5 relative">
            {showEmojiPicker && (
              <div className="absolute bottom-20 left-5 z-10">
                <EmojiPicker onEmojiClick={onEmojiClick} width={300} height={350} />
              </div>
            )}
            <form onSubmit={sendMessage} className="flex items-center gap-4">
              <button
                type="button"
                onClick={() => setShowEmojiPicker(!showEmojiPicker)}
                className="text-gray-500 hover:text-emerald-600 transition-colors"
              >
                <FaRegSmile className="text-xl" />
              </button>
              <TextInput
                type="text"
                name="message"
                value={message}
                placeholder="Shkruani mesazhin tuaj..."
                className="flex-1 rounded-xl border border-gray-300 px-5 py-3 text-base focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent bg-white"
                onChange={handleInputChange}
              />
              <Button
                className="flex h-14 w-14 items-center justify-center rounded-xl bg-gradient-to-r from-emerald-500 to-emerald-600 text-white hover:from-emerald-600 hover:to-emerald-700 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2 shadow-lg transition-all transform hover:scale-105"
                label={
                  <div className="flex items-center justify-center">
                    <FaPaperPlane className="h-6 w-6" />
                  </div>
                }
                type="submit"
              />
            </form>
          </div>
        </div>

        {/* Report Modal */}
        {showReportModal && (
          <ReportModal
            onClose={() => setShowReportModal(false)}
            onSubmit={handleReportSubmit}
            title={`Report ${authUser.username !== seller.username ? seller.username : buyer.username}`}
          >
            <div className="mb-4">
              <label htmlFor="reportReason" className="block text-sm font-medium text-gray-700 mb-1">
                Reason for reporting
              </label>
              <textarea
                id="reportReason"
                value={reportReason}
                onChange={(e) => setReportReason(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-emerald-500"
                rows={4}
                placeholder="Please describe the reason for reporting this user..."
                required
              />
            </div>
          </ReportModal>
        )}
      </div>
    </>
  );
};

export default ChatBox;