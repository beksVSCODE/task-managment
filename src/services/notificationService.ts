import { AppNotification } from '@/types';
import { notifications } from '@/data/mockDb';

const delay = (ms = 50) => new Promise(r => setTimeout(r, ms));

export const notificationService = {
  getByUser: async (userId: string): Promise<AppNotification[]> => {
    await delay();
    return notifications
      .filter(n => n.userId === userId)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  },
  markRead: async (id: string): Promise<void> => {
    await delay();
    const n = notifications.find(n => n.id === id);
    if (n) n.read = true;
  },
  markAllRead: async (userId: string): Promise<void> => {
    await delay();
    notifications.forEach(n => { if (n.userId === userId) n.read = true; });
  },
};
