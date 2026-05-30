import { lazy, Suspense } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { AppLayout } from '@/layouts/AppLayout';
import { ProtectedRoute } from './ProtectedRoute';
import { LoginPage } from '@/features/auth/LoginPage';
import { RegisterPage } from '@/features/auth/RegisterPage';
import { DashboardPage } from '@/app/DashboardPage';
import { ProjectsPage } from '@/features/projects/ProjectsPage';
import { ProjectDetailPage } from '@/features/projects/ProjectDetailPage';
import { TasksPage } from '@/features/tasks/TasksPage';
import { TaskDetailPage } from '@/features/tasks/TaskDetailPage';
import { WorkspacePage } from '@/features/workspace/WorkspacePage';
import { ReportsPage } from '@/features/reports/ReportsPage';
import { ReportDetailPage } from '@/features/reports/ReportDetailPage';
import { NotesPage } from '@/features/notes/NotesPage';
import { NoteDetailPage } from '@/features/notes/NoteDetailPage';
import { KnowledgeBasePage } from '@/features/knowledgebase/KnowledgeBasePage';
import { NotificationsPage } from '@/features/notifications/NotificationsPage';
import { UsersPage } from '@/features/users/UsersPage';
import { AnalyticsPage } from '@/features/analytics/AnalyticsPage';

const KanbanBoard = lazy(() => import('@/features/tasks/pages/KanbanBoard').then(m => ({ default: m.KanbanBoard })));
const SprintsPage = lazy(() => import('@/features/sprints/SprintsPage').then(m => ({ default: m.SprintsPage })));
const SprintDetail = lazy(() => import('@/features/sprints/SprintDetail').then(m => ({ default: m.SprintDetail })));
const WorkflowsPage = lazy(() => import('@/features/workflows/WorkflowsPage').then(m => ({ default: m.WorkflowsPage })));
const WebhooksPage = lazy(() => import('@/features/webhooks/WebhooksPage').then(m => ({ default: m.WebhooksPage })));
const CalendarPage = lazy(() => import('@/features/calendar/CalendarPage').then(m => ({ default: m.CalendarPage })));
const RoadmapPage = lazy(() => import('@/features/roadmap/RoadmapPage').then(m => ({ default: m.RoadmapPage })));

export function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route
        element={
          <ProtectedRoute>
            <AppLayout />
          </ProtectedRoute>
        }
      >
        <Route path="/" element={<DashboardPage />} />
        <Route path="/projects" element={<ProjectsPage />} />
        <Route path="/projects/:id" element={<ProjectDetailPage />} />
        <Route path="/tasks" element={<TasksPage />} />
        <Route path="/tasks/:id" element={<TaskDetailPage />} />
        <Route path="/workspace" element={<WorkspacePage />} />
        <Route path="/reports" element={<ReportsPage />} />
        <Route path="/reports/:id" element={<ReportDetailPage />} />
        <Route path="/notes" element={<NotesPage />} />
        <Route path="/notes/:id" element={<NoteDetailPage />} />
        <Route path="/knowledge-base" element={<KnowledgeBasePage />} />
        <Route path="/notifications" element={<NotificationsPage />} />
        <Route
          path="/users"
          element={
            <ProtectedRoute allowedRoles={['director', 'manager']}>
              <UsersPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/analytics"
          element={
            <ProtectedRoute allowedRoles={['director', 'manager']}>
              <AnalyticsPage />
            </ProtectedRoute>
          }
        />
        <Route path="/tasks/kanban" element={<Suspense fallback={<div className="p-8 text-gray-500">Loading...</div>}><KanbanBoard /></Suspense>} />
        <Route
          path="/sprints"
          element={
            <ProtectedRoute allowedRoles={['manager', 'director']}>
              <Suspense fallback={<div className="p-8 text-gray-500">Loading...</div>}><SprintsPage /></Suspense>
            </ProtectedRoute>
          }
        />
        <Route
          path="/sprints/:id"
          element={
            <ProtectedRoute allowedRoles={['manager', 'director']}>
              <Suspense fallback={<div className="p-8 text-gray-500">Loading...</div>}><SprintDetail /></Suspense>
            </ProtectedRoute>
          }
        />
        <Route
          path="/workflows"
          element={
            <ProtectedRoute allowedRoles={['manager', 'director']}>
              <Suspense fallback={<div className="p-8 text-gray-500">Loading...</div>}><WorkflowsPage /></Suspense>
            </ProtectedRoute>
          }
        />
        <Route
          path="/webhooks"
          element={
            <ProtectedRoute allowedRoles={['director']}>
              <Suspense fallback={<div className="p-8 text-gray-500">Loading...</div>}><WebhooksPage /></Suspense>
            </ProtectedRoute>
          }
        />
        <Route path="/calendar" element={<Suspense fallback={<div className="p-8 text-gray-500">Loading...</div>}><CalendarPage /></Suspense>} />
        <Route path="/roadmap" element={<Suspense fallback={<div className="p-8 text-gray-500">Loading...</div>}><RoadmapPage /></Suspense>} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
