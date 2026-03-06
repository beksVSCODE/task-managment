export type Role = 'admin' | 'manager' | 'pm' | 'team';
export type TaskStatus = 'new' | 'in_progress' | 'review' | 'done';
export type Priority = 'low' | 'medium' | 'high';
export type Department = 'Development' | 'Design' | 'Marketing' | 'Analytics' | 'QA';

export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
  department: Department;
}

export interface Project {
  id: string;
  name: string;
  department: Department;
  description: string;
  pmId: string;
  teamMemberIds: string[];
}

export interface Subtask {
  id: string;
  title: string;
  assigneeId?: string;
  status: 'new' | 'done';
  dueDate?: string;
}

export interface Attachment {
  id: string;
  name: string;
  size: number;
  addedBy: string;
  addedAt: string;
}

export interface Comment {
  id: string;
  taskId: string;
  authorId: string;
  text: string;
  createdAt: string;
  attachments: Attachment[];
}

export interface AuditLogEvent {
  id: string;
  taskId: string;
  userId: string;
  action: string;
  field?: string;
  oldValue?: string;
  newValue?: string;
  timestamp: string;
}

export interface Task {
  id: string;
  projectId: string;
  title: string;
  description: string;
  status: TaskStatus;
  priority: Priority;
  creatorId: string;
  assigneeIds: string[];
  watcherIds: string[];
  startDate?: string;
  dueDate: string;
  createdAt: string;
  completedAt?: string;
  tags: string[];
  subtasks: Subtask[];
  comments: Comment[];
  attachments: Attachment[];
  auditLog: AuditLogEvent[];
}

export interface AppNotification {
  id: string;
  userId: string;
  type: 'assigned' | 'status_changed' | 'comment' | 'overdue';
  message: string;
  taskId?: string;
  projectId?: string;
  read: boolean;
  createdAt: string;
}
