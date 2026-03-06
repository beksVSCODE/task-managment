import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { projectService } from '@/services/projectService';
import { taskService } from '@/services/taskService';
import { userService } from '@/services/userService';
import { notificationService } from '@/services/notificationService';
import { useAuth } from '@/contexts/AuthContext';
import { Task, Role } from '@/types';

export function useProjects() {
    return useQuery({ queryKey: ['projects'], queryFn: projectService.getAll });
}

export function useProject(id: string) {
    return useQuery({ queryKey: ['project', id], queryFn: () => projectService.getById(id) });
}

export function useTasks(projectId: string) {
    return useQuery({ queryKey: ['tasks', projectId], queryFn: () => taskService.getByProject(projectId) });
}

export function useAllTasks() {
    return useQuery({ queryKey: ['tasks', 'all'], queryFn: taskService.getAll });
}

export function useUsers() {
    return useQuery({ queryKey: ['users'], queryFn: userService.getAll });
}

export function useNotifications() {
    const { currentUser } = useAuth();
    return useQuery({
        queryKey: ['notifications', currentUser.id],
        queryFn: () => notificationService.getByUser(currentUser.id),
        refetchInterval: 5000,
    });
}

export function useCreateTask() {
    const qc = useQueryClient();
    return useMutation({
        mutationFn: (taskData: Omit<Task, 'id' | 'createdAt' | 'auditLog'>) => taskService.create(taskData),
        onSuccess: (task) => {
            qc.invalidateQueries({ queryKey: ['tasks', task.projectId] });
            qc.invalidateQueries({ queryKey: ['notifications'] });
        },
    });
}

export function useUpdateTask() {
    const qc = useQueryClient();
    const { currentUser } = useAuth();
    return useMutation({
        mutationFn: ({ id, updates }: { id: string; updates: Partial<Task> }) =>
            taskService.update(id, updates, currentUser.id),
        onSuccess: (task) => {
            qc.invalidateQueries({ queryKey: ['tasks', task.projectId] });
            qc.invalidateQueries({ queryKey: ['notifications'] });
        },
    });
}

export function useDeleteTask() {
    const qc = useQueryClient();
    return useMutation({
        mutationFn: taskService.delete,
        onSuccess: () => {
            qc.invalidateQueries({ queryKey: ['tasks'] });
        },
    });
}

export function useAddComment() {
    const qc = useQueryClient();
    return useMutation({
        mutationFn: ({ taskId, authorId, text }: { taskId: string; authorId: string; text: string }) =>
            taskService.addComment(taskId, authorId, text),
        onSuccess: (task) => {
            qc.invalidateQueries({ queryKey: ['tasks', task.projectId] });
            qc.invalidateQueries({ queryKey: ['notifications'] });
        },
    });
}

export function useUpdateUserRole() {
    const qc = useQueryClient();
    return useMutation({
        mutationFn: ({ id, role }: { id: string; role: Role }) => userService.updateRole(id, role),
        onSuccess: () => {
            qc.invalidateQueries({ queryKey: ['users'] });
        },
    });
}

export function useMarkNotificationRead() {
    const qc = useQueryClient();
    return useMutation({
        mutationFn: notificationService.markRead,
        onSuccess: () => {
            qc.invalidateQueries({ queryKey: ['notifications'] });
        },
    });
}

export function useMarkAllNotificationsRead() {
    const qc = useQueryClient();
    const { currentUser } = useAuth();
    return useMutation({
        mutationFn: () => notificationService.markAllRead(currentUser.id),
        onSuccess: () => {
            qc.invalidateQueries({ queryKey: ['notifications'] });
        },
    });
}
