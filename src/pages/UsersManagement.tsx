import { useUsers, useUpdateUserRole } from '@/hooks/useData';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Role } from '@/types';
import { Users } from 'lucide-react';

const roleLabels: Record<Role, string> = {
  admin: 'Администратор', manager: 'Руководитель', pm: 'ПМ', team: 'Команда',
};

const roleConfig: Record<Role, { color: string; bg: string }> = {
  admin:   { color: 'text-red-700',    bg: 'bg-red-50 border border-red-200' },
  manager: { color: 'text-blue-700',   bg: 'bg-blue-50 border border-blue-200' },
  pm:      { color: 'text-violet-700', bg: 'bg-violet-50 border border-violet-200' },
  team:    { color: 'text-emerald-700',bg: 'bg-emerald-50 border border-emerald-200' },
};

const deptColors: Record<string, string> = {
  Development: 'bg-blue-50 text-blue-700 border border-blue-200',
  Design:      'bg-violet-50 text-violet-700 border border-violet-200',
  Marketing:   'bg-amber-50 text-amber-700 border border-amber-200',
  Analytics:   'bg-teal-50 text-teal-700 border border-teal-200',
  QA:          'bg-emerald-50 text-emerald-700 border border-emerald-200',
};

const AVATAR_COLORS = [
  'bg-blue-500', 'bg-violet-500', 'bg-emerald-500',
  'bg-amber-500', 'bg-rose-500', 'bg-cyan-500', 'bg-indigo-500',
];

export default function UsersManagement() {
  const { data: users = [] } = useUsers();
  const updateRole = useUpdateUserRole();

  return (
    <div>
      {/* Page header */}
      <div className="flex items-center gap-3 mb-7">
        <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
          <Users className="w-5 h-5 text-primary" />
        </div>
        <div>
          <h1 className="text-xl font-bold">Управление пользователями</h1>
          <p className="text-sm text-muted-foreground">{users.length} пользователей</p>
        </div>
      </div>

      {/* Users table */}
      <div className="bg-card rounded-xl border border-border/70 overflow-hidden shadow-sm">
        {/* Table header */}
        <div className="grid grid-cols-[2fr_2fr_1.5fr_1.5fr] gap-4 px-5 py-3 border-b border-border/60 bg-muted/30">
          <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Пользователь</span>
          <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Email</span>
          <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Отдел</span>
          <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Роль</span>
        </div>

        {/* Table rows */}
        <div className="divide-y divide-border/50">
          {users.map((user, idx) => {
            const cfg = roleConfig[user.role];
            const avatarColor = AVATAR_COLORS[idx % AVATAR_COLORS.length];
            const deptClass = deptColors[user.department] || 'bg-muted text-muted-foreground';
            return (
              <div key={user.id} className="grid grid-cols-[2fr_2fr_1.5fr_1.5fr] gap-4 px-5 py-3.5 items-center hover:bg-muted/20 transition-colors">
                {/* Name + avatar */}
                <div className="flex items-center gap-3 min-w-0">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center text-[11px] font-bold text-white flex-shrink-0 ${avatarColor}`}>
                    {user.name.split(' ').map(n => n[0]).join('')}
                  </div>
                  <span className="font-medium text-sm truncate">{user.name}</span>
                </div>
                {/* Email */}
                <span className="text-sm text-muted-foreground truncate">{user.email}</span>
                {/* Department */}
                <span className={`text-xs px-2 py-0.5 rounded-full font-medium w-fit ${deptClass}`}>
                  {user.department}
                </span>
                {/* Role selector */}
                <div>
                  <Select value={user.role} onValueChange={v => updateRole.mutate({ id: user.id, role: v as Role })}>
                    <SelectTrigger className={`w-[170px] h-8 text-xs font-semibold border rounded-lg ${cfg.bg} ${cfg.color}`}>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {Object.entries(roleLabels).map(([key, label]) => (
                        <SelectItem key={key} value={key}>{label}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
