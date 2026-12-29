import { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowUpDown,
  CalendarArrowUp,
  Check,
  CheckCheck,
  CheckCircle2,
  Columns3,
  Copy,
  Download,
  Flame,
  List,
  ListTodo,
  Pencil,
  Plus,
  RotateCcw,
  Search,
  Sparkles,
  Tag,
  Trash2,
  X,
} from 'lucide-react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { ConfirmDialog } from '../../components/ui/ConfirmDialog';
import { EmptyState } from '../../components/ui/EmptyState';
import { SelectInput, TextareaInput, TextInput } from '../../components/ui/Input';
import { useToast } from '../../components/ui/Toast';
import type { TaskPriority, TaskRecord, TaskStatus } from '../../types/database';
import { cn } from '../../utils/cn';
import { toISODateLocal } from '../../utils/date';
import { usePreferences } from '../preferences/PreferencesContext';
import type { LanguageCode } from '../preferences/types';
import {
  filterTasks,
  filterTasksByScope,
  sortTasks,
  type TaskScope,
  type TaskSortKey,
} from '../workspace/analytics';
import { WORKSPACE_LABELS } from '../workspace/labels';
import { instantiateRoutineTemplate, ROUTINE_TEMPLATES } from '../workspace/scoring';
import { useWorkspace } from '../workspace/WorkspaceContext';

const taskSchema = z
  .object({
    title: z.string().trim().min(2, 'Judul minimal 2 karakter / Minimum 2 characters.'),
    description: z.string().optional(),
    category_id: z.string().optional(),
    task_date: z.string().min(1, 'Tanggal wajib diisi / Date is required.'),
    start_time: z.string().optional(),
    end_time: z.string().optional(),
    priority: z.enum(['Low', 'Medium', 'High']),
    status: z.enum(['Pending', 'In Progress', 'Completed', 'Cancelled']),
  })
  .refine(
    (data) => {
      if (!data.start_time || !data.end_time) return true;
      return data.end_time > data.start_time;
    },
    {
      message: 'Jam selesai harus setelah jam mulai / End time must be after start time.',
      path: ['end_time'],
    }
  );

type TaskFormValues = z.infer<typeof taskSchema>;

const CATEGORY_COLORS = ['#3478F6', '#6366F1', '#0EA5E9', '#22A06B', '#E9A23B', '#E05252', '#718096'];

const PRIORITY_STYLE: Record<TaskPriority, { dot: string; text: string; stripe: string; bar: string }> = {
  High: {
    dot: 'bg-rutin-danger',
    text: 'text-rutin-danger',
    stripe: 'border-l-rutin-danger',
    bar: 'bg-rutin-danger',
  },
  Medium: {
    dot: 'bg-rutin-warning',
    text: 'text-rutin-warning',
    stripe: 'border-l-rutin-warning',
    bar: 'bg-rutin-warning',
  },
  Low: {
    dot: 'bg-rutin-muted',
    text: 'text-rutin-muted',
    stripe: 'border-l-rutin-border',
    bar: 'bg-rutin-border',
  },
};

const EXTRA_COPY: Record<
  LanguageCode,
  {
    templates: string;
    templatesTitle: string;
    applyToday: string;
    exportCsv: string;
    exportedCsvToast: string;
    clearCompleted: string;
    clearCompletedTitle: string;
    clearCompletedDesc: string;
    clearedCompletedToast: string;
    duplicate: string;
    duplicatedToast: string;
    resetFilters: string;
    noFilteredResults: string;
    noFilteredDesc: string;
    overdue: string;
    highPriority: string;
    summaryTotal: string;
    summaryDone: string;
    summaryOverdue: string;
    scopeAll: string;
    scopeToday: string;
    scopeUpcoming: string;
    scopeOverdue: string;
    scopeCompleted: string;
    sortLabel: string;
    sortDateAsc: string;
    sortDateDesc: string;
    sortPriorityDesc: string;
    sortTitleAsc: string;
    sortStatus: string;
    progressLabel: string;
    rescheduleOverdue: string;
    rescheduledToast: string;
    moveTomorrow: string;
    movedTomorrowToast: string;
    selectAll: string;
    selectedCount: string;
    bulkComplete: string;
    bulkMoveToday: string;
    bulkDelete: string;
    cyclePriority: string;
    templateAddedDesc: (n: number) => string;
  }
> = {
  id: {
    templates: 'Template',
    templatesTitle: 'Template Rutinitas Cepat',
    applyToday: 'Terapkan Hari Ini',
    exportCsv: 'Ekspor CSV',
    exportedCsvToast: 'File CSV aktivitas berhasil diunduh.',
    clearCompleted: 'Bersihkan Selesai',
    clearCompletedTitle: 'Hapus semua aktivitas selesai?',
    clearCompletedDesc: 'Seluruh aktivitas dengan status Completed akan dihapus.',
    clearedCompletedToast: 'aktivitas selesai berhasil dibersihkan.',
    duplicate: 'Duplikat',
    duplicatedToast: 'Aktivitas berhasil diduplikat.',
    resetFilters: 'Reset Filter',
    noFilteredResults: 'Tidak ada aktivitas yang cocok',
    noFilteredDesc: 'Coba ubah filter pencarian atau reset filter untuk melihat semua aktivitas.',
    overdue: 'Terlambat',
    highPriority: 'Prioritas Tinggi',
    summaryTotal: 'Total Tugas',
    summaryDone: 'Tuntas',
    summaryOverdue: 'Terlambat',
    scopeAll: 'Semua',
    scopeToday: 'Hari Ini',
    scopeUpcoming: 'Mendatang',
    scopeOverdue: 'Terlambat',
    scopeCompleted: 'Selesai',
    sortLabel: 'Urutkan',
    sortDateAsc: 'Tanggal Terdekat',
    sortDateDesc: 'Tanggal Terbaru',
    sortPriorityDesc: 'Prioritas Tertinggi',
    sortTitleAsc: 'Judul A–Z',
    sortStatus: 'Status',
    progressLabel: 'Progres keseluruhan',
    rescheduleOverdue: 'Pindah Terlambat ke Hari Ini',
    rescheduledToast: 'aktivitas dipindahkan ke hari ini.',
    moveTomorrow: 'Pindah ke Besok',
    movedTomorrowToast: 'Aktivitas dipindahkan ke besok.',
    selectAll: 'Pilih Semua',
    selectedCount: 'dipilih',
    bulkComplete: 'Tandai Selesai',
    bulkMoveToday: 'Ke Hari Ini',
    bulkDelete: 'Hapus Terpilih',
    cyclePriority: 'Ubah prioritas',
    templateAddedDesc: (n) => `${n} aktivitas ditambahkan untuk hari ini.`,
  },
  en: {
    templates: 'Templates',
    templatesTitle: 'One-Click Routine Templates',
    applyToday: 'Apply Today',
    exportCsv: 'Export CSV',
    exportedCsvToast: 'Activities CSV file downloaded.',
    clearCompleted: 'Clear Completed',
    clearCompletedTitle: 'Delete all completed tasks?',
    clearCompletedDesc: 'All tasks marked Completed will be removed.',
    clearedCompletedToast: 'completed tasks cleared.',
    duplicate: 'Duplicate',
    duplicatedToast: 'Activity duplicated.',
    resetFilters: 'Reset Filters',
    noFilteredResults: 'No matching activities',
    noFilteredDesc: 'Adjust your search/filters or reset them to view all activities.',
    overdue: 'Overdue',
    highPriority: 'High Priority',
    summaryTotal: 'Total Tasks',
    summaryDone: 'Completed',
    summaryOverdue: 'Overdue',
    scopeAll: 'All',
    scopeToday: 'Today',
    scopeUpcoming: 'Upcoming',
    scopeOverdue: 'Overdue',
    scopeCompleted: 'Done',
    sortLabel: 'Sort',
    sortDateAsc: 'Soonest First',
    sortDateDesc: 'Latest First',
    sortPriorityDesc: 'Highest Priority',
    sortTitleAsc: 'Title A–Z',
    sortStatus: 'Status',
    progressLabel: 'Overall progress',
    rescheduleOverdue: 'Move Overdue to Today',
    rescheduledToast: 'tasks moved to today.',
    moveTomorrow: 'Move to Tomorrow',
    movedTomorrowToast: 'Task moved to tomorrow.',
    selectAll: 'Select All',
    selectedCount: 'selected',
    bulkComplete: 'Mark Done',
    bulkMoveToday: 'Move Today',
    bulkDelete: 'Delete Selected',
    cyclePriority: 'Cycle priority',
    templateAddedDesc: (n) => `${n} activities added for today.`,
  },
  ms: {
    templates: 'Templat',
    templatesTitle: 'Templat Rutin Pantas',
    applyToday: 'Guna Hari Ini',
    exportCsv: 'Eksport CSV',
    exportedCsvToast: 'Fail CSV aktiviti berjaya dimuat turun.',
    clearCompleted: 'Buang Selesai',
    clearCompletedTitle: 'Padam semua aktiviti selesai?',
    clearCompletedDesc: 'Semua aktiviti berstatus Completed akan dipadam.',
    clearedCompletedToast: 'aktiviti selesai dibersihkan.',
    duplicate: 'Salin',
    duplicatedToast: 'Aktiviti berjaya disalin.',
    resetFilters: 'Set Semula',
    noFilteredResults: 'Tiada aktiviti sepadan',
    noFilteredDesc: 'Ubah carian atau tapis untuk melihat semua aktiviti.',
    overdue: 'Lewat',
    highPriority: 'Keutamaan Tinggi',
    summaryTotal: 'Jumlah Tugas',
    summaryDone: 'Siap',
    summaryOverdue: 'Lewat',
    scopeAll: 'Semua',
    scopeToday: 'Hari Ini',
    scopeUpcoming: 'Akan Datang',
    scopeOverdue: 'Lewat',
    scopeCompleted: 'Selesai',
    sortLabel: 'Susun',
    sortDateAsc: 'Tarikh Terdekat',
    sortDateDesc: 'Tarikh Terbaharu',
    sortPriorityDesc: 'Keutamaan Tertinggi',
    sortTitleAsc: 'Tajuk A–Z',
    sortStatus: 'Status',
    progressLabel: 'Kemajuan keseluruhan',
    rescheduleOverdue: 'Pindah Lewat ke Hari Ini',
    rescheduledToast: 'aktiviti dipindahkan ke hari ini.',
    moveTomorrow: 'Pindah ke Esok',
    movedTomorrowToast: 'Aktiviti dipindahkan ke esok.',
    selectAll: 'Pilih Semua',
    selectedCount: 'dipilih',
    bulkComplete: 'Tandakan Siap',
    bulkMoveToday: 'Ke Hari Ini',
    bulkDelete: 'Padam Pilihan',
    cyclePriority: 'Tukar keutamaan',
    templateAddedDesc: (n) => `${n} aktiviti ditambah untuk hari ini.`,
  },
  zh: {
    templates: '模板',
    templatesTitle: '一键应用日常模板',
    applyToday: '添加到今天',
    exportCsv: '导出 CSV',
    exportedCsvToast: '已下载活动 CSV 文件。',
    clearCompleted: '清除已完成',
    clearCompletedTitle: '删除所有已完成活动？',
    clearCompletedDesc: '所有状态为 Completed 的活动将被移除。',
    clearedCompletedToast: '项已完成活动已清除。',
    duplicate: '复制',
    duplicatedToast: '活动已复制。',
    resetFilters: '重置筛选',
    noFilteredResults: '没有匹配的活动',
    noFilteredDesc: '调整搜索或筛选条件，或重置筛选以查看全部活动。',
    overdue: '已逾期',
    highPriority: '高优先级',
    summaryTotal: '总任务',
    summaryDone: '已完成',
    summaryOverdue: '已逾期',
    scopeAll: '全部',
    scopeToday: '今天',
    scopeUpcoming: '即将到来',
    scopeOverdue: '已逾期',
    scopeCompleted: '已完成',
    sortLabel: '排序',
    sortDateAsc: '日期从近到远',
    sortDateDesc: '日期从远到近',
    sortPriorityDesc: '优先级最高',
    sortTitleAsc: '标题 A–Z',
    sortStatus: '按状态',
    progressLabel: '整体进度',
    rescheduleOverdue: '逾期任务移至今天',
    rescheduledToast: '项任务已移至今天。',
    moveTomorrow: '移至明天',
    movedTomorrowToast: '任务已移至明天。',
    selectAll: '全选',
    selectedCount: '已选',
    bulkComplete: '批量完成',
    bulkMoveToday: '移至今天',
    bulkDelete: '删除所选',
    cyclePriority: '切换优先级',
    templateAddedDesc: (n) => `已为今天添加 ${n} 项活动。`,
  },
  ja: {
    templates: 'テンプレート',
    templatesTitle: 'ワンクリック定型テンプレート',
    applyToday: '今日に適用',
    exportCsv: 'CSV 出力',
    exportedCsvToast: '活動 CSV をダウンロードしました。',
    clearCompleted: '完了を削除',
    clearCompletedTitle: '完了済みの活動をすべて削除しますか？',
    clearCompletedDesc: 'Completed 状態の活動がすべて削除されます。',
    clearedCompletedToast: '件の完了活動を削除しました。',
    duplicate: '複製',
    duplicatedToast: '活動を複製しました。',
    resetFilters: 'リセット',
    noFilteredResults: '一致する活動がありません',
    noFilteredDesc: '検索やフィルター条件を変更してください。',
    overdue: '期限切れ',
    highPriority: '高優先度',
    summaryTotal: '総タスク',
    summaryDone: '完了',
    summaryOverdue: '期限切れ',
    scopeAll: 'すべて',
    scopeToday: '今日',
    scopeUpcoming: '今後',
    scopeOverdue: '期限切れ',
    scopeCompleted: '完了',
    sortLabel: '並び替え',
    sortDateAsc: '近い順',
    sortDateDesc: '新しい順',
    sortPriorityDesc: '優先度順',
    sortTitleAsc: 'タイトル A–Z',
    sortStatus: 'ステータス',
    progressLabel: '全体の進捗',
    rescheduleOverdue: '期限切れを今日に移動',
    rescheduledToast: '件を今日に移動しました。',
    moveTomorrow: '明日に移動',
    movedTomorrowToast: '活動を明日に移動しました。',
    selectAll: 'すべて選択',
    selectedCount: '件選択',
    bulkComplete: '完了にする',
    bulkMoveToday: '今日に移動',
    bulkDelete: '選択を削除',
    cyclePriority: '優先度を切替',
    templateAddedDesc: (n) => `今日用に ${n} 件の活動を追加しました。`,
  },
  ko: {
    templates: '템플릿',
    templatesTitle: '원클릭 루틴 템플릿',
    applyToday: '오늘 적용',
    exportCsv: 'CSV 내보내기',
    exportedCsvToast: '활동 CSV 파일이 다운로드되었습니다.',
    clearCompleted: '완료 삭제',
    clearCompletedTitle: '완료된 활동을 모두 삭제할까요?',
    clearCompletedDesc: 'Completed 상태인 모든 활동이 삭제됩니다.',
    clearedCompletedToast: '개의 완료된 활동이 삭제되었습니다.',
    duplicate: '복제',
    duplicatedToast: '활동이 복제되었습니다.',
    resetFilters: '필터 초기화',
    noFilteredResults: '일치하는 활동이 없습니다',
    noFilteredDesc: '검색어나 필터를 조정하거나 초기화하세요.',
    overdue: '지연됨',
    highPriority: '높은 우선순위',
    summaryTotal: '전체 작업',
    summaryDone: '완료',
    summaryOverdue: '지연됨',
    scopeAll: '전체',
    scopeToday: '오늘',
    scopeUpcoming: '예정',
    scopeOverdue: '지연됨',
    scopeCompleted: '완료',
    sortLabel: '정렬',
    sortDateAsc: '가까운 날짜순',
    sortDateDesc: '최신 날짜순',
    sortPriorityDesc: '우선순위순',
    sortTitleAsc: '제목 A–Z',
    sortStatus: '상태순',
    progressLabel: '전체 진행률',
    rescheduleOverdue: '지연 항목 오늘로 이동',
    rescheduledToast: '개를 오늘로 이동했습니다.',
    moveTomorrow: '내일로 이동',
    movedTomorrowToast: '활동을 내일로 이동했습니다.',
    selectAll: '전체 선택',
    selectedCount: '개 선택됨',
    bulkComplete: '완료 처리',
    bulkMoveToday: '오늘로 이동',
    bulkDelete: '선택 삭제',
    cyclePriority: '우선순위 변경',
    templateAddedDesc: (n) => `오늘 일정에 ${n}개의 활동이 추가되었습니다.`,
  },
  es: {
    templates: 'Plantillas',
    templatesTitle: 'Plantillas rápidas de rutina',
    applyToday: 'Aplicar hoy',
    exportCsv: 'Exportar CSV',
    exportedCsvToast: 'Archivo CSV de actividades descargado.',
    clearCompleted: 'Limpiar completadas',
    clearCompletedTitle: '¿Eliminar tareas completadas?',
    clearCompletedDesc: 'Se eliminarán todas las tareas marcadas como Completed.',
    clearedCompletedToast: 'tareas completadas eliminadas.',
    duplicate: 'Duplicar',
    duplicatedToast: 'Actividad duplicada.',
    resetFilters: 'Restablecer',
    noFilteredResults: 'Sin actividades coincidentes',
    noFilteredDesc: 'Ajusta tu búsqueda o restablece los filtros.',
    overdue: 'Atrasada',
    highPriority: 'Alta prioridad',
    summaryTotal: 'Total tareas',
    summaryDone: 'Completadas',
    summaryOverdue: 'Atrasadas',
    scopeAll: 'Todas',
    scopeToday: 'Hoy',
    scopeUpcoming: 'Próximas',
    scopeOverdue: 'Atrasadas',
    scopeCompleted: 'Hechas',
    sortLabel: 'Ordenar',
    sortDateAsc: 'Más próximas',
    sortDateDesc: 'Más recientes',
    sortPriorityDesc: 'Mayor prioridad',
    sortTitleAsc: 'Título A–Z',
    sortStatus: 'Estado',
    progressLabel: 'Progreso general',
    rescheduleOverdue: 'Mover atrasadas a hoy',
    rescheduledToast: 'tareas movidas a hoy.',
    moveTomorrow: 'Mover a mañana',
    movedTomorrowToast: 'Actividad movida a mañana.',
    selectAll: 'Seleccionar todo',
    selectedCount: 'seleccionadas',
    bulkComplete: 'Completar',
    bulkMoveToday: 'A hoy',
    bulkDelete: 'Eliminar',
    cyclePriority: 'Cambiar prioridad',
    templateAddedDesc: (n) => `Se añadieron ${n} actividades para hoy.`,
  },
  fr: {
    templates: 'Modèles',
    templatesTitle: 'Modèles de routine rapides',
    applyToday: 'Appliquer aujourd’hui',
    exportCsv: 'Exporter CSV',
    exportedCsvToast: 'Fichier CSV des activités téléchargé.',
    clearCompleted: 'Vider terminées',
    clearCompletedTitle: 'Supprimer les tâches terminées ?',
    clearCompletedDesc: 'Toutes les tâches marquées Completed seront supprimées.',
    clearedCompletedToast: 'tâches terminées supprimées.',
    duplicate: 'Dupliquer',
    duplicatedToast: 'Activité dupliquée.',
    resetFilters: 'Réinitialiser',
    noFilteredResults: 'Aucune activité correspondante',
    noFilteredDesc: 'Ajustez vos filtres ou réinitialisez-les.',
    overdue: 'En retard',
    highPriority: 'Haute priorité',
    summaryTotal: 'Total tâches',
    summaryDone: 'Terminées',
    summaryOverdue: 'En retard',
    scopeAll: 'Toutes',
    scopeToday: 'Aujourd’hui',
    scopeUpcoming: 'À venir',
    scopeOverdue: 'En retard',
    scopeCompleted: 'Faites',
    sortLabel: 'Trier',
    sortDateAsc: 'Plus proches',
    sortDateDesc: 'Plus récentes',
    sortPriorityDesc: 'Plus prioritaires',
    sortTitleAsc: 'Titre A–Z',
    sortStatus: 'Statut',
    progressLabel: 'Progression globale',
    rescheduleOverdue: 'Reporter les retards à aujourd’hui',
    rescheduledToast: 'tâches reportées à aujourd’hui.',
    moveTomorrow: 'Reporter à demain',
    movedTomorrowToast: 'Activité reportée à demain.',
    selectAll: 'Tout sélectionner',
    selectedCount: 'sélectionnée(s)',
    bulkComplete: 'Terminer',
    bulkMoveToday: 'Aujourd’hui',
    bulkDelete: 'Supprimer',
    cyclePriority: 'Changer la priorité',
    templateAddedDesc: (n) => `${n} activités ajoutées pour aujourd’hui.`,
  },
};

export function TasksPage() {
  const { preferences, t } = usePreferences();
  const labels = WORKSPACE_LABELS[preferences.language];
  const ec = EXTRA_COPY[preferences.language];
  const {
    data,
    addTask,
    addTasksBulk,
    updateTask,
    deleteTask,
    toggleTaskComplete,
    setTaskStatus,
    rescheduleTasksToDate,
    addCategory,
    deleteCategory,
    exportCsv,
  } = useWorkspace();
  const { showToast } = useToast();

  const [viewMode, setViewMode] = useState<'list' | 'board'>('list');
  const [scope, setScope] = useState<TaskScope>('ALL');
  const [sortKey, setSortKey] = useState<TaskSortKey>('date_asc');
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<TaskStatus | 'ALL'>('ALL');
  const [priorityFilter, setPriorityFilter] = useState<TaskPriority | 'ALL'>('ALL');
  const [categoryFilter, setCategoryFilter] = useState<string>('ALL');
  const [selectedIds, setSelectedIds] = useState<Set<string>>(() => new Set());

  const [modalOpen, setModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<TaskRecord | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<TaskRecord | null>(null);
  const [confirmClearCompleted, setConfirmClearCompleted] = useState(false);

  const [catOpen, setCatOpen] = useState(false);
  const [tplOpen, setTplOpen] = useState(false);
  const [newCatName, setNewCatName] = useState('');
  const [newCatColor, setNewCatColor] = useState(CATEGORY_COLORS[0]);
  const todayIso = toISODateLocal(new Date());
  const tomorrowIso = useMemo(() => {
    const d = new Date();
    d.setDate(d.getDate() + 1);
    return toISODateLocal(d);
  }, []);

  // Close task modal smoothly with Escape key
  useEffect(() => {
    if (!modalOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setModalOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [modalOpen]);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<TaskFormValues>({
    resolver: zodResolver(taskSchema),
    defaultValues: {
      title: '',
      description: '',
      category_id: data.categories[0]?.id ?? '',
      task_date: todayIso,
      start_time: '',
      end_time: '',
      priority: preferences.defaultPriority,
      status: 'Pending',
    },
  });

  // Live scope counts
  const scopeCounts = useMemo(
    () => ({
      ALL: data.tasks.length,
      TODAY: filterTasksByScope(data.tasks, 'TODAY', todayIso).length,
      UPCOMING: filterTasksByScope(data.tasks, 'UPCOMING', todayIso).length,
      OVERDUE: filterTasksByScope(data.tasks, 'OVERDUE', todayIso).length,
      COMPLETED: filterTasksByScope(data.tasks, 'COMPLETED', todayIso).length,
    }),
    [data.tasks, todayIso]
  );

  const highPriorityOpenCount = useMemo(
    () =>
      data.tasks.filter(
        (task) =>
          task.priority === 'High' && task.status !== 'Completed' && task.status !== 'Cancelled'
      ).length,
    [data.tasks]
  );

  const completionPct =
    data.tasks.length > 0 ? Math.round((scopeCounts.COMPLETED / data.tasks.length) * 100) : 0;

  const filteredTasks = useMemo(() => {
    const scoped = filterTasksByScope(data.tasks, scope, todayIso);
    const filtered = filterTasks(scoped, {
      query: searchQuery,
      status: viewMode === 'board' ? 'ALL' : statusFilter,
      priority: priorityFilter,
      categoryId: categoryFilter,
    });
    return sortTasks(filtered, sortKey);
  }, [
    data.tasks,
    scope,
    todayIso,
    searchQuery,
    statusFilter,
    priorityFilter,
    categoryFilter,
    viewMode,
    sortKey,
  ]);

  const hasActiveFilters =
    Boolean(searchQuery.trim()) ||
    scope !== 'ALL' ||
    statusFilter !== 'ALL' ||
    priorityFilter !== 'ALL' ||
    categoryFilter !== 'ALL';

  const resetAllFilters = () => {
    setScope('ALL');
    setSearchQuery('');
    setStatusFilter('ALL');
    setPriorityFilter('ALL');
    setCategoryFilter('ALL');
  };

  const categoryMap = useMemo(() => {
    const map = new Map<string, { name: string; color: string }>();
    for (const c of data.categories) {
      map.set(c.id, { name: c.name, color: c.color ?? '#718096' });
    }
    return map;
  }, [data.categories]);

  const openCreateModal = () => {
    setEditingTask(null);
    reset({
      title: '',
      description: '',
      category_id: data.categories[0]?.id ?? '',
      task_date: todayIso,
      start_time: '',
      end_time: '',
      priority: preferences.defaultPriority,
      status: 'Pending',
    });
    setModalOpen(true);
  };

  const toggleSelectTask = (id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const allVisibleSelected =
    filteredTasks.length > 0 && filteredTasks.every((task) => selectedIds.has(task.id));

  const toggleSelectAllVisible = () => {
    if (allVisibleSelected) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(filteredTasks.map((t) => t.id)));
    }
  };

  const handleBulkComplete = () => {
    for (const id of selectedIds) {
      setTaskStatus(id, 'Completed');
    }
    setSelectedIds(new Set());
    showToast({ tone: 'success', title: ec.bulkComplete });
  };

  const handleBulkMoveToday = () => {
    rescheduleTasksToDate(Array.from(selectedIds), todayIso);
    showToast({
      tone: 'success',
      title: ec.bulkMoveToday,
      description: `${selectedIds.size} ${ec.rescheduledToast}`,
    });
    setSelectedIds(new Set());
  };

  const handleBulkDelete = () => {
    for (const id of selectedIds) {
      deleteTask(id);
    }
    setSelectedIds(new Set());
    showToast({ tone: 'info', title: ec.bulkDelete });
  };

  const handleRescheduleOverdue = () => {
    const overdueIds = data.tasks
      .filter(
        (task) =>
          task.task_date < todayIso && task.status !== 'Completed' && task.status !== 'Cancelled'
      )
      .map((t) => t.id);
    if (overdueIds.length === 0) return;
    rescheduleTasksToDate(overdueIds, todayIso);
    showToast({
      tone: 'success',
      title: ec.rescheduleOverdue,
      description: `${overdueIds.length} ${ec.rescheduledToast}`,
    });
  };

  const handleMoveTomorrow = (task: TaskRecord) => {
    rescheduleTasksToDate([task.id], tomorrowIso);
    showToast({ tone: 'info', title: ec.moveTomorrow, description: ec.movedTomorrowToast });
  };

  const handleCyclePriority = (task: TaskRecord) => {
    const next: TaskPriority =
      task.priority === 'Low' ? 'Medium' : task.priority === 'Medium' ? 'High' : 'Low';
    updateTask(task.id, { priority: next });
  };

  const openEditModal = (task: TaskRecord) => {
    setEditingTask(task);
    reset({
      title: task.title,
      description: task.description ?? '',
      category_id: task.category_id ?? '',
      task_date: task.task_date,
      start_time: task.start_time ?? '',
      end_time: task.end_time ?? '',
      priority: task.priority,
      status: task.status,
    });
    setModalOpen(true);
  };

  const handleDuplicate = (task: TaskRecord) => {
    addTask({
      title: `${task.title} (Copy)`,
      description: task.description,
      category_id: task.category_id,
      task_date: task.task_date,
      start_time: task.start_time,
      end_time: task.end_time,
      priority: task.priority,
      status: 'Pending',
    });
    showToast({ tone: 'success', title: ec.duplicate, description: task.title });
  };

  const handleExportCsv = () => {
    const csv = exportCsv();
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `rutin-aktivitas-${todayIso}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    showToast({ tone: 'success', title: ec.exportCsv, description: ec.exportedCsvToast });
  };

  const handleClearCompleted = () => {
    const completed = data.tasks.filter((task) => task.status === 'Completed');
    for (const task of completed) {
      deleteTask(task.id);
    }
    setConfirmClearCompleted(false);
    showToast({
      tone: 'info',
      title: ec.clearCompleted,
      description: `${completed.length} ${ec.clearedCompletedToast}`,
    });
  };

  const onSubmit = (values: TaskFormValues) => {
    const payload = {
      title: values.title,
      description: values.description || null,
      category_id: values.category_id || null,
      task_date: values.task_date,
      start_time: values.start_time || null,
      end_time: values.end_time || null,
      priority: values.priority,
      status: values.status,
    };

    if (editingTask) {
      updateTask(editingTask.id, payload);
      showToast({ tone: 'success', title: labels.editTask, description: values.title });
    } else {
      addTask(payload);
      showToast({ tone: 'success', title: labels.addTask, description: values.title });
    }
    setModalOpen(false);
  };

  const handleAddCategory = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCatName.trim()) return;
    addCategory(newCatName, newCatColor);
    setNewCatName('');
  };

  const scopeTabs: Array<{ id: TaskScope; label: string; count: number; alert?: boolean }> = [
    { id: 'ALL', label: ec.scopeAll, count: scopeCounts.ALL },
    { id: 'TODAY', label: ec.scopeToday, count: scopeCounts.TODAY },
    { id: 'UPCOMING', label: ec.scopeUpcoming, count: scopeCounts.UPCOMING },
    {
      id: 'OVERDUE',
      label: ec.scopeOverdue,
      count: scopeCounts.OVERDUE,
      alert: scopeCounts.OVERDUE > 0,
    },
    { id: 'COMPLETED', label: ec.scopeCompleted, count: scopeCounts.COMPLETED },
  ];

  const boardColumns: Array<{ status: TaskStatus; label: string; accent: string }> = [
    { status: 'Pending', label: 'Pending', accent: 'bg-rutin-warning' },
    { status: 'In Progress', label: 'In Progress', accent: 'bg-rutin-primary' },
    { status: 'Completed', label: 'Completed', accent: 'bg-rutin-success' },
  ];

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="min-w-0">
          <h1 className="text-2xl font-bold tracking-tight text-rutin-text">{t.tasks.title}</h1>
          <p className="mt-1 text-sm text-rutin-muted max-w-md">{t.tasks.subtitle}</p>
        </div>
        <div className="flex flex-wrap lg:flex-nowrap items-center gap-2 shrink-0">
          {data.tasks.length > 0 ? (
            <Button variant="outline" size="sm" onClick={handleExportCsv} className="whitespace-nowrap">
              <Download className="h-4 w-4" aria-hidden="true" />
              <span>{ec.exportCsv}</span>
            </Button>
          ) : null}
          <Button variant="outline" size="sm" onClick={() => setTplOpen((prev) => !prev)} className="whitespace-nowrap">
            <Sparkles className="h-4 w-4" aria-hidden="true" />
            <span>{ec.templates}</span>
          </Button>
          <Button variant="outline" size="sm" onClick={() => setCatOpen((prev) => !prev)} className="whitespace-nowrap">
            <Tag className="h-4 w-4" aria-hidden="true" />
            <span>{labels.manageCategories}</span>
          </Button>
          <Button variant="primary" size="sm" onClick={openCreateModal} className="whitespace-nowrap">
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>{labels.addTask}</span>
          </Button>
        </div>
      </div>

      {/* Live Progress & Summary Strip (shown when tasks exist) */}
      {data.tasks.length > 0 ? (
        <Card className="p-4 sm:p-5">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 items-center">
            <div className="flex items-center gap-3">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-rutin-primary-soft text-rutin-primary">
                <ListTodo className="h-4 w-4" aria-hidden="true" />
              </span>
              <div>
                <p className="text-[11px] font-medium text-rutin-muted">{ec.summaryTotal}</p>
                <p className="text-lg font-bold text-rutin-text tabular-nums leading-tight">
                  {data.tasks.length}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-rutin-success-soft text-rutin-success">
                <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
              </span>
              <div>
                <p className="text-[11px] font-medium text-rutin-muted">{ec.summaryDone}</p>
                <p className="text-lg font-bold text-rutin-text tabular-nums leading-tight">
                  {scopeCounts.COMPLETED}{' '}
                  <span className="text-xs font-medium text-rutin-muted">({completionPct}%)</span>
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-rutin-danger-soft text-rutin-danger">
                <AlertCircle className="h-4 w-4" aria-hidden="true" />
              </span>
              <div>
                <p className="text-[11px] font-medium text-rutin-muted">{ec.summaryOverdue}</p>
                <p className="text-lg font-bold text-rutin-text tabular-nums leading-tight">
                  {scopeCounts.OVERDUE}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-rutin-warning-soft text-rutin-warning">
                <Flame className="h-4 w-4" aria-hidden="true" />
              </span>
              <div>
                <p className="text-[11px] font-medium text-rutin-muted">{ec.highPriority}</p>
                <p className="text-lg font-bold text-rutin-text tabular-nums leading-tight">
                  {highPriorityOpenCount}
                </p>
              </div>
            </div>
          </div>
          <div className="mt-4 flex items-center gap-3">
            <span className="text-[11px] font-medium text-rutin-muted shrink-0">
              {ec.progressLabel}
            </span>
            <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-rutin-surface-subtle">
              <div
                className="h-full rounded-full bg-rutin-success transition-all duration-300"
                style={{ width: `${completionPct}%` }}
              />
            </div>
            <span className="text-xs font-semibold text-rutin-text tabular-nums shrink-0">
              {completionPct}%
            </span>
          </div>
        </Card>
      ) : null}

      {/* One-Click Routine Templates Panel */}
      {tplOpen ? (
        <Card>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-semibold text-rutin-text">{ec.templatesTitle}</h2>
            <Button variant="icon" aria-label={labels.cancel} onClick={() => setTplOpen(false)}>
              <X className="h-4 w-4" aria-hidden="true" />
            </Button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {ROUTINE_TEMPLATES.map((tpl) => (
              <div
                key={tpl.id}
                className="flex flex-col justify-between gap-3 rounded-xl border border-rutin-border bg-rutin-bg p-4"
              >
                <div>
                  <p className="text-sm font-semibold text-rutin-text">
                    {tpl.label[preferences.language]}
                  </p>
                  <p className="mt-1 text-xs text-rutin-muted leading-relaxed">
                    {tpl.description[preferences.language]}
                  </p>
                </div>
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => {
                    const items = instantiateRoutineTemplate(tpl, todayIso, data.categories);
                    addTasksBulk(items);
                    setTplOpen(false);
                    showToast({
                      tone: 'success',
                      title: tpl.label[preferences.language],
                      description: ec.templateAddedDesc(items.length),
                    });
                  }}
                >
                  <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{ec.applyToday}</span>
                </Button>
              </div>
            ))}
          </div>
        </Card>
      ) : null}

      {/* Category Manager Panel */}
      {catOpen ? (
        <Card>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-semibold text-rutin-text">{labels.manageCategories}</h2>
            <Button variant="icon" aria-label={labels.cancel} onClick={() => setCatOpen(false)}>
              <X className="h-4 w-4" aria-hidden="true" />
            </Button>
          </div>

          <form onSubmit={handleAddCategory} className="flex flex-wrap items-center gap-2 mb-4">
            <input
              type="text"
              value={newCatName}
              onChange={(e) => setNewCatName(e.target.value)}
              placeholder={labels.newCategoryPlaceholder}
              className="flex-1 min-w-[180px] rounded-lg border border-rutin-border bg-rutin-surface px-3 py-2 text-sm text-rutin-text focus:border-rutin-primary focus:outline-none"
            />
            <div className="flex items-center gap-1.5">
              {CATEGORY_COLORS.map((color) => (
                <button
                  key={color}
                  type="button"
                  aria-label={`Color ${color}`}
                  onClick={() => setNewCatColor(color)}
                  className={cn(
                    'h-7 w-7 rounded-full border-2 cursor-pointer transition-transform',
                    newCatColor === color ? 'border-rutin-text scale-110' : 'border-transparent'
                  )}
                  style={{ backgroundColor: color }}
                />
              ))}
            </div>
            <Button type="submit" variant="secondary" size="sm" disabled={!newCatName.trim()}>
              {labels.addCategory}
            </Button>
          </form>

          <div className="flex flex-wrap gap-2">
            {data.categories.map((cat) => (
              <span
                key={cat.id}
                className="inline-flex items-center gap-2 rounded-lg border border-rutin-border bg-rutin-surface-subtle px-3 py-1.5 text-xs font-medium text-rutin-text"
              >
                <span
                  className="h-2.5 w-2.5 rounded-full shrink-0"
                  style={{ backgroundColor: cat.color ?? '#718096' }}
                  aria-hidden="true"
                />
                <span>{cat.name}</span>
                <button
                  type="button"
                  aria-label={`${labels.delete} ${cat.name}`}
                  onClick={() => deleteCategory(cat.id)}
                  className="text-rutin-muted hover:text-rutin-danger cursor-pointer"
                >
                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </span>
            ))}
          </div>
        </Card>
      ) : null}

      {/* Scope Tabs + Bulk Actions */}
      {data.tasks.length > 0 ? (
        <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-1.5">
            {scopeTabs.map((tab) => {
              const active = scope === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setScope(tab.id)}
                  className={cn(
                    'inline-flex items-center gap-1.5 rounded-lg border px-2.5 sm:px-3 py-1.5 text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer',
                    active
                      ? 'border-rutin-primary bg-rutin-primary-soft text-rutin-primary'
                      : 'border-rutin-border bg-rutin-surface text-rutin-muted hover:bg-rutin-hover hover:text-rutin-text'
                  )}
                >
                  <span>{tab.label}</span>
                  <span
                    className={cn(
                      'tabular-nums text-[11px]',
                      tab.alert && !active ? 'text-rutin-danger' : 'opacity-75'
                    )}
                  >
                    {tab.count}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto shrink-0">
            {scopeCounts.OVERDUE > 0 ? (
              <Button
                variant="secondary"
                size="sm"
                onClick={handleRescheduleOverdue}
                className="whitespace-nowrap"
              >
                <CalendarArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{ec.rescheduleOverdue}</span>
              </Button>
            ) : null}
            {scopeCounts.COMPLETED > 0 ? (
              <Button
                variant="outline"
                size="sm"
                onClick={() => setConfirmClearCompleted(true)}
                className="whitespace-nowrap text-rutin-muted hover:text-rutin-danger"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{ec.clearCompleted}</span>
              </Button>
            ) : null}
          </div>
        </div>
      ) : null}

      {/* Bulk Multi-Select Toolbar (List View) */}
      {viewMode === 'list' && selectedIds.size > 0 ? (
        <div className="flex flex-wrap items-center justify-between gap-2.5 rounded-xl border border-rutin-primary/40 bg-rutin-primary-soft px-4 py-2.5">
          <div className="flex items-center gap-2 text-xs font-semibold text-rutin-primary">
            <span className="tabular-nums">
              {selectedIds.size} {ec.selectedCount}
            </span>
            <button
              type="button"
              onClick={() => setSelectedIds(new Set())}
              className="underline hover:opacity-80 cursor-pointer"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            <Button variant="primary" size="sm" onClick={handleBulkComplete}>
              <CheckCheck className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{ec.bulkComplete}</span>
            </Button>
            <Button variant="outline" size="sm" onClick={handleBulkMoveToday}>
              <CalendarArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{ec.bulkMoveToday}</span>
            </Button>
            <Button variant="danger" size="sm" onClick={handleBulkDelete}>
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{ec.bulkDelete}</span>
            </Button>
          </div>
        </div>
      ) : null}

      {/* Filters, Sort & View Switcher */}
      <Card className="p-3.5 sm:p-4">
        <div className="flex flex-col gap-3">
          {/* Top row: Search + View Switcher */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5">
            <div className="relative flex-1 sm:max-w-sm">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-rutin-muted"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={labels.searchTasks}
                className="w-full rounded-lg border border-rutin-border bg-rutin-bg py-2 pl-9 pr-3 text-sm text-rutin-text placeholder:text-rutin-muted focus:border-rutin-primary focus:bg-rutin-surface focus:outline-none"
              />
            </div>

            <div className="flex items-center gap-1 rounded-lg bg-rutin-surface-subtle p-1 self-start sm:self-auto shrink-0">
              <button
                type="button"
                onClick={() => setViewMode('list')}
                className={cn(
                  'inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer',
                  viewMode === 'list'
                    ? 'bg-rutin-surface text-rutin-primary shadow-sm'
                    : 'text-rutin-muted hover:text-rutin-text'
                )}
              >
                <List className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{labels.listView}</span>
              </button>
              <button
                type="button"
                onClick={() => setViewMode('board')}
                className={cn(
                  'inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer',
                  viewMode === 'board'
                    ? 'bg-rutin-surface text-rutin-primary shadow-sm'
                    : 'text-rutin-muted hover:text-rutin-text'
                )}
              >
                <Columns3 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{labels.boardView}</span>
              </button>
            </div>
          </div>

          {/* Bottom row: Filters & Sort in a balanced grid/row */}
          <div className="grid grid-cols-2 sm:flex sm:flex-wrap sm:items-center gap-2">
            {viewMode === 'list' ? (
              <select
                aria-label={labels.statusLabel}
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value as TaskStatus | 'ALL')}
                className="w-full sm:w-auto rounded-lg border border-rutin-border bg-rutin-surface px-3 py-1.5 text-xs sm:text-sm text-rutin-text focus:border-rutin-primary focus:outline-none"
              >
                <option value="ALL">
                  {labels.statusLabel}: {labels.all}
                </option>
                <option value="Pending">Pending</option>
                <option value="In Progress">In Progress</option>
                <option value="Completed">Completed</option>
                <option value="Cancelled">Cancelled</option>
              </select>
            ) : null}

            <select
              aria-label={labels.priorityLabel}
              value={priorityFilter}
              onChange={(e) => setPriorityFilter(e.target.value as TaskPriority | 'ALL')}
              className="w-full sm:w-auto rounded-lg border border-rutin-border bg-rutin-surface px-3 py-1.5 text-xs sm:text-sm text-rutin-text focus:border-rutin-primary focus:outline-none"
            >
              <option value="ALL">
                {labels.priorityLabel}: {labels.all}
              </option>
              <option value="High">High</option>
              <option value="Medium">Medium</option>
              <option value="Low">Low</option>
            </select>

            <select
              aria-label={labels.categoryLabel}
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="w-full sm:w-auto rounded-lg border border-rutin-border bg-rutin-surface px-3 py-1.5 text-xs sm:text-sm text-rutin-text focus:border-rutin-primary focus:outline-none"
            >
              <option value="ALL">
                {labels.categoryLabel}: {labels.all}
              </option>
              {data.categories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.name}
                </option>
              ))}
            </select>

            <div className="relative inline-flex items-center w-full sm:w-auto">
              <ArrowUpDown
                className="pointer-events-none absolute left-2.5 h-3.5 w-3.5 text-rutin-muted"
                aria-hidden="true"
              />
              <select
                aria-label={ec.sortLabel}
                value={sortKey}
                onChange={(e) => setSortKey(e.target.value as TaskSortKey)}
                className="w-full sm:w-auto rounded-lg border border-rutin-border bg-rutin-surface pl-8 pr-3 py-1.5 text-xs sm:text-sm text-rutin-text focus:border-rutin-primary focus:outline-none"
              >
                <option value="date_asc">{ec.sortDateAsc}</option>
                <option value="date_desc">{ec.sortDateDesc}</option>
                <option value="priority_desc">{ec.sortPriorityDesc}</option>
                <option value="title_asc">{ec.sortTitleAsc}</option>
                <option value="status">{ec.sortStatus}</option>
              </select>
            </div>

            {hasActiveFilters ? (
              <Button
                variant="outline"
                size="sm"
                onClick={resetAllFilters}
                className="col-span-2 sm:col-span-1 justify-center sm:ml-auto text-rutin-muted hover:text-rutin-text"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{ec.resetFilters}</span>
              </Button>
            ) : null}
          </div>
        </div>
      </Card>

      {/* Content: List View or Kanban Board View */}
      {filteredTasks.length === 0 ? (
        <Card>
          <EmptyState
            icon={List}
            title={data.tasks.length === 0 ? t.dashboard.todayTasksEmptyTitle : ec.noFilteredResults}
            description={data.tasks.length === 0 ? t.tasks.subtitle : ec.noFilteredDesc}
            action={
              data.tasks.length === 0 ? (
                <Button variant="primary" size="sm" onClick={openCreateModal}>
                  <Plus className="h-4 w-4" aria-hidden="true" />
                  <span>{labels.addTask}</span>
                </Button>
              ) : (
                <Button variant="outline" size="sm" onClick={resetAllFilters}>
                  <RotateCcw className="h-4 w-4" aria-hidden="true" />
                  <span>{ec.resetFilters}</span>
                </Button>
              )
            }
          />
        </Card>
      ) : viewMode === 'list' ? (
        <Card className="p-0 overflow-hidden">
          <div className="flex items-center justify-between gap-2 border-b border-rutin-border bg-rutin-surface-subtle/50 px-5 py-2.5 text-xs text-rutin-muted">
            <label className="inline-flex items-center gap-2 cursor-pointer font-medium">
              <input
                type="checkbox"
                checked={allVisibleSelected}
                onChange={toggleSelectAllVisible}
                className="h-4 w-4 rounded border-rutin-border accent-rutin-primary cursor-pointer"
              />
              <span>{ec.selectAll}</span>
            </label>
            <span className="tabular-nums">{filteredTasks.length}</span>
          </div>
          <ul className="divide-y divide-rutin-border">
            {filteredTasks.map((task) => {
              const done = task.status === 'Completed';
              const isSelected = selectedIds.has(task.id);
              const isOverdue =
                task.task_date < todayIso &&
                task.status !== 'Completed' &&
                task.status !== 'Cancelled';
              const cat = task.category_id ? categoryMap.get(task.category_id) : null;
              const pStyle = PRIORITY_STYLE[task.priority];
              return (
                <li
                  key={task.id}
                  className={cn(
                    'flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-5 py-4 border-l-4 hover:bg-rutin-hover transition-colors',
                    done ? 'border-l-rutin-success/60' : pStyle.stripe,
                    isSelected && 'bg-rutin-primary-soft/40'
                  )}
                >
                  <div className="flex items-start gap-3 min-w-0 flex-1">
                    <input
                      type="checkbox"
                      checked={isSelected}
                      onChange={() => toggleSelectTask(task.id)}
                      aria-label={`Select ${task.title}`}
                      className="mt-1 h-4 w-4 shrink-0 rounded border-rutin-border accent-rutin-primary cursor-pointer"
                    />
                    <button
                      type="button"
                      onClick={() => toggleTaskComplete(task.id)}
                      aria-label={task.title}
                      className={cn(
                        'mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition-colors cursor-pointer',
                        done
                          ? 'border-rutin-success bg-rutin-success text-white'
                          : 'border-rutin-border bg-rutin-surface hover:border-rutin-primary'
                      )}
                    >
                      {done ? <Check className="h-3.5 w-3.5" aria-hidden="true" /> : null}
                    </button>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <p
                          className={cn(
                            'text-sm font-semibold leading-snug',
                            done ? 'line-through text-rutin-muted' : 'text-rutin-text'
                          )}
                        >
                          {task.title}
                        </p>
                        {isOverdue ? (
                          <span className="text-[11px] font-semibold text-rutin-danger">
                            {ec.overdue}
                          </span>
                        ) : null}
                      </div>
                      {task.description ? (
                        <p className="mt-0.5 text-xs text-rutin-muted line-clamp-2">
                          {task.description}
                        </p>
                      ) : null}
                      <div className="mt-1.5 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-rutin-muted tabular-nums">
                        <span>{task.task_date}</span>
                        {task.start_time ? (
                          <span>
                            · {task.start_time}
                            {task.end_time ? `–${task.end_time}` : ''}
                          </span>
                        ) : null}
                        <span className="inline-flex items-center gap-1">
                          ·{' '}
                          <span
                            className="h-2 w-2 rounded-full shrink-0"
                            style={{ backgroundColor: cat?.color ?? '#718096' }}
                            aria-hidden="true"
                          />
                          {cat?.name ?? labels.noCategory}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleCyclePriority(task)}
                          title={ec.cyclePriority}
                          className={cn(
                            'inline-flex items-center gap-1 font-medium hover:underline cursor-pointer',
                            pStyle.text
                          )}
                        >
                          · <span className={cn('h-1.5 w-1.5 rounded-full', pStyle.dot)} aria-hidden="true" />
                          {task.priority}
                        </button>
                        <span>· {task.status}</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-1 self-end sm:self-center shrink-0">
                    {!done ? (
                      <Button
                        variant="icon"
                        aria-label={`${ec.moveTomorrow} ${task.title}`}
                        title={ec.moveTomorrow}
                        onClick={() => handleMoveTomorrow(task)}
                        className="min-h-9 min-w-9 p-1.5"
                      >
                        <CalendarArrowUp className="h-4 w-4" aria-hidden="true" />
                      </Button>
                    ) : null}
                    <Button
                      variant="icon"
                      aria-label={`${ec.duplicate} ${task.title}`}
                      title={ec.duplicate}
                      onClick={() => handleDuplicate(task)}
                      className="min-h-9 min-w-9 p-1.5"
                    >
                      <Copy className="h-4 w-4" aria-hidden="true" />
                    </Button>
                    <Button
                      variant="icon"
                      aria-label={`${labels.editTask} ${task.title}`}
                      title={labels.editTask}
                      onClick={() => openEditModal(task)}
                      className="min-h-9 min-w-9 p-1.5"
                    >
                      <Pencil className="h-4 w-4" aria-hidden="true" />
                    </Button>
                    <Button
                      variant="icon"
                      aria-label={`${labels.delete} ${task.title}`}
                      title={labels.delete}
                      onClick={() => setDeleteTarget(task)}
                      className="min-h-9 min-w-9 p-1.5 hover:text-rutin-danger"
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                    </Button>
                  </div>
                </li>
              );
            })}
          </ul>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 items-start">
          {boardColumns.map((col) => {
            const colTasks = filteredTasks.filter((task) => task.status === col.status);
            return (
              <Card key={col.status} className="p-4">
                <div className="flex items-center justify-between mb-3 pb-2.5 border-b border-rutin-border">
                  <div className="flex items-center gap-2">
                    <span className={cn('h-2.5 w-2.5 rounded-full', col.accent)} aria-hidden="true" />
                    <h2 className="text-sm font-semibold text-rutin-text">{col.label}</h2>
                  </div>
                  <span className="text-xs font-semibold text-rutin-muted tabular-nums">
                    {colTasks.length}
                  </span>
                </div>

                <div className="space-y-3">
                  {colTasks.length === 0 ? (
                    <p className="py-6 text-center text-xs text-rutin-muted">—</p>
                  ) : (
                    colTasks.map((task) => {
                      const cat = task.category_id ? categoryMap.get(task.category_id) : null;
                      const done = task.status === 'Completed';
                      const isOverdue =
                        task.task_date < todayIso &&
                        task.status !== 'Completed' &&
                        task.status !== 'Cancelled';
                      const pStyle = PRIORITY_STYLE[task.priority];
                      return (
                        <div
                          key={task.id}
                          className="relative overflow-hidden rounded-xl border border-rutin-border bg-rutin-bg py-3.5 pr-3.5 pl-4 space-y-2.5 transition-shadow hover:shadow-sm"
                        >
                          <span
                            aria-hidden="true"
                            className={cn(
                              'absolute inset-y-0 left-0 w-1',
                              done ? 'bg-rutin-success/75' : pStyle.bar
                            )}
                          />
                          <div className="flex items-start justify-between gap-2">
                            <button
                              type="button"
                              onClick={() => toggleTaskComplete(task.id)}
                              className="flex items-start gap-2 text-left min-w-0 flex-1 cursor-pointer"
                            >
                              <span
                                className={cn(
                                  'mt-0.5 flex h-4.5 w-4.5 shrink-0 items-center justify-center rounded border transition-colors',
                                  done
                                    ? 'border-rutin-success bg-rutin-success text-white'
                                    : 'border-rutin-border bg-rutin-surface'
                                )}
                              >
                                {done ? <Check className="h-3 w-3" aria-hidden="true" /> : null}
                              </span>
                              <span
                                className={cn(
                                  'text-sm font-semibold leading-snug',
                                  done ? 'line-through text-rutin-muted' : 'text-rutin-text'
                                )}
                              >
                                {task.title}
                              </span>
                            </button>
                            <div className="flex items-center gap-0.5 shrink-0">
                              <button
                                type="button"
                                aria-label={`${ec.duplicate} ${task.title}`}
                                onClick={() => handleDuplicate(task)}
                                className="p-1 text-rutin-muted hover:text-rutin-text cursor-pointer"
                              >
                                <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                              </button>
                              <button
                                type="button"
                                aria-label={`${labels.editTask} ${task.title}`}
                                onClick={() => openEditModal(task)}
                                className="p-1 text-rutin-muted hover:text-rutin-text cursor-pointer"
                              >
                                <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                              </button>
                              <button
                                type="button"
                                aria-label={`${labels.delete} ${task.title}`}
                                onClick={() => setDeleteTarget(task)}
                                className="p-1 text-rutin-muted hover:text-rutin-danger cursor-pointer"
                              >
                                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                              </button>
                            </div>
                          </div>

                          {task.description ? (
                            <p className="text-xs text-rutin-muted line-clamp-2 pl-6">
                              {task.description}
                            </p>
                          ) : null}

                          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] text-rutin-muted tabular-nums">
                            <span>{task.task_date}</span>
                            {isOverdue ? (
                              <span className="font-semibold text-rutin-danger">· {ec.overdue}</span>
                            ) : null}
                            <span className="inline-flex items-center gap-1">
                              ·{' '}
                              <span
                                className="h-2 w-2 rounded-full shrink-0"
                                style={{ backgroundColor: cat?.color ?? '#718096' }}
                                aria-hidden="true"
                              />
                              {cat?.name ?? labels.noCategory}
                            </span>
                            <span className={cn('font-medium', pStyle.text)}>· {task.priority}</span>
                          </div>

                          <select
                            aria-label={`${labels.statusLabel} ${task.title}`}
                            value={task.status}
                            onChange={(e) => setTaskStatus(task.id, e.target.value as TaskStatus)}
                            className="w-full rounded-lg border border-rutin-border bg-rutin-surface px-2.5 py-1.5 text-xs text-rutin-text focus:border-rutin-primary focus:outline-none"
                          >
                            <option value="Pending">Pending</option>
                            <option value="In Progress">In Progress</option>
                            <option value="Completed">Completed</option>
                            <option value="Cancelled">Cancelled</option>
                          </select>
                        </div>
                      );
                    })
                  )}
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {/* Create / Edit Task Modal */}
      {modalOpen ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="task-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) setModalOpen(false);
          }}
        >
          <div className="w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-2xl border border-rutin-border bg-rutin-surface p-6 shadow-2xl">
            <div className="flex items-center justify-between mb-5">
              <h2 id="task-modal-title" className="text-lg font-semibold text-rutin-text">
                {editingTask ? labels.editTask : labels.addTask}
              </h2>
              <Button variant="icon" aria-label={labels.cancel} onClick={() => setModalOpen(false)}>
                <X className="h-4 w-4" aria-hidden="true" />
              </Button>
            </div>

            <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
              <TextInput
                id="task-title"
                label={labels.titleLabel}
                required
                autoFocus
                error={errors.title?.message}
                {...register('title')}
              />
              <TextareaInput
                id="task-desc"
                label={labels.descLabel}
                rows={2}
                {...register('description')}
              />

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <TextInput
                  id="task-date"
                  type="date"
                  label={labels.dateLabel}
                  required
                  error={errors.task_date?.message}
                  {...register('task_date')}
                />
                <SelectInput id="task-category" label={labels.categoryLabel} {...register('category_id')}>
                  <option value="">{labels.noCategory}</option>
                  {data.categories.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.name}
                    </option>
                  ))}
                </SelectInput>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <TextInput id="task-start" type="time" label={labels.startTimeLabel} {...register('start_time')} />
                <TextInput
                  id="task-end"
                  type="time"
                  label={labels.endTimeLabel}
                  error={errors.end_time?.message}
                  {...register('end_time')}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <SelectInput id="task-priority" label={labels.priorityLabel} {...register('priority')}>
                  <option value="Low">Low</option>
                  <option value="Medium">Medium</option>
                  <option value="High">High</option>
                </SelectInput>
                <SelectInput id="task-status" label={labels.statusLabel} {...register('status')}>
                  <option value="Pending">Pending</option>
                  <option value="In Progress">In Progress</option>
                  <option value="Completed">Completed</option>
                  <option value="Cancelled">Cancelled</option>
                </SelectInput>
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-2">
                <Button variant="outline" onClick={() => setModalOpen(false)}>
                  {labels.cancel}
                </Button>
                <Button type="submit" variant="primary">
                  {labels.save}
                </Button>
              </div>
            </form>
          </div>
        </div>
      ) : null}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title={labels.delete}
        description={deleteTarget ? `${labels.delete} "${deleteTarget.title}"?` : ''}
        confirmLabel={labels.delete}
        cancelLabel={labels.cancel}
        variant="danger"
        onConfirm={() => {
          if (deleteTarget) {
            deleteTask(deleteTarget.id);
            showToast({ tone: 'info', title: labels.delete, description: deleteTarget.title });
            setDeleteTarget(null);
          }
        }}
        onCancel={() => setDeleteTarget(null)}
      />

      <ConfirmDialog
        open={confirmClearCompleted}
        title={ec.clearCompletedTitle}
        description={ec.clearCompletedDesc}
        confirmLabel={ec.clearCompleted}
        cancelLabel={labels.cancel}
        variant="danger"
        onConfirm={handleClearCompleted}
        onCancel={() => setConfirmClearCompleted(false)}
      />
    </div>
  );
}
