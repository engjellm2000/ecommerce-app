import { IResponse } from 'src/shared/shared.interface';
import { api } from 'src/store/api';

import { IMessageDocument } from '../interfaces/chat.interface';

// Define the response type for getMessages with totalMessages
interface IGetMessagesResponse extends IResponse {
  messages: IMessageDocument[];
  totalMessages: number;
}

// Define types for the new endpoints
interface IMarkMessagesAsUnreadResponse extends IResponse {
  markedCount: number;
}

interface IDeleteChatMessagesResponse extends IResponse {
  deletedCount: number;
}

interface IReportUserRequest {
  reportedUserId: string;
  reportingUserId: string;
  reason: string;
  conversationId?: string;
}

export const chatApi = api.injectEndpoints({
  endpoints: (build) => ({
    getConversation: build.query<IResponse, { senderUsername: string; receiverUsername: string }>({
      query: ({ senderUsername, receiverUsername }) => `message/conversation/${senderUsername}/${receiverUsername}`,
      providesTags: ['Chat']
    }),
    getMessages: build.query<
      IGetMessagesResponse,
      { senderUsername: string; receiverUsername: string; skip: number; limit: number }
    >({
      query: ({ senderUsername, receiverUsername, skip, limit }) =>
        `message/${senderUsername}/${receiverUsername}?skip=${skip}&limit=${limit}`,
      providesTags: ['Chat']
    }),
    getConversationList: build.query<IResponse, string>({
      query: (username: string) => `message/conversations/${username}`,
      providesTags: ['Chat']
    }),
    getUserMessages: build.query<IResponse, string>({
      query: (conversationId: string) => `message/${conversationId}`,
      providesTags: ['Chat']
    }),
    saveChatMessage: build.mutation<IResponse, IMessageDocument>({
      query(body: IMessageDocument) {
        return {
          url: 'message',
          method: 'POST',
          body
        };
      },
      invalidatesTags: ['Chat']
    }),
    updateOffer: build.mutation<IResponse, { messageId: string; type: string }>({
      query({ messageId, type }) {
        return {
          url: 'message/offer',
          method: 'PUT',
          body: { messageId, type }
        };
      },
      invalidatesTags: ['Chat']
    }),
    markMessagesAsRead: build.mutation<IResponse, string>({
      query(messageId: string) {
        return {
          url: 'message/mark-as-read',
          method: 'PUT',
          body: { messageId }
        };
      },
      invalidatesTags: ['Chat']
    }),
    markMultipleMessagesAsRead: build.mutation<IResponse, { receiverUsername: string; senderUsername: string; messageId: string }>({
      query({ receiverUsername, senderUsername, messageId }) {
        return {
          url: 'message/mark-multiple-as-read',
          method: 'PUT',
          body: { receiverUsername, senderUsername, messageId }
        };
      },
      invalidatesTags: ['Chat']
    }),
    // New endpoint: Mark messages as unread
    markMessagesAsUnread: build.mutation<IMarkMessagesAsUnreadResponse, { messageIds: string[] }>({
      query({ messageIds }) {
        return {
          url: 'message/mark-as-unread',
          method: 'PUT',
          body: { messageIds }
        };
      },
      invalidatesTags: ['Chat']
    }),
    // New endpoint: Delete chat messages (clear chat)
    deleteChatMessages: build.mutation<IDeleteChatMessagesResponse, { conversationId: string }>({
      query({ conversationId }) {
        return {
          url: 'message/delete-chat',
          method: 'DELETE',
          body: { conversationId }
        };
      },
      invalidatesTags: ['Chat']
    }),
    // New endpoint: Report user
    reportUser: build.mutation<IResponse, IReportUserRequest>({
      query(body) {
        return {
          url: 'message/report-user',
          method: 'POST',
          body
        };
      },
      invalidatesTags: ['Chat']
    })
  })
});

export const {
  useGetConversationQuery,
  useGetMessagesQuery,
  useGetConversationListQuery,
  useGetUserMessagesQuery,
  useSaveChatMessageMutation,
  useUpdateOfferMutation,
  useMarkMessagesAsReadMutation,
  useMarkMultipleMessagesAsReadMutation,
  useMarkMessagesAsUnreadMutation,
  useDeleteChatMessagesMutation,
  useReportUserMutation,
  useLazyGetMessagesQuery
} = chatApi;