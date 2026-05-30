import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useGetMyReportsQuery, useCreateReportMutation, useSubmitReportMutation } from './reportsApi';
import { formatDate } from '@/lib/utils';
import { FileText, Plus, Send } from 'lucide-react';

export function ReportsPage() {
  const [showCreate, setShowCreate] = useState(false);
  const [type, setType] = useState<'daily' | 'weekly' | 'monthly'>('daily');
  const [workCompleted, setWorkCompleted] = useState('');
  const [blockers, setBlockers] = useState('');
  const [tomorrowPlan, setTomorrowPlan] = useState('');

  const { data, isLoading } = useGetMyReportsQuery();
  const [createReport, { isLoading: isCreating, error: createError }] = useCreateReportMutation();
  const [submitReport] = useSubmitReportMutation();

  const navigate = useNavigate();
  const reports = data?.data || [];

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    const now = new Date();
    const periodStart = new Date(now);
    periodStart.setHours(0, 0, 0, 0);
    const periodEnd = new Date(now);
    periodEnd.setHours(23, 59, 59, 999);

    try {
      await createReport({
        type,
        workCompleted,
        blockers: blockers || undefined,
        tomorrowPlan: tomorrowPlan || undefined,
        periodStart: periodStart.toISOString(),
        periodEnd: periodEnd.toISOString(),
      } as any).unwrap();
      setWorkCompleted('');
      setBlockers('');
      setTomorrowPlan('');
      setShowCreate(false);
    } catch {
      // handle error
    }
  };

  const statusColors: Record<string, string> = {
    draft: 'bg-gray-100 text-gray-600',
    submitted: 'bg-yellow-100 text-yellow-700',
    approved: 'bg-green-100 text-green-700',
    rejected: 'bg-red-100 text-red-700',
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Reports</h1>
          <p className="text-gray-500 mt-1">Submit and track daily, weekly, and monthly reports</p>
        </div>
        <button
          onClick={() => setShowCreate(!showCreate)}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
        >
          <Plus className="h-5 w-5" />
          New Report
        </button>
      </div>

      {showCreate && (
        <form onSubmit={handleCreate} className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
          <h2 className="text-lg font-semibold mb-4">Create Report</h2>
          {createError && (
            <div className="mb-4 bg-red-50 text-red-600 p-3 rounded-md text-sm">
              {((createError as any)?.data?.error) || 'Failed to create report. Check your input and try again.'}
            </div>
          )}
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Type</label>
              <select
                value={type}
                onChange={(e) => setType(e.target.value as any)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md"
              >
                <option value="daily">Daily Report</option>
                <option value="weekly">Weekly Report</option>
                <option value="monthly">Monthly Report</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Work Completed</label>
              <textarea
                required
                value={workCompleted}
                onChange={(e) => setWorkCompleted(e.target.value)}
                rows={4}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Describe the work you completed..."
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Blockers</label>
              <textarea
                value={blockers}
                onChange={(e) => setBlockers(e.target.value)}
                rows={2}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Any blockers or issues?"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                {type === 'daily' ? "Tomorrow's Plan" : 'Next Period Plan'}
              </label>
              <textarea
                value={tomorrowPlan}
                onChange={(e) => setTomorrowPlan(e.target.value)}
                rows={2}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="What are you planning to work on?"
              />
            </div>
            <button
              type="submit"
              disabled={isCreating}
              className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
            >
              {isCreating ? 'Creating...' : 'Create Report'}
            </button>
          </div>
        </form>
      )}

      {isLoading ? (
        <div className="text-center py-12 text-gray-500">Loading reports...</div>
      ) : reports.length === 0 ? (
        <div className="text-center py-12">
          <FileText className="h-12 w-12 text-gray-300 mx-auto mb-4" />
          <p className="text-gray-500">No reports yet</p>
          <button onClick={() => setShowCreate(true)} className="mt-4 text-blue-600 hover:text-blue-700">
            Submit your first report
          </button>
        </div>
      ) : (
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="text-left px-4 py-3 text-sm font-medium text-gray-500">Type</th>
                <th className="text-left px-4 py-3 text-sm font-medium text-gray-500">Period</th>
                <th className="text-left px-4 py-3 text-sm font-medium text-gray-500">Status</th>
                <th className="text-left px-4 py-3 text-sm font-medium text-gray-500">Submitted</th>
                <th className="text-left px-4 py-3 text-sm font-medium text-gray-500">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {reports.map((report: any) => (
                <tr
                  key={report._id}
                  className="hover:bg-gray-50 cursor-pointer"
                  onClick={() => navigate(`/reports/${report._id}`)}
                >
                  <td className="px-4 py-3 text-sm font-medium capitalize">{report.type}</td>
                  <td className="px-4 py-3 text-sm text-gray-500">
                    {formatDate(report.periodStart)} - {formatDate(report.periodEnd)}
                  </td>
                  <td className="px-4 py-3">
                    <span className={`text-xs px-2 py-1 rounded ${statusColors[report.status] || ''}`}>
                      {report.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-sm text-gray-500">
                    {report.submittedAt ? formatDate(report.submittedAt) : '-'}
                  </td>
                  <td className="px-4 py-3">
                    {report.status === 'draft' && (
                      <button
                        onClick={async (e) => {
                          e.stopPropagation();
                          try { await submitReport(report._id).unwrap(); } catch { /* */ }
                        }}
                        className="flex items-center gap-1 text-sm text-blue-600 hover:text-blue-700"
                      >
                        <Send className="h-4 w-4" /> Submit
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
