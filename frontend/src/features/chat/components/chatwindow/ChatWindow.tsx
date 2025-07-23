import { filter, find } from 'lodash';
import { ChangeEvent, FC, FormEvent, ReactElement, useEffect, useRef, useState, useCallback } from 'react';
import { FaPaperclip, FaPaperPlane, FaEllipsisV, FaRegSmile, FaExclamationCircle, FaTrash, FaBell } from 'react-icons/fa';
import { useParams } from 'react-router-dom';
import { IBuyerDocument } from 'src/features/buyer/interfaces/buyer.interface';
import { useGetBuyerByUsernameQuery } from 'src/features/buyer/services/buyer.service';
import { useGetGigByIdQuery } from 'src/features/gigs/services/gigs.service';
import Button from 'src/shared/button/Button';
import { updateNotification } from 'src/shared/header/reducers/notification.reducer';
import TextInput from 'src/shared/inputs/TextInput';
import OfferModal from 'src/shared/modals/OfferModal';
import { checkFile, fileType, readAsBase64 } from 'src/shared/utils/image-utils.service';
import { TimeAgo } from 'src/shared/utils/timeago.utils';
import { firstLetterUppercase, showErrorToast, showSuccessToast } from 'src/shared/utils/utils.service';
import { socket, socketService } from 'src/sockets/socket.service';
import { useAppDispatch, useAppSelector } from 'src/store/store';
import { IReduxState } from 'src/store/store.interface';
import { v4 as uuidv4 } from 'uuid';
import { IMessageDocument } from '../../interfaces/chat.interface';
import { useGetMessagesQuery, useSaveChatMessageMutation, useMarkMessagesAsUnreadMutation, useDeleteChatMessagesMutation, useLazyGetMessagesQuery } from '../../services/chat.service';
import ChatFile from './ChatFile';
import ChatImagePreview from './ChatImagePreview';
import ChatOffer from './ChatOffer';
import EmojiPicker, { EmojiClickData } from 'emoji-picker-react';
import ReportModal from 'src/shared/modals/ReportModal';

const MESSAGE_STATUS = {
  EMPTY: '',
  IS_LOADING: false,
  LOADING: true
};


const MESSAGES_PER_PAGE = 5;

// Cache for storing messages outside the component
const chatMessagesCache: Record<string, IMessageDocument[]> = {};

const ChatWindow: FC = (): ReactElement => {
  const seller = useAppSelector((state: IReduxState) => state.seller);
  const authUser = useAppSelector((state: IReduxState) => state.authUser);
  const fileRef = useRef<HTMLInputElement>(null);
  const { username } = useParams<string>();
  const currentChatUser = username;

  const receiverUsernameRef = useRef<string>(MESSAGE_STATUS.EMPTY);
  const receiverRef = useRef<IBuyerDocument>();
  const singleMessageRef = useRef<IMessageDocument>();

  const [showImagePreview, setShowImagePreview] = useState<boolean>(MESSAGE_STATUS.IS_LOADING);
  const [displayCustomOffer, setDisplayCustomOffer] = useState<boolean>(MESSAGE_STATUS.IS_LOADING);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isUploadingFile, setIsUploadingFile] = useState<boolean>(MESSAGE_STATUS.IS_LOADING);
  const [message, setMessage] = useState<string>(MESSAGE_STATUS.EMPTY);
  const [showEmojiPicker, setShowEmojiPicker] = useState<boolean>(MESSAGE_STATUS.IS_LOADING);
  const [showOptionsMenu, setShowOptionsMenu] = useState<boolean>(MESSAGE_STATUS.IS_LOADING);
  const [showReportModal, setShowReportModal] = useState<boolean>(MESSAGE_STATUS.IS_LOADING);
  const [reportReason, setReportReason] = useState<string>(MESSAGE_STATUS.EMPTY);
  const [newMessageNotification, setNewMessageNotification] = useState<{count: number, lastMessage?: string} | null>(null);
  const dispatch = useAppDispatch();

  // New scroll and fetch state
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
  const [isLoadingInitialMessages, setIsLoadingInitialMessages] = useState<boolean>(true);
  const [shouldAutoScroll, setShouldAutoScroll] = useState<boolean>(true);
  const [totalMessagesCount, setTotalMessagesCount] = useState<number>(0);
  const backgroundFetchRef = useRef<boolean>(false);
  const newMessagesRef = useRef<IMessageDocument[]>([]);
  const notificationAudioRef = useRef<HTMLAudioElement | null>(null);
  const [trigger] = useLazyGetMessagesQuery();

  // Generate a unique cache key for this chat
  const senderUsername = authUser.username;
  const receiverForQuery = firstLetterUppercase(`${username}`);
  const cacheKey = `${senderUsername}-${receiverForQuery}`;

  const { data: buyerData, isSuccess: isBuyerSuccess } = useGetBuyerByUsernameQuery(receiverForQuery);

  const {
    data: messageData,
    isSuccess: isMessageSuccess,
    isFetching: isMessageFetching
  } = useGetMessagesQuery(
    { 
      senderUsername: senderUsername!,
      receiverUsername: receiverForQuery!,
      skip,
      limit
    },
    { 
      refetchOnMountOrArgChange: false,
      skip: !senderUsername || !receiverForQuery 
    }
  );

  const { data: gigData } = useGetGigByIdQuery(singleMessageRef.current ? `${singleMessageRef.current?.gigId}` : 'nuk u gjet ndonje e dhene');

  const [saveChatMessage] = useSaveChatMessageMutation();
  const [markMessagesAsUnread] = useMarkMessagesAsUnreadMutation();
  const [deleteChatMessages] = useDeleteChatMessagesMutation();

  // Initialize notification sound
  useEffect(() => {
    notificationAudioRef.current = new Audio('/notification.mp3');
    return () => {
      if (notificationAudioRef.current) {
        notificationAudioRef.current.pause();
        notificationAudioRef.current = null;
      }
    };
  }, []);

  // Set conversation ID
 useEffect(() => {
  const initializeConversation = async () => {
    try {
      // Always trigger a fresh conversation ID when the component mounts
      const result = await trigger({
        senderUsername: senderUsername!,
        receiverUsername: receiverForQuery!,
        skip: 0,
        limit: MESSAGES_PER_PAGE
      }).unwrap();

      if (result.messages && result.messages.length > 0) {
        singleMessageRef.current = { 
          conversationId: result.messages[0].conversationId,
          gigId: result.messages[0].gigId,
          sellerId: result.messages[0].sellerId,
          buyerId: result.messages[0].buyerId // Add buyerId here
        };
      }
    } catch (error) {
      console.error("Error initializing conversation:", error);
    }
  };

  initializeConversation();
}, [senderUsername, receiverForQuery, trigger]);

  // Load cached messages when component mounts
  // Save messages to cache when they change
  useEffect(() => {
    if (chatMessages.length > 0) {
      chatMessagesCache[cacheKey] = chatMessages;
    }
  }, [chatMessages, cacheKey]);

  // Handle scrolling to bottom
  const scrollToBottom = useCallback((behavior: ScrollBehavior = 'smooth') => {
    const container = messagesContainerRef.current;
    if (container && shouldAutoScroll) {
      container.scrollTo({
        top: container.scrollHeight,
        behavior
      });
    }
  }, [shouldAutoScroll]);

  // Background fetching of all messages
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
          senderUsername: senderUsername!,
          receiverUsername: receiverForQuery!,
          skip: page * MESSAGES_PER_PAGE,
          limit: MESSAGES_PER_PAGE
        });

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
  }, [isMessageSuccess, messageData, senderUsername, receiverForQuery, trigger]);

  // Handle new messages from query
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
      const isForCurrentUser =
        (data.senderUsername === authUser.username && data.receiverUsername === currentChatUser) ||
        (data.senderUsername === currentChatUser && data.receiverUsername === authUser.username);

      if (isForCurrentUser && !chatMessagesRef.current.some(msg => msg._id === data._id)) {
        const container = messagesContainerRef.current;
        const isAtBottom = container ? 
          container.scrollHeight - (container.scrollTop + container.clientHeight) < 50 : 
          true;

        const updatedMessages = [...chatMessagesRef.current, data];
        updatedMessages.sort((a, b) => new Date(a.createdAt!).getTime() - new Date(b.createdAt!).getTime());

        setChatMessages(updatedMessages);
        chatMessagesRef.current = updatedMessages;

        if (!isAtBottom) {
          newMessagesRef.current = [...newMessagesRef.current, data];
          const count = newMessagesRef.current.length;
          setNewMessageNotification({
            count,
            lastMessage: data.body!.length > 30 ? `${data.body!.substring(0, 30)}...` : data.body
          });
          
          if (data.senderUsername !== authUser.username && notificationAudioRef.current) {
            notificationAudioRef.current.play().catch(e => console.error('Error playing notification sound:', e));
          }
        }

        if (isAtBottom || data.senderUsername === authUser.username) {
          setTimeout(() => scrollToBottom(), 0);
        }
      }
    };

    socketService.setupSocketConnection();
    socket.emit('getLoggedInUsers', '');
    socket.on('online', (data: string[]) => {
      receiverUsernameRef.current = find(data, (name: string) => name === receiverRef.current?.username) as string;
    });
    socket.on('message received', handleNewMessage);

    return () => {
      socket.off('message received', handleNewMessage);
      socket.off('online');
    };
  }, [authUser.username, currentChatUser, scrollToBottom]);

  useEffect(() => {
    if (isBuyerSuccess && buyerData?.buyer) {
      receiverRef.current = buyerData.buyer;
    }
  }, [isBuyerSuccess, buyerData]);

  useEffect(() => {
    const list: IMessageDocument[] = filter(chatMessages, (item: IMessageDocument) => !item.isRead && item.receiverUsername === username);
    dispatch(updateNotification({ hasUnreadMessage: list.length > 0 }));
  }, [chatMessages, dispatch, username]);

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

  const handleFileChange = (event: ChangeEvent): void => {
    const target: HTMLInputElement = event.target as HTMLInputElement;
    if (target.files) {
      const file: File = target.files[0];
      if (!checkFile(file)) {
        setSelectedFile(file);
        setShowImagePreview(MESSAGE_STATUS.LOADING);
      }
    }
  };

  const setChatMessage = (event: ChangeEvent): void => {
    setMessage((event.target as HTMLInputElement).value);
  };




  const sendMessage = async (event: FormEvent): Promise<void> => {
  event.preventDefault();

  if (!message && !selectedFile) {
    return;
  }

  try {
    setIsUploadingFile(MESSAGE_STATUS.LOADING);

    // Get or create conversation ID
    let conversationId = singleMessageRef.current?.conversationId;
    if (!conversationId) {
      const result = await trigger({
        senderUsername: senderUsername!,
        receiverUsername: receiverForQuery!,
        skip: 0,
        limit: 1
      }).unwrap();
      
      if (result.messages && result.messages.length > 0) {
        conversationId = result.messages[0].conversationId;
        singleMessageRef.current = { 
          conversationId,
          gigId: result.messages[0].gigId,
          sellerId: result.messages[0].sellerId,
          buyerId: result.messages[0].buyerId // Add buyerId to the ref
        };
      } else {
        throw new Error("No conversation exists");
      }
    }

    // Ensure we have the buyer data
    if (!buyerData?.buyer?._id && !singleMessageRef.current?.buyerId) {
      throw new Error("Buyer information is missing");
    }

    const messageBody: IMessageDocument = {
      conversationId,
      hasConversationId: true,
      body: message,
      gigId: singleMessageRef.current?.gigId,
      sellerId: seller._id,
      buyerId: buyerData?.buyer?._id || singleMessageRef.current?.buyerId || '',
      senderUsername: `${authUser?.username}`,
      senderPicture: `${authUser?.profilePicture}`,
      receiverUsername: receiverRef?.current?.username || receiverForQuery,
      receiverPicture: receiverRef?.current?.profilePicture,
      isRead: false,
      hasOffer: false
    };

    if (selectedFile) {
      const dataImage: string | ArrayBuffer | null = await readAsBase64(selectedFile);
      messageBody.file = dataImage as string;
      messageBody.body = messageBody.body ? messageBody.body : '1 file sent';
      messageBody.fileType = fileType(selectedFile);
      messageBody.fileName = selectedFile.name;
      messageBody.fileSize = `${selectedFile.size}`;
    }

    await saveChatMessage(messageBody).unwrap();
    setSelectedFile(null);
    setShowImagePreview(MESSAGE_STATUS.IS_LOADING);
    setMessage(MESSAGE_STATUS.EMPTY);
    setIsUploadingFile(MESSAGE_STATUS.IS_LOADING);
    setShowEmojiPicker(false);
  } catch (error) {
    setMessage(MESSAGE_STATUS.EMPTY);
    setIsUploadingFile(MESSAGE_STATUS.IS_LOADING);
    showErrorToast('Error sending message.');
  }
};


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
          showSuccessToast('Messages marked as unread');
        } else {
          showErrorToast('No read messages to mark as unread');
        }
      }
      setShowOptionsMenu(false);
    } catch (error) {
      showErrorToast('Error marking messages as unread');
    }
  };

  const handleClearChat = async () => {
    try {
      if (chatMessages.length > 0 && singleMessageRef.current?.conversationId) {
        await deleteChatMessages({ conversationId: singleMessageRef.current.conversationId }).unwrap();
        setChatMessages([]);
        chatMessagesRef.current = [];
        delete chatMessagesCache[cacheKey]; // Clear cache
        showSuccessToast('Chat cleared successfully');
      } else {
        showErrorToast('No messages to clear');
      }
      setShowOptionsMenu(false);
    } catch (error) {
      showErrorToast('Error clearing chat');
    }
  };

  const handleReportUser = () => {
    setShowOptionsMenu(false);
    setShowReportModal(true);
  };

  const handleReportSubmit = async () => {
    try {
      showSuccessToast('User reported successfully');
      setShowReportModal(false);
      setReportReason('');
    } catch (error) {
      showErrorToast('Error reporting user');
    }
  };

  const handleNotificationClick = () => {
    setNewMessageNotification(null);
    newMessagesRef.current = [];
    scrollToBottom();
  };

  return (
    <div className="flex h-full w-full flex-col">
      {displayCustomOffer && (
        <OfferModal
          header="Create Custom Offer"
          gigTitle={gigData && gigData?.gig?.title ? gigData?.gig?.title : ''}
          singleMessage={singleMessageRef?.current}
          receiver={receiverRef?.current}
          authUser={authUser}
          cancelBtnHandler={() => setDisplayCustomOffer(MESSAGE_STATUS.IS_LOADING)}
        />
      )}

      {showReportModal && (
        <ReportModal
          onClose={() => setShowReportModal(false)}
          onSubmit={handleReportSubmit}
          title={`Report ${receiverRef.current?.username}`}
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

      {/* Header */}
      <div className="border-b border-gray-200 bg-white px-4 py-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center">
            <img 
              src={receiverRef?.current?.profilePicture} 
              alt="profile" 
              className="h-10 w-10 rounded-full object-cover mr-3"
            />
            <div>
              <div className="text-sm font-medium text-gray-900">
                {firstLetterUppercase(`${username}`)}
                {receiverUsernameRef.current === receiverRef?.current?.username && (
                  <span className="ml-2 inline-block h-2 w-2 rounded-full bg-green-500"></span>
                )}
              </div>
              <div className="text-xs text-gray-500">
                {receiverUsernameRef.current === receiverRef?.current?.username ? 'Online' : 'Offline'}
              </div>
            </div>
          </div>
          <div className="relative">
            <button 
              className="text-gray-400 hover:text-gray-600"
              onClick={() => setShowOptionsMenu(!showOptionsMenu)}
            >
              <FaEllipsisV />
            </button>
            {showOptionsMenu && (
              <div className="absolute right-0 mt-2 w-48 bg-white rounded-md shadow-lg z-10 border border-gray-200">
                <div className="py-1">
                  <button
                    onClick={handleMarkAsUnread}
                    className="flex items-center w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                  >
                    <FaExclamationCircle className="mr-2" />
                    Mark as unread
                  </button>
                  <button
                    onClick={handleClearChat}
                    className="flex items-center w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                  >
                    <FaTrash className="mr-2" />
                    Clear chat
                  </button>
                  <button
                    onClick={handleReportUser}
                    className="flex items-center w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                  >
                    <FaExclamationCircle className="mr-2" />
                    Report user
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Messages */}
      <div 
        className="flex-1 overflow-y-auto bg-gray-50 p-4"
        ref={messagesContainerRef}
        style={{
          minHeight: 0,
          scrollBehavior: 'smooth',
          overscrollBehavior: 'contain',
          scrollbarWidth: 'thin',
        }}
      >
        {isMessageFetching && skip > 0 && (
          <div className="flex justify-center py-2">
            <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-emerald-500"></div>
          </div>
        )}

        {chatMessages.length === 0 && !isMessageFetching && !isLoadingInitialMessages ? (
          <div className="flex h-full items-center justify-center text-sm text-gray-500">
            No messages yet. Say hello to start the conversation!
          </div>
        ) : (
          chatMessages.map((msg: IMessageDocument) => (
            <div 
              key={uuidv4()} 
              className={`mb-3 flex ${msg.senderUsername === authUser.username ? 'justify-end' : 'justify-start'}`}
            >
              <div className={`max-w-[80%] rounded-lg px-3 py-2 ${msg.senderUsername === authUser.username ? 'bg-[#2ecc71] text-white' : 'bg-white text-gray-800 border border-gray-200'}`}>
                {msg.body && <p className="text-sm">{msg.body}</p>}
                {msg.hasOffer && <ChatOffer message={msg} seller={seller} gig={gigData?.gig} />}
                {msg.file && <ChatFile message={msg} />}
                <div className="mt-1 text-right text-xs text-gray-400">
                  {TimeAgo.dayMonthYear(`${msg.createdAt}`)}
                  {msg.senderUsername === authUser.username && (
                    <span className="ml-1">
                      {msg.isRead ? (
                        <span className="text-blue-400">✓✓</span>
                      ) : (
                        <span>✓</span>
                      )}
                    </span>
                  )}
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Input Area */}
      <div className="border-t border-gray-200 bg-white p-3 relative">
        {showImagePreview && (
          <ChatImagePreview
            image={URL.createObjectURL(selectedFile as File)}
            file={selectedFile as File}
            isLoading={isUploadingFile}
            message={message}
            handleChange={setChatMessage}
            onSubmit={sendMessage}
            onRemoveImage={() => {
              setSelectedFile(null);
              setShowImagePreview(MESSAGE_STATUS.IS_LOADING);
            }}
          />
        )}
        {!showImagePreview && (
          <form onSubmit={sendMessage} className="flex items-center space-x-2">
            <button
              type="button"
              onClick={() => fileRef?.current?.click()}
              className="flex h-10 w-10 items-center justify-center rounded-full text-gray-500 hover:bg-gray-100"
            >
              <FaPaperclip className="text-gray-500" />
            </button>
            
            <button
              type="button"
              onClick={() => setShowEmojiPicker(!showEmojiPicker)}
              className="flex h-10 w-10 items-center justify-center rounded-full text-gray-500 hover:bg-gray-100"
            >
              <FaRegSmile className="text-gray-500" />
            </button>
            
            {showEmojiPicker && (
              <div className="absolute bottom-16 left-16 z-10">
                <EmojiPicker onEmojiClick={onEmojiClick} width={300} height={350} />
              </div>
            )}
            
            <TextInput
              name="chatFile"
              ref={fileRef}
              type="file"
              style={{ display: 'none' }}
              onClick={() => {
                if (fileRef.current) {
                  fileRef.current.value = '';
                }
              }}
              onChange={handleFileChange}
            />
            
            <TextInput
              type="text"
              name="message"
              value={message}
              className="flex-1 rounded-full border border-gray-300 px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#2ecc71] focus:border-transparent"
              placeholder="Type a message..."
              onChange={(event: ChangeEvent) => setMessage((event.target as HTMLInputElement).value)}
            />
            
            {singleMessageRef.current && singleMessageRef.current.sellerId === seller?._id && (
              <Button
                className="rounded-md bg-[#2ecc71] px-3 py-2 text-xs font-medium text-white hover:bg-[#27ae60]"
                disabled={false}
                label="Add Offer"
                onClick={() => setDisplayCustomOffer(MESSAGE_STATUS.LOADING)}
              />
            )}
            
            <button
              type="submit"
              className="flex h-10 w-10 items-center justify-center rounded-full bg-[#2ecc71] text-white hover:bg-[#27ae60]"
              disabled={!message && !selectedFile}
            >
              <FaPaperPlane />
            </button>
          </form>
        )}
      </div>
    </div>
  );
};

export default ChatWindow;