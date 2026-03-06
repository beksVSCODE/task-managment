import { Task, TaskStatus } from '@/types';
import { tasks, notifications, generateId } from '@/data/mockDb';

const delay = (ms = 50) => new Promise(r => setTimeout(r, ms));

const statusLabels: Record<TaskStatus, string> = {
    new: 'Новые', in_progress: 'В работе', review: 'На проверке', done: 'Завершено',
};

export const taskService = {
    getAll: async (): Promise<Task[]> => {
        await delay();
        return [...tasks];
    },

    getByProject: async (projectId: string): Promise<Task[]> => {
        await delay();
        return tasks.filter(t => t.projectId === projectId);
    },

    getById: async (id: string): Promise<Task | undefined> => {
        await delay();
        return tasks.find(t => t.id === id);
    },

    create: async (taskData: Omit<Task, 'id' | 'createdAt' | 'auditLog'>): Promise<Task> => {
        await delay();
        const task: Task = {
            ...taskData,
            id: generateId(),
            createdAt: new Date().toISOString(),
            auditLog: [{ id: generateId(), taskId: '', userId: taskData.creatorId, action: 'created', timestamp: new Date().toISOString() }],
        };
        task.auditLog[0].taskId = task.id;
        tasks.push(task);

        taskData.assigneeIds.forEach(userId => {
            notifications.push({
                id: generateId(), userId, type: 'assigned',
                message: `Вам назначена задача: ${task.title}`,
                taskId: task.id, projectId: task.projectId, read: false,
                createdAt: new Date().toISOString(),
            });
        });
        return task;
    },

    update: async (id: string, updates: Partial<Task>, userId: string): Promise<Task> => {
        await delay();
        const idx = tasks.findIndex(t => t.id === id);
        if (idx === -1) throw new Error('Task not found');

        const old = tasks[idx];
        const updated = { ...old, ...updates };

        Object.keys(updates).forEach(key => {
            if (!['auditLog', 'comments', 'subtasks', 'attachments'].includes(key)) {
                updated.auditLog = [...updated.auditLog, {
                    id: generateId(), taskId: id, userId, action: 'updated', field: key,
                    oldValue: String((old as unknown as Record<string, unknown>)[key]),
                    newValue: String((updates as unknown as Record<string, unknown>)[key]),
                    timestamp: new Date().toISOString(),
                }];
            }
        });

        if (updates.status && updates.status !== old.status) {
            old.assigneeIds.forEach(uid => {
                notifications.push({
                    id: generateId(), userId: uid, type: 'status_changed',
                    message: `Статус задачи "${old.title}" изменён на "${statusLabels[updates.status!]}"`,
                    taskId: id, projectId: old.projectId, read: false,
                    createdAt: new Date().toISOString(),
                });
            });
            if (updates.status === 'done') updated.completedAt = new Date().toISOString();
        }

        if (updates.subtasks) {
            updated.subtasks = updates.subtasks;
        }

        tasks[idx] = updated;
        return updated;
    },

    delete: async (id: string): Promise<void> => {
        await delay();
        const idx = tasks.findIndex(t => t.id === id);
        if (idx !== -1) tasks.splice(idx, 1);
    },

    addComment: async (taskId: string, authorId: string, text: string): Promise<Task> => {
        await delay();
        const task = tasks.find(t => t.id === taskId);
        if (!task) throw new Error('Task not found');

        task.comments = [...task.comments, {
            id: generateId(), taskId, authorId, text,
            createdAt: new Date().toISOString(), attachments: [],
        }];

        [...new Set([...task.watcherIds, ...task.assigneeIds])].filter(uid => uid !== authorId).forEach(uid => {
            notifications.push({
                id: generateId(), userId: uid, type: 'comment',
                message: `Новый комментарий к задаче "${task.title}"`,
                taskId, projectId: task.projectId, read: false,
                createdAt: new Date().toISOString(),
            });
        });
        return { ...task };
    },
};
