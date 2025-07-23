import { config } from '@gateway/config';
import { GatewayCache } from '@gateway/redis/gateway.cache';
import { IMessageDocument, IOrderDocument, IOrderNotifcation, winstonLogger } from '@engjellm2000/lib';
import { Server, Socket } from 'socket.io';
import { io, Socket as SocketClient } from 'socket.io-client';
import { Logger } from 'winston';

const log: Logger = winstonLogger(`${config.ELASTIC_SEARCH_URL}`, 'gatewaySocket', 'debug');

let chatSocketClient: SocketClient;
let orderSocketClient: SocketClient;

export class SocketIOAppHandler {
  private io: Server;
  private gatewayCache: GatewayCache;

  constructor(io: Server) {
    this.io = io;
    this.gatewayCache = new GatewayCache();
    this.chatSocketServiceIOConnections();
    this.orderSocketServiceIOConnections();
  }

  public listen(): void {
    this.io.on('connection', async (socket: Socket) => {
      socket.on('getLoggedInUsers', async () => {
        const users: string[] = await this.gatewayCache.getLoggedInUsersFromCache('loggedInUsers');
        this.io.emit('online', users);
      });

      socket.on('loggedInUsers', async (username: string) => {
        if (!this.isValid(username)) {
          log.error('loggedInUsers: Invalid username', { username });
          return;
        }

        socket.data.username = username.trim(); // store for later cleanup
        const updatedUsers: string[] = await this.gatewayCache.saveLoggedInUserToCache('loggedInUsers', socket.data.username);
        this.io.emit('online', updatedUsers);
      });

      socket.on('removeLoggedInUser', async (username: string) => {
        if (!this.isValid(username)) {
          log.error('removeLoggedInUser: Invalid username', { username });
          return;
        }

        const updatedUsers: string[] = await this.gatewayCache.removeLoggedInUserFromCache('loggedInUsers', username.trim());
        this.io.emit('online', updatedUsers);
      });

      socket.on('category', async (category: string, username: string) => {
        if (!this.isValid(category) || !this.isValid(username)) {
          log.error('category: Invalid data', { category, username });
          return;
        }

        await this.gatewayCache.saveUserSelectedCategory(`selectedCategories:${username.trim()}`, category.trim());
      });

      socket.on('disconnect', async () => {
        const username = socket.data.username;
        if (username) {
          await this.gatewayCache.removeLoggedInUserFromCache('loggedInUsers', username);
          const updatedUsers: string[] = await this.gatewayCache.getLoggedInUsersFromCache('loggedInUsers');
          this.io.emit('online', updatedUsers);
        }
      });
    });
  }

  private chatSocketServiceIOConnections(): void {
    chatSocketClient = io(`${config.MESSAGE_BASE_URL}`, {
      transports: ['websocket'],
      secure: true,
      reconnection: true,
      reconnectionAttempts: 5,
      reconnectionDelay: 2000,
      timeout: 5000
    });

    chatSocketClient.on('connect', () => {
      log.info('ChatService socket connected');
    });

    chatSocketClient.on('disconnect', (reason: SocketClient.DisconnectReason) => {
      log.warn('ChatSocket disconnected:', reason);
    });

    chatSocketClient.on('connect_error', (error: Error) => {
      log.error('ChatService socket connection error:', error.message);
    });

    chatSocketClient.on('message received', (data: IMessageDocument) => {
      this.io.emit('message received', data);
    });

    chatSocketClient.on('message updated', (data: IMessageDocument) => {
      this.io.emit('message updated', data);
    });
  }

  private orderSocketServiceIOConnections(): void {
    orderSocketClient = io(`${config.ORDER_BASE_URL}`, {
      transports: ['websocket'],
      secure: true,
      reconnection: true,
      reconnectionAttempts: 5,
      reconnectionDelay: 2000,
      timeout: 5000
    });

    orderSocketClient.on('connect', () => {
      log.info('OrderService socket connected');
    });

    orderSocketClient.on('disconnect', (reason: SocketClient.DisconnectReason) => {
      log.warn('OrderSocket disconnected:', reason);
    });

    orderSocketClient.on('connect_error', (error: Error) => {
      log.error('OrderService socket connection error:', error.message);
    });

    orderSocketClient.on('order notification', (order: IOrderDocument, notification: IOrderNotifcation) => {
      this.io.emit('order notification', order, notification);
    });
  }

  private isValid(value: string): boolean {
    return typeof value === 'string' && value.trim() !== '';
  }
}
