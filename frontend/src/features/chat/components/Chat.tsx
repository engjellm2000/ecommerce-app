import { FC, ReactElement } from 'react';
import { useParams } from 'react-router-dom';
import ChatList from './chatlist/ChatList';
import ChatWindow from './chatwindow/ChatWindow';

const Chat: FC = (): ReactElement => {
  const { conversationId, username } = useParams<{ conversationId?: string; username?: string }>();

  return (
    <div className="flex h-[calc(100vh-80px)] w-full bg-gray-50">
      {/* Chat List Section */}
      <div className="hidden md:block w-full md:w-96 border-r border-emerald-100 bg-white">
        <ChatList />
      </div>

      {/* Chat Window Section */}
      <div className="flex-1 flex flex-col bg-white">
        {conversationId && username ? (
          <ChatWindow />
        ) : (
          <div className="flex h-full flex-col items-center justify-center bg-emerald-50 p-6 text-center">
            <div className="mb-6 rounded-full bg-emerald-100 p-4">
              <svg
                className="h-12 w-12 text-emerald-600"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
                aria-hidden="true"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="1.5"
                  d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z"
                />
              </svg>
            </div>
            <h3 className="text-xl font-semibold text-emerald-800">No Conversation Selected</h3>
            <p className="mt-2 text-sm text-emerald-600 max-w-xs">
              Choose a conversation from the list to start chatting.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Chat;