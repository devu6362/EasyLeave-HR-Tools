import { useState } from 'react';
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import DashboardPage from './pages/DashboardPage';
import LeaveManagementPreviewPage from './pages/LeaveManagementPreviewPage';
import RolesWorkflowPage from './pages/RolesWorkflowPage';
import DesignSystemPage from './pages/DesignSystemPage';
import RoadmapPage from './pages/RoadmapPage';

/**
 * App.jsx
 * -------
 * Root application layout shell for EasyLeave HR Tools (Week 1 Foundation).
 * Manages:
 *   1. activePage   — switches between Week 1 UI preview views
 *   2. mobileMenu   — toggles the responsive sidebar drawer on smaller screens
 */
const PAGE_META = {
  dashboard: {
    title: 'Dashboard Overview',
    subtitle: 'EasyLeave HR Tools · Initial Teal & White UI Foundation',
  },
  wireframes: {
    title: 'Leave UI Wireframe',
    subtitle: 'Non-functional layout previews for Week 2+ development',
  },
  roles: {
    title: 'Roles & Workflow',
    subtitle: 'Employee, Manager, and HR Administrator requirements',
  },
  'design-system': {
    title: 'Design System',
    subtitle: 'Color palette, typography scale, and status badges',
  },
  roadmap: {
    title: 'Project Roadmap',
    subtitle: 'Three-phase development plan and Week 1 checklist',
  },
};

export default function App() {
  const [activePage, setActivePage] = useState('dashboard');
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const meta = PAGE_META[activePage] || PAGE_META.dashboard;

  const renderActivePage = () => {
    switch (activePage) {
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
    <div className="flex min-h-screen bg-slate-50 text-slate-800">
      {/* Responsive Left Sidebar */}
      <Sidebar
        activePage={activePage}
        onNavigate={setActivePage}
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
      />

      {/* Right Main Column */}
      <div className="flex min-w-0 flex-1 flex-col">
        <Header
          title={meta.title}
          subtitle={meta.subtitle}
          onOpenMenu={() => setIsSidebarOpen(true)}
        />

        <main className="mx-auto w-full max-w-7xl flex-1 p-4 sm:p-6 lg:p-8">
          {renderActivePage()}
        </main>
      </div>
    </div>
  );
}
