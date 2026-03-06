import { useState } from 'react';
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { Checkbox } from '@/components/ui/checkbox';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Task, User, TaskStatus, Project } from '@/types';
import { useUpdateTask, useDeleteTask, useAddComment, useUsers } from '@/hooks/useData';
import { usePermissions } from '@/hooks/usePermissions';
import { useAuth } from '@/contexts/AuthContext';
import { format, formatDistanceToNow } from 'date-fns';
import { ru } from 'date-fns/locale';
import { Trash2, MessageSquare, Clock, History, CheckSquare, AlertCircle, Send } from 'lucide-react';

interface Props {
  task: Task | null;
  project?: Project;
  open: boolean;
  onClose: () => void;
}

const statusLabels: Record<TaskStatus, string> = { new: 'Новые', in_progress: 'В работе', review: 'На проверке', done: 'Завершено' };
const priorityLabels: Record<string, string> = { low: 'Низкий', medium: 'Средний', high: 'Высокий' };
const priorityStyles: Record<string, string> = {
  low:    'bg-emerald-50 text-emerald-700 border border-emerald-200',
  medium: 'bg-amber-50 text-amber-700 border border-amber-200',
  high:   'bg-red-50 text-red-700 border border-red-200',
};

export function TaskDetailPanel({ task, project, open, onClose }: Props) {
  const [commentText, setCommentText] = useState('');
  const [showAuditLog, setShowAuditLog] = useState(false);
  const [showMentions, setShowMentions] = useState(false);
  const [mentionFilter, setMentionFilter] = useState('');

  const { currentUser } = useAuth();
  const { data: users = [] } = useUsers();
  const updateTask = useUpdateTask();
  const deleteTask = useDeleteTask();
  const addComment = useAddComment();
  const permissions = usePermissions();

  if (!task) return null;

  const canEdit = permissions.canEditTask(task, project);
  const canChangeStatus = permissions.canChangeStatus(task);
  const canDelete = permissions.canDeleteTask(task);
  const isOverdue = task.status !== 'done' && new Date(task.dueDate) < new Date();
  const assignees = task.assigneeIds.map(id => users.find(u => u.id === id)).filter(Boolean) as User[];

  const handleStatusChange = (status: TaskStatus) => {
    updateTask.mutate({ id: task.id, updates: { status } });
  };

  const handleDelete = () => {
    if (confirm('Удалить задачу?')) {
      deleteTask.mutate(task.id);
      onClose();
    }
  };

  const handleAddComment = () => {
    if (!commentText.trim()) return;
    addComment.mutate({ taskId: task.id, authorId: currentUser.id, text: commentText });
    setCommentText('');
    setShowMentions(false);
  };

  const handleSubtaskToggle = (subtaskId: string) => {
    if (!canEdit) return;
    const updatedSubtasks = task.subtasks.map(st =>
      st.id === subtaskId ? { ...st, status: st.status === 'done' ? 'new' as const : 'done' as const } : st
    );
    const allDone = updatedSubtasks.every(st => st.status === 'done') && updatedSubtasks.length > 0;
    updateTask.mutate({
      id: task.id,
      updates: { subtasks: updatedSubtasks, ...(allDone ? { status: 'done' as const } : {}) },
    });
  };

  const handleCommentInput = (value: string) => {
    setCommentText(value);
    const lastAt = value.lastIndexOf('@');
    if (lastAt !== -1) {
      const afterAt = value.slice(lastAt + 1);
      if (!afterAt.includes(' ')) {
        setShowMentions(true);
        setMentionFilter(afterAt);
        return;
      }
    }
    setShowMentions(false);
  };

  const insertMention = (user: User) => {
    const lastAt = commentText.lastIndexOf('@');
    setCommentText(commentText.slice(0, lastAt) + `@${user.name} `);
    setShowMentions(false);
  };

  const filteredMentionUsers = users.filter(u =>
    u.name.toLowerCase().includes(mentionFilter.toLowerCase())
  );

  return (
    <Sheet open={open} onOpenChange={() => onClose()}>
      <SheetContent className="w-[580px] sm:max-w-[580px] p-0 flex flex-col gap-0">
        {/* Header */}
        <div className="px-6 pt-6 pb-4 border-b border-border/60 flex-shrink-0">
          <div className="flex items-start justify-between gap-3">
            <div className="flex-1 min-w-0">
              <SheetTitle className="text-lg font-bold leading-snug">{task.title}</SheetTitle>
              <div className="flex items-center gap-2 mt-2.5 flex-wrap">
                {canChangeStatus ? (
                  <Select value={task.status} onValueChange={(v) => handleStatusChange(v as TaskStatus)}>
                    <SelectTrigger className="w-[150px] h-7 text-xs font-medium rounded-lg">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {Object.entries(statusLabels).map(([key, label]) => (
                        <SelectItem key={key} value={key}>{label}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                ) : (
                  <span className="text-xs px-2.5 py-1 rounded-full bg-muted font-medium">{statusLabels[task.status]}</span>
                )}
                <span className={`text-xs px-2.5 py-1 rounded-full font-semibold ${priorityStyles[task.priority]}`}>
                  {priorityLabels[task.priority]}
                </span>
                {isOverdue && (
                  <span className="flex items-center gap-1 text-xs px-2.5 py-1 rounded-full bg-red-50 text-red-600 font-semibold animate-pulse-overdue">
                    <AlertCircle className="w-3 h-3" /> Просрочено
                  </span>
                )}
              </div>
            </div>
            {canDelete && (
              <Button variant="ghost" size="icon" onClick={handleDelete} className="text-destructive hover:text-destructive hover:bg-destructive/10 flex-shrink-0 rounded-lg h-8 w-8">
                <Trash2 className="w-4 h-4" />
              </Button>
            )}
          </div>
        </div>

        <ScrollArea className="flex-1">
          <div className="px-6 py-4 space-y-5">
            {/* Description */}
            <div>
              <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">Описание</h4>
              <p className="text-sm text-foreground/80 whitespace-pre-wrap leading-relaxed">
                {task.description || <span className="text-muted-foreground italic">Нет описания</span>}
              </p>
            </div>

            <Separator />

            {/* Meta info grid */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">Исполнители</p>
                <div className="space-y-1.5">
                  {assignees.map((u, i) => (
                    <div key={u.id} className="flex items-center gap-2">
                      <div className={`w-6 h-6 rounded-full flex items-center justify-center text-[9px] font-bold text-white flex-shrink-0 ${['bg-blue-500','bg-violet-500','bg-emerald-500','bg-amber-500'][i % 4]}`}>
                        {u.name.split(' ').map(n => n[0]).join('')}
                      </div>
                      <span className="text-sm font-medium">{u.name}</span>
                    </div>
                  ))}
                  {assignees.length === 0 && <span className="text-sm text-muted-foreground">—</span>}
                </div>
              </div>
              <div>
                <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">Создатель</p>
                <span className="text-sm font-medium">{users.find(u => u.id === task.creatorId)?.name || '—'}</span>
              </div>
              <div>
                <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">Создана</p>
                <span className="text-sm">{format(new Date(task.createdAt), 'dd.MM.yyyy')}</span>
              </div>
              <div>
                <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">Срок</p>
                <span className={`text-sm font-medium ${isOverdue ? 'text-destructive' : ''}`}>
                  {format(new Date(task.dueDate), 'dd.MM.yyyy')}
                </span>
              </div>
              {task.completedAt && (
                <div>
                  <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">Завершена</p>
                  <span className="text-sm text-success font-medium">{format(new Date(task.completedAt), 'dd.MM.yyyy')}</span>
                </div>
              )}
            </div>

            {/* Tags */}
            {task.tags.length > 0 && (
              <div>
                <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">Теги</p>
                <div className="flex flex-wrap gap-1.5">
                  {task.tags.map(tag => (
                    <span key={tag} className="text-xs px-2.5 py-1 rounded-full bg-muted font-medium text-muted-foreground">
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            )}

            <Separator />

            {/* Subtasks */}
            <div>
              <div className="flex items-center justify-between mb-2.5">
                <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider flex items-center gap-1.5">
                  <CheckSquare className="w-3.5 h-3.5" />
                  Подзадачи
                </h4>
                <span className="text-xs font-semibold text-muted-foreground">
                  {task.subtasks.filter(s => s.status === 'done').length}/{task.subtasks.length}
                </span>
              </div>
              {task.subtasks.length > 0 && (
                <div className="h-1 bg-muted rounded-full mb-3 overflow-hidden">
                  <div
                    className="h-full bg-success rounded-full transition-all"
                    style={{ width: `${task.subtasks.length > 0 ? (task.subtasks.filter(s => s.status === 'done').length / task.subtasks.length) * 100 : 0}%` }}
                  />
                </div>
              )}
              {task.subtasks.length === 0 ? (
                <p className="text-sm text-muted-foreground">Нет подзадач</p>
              ) : (
                <div className="space-y-2">
                  {task.subtasks.map(st => (
                    <div key={st.id} className="flex items-center gap-2.5 p-2 rounded-lg hover:bg-muted/40 transition-colors">
                      <Checkbox
                        checked={st.status === 'done'}
                        onCheckedChange={() => handleSubtaskToggle(st.id)}
                        disabled={!canEdit}
                        className="rounded"
                      />
                      <span className={`text-sm leading-none ${st.status === 'done' ? 'line-through text-muted-foreground' : 'text-foreground'}`}>
                        {st.title}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <Separator />

            {/* Comments */}
            <div>
              <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider flex items-center gap-1.5 mb-3">
                <MessageSquare className="w-3.5 h-3.5" />
                Комментарии ({task.comments.length})
              </h4>

              <div className="relative mb-4">
                <Textarea
                  placeholder="Написать комментарий... (@ для упоминания)"
                  value={commentText}
                  onChange={e => handleCommentInput(e.target.value)}
                  className="pr-12 min-h-[70px] resize-none rounded-xl text-sm"
                />
                <Button
                  size="icon"
                  className="absolute bottom-2 right-2 h-7 w-7 rounded-lg"
                  onClick={handleAddComment}
                  disabled={!commentText.trim()}
                >
                  <Send className="w-3.5 h-3.5" />
                </Button>

                {showMentions && filteredMentionUsers.length > 0 && (
                  <div className="absolute bottom-full left-0 w-full bg-popover border rounded-xl shadow-lg mb-1 max-h-32 overflow-y-auto z-50">
                    {filteredMentionUsers.slice(0, 5).map(u => (
                      <div
                        key={u.id}
                        className="px-3 py-2 text-sm hover:bg-accent cursor-pointer transition-colors"
                        onClick={() => insertMention(u)}
                      >
                        {u.name}
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="space-y-3">
                {[...task.comments].reverse().map(comment => {
                  const author = users.find(u => u.id === comment.authorId);
                  return (
                    <div key={comment.id} className="flex gap-3">
                      <div className="w-7 h-7 rounded-full bg-primary/10 flex-shrink-0 flex items-center justify-center text-[9px] font-bold text-primary mt-0.5">
                        {author?.name.split(' ').map(n => n[0]).join('')}
                      </div>
                      <div className="flex-1 bg-muted/40 rounded-xl px-3 py-2.5">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="text-xs font-semibold">{author?.name}</span>
                          <span className="text-[11px] text-muted-foreground">
                            {formatDistanceToNow(new Date(comment.createdAt), { addSuffix: true, locale: ru })}
                          </span>
                        </div>
                        <p className="text-sm text-foreground/80 leading-relaxed">{comment.text}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <Separator />

            {/* Audit log */}
            <div className="pb-4">
              <button
                className="text-xs font-semibold text-muted-foreground uppercase tracking-wider flex items-center gap-1.5 hover:text-foreground transition-colors"
                onClick={() => setShowAuditLog(!showAuditLog)}
              >
                <History className="w-3.5 h-3.5" />
                История изменений ({task.auditLog.length})
              </button>
              {showAuditLog && (
                <div className="mt-3 space-y-2 pl-1">
                  {[...task.auditLog].reverse().map(event => {
                    const user = users.find(u => u.id === event.userId);
                    return (
                      <div key={event.id} className="text-xs text-muted-foreground flex items-start gap-2">
                        <Clock className="w-3 h-3 mt-0.5 flex-shrink-0 text-muted-foreground/50" />
                        <span>
                          <strong className="text-foreground/70">{user?.name}</strong> {event.action}
                          {event.field && ` поле "${event.field}"`}
                          {' · '}
                          {formatDistanceToNow(new Date(event.timestamp), { addSuffix: true, locale: ru })}
                        </span>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </ScrollArea>
      </SheetContent>
    </Sheet>
  );
}
