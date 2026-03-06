import { Project } from '@/types';
import { projects } from '@/data/mockDb';

const delay = (ms = 50) => new Promise(r => setTimeout(r, ms));

export const projectService = {
  getAll: async (): Promise<Project[]> => {
    await delay();
    return [...projects];
  },
  getById: async (id: string): Promise<Project | undefined> => {
    await delay();
    return projects.find(p => p.id === id);
  },
};
