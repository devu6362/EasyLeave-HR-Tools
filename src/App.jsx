import { useState } from 'react';
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import ErrorBoundary from './components/ErrorBoundary';
import { ToastProvider } from './components/ToastProvider';
import { AppProvider } from './context/AppContext';
import DashboardPage from './pages/DashboardPage';
import LeaveManagementPage from './pages/LeaveManagementPage';
import ManagerDashboardPage from './pages/ManagerDashboardPage';
import HRAdminPage from './pages/HRAdminPage';
import InternshipDashboardPage from './pages/InternshipDashboardPage';
import LeaveManagementPreviewPage from './pages/LeaveManagementPreviewPage';
import RolesWorkflowPage from './pages/RolesWorkflowPage';
import DesignSystemPage from './pages/DesignSystemPage';
import RoadmapPage from './pages/RoadmapPage';

const PAGE_META = {
  dashboard: {
    title: 'Employee Dashboard',
    subtitle: 'Leave balances, pending requests, recent history & upcoming holidays',
  },
  leave: {
    title: 'Leave Management',
    subtitle: 'Apply for leave with validation, duration calculation & request history',
  },
  manager: {
    title: 'Manager Dashboard',
    subtitle: 'Review team requests and approve or reject with proper authorization',
  },
  'hr-admin': {
    title: 'HR Administration',
    subtitle: 'Employees, departments, leave types, holidays, balances & reports',
  },
  internship: {
    title: 'Internship Progress Dashboard',
    subtitle: 'Indigo HR Solutions · Weeks 1–4 milestones, task board & submissions',
  },
  wireframes: {
    title: 'Leave UI Wireframes (Week 1)',
    subtitle: 'Preserved Week 1 low-fidelity layout blueprints',
  },
  roles: {
    title: 'Roles & Workflow (Week 1)',
    subtitle: 'Employee, Manager, and HR Administrator requirements',
  },
  'design-system': {
    title: 'Design System (Week 1)',
    subtitle: 'Teal & White color palette, typography scale, and status badges',
  },
  roadmap: {
    title: 'Project Roadmap (Week 1)',
    subtitle: 'Three-phase development plan and Week 1 checklist',
  },
};

export default function App() {
  const [activePage, setActivePage] = useState('dashboard');
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const meta = PAGE_META[activePage] || PAGE_META.dashboard;

  const renderActivePage = () => {
    switch (activePage) {
      case 'leave':
        return <LeaveManagementPage />;
      case 'manager':
        return <ManagerDashboardPage />;
      case 'hr-admin':
        return <HRAdminPage />;
      case 'internship':
        return <InternshipDashboardPage />;
      case 'wireframes':
        return <LeaveManagementPreviewPage />;
      case 'roles':
        return <RolesWorkflowPage />;
      case 'design-system':
        return <DesignSystemPage />;
      case 'roadmap':
        return <RoadmapPage />;
      case 'dashboard':
      default:
        return <DashboardPage onNavigate={setActivePage} />;
    }
  };

  return (
    <ErrorBoundary>
      <ToastProvider>
        <AppProvider>
          <div className="flex min-h-screen bg-slate-50 text-slate-800">
            <Sidebar
              activePage={activePage}
              onNavigate={setActivePage}
              isOpen={isSidebarOpen}
              onClose={() => setIsSidebarOpen(false)}
            />

            <div className="flex min-w-0 flex-1 flex-col">
              <Header
                title={meta.title}
                subtitle={meta.subtitle}
                onOpenMenu={() => setIsSidebarOpen(true)}
                onNavigate={setActivePage}
              />

              <main className="mx-auto w-full max-w-7xl flex-1 p-4 sm:p-6 lg:p-8">
                {renderActivePage()}
              </main>
            </div>
          </div>
        </AppProvider>
      </ToastProvider>
    </ErrorBoundary>
  );
}
