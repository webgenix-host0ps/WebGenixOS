import { useParams, Link, useNavigate } from 'react-router-dom';
import { useGetReportByIdQuery, useSubmitReportMutation, useUpdateReportMutation, useApproveReportMutation, useRejectReportMutation } from './reportsApi';
import { ArrowLeft, Send, CheckCircle, XCircle } from 'lucide-react';
import { formatDate } from '@/lib/utils';
import { useAppSelector } from '@/hooks/useAppDispatch';

export function ReportDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { data, isLoading } = useGetReportByIdQuery(id!);
  const [submitReport] = useSubmitReportMutation();
  const [updateReport] = useUpdateReportMutation();
  const [approveReport] = useApproveReportMutation();
  const [rejectReport] = useRejectReportMutation();
  const user = useAppSelector((s) => s.auth.user);

  const report = data?.data;

  const handleSubmit = async () => {
    try { await submitReport(id!).unwrap(); } catch { /* */ }
  };

  const handleApprove = async () => {
    try { await approveReport(id!).unwrap(); } catch { /* */ }
  };

  const handleReject = async () => {
    const reason = prompt('Rejection reason:');
    if (reason) {
      try { await rejectReport({ id: id!, reason }).unwrap(); } catch { /* */ }
    }
  };

  if (isLoading) return <div className="text-center py-12 text-gray-500">Loading report...</div>;
  if (!report) return <div className="text-center py-12 text-gray-500">Report not found</div>;

  const userId = typeof report.userId === 'object' ? (report.userId as any)._id : report.userId;
  const isOwner = userId === user?.id;
  const isDirectorOrManager = user?.role === 'director' || user?.role === 'manager';
  const canAct = isOwner || isDirectorOrManager;

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <Link to="/reports" className="flex items-center gap-2 text-gray-400 hover:text-gray-600">
          <ArrowLeft className="h-5 w-5" /> Back to Reports
        </Link>
        <div className="flex items-center gap-2">
          {isOwner && report.status === 'draft' && (
            <button onClick={handleSubmit} className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
              <Send className="h-4 w-4" /> Submit
            </button>
          )}
          {isDirectorOrManager && report.status === 'submitted' && (
            <>
              <button onClick={handleApprove} className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700">
                <CheckCircle className="h-4 w-4" /> Approve
              </button>
              <button onClick={handleReject} className="flex items-center gap-2 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700">
                <XCircle className="h-4 w-4" /> Reject
              </button>
            </>
          )}
        </div>
      </div>

      <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100 space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 capitalize">{report.type} Report</h1>
            <p className="text-sm text-gray-500 mt-1">
              {formatDate(report.periodStart)} - {formatDate(report.periodEnd)}
            </p>
          </div>
          <span className={`text-xs px-3 py-1 rounded-full ${
            report.status === 'draft' ? 'bg-gray-100 text-gray-600' :
            report.status === 'submitted' ? 'bg-yellow-100 text-yellow-700' :
            report.status === 'approved' ? 'bg-green-100 text-green-700' :
            'bg-red-100 text-red-700'
          }`}>
            {report.status}
          </span>
        </div>

        <div>
          <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-2">Work Completed</h2>
          <p className="text-gray-900 whitespace-pre-wrap">{report.workCompleted}</p>
        </div>

        {report.blockers && (
          <div>
            <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-2">Blockers</h2>
            <p className="text-gray-900 whitespace-pre-wrap">{report.blockers}</p>
          </div>
        )}

        {report.tomorrowPlan && (
          <div>
            <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-2">
              {report.type === 'daily' ? "Tomorrow's Plan" : 'Next Period Plan'}
            </h2>
            <p className="text-gray-900 whitespace-pre-wrap">{report.tomorrowPlan}</p>
          </div>
        )}

        {report.rejectionReason && (
          <div className="bg-red-50 p-4 rounded-lg">
            <h2 className="text-sm font-semibold text-red-700 uppercase tracking-wide mb-2">Rejection Reason</h2>
            <p className="text-red-600">{report.rejectionReason}</p>
          </div>
        )}
      </div>
    </div>
  );
}
