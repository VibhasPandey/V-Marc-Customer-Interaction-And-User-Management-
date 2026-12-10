import DashboardPage from '@/screens/DashboardPage';
import EntryPage from '@/screens/EntryPage';
import HelpDeskForm from '@/components/forms/HelpDeskForm';
import RequestPage from '@/screens/RequestPage';
import { useRequests } from '@/hooks/useRequests';
import { useTheme } from '@/hooks/useTheme';
import type { RequestFormData } from '@/lib/requestForm';
import { routes } from '@/config/routes';
import { usePathNavigation } from '@/hooks/usePathNavigation';
import { useCreatedRequestNotice } from '@/hooks/useCreatedRequestNotice';
import MastersPage from '@/screens/MastersPage';
import { MasterOptionsProvider } from '@/hooks/useMasterOptions';

function AppRouteContent() {
  const { route, navigate } = usePathNavigation();
  const { createdCount, createdId, countFlash, showCreatedRequest } = useCreatedRequestNotice();
  const { isDark, toggleTheme } = useTheme();
  const { requests, addRequest, updateRequest } = useRequests();

  const handleRequestCreated = (form: RequestFormData, id: string) => {
    addRequest(form, id);
    showCreatedRequest(id);
    navigate(routes.dashboard);
  };

  const handleHelpDeskCreated = () => {
    navigate(routes.dashboard);
  };

  if (route === routes.newRequest) {
    return <RequestPage requestCount={128 + createdCount} countFlash={countFlash} requests={requests} isDark={isDark} onToggleTheme={toggleTheme} onCreated={handleRequestCreated} onCancel={() => navigate(routes.dashboard)} onOpenHelpDesk={() => navigate(routes.newHelpDeskRequest)} onOpenMasters={() => navigate(routes.masters)} onLogout={() => navigate(routes.home)} />;
  }

  if (route === routes.newHelpDeskRequest) {
    return <HelpDeskForm isDark={isDark} requestCount={128 + createdCount} countFlash={countFlash} onToggleTheme={toggleTheme} onCreated={handleHelpDeskCreated} onCancel={() => navigate(routes.dashboard)} onOpenRequest={() => navigate(routes.newRequest)} onOpenMasters={() => navigate(routes.masters)} onLogout={() => navigate(routes.home)} />;
  }

  if (route === routes.masters) {
    return <MastersPage requestCount={128 + createdCount} countFlash={countFlash} isDark={isDark} onToggleTheme={toggleTheme} onNavigate={(page) => {
      if (page === 'dashboard' || page === 'requests') navigate(routes.dashboard);
      else if (page === 'request') navigate(routes.newRequest);
      else if (page === 'helpDesk') navigate(routes.newHelpDeskRequest);
    }} onLogout={() => navigate(routes.home)} />;
  }

  if (route.startsWith('/requests/') && route !== routes.newRequest) {
    const requestId = decodeURIComponent(route.slice('/requests/'.length));
    const request = requests.find((item) => item.id === requestId);
    if (request) {
      return <RequestPage
        key={request.id}
        requestCount={128 + createdCount}
        countFlash={countFlash}
        requests={requests}
        isDark={isDark}
        onToggleTheme={toggleTheme}
        onCreated={handleRequestCreated}
        onUpdated={(form, id) => { updateRequest(id, form); navigate(routes.dashboard); }}
        onCancel={() => navigate(routes.dashboard)}
        onOpenHelpDesk={() => navigate(routes.newHelpDeskRequest)}
        onOpenMasters={() => navigate(routes.masters)}
        onLogout={() => navigate(routes.home)}
        selectedRequest={request}
      />;
    }
  }

  if (route !== routes.dashboard) {
    return <EntryPage isDark={isDark} onToggleTheme={toggleTheme} onEnter={() => navigate(routes.dashboard)} />;
  }

  return <>
    <DashboardPage requests={requests} requestCount={128 + createdCount} countFlash={countFlash} isDark={isDark} onToggleTheme={toggleTheme} onExitWorkspace={() => navigate(routes.home)} onNewRequest={() => navigate(routes.newRequest)} onNewHelpDeskRequest={() => navigate(routes.newHelpDeskRequest)} onOpenMasters={() => navigate(routes.masters)} onSelectRequest={(id) => navigate(routes.requestDetails(id))} />
    {createdId && <div role="status" className={`fixed bottom-6 left-1/2 z-50 -translate-x-1/2 rounded-[10px] bg-qm-text px-4 py-3 text-sm text-qm-card shadow-lg ${countFlash ? 'animate-pulse motion-reduce:animate-none' : ''}`}>Request {createdId} created</div>}
  </>;
}

export default function AppRoutes() {
  return <MasterOptionsProvider><AppRouteContent /></MasterOptionsProvider>;
}
