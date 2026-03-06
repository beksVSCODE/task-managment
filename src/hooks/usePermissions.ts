import { useAuth } from '@/contexts/AuthContext';
import { Task, Project } from '@/types';

export function usePermissions() {
  const { currentUser } = useAuth();
  const role = currentUser.role;

  return {
    canCreateTask: role !== 'team',

    canEditTask: (task: Task, project?: Project) => {
      if (role === 'admin') return true;
      if (role === 'manager' && task.creatorId === currentUser.id) return true;
      if (role === 'pm' && project?.pmId === currentUser.id) return true;
      return false;
    },

    canChangeStatus: (task: Task) => {
      if (role === 'admin' || role === 'manager' || role === 'pm') return true;
      return false;
    },

    canDeleteTask: (task: Task) => {
      return role === 'admin' || task.creatorId === currentUser.id;
    },

    canComment: true,

    canManageUsers: role === 'admin',

    canViewProject: (project: Project) => {
      if (role === 'admin') return true;
      if (role === 'manager' && project.department === currentUser.department) return true;
      if (project.pmId === currentUser.id) return true;
      if (project.teamMemberIds.includes(currentUser.id)) return true;
      return false;
    },

    canDragTask: role !== 'team',
  };
}
