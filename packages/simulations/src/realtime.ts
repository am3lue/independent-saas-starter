type EventHandler = (data: unknown) => void;

interface Channel {
  name: string;
  events: Map<string, Set<EventHandler>>;
  members: Set<string>;
}

const channels: Map<string, Channel> = new Map();
const userSockets: Map<string, Set<string>> = new Map(); // userId -> socketIds

function getOrCreateChannel(name: string): Channel {
  if (!channels.has(name)) {
    channels.set(name, { name, events: new Map(), members: new Set() });
  }
  return channels.get(name)!;
}

function generateSocketId(): string {
  return `socket_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
}

export const realtimeSimulation = {
  // Server-side: simulate Pusher server
  server: {
    trigger(channelName: string, eventName: string, data: unknown): void {
      const channel = getOrCreateChannel(channelName);
      const handlers = channel.events.get(eventName);
      if (handlers) {
        for (const handler of handlers) {
          try {
            handler(data);
          } catch (e) {
            console.error(`[SIM] Realtime handler error:`, e);
          }
        }
      }
      console.log(`📡 [SIM] Event "${eventName}" on "${channelName}":`, data);
    },

    triggerToUser(userId: string, eventName: string, data: unknown): void {
      this.trigger(`private-user-${userId}`, eventName, data);
    },

    getChannelInfo(channelName: string): { occupied: boolean; memberCount: number } | null {
      const channel = channels.get(channelName);
      if (!channel) return null;
      return { occupied: channel.members.size > 0, memberCount: channel.members.size };
    },

    getChannels(): string[] {
      return Array.from(channels.keys());
    },
  },

  // Client-side: simulate Pusher client connection
  client: {
    connect(userId: string): { socketId: string; disconnect: () => void } {
      const socketId = generateSocketId();
      
      if (!userSockets.has(userId)) {
        userSockets.set(userId, new Set());
      }
      userSockets.get(userId)!.add(socketId);

      // Auto-join private user channel
      const channel = getOrCreateChannel(`private-user-${userId}`);
      channel.members.add(socketId);

      console.log(`🔌 [SIM] Client connected: ${socketId} (user: ${userId})`);

      return {
        socketId,
        disconnect: () => {
          userSockets.get(userId)?.delete(socketId);
          const channel = channels.get(`private-user-${userId}`);
          channel?.members.delete(socketId);
          console.log(`🔌 [SIM] Client disconnected: ${socketId}`);
        },
      };
    },

    subscribe(channelName: string, socketId: string): { 
      bind: (eventName: string, handler: EventHandler) => void;
      unbind: (eventName: string, handler: EventHandler) => void;
      unsubscribe: () => void;
    } {
      const channel = getOrCreateChannel(channelName);
      channel.members.add(socketId);

      return {
        bind: (eventName: string, handler: EventHandler) => {
          if (!channel.events.has(eventName)) {
            channel.events.set(eventName, new Set());
          }
          channel.events.get(eventName)!.add(handler);
        },
        unbind: (eventName: string, handler: EventHandler) => {
          channel.events.get(eventName)?.delete(handler);
        },
        unsubscribe: () => {
          channel.members.delete(socketId);
          // Clean up empty channels
          if (channel.members.size === 0 && channel.events.size === 0) {
            channels.delete(channelName);
          }
        },
      };
    },
  },

  // Helper for testing
  simulateMessage(conversationId: string, message: unknown): void {
    this.server.trigger(`conversation-${conversationId}`, 'new-message', message);
    this.server.trigger(`conversation-${conversationId}`, 'message-update', { type: 'new', message });
  },

  simulateNotification(userId: string, notification: unknown): void {
    this.server.triggerToUser(userId, 'notification', notification);
  },

  simulateTyping(conversationId: string, userId: string, isTyping: boolean): void {
    this.server.trigger(`conversation-${conversationId}`, 'typing', { userId, isTyping });
  },

  clear(): void {
    channels.clear();
    userSockets.clear();
  },
};

// Export types for consumers
export type { EventHandler, Channel };