import { useState, useEffect, useMemo } from 'react';
import { motion } from 'framer-motion';
import {
  ListChecks,
  Calendar,
  Clock,
  ChevronLeft,
  ChevronRight,
  Search,
  Filter,
} from 'lucide-react';
import {
  format,
  startOfMonth,
  endOfMonth,
  startOfWeek,
  endOfWeek,
  eachDayOfInterval,
  isSameDay,
  isSameMonth,
  isToday,
  addMonths,
  subMonths,
} from 'date-fns';
import { api } from '@/services/api';
import { getStatusColor, getPriorityColor, formatDate } from '@/lib/utils';
import type { ComplianceTask, Workflow, Company } from '@/types';

type ViewMode = 'kanban' | 'timeline' | 'calendar';

interface KanbanColumn {
  key: string;
  title: string;
  borderColor: string;
  status: string;
}

const KANBAN_COLUMNS: KanbanColumn[] = [
  { key: 'todo', title: 'To Do', borderColor: 'border-amber-500', status: 'todo' },
  { key: 'in_progress', title: 'In Progress', borderColor: 'border-blue-500', status: 'in_progress' },
  { key: 'review', title: 'Review', borderColor: 'border-purple-500', status: 'review' },
  { key: 'completed', title: 'Completed', borderColor: 'border-emerald-500', status: 'completed' },
];

const DAY_NAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

function buildCalendarGrid(month: Date): Date[] {
  const monthStart = startOfMonth(month);
  const monthEnd = endOfMonth(month);
  const calendarStart = startOfWeek(monthStart);
  const calendarEnd = endOfWeek(monthEnd);
  return eachDayOfInterval({ start: calendarStart, end: calendarEnd });
}

export default function ComplianceWorkflowPage() {
  const [tasks, setTasks] = useState<ComplianceTask[]>([]);
  const [workflow, setWorkflow] = useState<Workflow | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [activeView, setActiveView] = useState<ViewMode>('kanban');
  const [companyFilter, setCompanyFilter] = useState<string>('all');
  const [priorityFilter, setPriorityFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [companies, setCompanies] = useState<Company[]>([]);
  const [currentMonth, setCurrentMonth] = useState<Date>(new Date());
  const [draggedTask, setDraggedTask] = useState<ComplianceTask | null>(null);
  const [highlightedColumn, setHighlightedColumn] = useState<string | null>(null);
  const [selectedDay, setSelectedDay] = useState<Date | null>(null);

  useEffect(() => {
    async function fetchData() {
      try {
        setLoading(true);
        setError(null);
        const [workflowRes, tasksRes, companiesRes] = await Promise.all([
          api.compliance.getKanban(),
          api.compliance.getTasks(),
          api.companies.list(),
        ]);
        setWorkflow(workflowRes);
        setTasks(tasksRes);
        setCompanies(companiesRes);
      } catch (err: unknown) {
        const message = err instanceof Error ? err.message : 'Failed to load compliance data';
        setError(message);
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, []);

  const filteredTasks = useMemo(() => {
    return tasks.filter((task) => {
      if (companyFilter !== 'all' && task.company_id.toString() !== companyFilter) {
        return false;
      }
      if (priorityFilter !== 'all' && task.priority !== priorityFilter) {
        return false;
      }
      if (searchQuery.trim() !== '') {
        const query = searchQuery.toLowerCase();
        const matchesTitle = task.title.toLowerCase().includes(query);
        const matchesAssignee = task.assigned_to?.toLowerCase().includes(query) ?? false;
        const matchesCompany = task.company_name?.toLowerCase().includes(query) ?? false;
        if (!matchesTitle && !matchesAssignee && !matchesCompany) {
          return false;
        }
      }
      return true;
    });
  }, [tasks, companyFilter, priorityFilter, searchQuery]);

  const kanbanData = useMemo(() => {
    const columns: Record<string, ComplianceTask[]> = {
      todo: [],
      in_progress: [],
      review: [],
      completed: [],
    };
    filteredTasks.forEach((task) => {
      const status = task.status in columns ? task.status : 'todo';
      columns[status].push(task);
    });
    return columns;
  }, [filteredTasks]);

  const timelineTasks = useMemo(() => {
    return [...filteredTasks].sort(
      (a, b) => new Date(a.due_date).getTime() - new Date(b.due_date).getTime()
    );
  }, [filteredTasks]);

  const calendarDays = useMemo(() => buildCalendarGrid(currentMonth), [currentMonth]);

  const tasksByDate = useMemo(() => {
    const map = new Map<string, ComplianceTask[]>();
    filteredTasks.forEach((task) => {
      const dateKey = format(new Date(task.due_date), 'yyyy-MM-dd');
      const existing = map.get(dateKey) || [];
      existing.push(task);
      map.set(dateKey, existing);
    });
    return map;
  }, [filteredTasks]);

  const selectedDayTasks = useMemo(() => {
    if (!selectedDay) return [];
    const dateKey = format(selectedDay, 'yyyy-MM-dd');
    return tasksByDate.get(dateKey) || [];
  }, [selectedDay, tasksByDate]);

  function handleDragStart(e: React.DragEvent<HTMLDivElement>, task: ComplianceTask) {
    setDraggedTask(task);
    e.dataTransfer.setData('text/plain', JSON.stringify(task));
    e.dataTransfer.effectAllowed = 'move';
  }

  function handleDragOver(e: React.DragEvent<HTMLDivElement>, columnKey: string) {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    setHighlightedColumn(columnKey);
  }

  function handleDragLeave(columnKey: string) {
    if (highlightedColumn === columnKey) {
      setHighlightedColumn(null);
    }
  }

  async function handleDrop(e: React.DragEvent<HTMLDivElement>, columnKey: string) {
    e.preventDefault();
    setHighlightedColumn(null);

    let task: ComplianceTask | null = draggedTask;
    if (!task) {
      try {
        const data = e.dataTransfer.getData('text/plain');
        task = JSON.parse(data) as ComplianceTask;
      } catch {
        return;
      }
    }

    if (!task || task.status === columnKey) {
      setDraggedTask(null);
      return;
    }

    const newStatus = columnKey;

    setTasks((prev) =>
      prev.map((t) => (t.id === task!.id ? { ...t, status: newStatus } : t))
    );

    try {
      await api.compliance.updateTask(task.id, { status: newStatus });
    } catch (err: unknown) {
      setTasks((prev) =>
        prev.map((t) => (t.id === task!.id ? { ...t, status: task!.status } : t))
      );
      const message = err instanceof Error ? err.message : 'Failed to update task status';
      setError(message);
    }

    setDraggedTask(null);
  }

  function getPriorityDotColor(priority: string): string {
    switch (priority) {
      case 'critical':
        return 'bg-red-500';
      case 'high':
        return 'bg-orange-500';
      case 'medium':
        return 'bg-amber-500';
      case 'low':
        return 'bg-emerald-500';
      default:
        return 'bg-surface-400';
    }
  }

  function getTimelineDotColor(priority: string): string {
    switch (priority) {
      case 'critical':
        return 'bg-red-500 ring-red-200 dark:ring-red-900';
      case 'high':
        return 'bg-orange-500 ring-orange-200 dark:ring-orange-900';
      case 'medium':
        return 'bg-amber-500 ring-amber-200 dark:ring-amber-900';
      case 'low':
        return 'bg-emerald-500 ring-emerald-200 dark:ring-emerald-900';
      default:
        return 'bg-surface-400 ring-surface-200 dark:ring-surface-700';
    }
  }

  function getTimelineBorderColor(priority: string): string {
    switch (priority) {
      case 'critical':
        return 'border-l-red-500';
      case 'high':
        return 'border-l-orange-500';
      case 'medium':
        return 'border-l-amber-500';
      case 'low':
        return 'border-l-emerald-500';
      default:
        return 'border-l-surface-400';
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-[60vh]">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-4 border-primary-200 border-t-primary-600 rounded-full animate-spin" />
          <p className="text-surface-500 text-sm">Loading compliance workflow...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center h-[60vh]">
        <div className="glass-card p-8 text-center max-w-md">
          <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-red-100 dark:bg-red-900/30 flex items-center justify-center">
            <ListChecks className="w-8 h-8 text-red-500" />
          </div>
          <h3 className="text-lg font-semibold text-surface-900 dark:text-surface-100 mb-2">
            Error Loading Data
          </h3>
          <p className="text-surface-500 text-sm">{error}</p>
        </div>
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: 'easeOut' }}
      className="space-y-6"
    >
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-surface-900 dark:text-surface-100">
            Compliance Workflow
          </h1>
          <p className="text-sm text-surface-500 mt-1">
            Manage and track SEBI compliance tasks across your portfolio
          </p>
        </div>
        <div className="flex items-center gap-1 bg-surface-100 dark:bg-surface-800 rounded-lg p-1">
          <button
            onClick={() => setActiveView('kanban')}
            className={`flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-all duration-200 ${
              activeView === 'kanban'
                ? 'bg-primary-600 text-white shadow-sm'
                : 'text-surface-600 dark:text-surface-400 hover:text-surface-900 dark:hover:text-surface-100'
            }`}
          >
            <ListChecks className="w-4 h-4" />
            Kanban
          </button>
          <button
            onClick={() => setActiveView('timeline')}
            className={`flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-all duration-200 ${
              activeView === 'timeline'
                ? 'bg-primary-600 text-white shadow-sm'
                : 'text-surface-600 dark:text-surface-400 hover:text-surface-900 dark:hover:text-surface-100'
            }`}
          >
            <Clock className="w-4 h-4" />
            Timeline
          </button>
          <button
            onClick={() => setActiveView('calendar')}
            className={`flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-all duration-200 ${
              activeView === 'calendar'
                ? 'bg-primary-600 text-white shadow-sm'
                : 'text-surface-600 dark:text-surface-400 hover:text-surface-900 dark:hover:text-surface-100'
            }`}
          >
            <Calendar className="w-4 h-4" />
            Calendar
          </button>
        </div>
      </div>

      {/* Filters Row */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1 max-w-xs">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-surface-400" />
          <input
            type="text"
            placeholder="Search tasks..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 rounded-lg border border-surface-200 dark:border-surface-700 bg-white dark:bg-surface-800 text-surface-900 dark:text-surface-100 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all"
          />
        </div>
        <div className="flex items-center gap-2">
          <Filter className="w-4 h-4 text-surface-400" />
          <select
            value={companyFilter}
            onChange={(e) => setCompanyFilter(e.target.value)}
            className="px-3 py-2 rounded-lg border border-surface-200 dark:border-surface-700 bg-white dark:bg-surface-800 text-surface-900 dark:text-surface-100 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all"
          >
            <option value="all">All Companies</option>
            {companies.map((company) => (
              <option key={company.id} value={company.id}>
                {company.name}
              </option>
            ))}
          </select>
        </div>
        <select
          value={priorityFilter}
          onChange={(e) => setPriorityFilter(e.target.value)}
          className="px-3 py-2 rounded-lg border border-surface-200 dark:border-surface-700 bg-white dark:bg-surface-800 text-surface-900 dark:text-surface-100 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all"
        >
          <option value="all">All Priorities</option>
          <option value="critical">Critical</option>
          <option value="high">High</option>
          <option value="medium">Medium</option>
          <option value="low">Low</option>
        </select>
      </div>

      {/* ===== KANBAN VIEW ===== */}
      {activeView === 'kanban' && (
        <motion.div
          key="kanban"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.3 }}
          className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6"
        >
          {KANBAN_COLUMNS.map((column) => {
            const columnTasks = kanbanData[column.key] || [];
            const isHighlighted = highlightedColumn === column.key;
            return (
              <div
                key={column.key}
                onDragOver={(e) => handleDragOver(e, column.key)}
                onDragLeave={() => handleDragLeave(column.key)}
                onDrop={(e) => handleDrop(e, column.key)}
                className={`glass-card overflow-hidden transition-all duration-200 ${
                  isHighlighted ? 'ring-2 ring-primary-500 ring-offset-2 dark:ring-offset-surface-900' : ''
                }`}
              >
                {/* Column Header */}
                <div
                  className={`border-t-4 ${column.borderColor} bg-surface-100 dark:bg-surface-800 px-4 py-3 flex items-center justify-between`}
                >
                  <h3 className="text-sm font-semibold text-surface-900 dark:text-surface-100">
                    {column.title}
                  </h3>
                  <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-surface-200 dark:bg-surface-700 text-xs font-medium text-surface-600 dark:text-surface-300">
                    {columnTasks.length}
                  </span>
                </div>

                {/* Column Body */}
                <div className="max-h-[calc(100vh-300px)] overflow-y-auto p-3 space-y-3">
                  {columnTasks.length === 0 && (
                    <div className="text-center py-8 text-surface-400 text-xs">
                      No tasks
                    </div>
                  )}
                  {columnTasks.map((task) => (
                    <motion.div
                      key={task.id}
                      layout
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ duration: 0.2 }}
                      draggable="true"
                      onDragStart={(e) =>
                        handleDragStart(
                          e as unknown as React.DragEvent<HTMLDivElement>,
                          task
                        )
                      }
                      className="glass-card-hover p-4 cursor-grab active:cursor-grabbing"
                    >
                      {/* Task Title */}
                      <h4 className="text-sm font-semibold text-surface-900 dark:text-surface-100 mb-2 line-clamp-2">
                        {task.title}
                      </h4>

                      {/* Priority Badge */}
                      <div className="mb-3">
                        <span
                          className={`inline-block px-2 py-0.5 rounded-full text-xs font-medium ${getPriorityColor(
                            task.priority
                          )}`}
                        >
                          {task.priority.charAt(0).toUpperCase() + task.priority.slice(1)}
                        </span>
                      </div>

                      {/* Assigned To */}
                      {task.assigned_to && (
                        <div className="flex items-center gap-2 mb-2">
                          <div className="w-6 h-6 rounded-full bg-gradient-to-br from-primary-400 to-primary-600 flex items-center justify-center text-xs text-white font-medium flex-shrink-0">
                            {task.assigned_to.charAt(0).toUpperCase()}
                          </div>
                          <span className="text-xs text-surface-600 dark:text-surface-400 truncate">
                            {task.assigned_to}
                          </span>
                        </div>
                      )}

                      {/* Due Date */}
                      <div className="flex items-center gap-1.5 mb-1.5">
                        <Calendar className="w-3.5 h-3.5 text-surface-400" />
                        <span className="text-xs text-surface-500">
                          {formatDate(task.due_date)}
                        </span>
                      </div>

                      {/* Company Name */}
                      {task.company_name && (
                        <p className="text-xs text-surface-400 mb-1.5 truncate">
                          {task.company_name}
                        </p>
                      )}

                      {/* Estimated Effort */}
                      {task.estimated_effort && (
                        <span className="inline-block px-2 py-0.5 rounded bg-surface-100 dark:bg-surface-700 text-xs text-surface-500 dark:text-surface-400">
                          {task.estimated_effort}
                        </span>
                      )}
                    </motion.div>
                  ))}
                </div>
              </div>
            );
          })}
        </motion.div>
      )}

      {/* ===== TIMELINE VIEW ===== */}
      {activeView === 'timeline' && (
        <motion.div
          key="timeline"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.3 }}
          className="relative py-8"
        >
          {/* Center Line */}
          <div className="absolute left-1/2 top-0 bottom-0 w-0.5 bg-surface-200 dark:bg-surface-700 -translate-x-1/2" />

          {timelineTasks.length === 0 && (
            <div className="text-center py-16 text-surface-400 text-sm">
              No tasks match your filters
            </div>
          )}

          <div className="space-y-8">
            {timelineTasks.map((task, index) => {
              const isEven = index % 2 === 0;
              const dotColor = getTimelineDotColor(task.priority);
              const borderColor = getTimelineBorderColor(task.priority);

              return (
                <motion.div
                  key={task.id}
                  initial={{ opacity: 0, x: isEven ? -30 : 30 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.4, delay: index * 0.05 }}
                  className={`relative flex items-start ${
                    isEven ? 'flex-row' : 'flex-row-reverse'
                  }`}
                >
                  {/* Card */}
                  <div
                    className={`glass-card p-4 border-l-4 ${borderColor} w-[45%] ${
                      isEven ? 'mr-auto' : 'ml-auto'
                    }`}
                  >
                    <h4 className="text-sm font-semibold text-surface-900 dark:text-surface-100 mb-2">
                      {task.title}
                    </h4>

                    <div className="flex flex-wrap items-center gap-2 mb-2">
                      <span
                        className={`inline-block px-2 py-0.5 rounded-full text-xs font-medium ${getStatusColor(
                          task.status
                        )}`}
                      >
                        {task.status.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase())}
                      </span>
                      <span
                        className={`inline-block px-2 py-0.5 rounded-full text-xs font-medium ${getPriorityColor(
                          task.priority
                        )}`}
                      >
                        {task.priority.charAt(0).toUpperCase() + task.priority.slice(1)}
                      </span>
                    </div>

                    {task.assigned_to && (
                      <div className="flex items-center gap-2 mb-1.5">
                        <div className="w-5 h-5 rounded-full bg-gradient-to-br from-primary-400 to-primary-600 flex items-center justify-center text-[10px] text-white font-medium">
                          {task.assigned_to.charAt(0).toUpperCase()}
                        </div>
                        <span className="text-xs text-surface-600 dark:text-surface-400">
                          {task.assigned_to}
                        </span>
                      </div>
                    )}

                    <div className="flex items-center gap-1.5 mb-1">
                      <Calendar className="w-3 h-3 text-surface-400" />
                      <span className="text-xs text-surface-500">
                        {formatDate(task.due_date)}
                      </span>
                    </div>

                    {task.company_name && (
                      <p className="text-xs text-surface-400">{task.company_name}</p>
                    )}
                  </div>

                  {/* Center Dot */}
                  <div
                    className={`absolute left-1/2 top-4 -translate-x-1/2 w-4 h-4 rounded-full ring-4 ${dotColor} z-10`}
                  />

                  {/* Connector Line */}
                  <div
                    className={`absolute top-5 h-0.5 bg-surface-200 dark:bg-surface-700 ${
                      isEven
                        ? 'right-1/2 w-[5%] mr-2'
                        : 'left-1/2 w-[5%] ml-2'
                    }`}
                  />
                </motion.div>
              );
            })}
          </div>
        </motion.div>
      )}

      {/* ===== CALENDAR VIEW ===== */}
      {activeView === 'calendar' && (
        <motion.div
          key="calendar"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.3 }}
        >
          {/* Month Navigation */}
          <div className="flex justify-between items-center mb-6">
            <button
              onClick={() => setCurrentMonth((prev) => subMonths(prev, 1))}
              className="p-2 rounded-lg hover:bg-surface-100 dark:hover:bg-surface-800 transition-colors text-surface-600 dark:text-surface-400"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <h2 className="text-lg font-semibold text-surface-900 dark:text-surface-100">
              {format(currentMonth, 'MMMM yyyy')}
            </h2>
            <button
              onClick={() => setCurrentMonth((prev) => addMonths(prev, 1))}
              className="p-2 rounded-lg hover:bg-surface-100 dark:hover:bg-surface-800 transition-colors text-surface-600 dark:text-surface-400"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>

          {/* Calendar Grid */}
          <div className="glass-card overflow-hidden">
            {/* Day Name Headers */}
            <div className="grid grid-cols-7">
              {DAY_NAMES.map((day) => (
                <div
                  key={day}
                  className="px-2 py-3 text-center text-xs font-semibold text-surface-500 uppercase tracking-wider bg-surface-50 dark:bg-surface-800 border-b border-surface-200 dark:border-surface-700"
                >
                  {day}
                </div>
              ))}
            </div>

            {/* Date Cells */}
            <div className="grid grid-cols-7">
              {calendarDays.map((day) => {
                const dateKey = format(day, 'yyyy-MM-dd');
                const dayTasks = tasksByDate.get(dateKey) || [];
                const inCurrentMonth = isSameMonth(day, currentMonth);
                const today = isToday(day);
                const isSelected = selectedDay ? isSameDay(day, selectedDay) : false;

                return (
                  <div
                    key={dateKey}
                    onClick={() => setSelectedDay(isSelected ? null : day)}
                    className={`min-h-[100px] border border-surface-200 dark:border-surface-700 p-2 cursor-pointer transition-colors ${
                      today
                        ? 'bg-primary-50 dark:bg-primary-900/20'
                        : inCurrentMonth
                        ? 'bg-white dark:bg-surface-900'
                        : 'bg-surface-50 dark:bg-surface-800/50'
                    } ${
                      isSelected
                        ? 'ring-2 ring-inset ring-primary-500'
                        : 'hover:bg-surface-50 dark:hover:bg-surface-800'
                    }`}
                  >
                    {/* Day Number */}
                    <div
                      className={`text-sm font-medium mb-1 ${
                        today
                          ? 'text-primary-600 dark:text-primary-400 font-bold'
                          : inCurrentMonth
                          ? 'text-surface-900 dark:text-surface-100'
                          : 'text-surface-300 dark:text-surface-600'
                      }`}
                    >
                      {format(day, 'd')}
                    </div>

                    {/* Task Indicators */}
                    <div className="space-y-0.5">
                      {dayTasks.slice(0, 3).map((task) => (
                        <div
                          key={task.id}
                          className={`flex items-center gap-1 px-1 py-0.5 rounded text-[10px] leading-tight ${
                            inCurrentMonth
                              ? 'text-surface-700 dark:text-surface-300'
                              : 'text-surface-400 dark:text-surface-600'
                          }`}
                        >
                          <span
                            className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${getPriorityDotColor(
                              task.priority
                            )}`}
                          />
                          <span className="truncate">{task.title}</span>
                        </div>
                      ))}
                      {dayTasks.length > 3 && (
                        <div className="text-[10px] text-surface-400 dark:text-surface-500 px-1">
                          +{dayTasks.length - 3} more
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Selected Day Expanded View */}
          {selectedDay && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.2 }}
              className="mt-6 glass-card p-6"
            >
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-base font-semibold text-surface-900 dark:text-surface-100">
                  Tasks for {format(selectedDay, 'MMMM d, yyyy')}
                </h3>
                <button
                  onClick={() => setSelectedDay(null)}
                  className="text-surface-400 hover:text-surface-600 dark:hover:text-surface-300 transition-colors text-sm"
                >
                  Close
                </button>
              </div>

              {selectedDayTasks.length === 0 ? (
                <p className="text-sm text-surface-400 py-4 text-center">
                  No tasks due on this day
                </p>
              ) : (
                <div className="space-y-3">
                  {selectedDayTasks.map((task) => (
                    <div
                      key={task.id}
                      className="flex items-start gap-4 p-3 rounded-lg bg-surface-50 dark:bg-surface-800 border border-surface-200 dark:border-surface-700"
                    >
                      <div
                        className={`w-2 h-2 rounded-full mt-1.5 flex-shrink-0 ${getPriorityDotColor(
                          task.priority
                        )}`}
                      />
                      <div className="flex-1 min-w-0">
                        <h4 className="text-sm font-semibold text-surface-900 dark:text-surface-100 mb-1">
                          {task.title}
                        </h4>
                        <div className="flex flex-wrap items-center gap-2">
                          <span
                            className={`inline-block px-2 py-0.5 rounded-full text-xs font-medium ${getStatusColor(
                              task.status
                            )}`}
                          >
                            {task.status
                              .replace(/_/g, ' ')
                              .replace(/\b\w/g, (c) => c.toUpperCase())}
                          </span>
                          <span
                            className={`inline-block px-2 py-0.5 rounded-full text-xs font-medium ${getPriorityColor(
                              task.priority
                            )}`}
                          >
                            {task.priority.charAt(0).toUpperCase() + task.priority.slice(1)}
                          </span>
                          {task.assigned_to && (
                            <span className="text-xs text-surface-500">
                              Assigned to {task.assigned_to}
                            </span>
                          )}
                          {task.company_name && (
                            <span className="text-xs text-surface-400">
                              {task.company_name}
                            </span>
                          )}
                          {task.estimated_effort && (
                            <span className="inline-block px-2 py-0.5 rounded bg-surface-100 dark:bg-surface-700 text-xs text-surface-500 dark:text-surface-400">
                              {task.estimated_effort}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </motion.div>
          )}
        </motion.div>
      )}
    </motion.div>
  );
}
