import { useUsers, useProjects, useAllTasks } from '@/hooks/useData';
import { usePermissions } from '@/hooks/usePermissions';
import { Building2 } from 'lucide-react';
import { Department } from '@/types';

const deptColors: Record<Department, { dot: string; badge: string }> = {
  Development: { dot: 'bg-blue-500',   badge: 'bg-blue-50 text-blue-700 border border-blue-200' },
  Design:      { dot: 'bg-violet-500', badge: 'bg-violet-50 text-violet-700 border border-violet-200' },
  Marketing:   { dot: 'bg-amber-500',  badge: 'bg-amber-50 text-amber-700 border border-amber-200' },
  Analytics:   { dot: 'bg-teal-500',   badge: 'bg-teal-50 text-teal-700 border border-teal-200' },
  QA:          { dot: 'bg-emerald-500',badge: 'bg-emerald-50 text-emerald-700 border border-emerald-200' },
};

const departments: Department[] = ['Development', 'Design', 'Marketing', 'Analytics', 'QA'];

export default function Departments() {
  const { data: users = [] }    = useUsers();
  const { data: projects = [] } = useProjects();
  const { data: allTasks = [] } = useAllTasks();
  const permissions             = usePermissions();

  const visibleProjects = projects.filter(p => permissions.canViewProject(p));

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
          <Building2 className="w-5 h-5 text-primary" />
        </div>
        <div>
          <h1 className="text-xl font-bold text-foreground">Отделы</h1>
          <p className="text-sm text-muted-foreground">{departments.length} отделов</p>
        </div>
      </div>

      {/* Departments grid */}
      <div className="grid grid-cols-2 gap-5">
        {departments.map(dept => {
          const colors       = deptColors[dept];
          const deptUsers    = users.filter(u => u.department === dept);
          const deptProjects = visibleProjects.filter(p => p.department === dept);
          const deptTasks    = allTasks.filter(t => deptProjects.some(p => p.id === t.projectId));
          const doneTasks    = deptTasks.filter(t => t.status === 'done').length;
          const progress     = deptTasks.length > 0 ? Math.round((doneTasks / deptTasks.length) * 100) : 0;

          return (
            <div key={dept} className="bg-card border border-border/70 rounded-xl shadow-sm p-5 space-y-4">
              {/* Dept header */}
              <div className="flex items-center gap-3">
                <div className={`w-3 h-3 rounded-full flex-shrink-0 ${colors.dot}`} />
                <h2 className="text-base font-semibold text-foreground">{dept}</h2>
              </div>

              {/* Stats row */}
              <div className="grid grid-cols-3 gap-3">
                <div className="text-center">
                  <p className="text-xl font-bold text-foreground">{deptUsers.length}</p>
                  <p className="text-xs text-muted-foreground">Участников</p>
                </div>
                <div className="text-center">
                  <p className="text-xl font-bold text-foreground">{deptProjects.length}</p>
                  <p className="text-xs text-muted-foreground">Проектов</p>
                </div>
                <div className="text-center">
                  <p className="text-xl font-bold text-foreground">{deptTasks.length}</p>
                  <p className="text-xs text-muted-foreground">Задач</p>
                </div>
              </div>

              {/* Progress bar */}
              {deptTasks.length > 0 && (
                <div className="space-y-1.5">
                  <div className="flex justify-between text-xs text-muted-foreground">
                    <span>Выполнено</span>
                    <span>{progress}%</span>
                  </div>
                  <div className="h-1.5 bg-muted rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full ${colors.dot}`}
                      style={{ width: `${progress}%` }}
                    />
                  </div>
                </div>
              )}

              {/* Users list */}
              <div className="flex items-center gap-1.5 flex-wrap">
                {deptUsers.map(u => (
                  <span key={u.id} className="text-xs text-muted-foreground bg-muted rounded-full px-2 py-0.5">
                    {u.name.split(' ')[0]}
                  </span>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
