import { useState, useMemo } from 'react';
import { useGetCalendarTasksQuery } from './calendarApi';
import { useGetProjectsQuery } from '@/features/projects/projectsApi';
import { ChevronLeft, ChevronRight } from 'lucide-react';

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export function CalendarPage() {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDay, setSelectedDay] = useState<Date | null>(null);
  const [projectFilter, setProjectFilter] = useState('');

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const { data: tasksData } = useGetCalendarTasksQuery({ month: month + 1, year, project: projectFilter || undefined });
  const { data: projectsData } = useGetProjectsQuery();

  const tasks = tasksData?.data || [];
  const projects = projectsData?.data || [];

  const prevMonth = () => setCurrentDate(new Date(year, month - 1, 1));
  const nextMonth = () => setCurrentDate(new Date(year, month + 1, 1));

  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const firstDayOfWeek = new Date(year, month, 1).getDay();

  const tasksByDate = useMemo(() => {
    const map: Record<string, any[]> = {};
    tasks.forEach((t: any) => {
      if (t.dueDate) {
        const key = new Date(t.dueDate).toDateString();
        if (!map[key]) map[key] = [];
        map[key].push(t);
      }
    });
    return map;
  }, [tasks]);

  const selectedDateStr = selectedDay?.toDateString();
  const selectedTasks = selectedDateStr ? tasksByDate[selectedDateStr] || [] : [];

  const monthName = currentDate.toLocaleString('default', { month: 'long', year: 'numeric' });

  const goToToday = () => setCurrentDate(new Date());

  const todayStr = new Date().toDateString();

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Calendar</h1>
          <p className="text-gray-500 mt-1">View tasks by due date</p>
        </div>
        <select value={projectFilter} onChange={e => setProjectFilter(e.target.value)} className="border rounded px-3 py-1.5 text-sm">
          <option value="">All Projects</option>
          {projects.map((p: any) => <option key={p._id} value={p._id}>{p.name}</option>)}
        </select>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <div className="bg-white rounded-xl shadow-sm border border-gray-100">
            <div className="flex items-center justify-between p-4 border-b">
              <button onClick={prevMonth} className="p-1 hover:bg-gray-100 rounded"><ChevronLeft className="h-5 w-5 text-gray-600" /></button>
              <div className="flex items-center gap-3">
                <h2 className="text-lg font-semibold">{monthName}</h2>
                <button onClick={goToToday} className="text-xs px-2 py-1 bg-gray-100 rounded hover:bg-gray-200 text-gray-600">Today</button>
              </div>
              <button onClick={nextMonth} className="p-1 hover:bg-gray-100 rounded"><ChevronRight className="h-5 w-5 text-gray-600" /></button>
            </div>
            <div className="p-3">
              <div className="grid grid-cols-7 mb-2">
                {WEEKDAYS.map(d => <div key={d} className="text-center text-xs font-medium text-gray-500 py-1">{d}</div>)}
              </div>
              <div className="grid grid-cols-7">
                {Array.from({ length: firstDayOfWeek }).map((_, i) => (
                  <div key={`empty-${i}`} className="aspect-square p-1" />
                ))}
                {Array.from({ length: daysInMonth }).map((_, i) => {
                  const day = i + 1;
                  const date = new Date(year, month, day);
                  const dateStr = date.toDateString();
                  const dayTasks = tasksByDate[dateStr] || [];
                  const isToday = dateStr === todayStr;
                  const isSelected = selectedDay && dateStr === selectedDay.toDateString();

                  return (
                    <button
                      key={day}
                      onClick={() => setSelectedDay(date)}
                      className={`aspect-square p-1 rounded-lg text-sm relative hover:bg-gray-50 transition-colors ${
                        isSelected ? 'bg-blue-50 ring-2 ring-blue-500' : ''
                      }`}
                    >
                      <span className={`inline-flex items-center justify-center w-7 h-7 rounded-full ${
                        isToday ? 'bg-blue-600 text-white font-bold' : 'text-gray-700'
                      }`}>
                        {day}
                      </span>
                      {dayTasks.length > 0 && (
                        <div className="flex justify-center gap-0.5 mt-0.5">
                          {dayTasks.slice(0, 3).map((t: any, idx: number) => (
                            <div
                              key={idx}
                              className={`w-1.5 h-1.5 rounded-full ${
                                t.priority === 'critical' ? 'bg-red-500' :
                                t.priority === 'high' ? 'bg-orange-500' :
                                t.priority === 'medium' ? 'bg-blue-500' : 'bg-gray-300'
                              }`}
                            />
                          ))}
                          {dayTasks.length > 3 && <span className="text-xs text-gray-400">+{dayTasks.length - 3}</span>}
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4">
          <h3 className="font-semibold text-gray-900 mb-4">
            {selectedDay ? selectedDay.toLocaleDateString('default', { weekday: 'long', month: 'long', day: 'numeric' }) : 'Select a day'}
          </h3>
          {selectedTasks.length === 0 ? (
            <p className="text-gray-400 text-sm">No tasks due this day</p>
          ) : (
            <div className="space-y-2">
              {selectedTasks.map((task: any) => (
                <div key={task._id} className="p-3 bg-gray-50 rounded-lg border border-gray-100">
                  <div className="flex items-center gap-2 mb-1">
                    <span className={`text-xs px-1.5 py-0.5 rounded ${
                      task.priority === 'critical' ? 'bg-red-100 text-red-700' :
                      task.priority === 'high' ? 'bg-orange-100 text-orange-700' :
                      task.priority === 'medium' ? 'bg-blue-100 text-blue-700' :
                      'bg-gray-100 text-gray-600'
                    }`}>{task.priority}</span>
                    <span className={`text-xs px-1.5 py-0.5 rounded ${
                      task.status === 'completed' ? 'bg-green-100 text-green-700' :
                      task.status === 'in_progress' ? 'bg-yellow-100 text-yellow-700' :
                      'bg-gray-100 text-gray-600'
                    }`}>{task.status.replace(/_/g, ' ')}</span>
                  </div>
                  <p className="text-sm font-medium text-gray-800">{task.title}</p>
                  {task.project?.name && <p className="text-xs text-gray-400 mt-1">{task.project.name}</p>}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
