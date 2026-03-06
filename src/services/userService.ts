import { User, Role } from '@/types';
import { users } from '@/data/mockDb';

const delay = (ms = 50) => new Promise(r => setTimeout(r, ms));

export const userService = {
  getAll: async (): Promise<User[]> => {
    await delay();
    return [...users];
  },
  getById: async (id: string): Promise<User | undefined> => {
    await delay();
    return users.find(u => u.id === id);
  },
  updateRole: async (id: string, role: Role): Promise<User> => {
    await delay();
    const user = users.find(u => u.id === id);
    if (!user) throw new Error('User not found');
    user.role = role;
    return { ...user };
  },
};
