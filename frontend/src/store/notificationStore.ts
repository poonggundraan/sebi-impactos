import { create } from 'zustand';
import { api } from '@/services/api';
import type { Notification } from '@/types';

interface NotificationState {
  notifications: Notification[];
  unreadCount: number;
  fetchNotifications: () => Promise<void>;
  markAsRead: (id: number) => Promise<void>;
  fetchUnreadCount: () => Promise<void>;
}

export const useNotificationStore = create<NotificationState>((set) => ({
  notifications: [],
  unreadCount: 0,

  fetchNotifications: async () => {
    try {
      const data = await api.notifications.list();
      set({ notifications: data });
    } catch {
      // silently fail
    }
  },

  markAsRead: async (id: number) => {
    try {
      await api.notifications.markRead(id);
      set((state) => ({
        notifications: state.notifications.map((n) =>
          n.id === id ? { ...n, is_read: true } : n
        ),
        unreadCount: Math.max(0, state.unreadCount - 1),
      }));
    } catch {
      // silently fail
    }
  },

  fetchUnreadCount: async () => {
    try {
      const data = await api.notifications.getUnreadCount();
      set({ unreadCount: data.count || 0 });
    } catch {
      // silently fail
    }
  },
}));
