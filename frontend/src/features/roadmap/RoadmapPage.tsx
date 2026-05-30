import { useState, useMemo } from 'react';
import { useGetRoadmapQuery } from './roadmapApi';
import { useGetProjectsQuery } from '@/features/projects/projectsApi';

const STATUS_COLORS: Record<string, string> = {
  backlog: 'bg-gray-300',
  ready: 'bg-blue-400',
  in_progress: 'bg-yellow-400',
  review: 'bg-purple-400',
  blocked: 'bg-red-400',
  completed: 'bg-green-400',
  archived: 'bg-gray-400',
};

export function RoadmapPage() {
  const [projectFilter, setProjectFilter] = useState('');

  const { data: projectsData } = useGetProjectsQuery();
  const { data: roadmapData, isLoading } = useGetRoadmapQuery({ project: projectFilter || undefined });

  const projects = projectsData?.data || [];
  const items = roadmapData?.data || [];

  const grouped = useMemo(() => {
    const map: Record<string, any[]> = {};
    items.forEach((item: any) => {
      const key = item.project?._id || 'unknown';
      if (!map[key]) map[key] = [];
      map[key].push(item);
    });
    return map;
  }, [items]);

  const dateRange = useMemo(() => {
    if (items.length === 0) return { start: new Date(), end: new Date() };
    const dates = items.flatMap((i: any) => {
      const d = [];
      if (i.createdAt) d.push(new Date(i.createdAt));
      if (i.dueDate) d.push(new Date(i.dueDate));
      return d;
    });
    const start = new Date(Math.min(...dates.map(d => d.getTime())));
    const end = new Date(Math.max(...dates.map(d => d.getTime())));
    end.setMonth(end.getMonth() + 1);
    return { start, end };
  }, [items]);

  const months = useMemo(() => {
    const m: Date[] = [];
    const cursor = new Date(dateRange.start.getFullYear(), dateRange.start.getMonth(), 1);
    const end = new Date(dateRange.end.getFullYear(), dateRange.end.getMonth(), 1);
    while (cursor <= end) {
      m.push(new Date(cursor));
      cursor.setMonth(cursor.getMonth() + 1);
    }
    return m;
  }, [dateRange]);

  const totalDays = useMemo(() => {
    const diff = dateRange.end.getTime() - dateRange.start.getTime();
    return Math.ceil(diff / (1000 * 60 * 60 * 24)) || 1;
  }, [dateRange]);

  const getPosition = (dateStr: string) => {
    const d = new Date(dateStr);
    const diff = d.getTime() - dateRange.start.getTime();
    const days = diff / (1000 * 60 * 60 * 24);
    return (days / totalDays) * 100;
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Roadmap</h1>
          <p className="text-gray-500 mt-1">Timeline view of epics and milestones</p>
        </div>
        <select value={projectFilter} onChange={e => setProjectFilter(e.target.value)} className="border rounded px-3 py-1.5 text-sm">
          <option value="">All Projects</option>
          {projects.map((p: any) => <option key={p._id} value={p._id}>{p.name}</option>)}
        </select>
      </div>

      {isLoading ? (
        <div className="text-center py-12 text-gray-500">Loading roadmap...</div>
      ) : items.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-gray-500">No roadmap items found</p>
        </div>
      ) : (
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-x-auto">
          <div className="min-w-[600px] p-4">
            <div className="flex mb-6" style={{ marginLeft: '200px' }}>
              {months.map((m, i) => {
                const startPos = getPosition(m.toISOString());
                const nextMonth = new Date(m);
                nextMonth.setMonth(nextMonth.getMonth() + 1);
                const endPos = getPosition(nextMonth.toISOString());
                return (
                  <div key={i} className="text-xs text-gray-500 font-medium pb-2 border-b" style={{ width: `${endPos - startPos}%`, minWidth: '60px' }}>
                    {m.toLocaleString('default', { month: 'short', year: 'numeric' })}
                  </div>
                );
              })}
            </div>

            <div className="space-y-6">
              {Object.entries(grouped).map(([projectId, projectItems]) => {
                const projectName = projectItems[0]?.project?.name || 'Unknown';
                return (
                  <div key={projectId}>
                    <h3 className="font-semibold text-gray-800 mb-3 text-sm">{projectName}</h3>
                    <div className="space-y-2">
                      {projectItems.map((item: any) => {
                        const hasStart = item.createdAt || item.startDate;
                        const hasEnd = item.dueDate;
                        const startPct = hasStart ? getPosition(item.startDate || item.createdAt) : 0;
                        const endPct = hasEnd ? getPosition(item.dueDate) : startPct + 5;
                        const width = Math.max(endPct - startPct, 3);

                        return (
                          <div key={item._id} className="flex items-center gap-3">
                            <div className="w-[190px] flex-shrink-0">
                              <p className="text-sm font-medium text-gray-800 truncate">{item.title}</p>
                              <p className="text-xs text-gray-400 capitalize">{item.issueType}</p>
                            </div>
                            <div className="flex-1 relative h-8">
                              <div className="absolute inset-0 bg-gray-50 rounded" />
                              {(hasStart || hasEnd) && (
                                <div
                                  className="absolute top-1 h-6 rounded cursor-pointer hover:opacity-80 transition-opacity"
                                  style={{
                                    left: `${startPct}%`,
                                    width: `${width}%`,
                                    backgroundColor: STATUS_COLORS[item.status] || '#cbd5e1',
                                    minWidth: '12px',
                                  }}
                                  title={`${item.title} (${item.status.replace(/_/g, ' ')})`}
                                >
                                  <span className="text-[10px] text-white font-medium px-1 leading-6 block truncate">
                                    {item.title}
                                  </span>
                                </div>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="mt-6 flex items-center gap-4 pt-4 border-t">
              {Object.entries(STATUS_COLORS).map(([status, color]) => (
                <div key={status} className="flex items-center gap-1.5">
                  <div className={`w-3 h-3 rounded ${color}`} />
                  <span className="text-xs text-gray-500 capitalize">{status.replace(/_/g, ' ')}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
