import DashboardPage from '@/screens/DashboardPage';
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
import { createHelpDeskTicket } from '@/lib/apiClient';

function AppRouteContent() {
  const { route, navigate } = usePathNavigation();
  const { createdId, countFlash, showCreatedRequest } = useCreatedRequestNotice();
  const { isDark, toggleTheme } = useTheme();
  const { requests, loadError, addRequest, updateRequest } = useRequests();
  const searchRequest = (query: string) => {
    const normalizedQuery = query.toLocaleLowerCase();
    const request = requests.find((item) => [
      item.id,
      item.callerName,
      item.callerType,
      item.contactNumber,
      item.city,
      item.category,
      item.redirectTo,
      item.pendingAssignee,
      item.description,
    ].some((value) => value?.toLocaleLowerCase().includes(normalizedQuery)));
    if (!request) return false;
    navigate(routes.requestDetails(request.id));
    return true;
  };

  const handleRequestCreated = async (form: RequestFormData, id: string) => {
    await addRequest(form, id);
    showCreatedRequest(id);
    navigate(routes.dashboard);
  };

  const handleHelpDeskCreated = async (form: Parameters<typeof createHelpDeskTicket>[0], id: string, requester: Parameters<typeof createHelpDeskTicket>[2]) => {
    await createHelpDeskTicket(form, id, requester);
    navigate(routes.dashboard);
  };

  if (route === routes.newRequest) {
    return <RequestPage requestCount={requests.length} countFlash={countFlash} requests={requests} isDark={isDark} onToggleTheme={toggleTheme} onCreated={handleRequestCreated} onCancel={() => navigate(routes.dashboard)} onOpenHelpDesk={() => navigate(routes.newHelpDeskRequest)} onOpenMasters={() => navigate(routes.masters)} onLogout={() => navigate(routes.home)} onSearchRequest={searchRequest} />;
  }

  if (route === routes.newHelpDeskRequest) {
    return <HelpDeskForm isDark={isDark} requestCount={requests.length} countFlash={countFlash} onToggleTheme={toggleTheme} onCreated={handleHelpDeskCreated} onCancel={() => navigate(routes.dashboard)} onOpenRequest={() => navigate(routes.newRequest)} onOpenMasters={() => navigate(routes.masters)} onLogout={() => navigate(routes.home)} onSearchRequest={searchRequest} />;
  }

  if (route === routes.masters) {
    return <MastersPage requestCount={requests.length} countFlash={countFlash} isDark={isDark} onToggleTheme={toggleTheme} onNavigate={(page) => {
      if (page === 'dashboard' || page === 'requests') navigate(routes.dashboard);
      else if (page === 'request') navigate(routes.newRequest);
      else if (page === 'helpDesk') navigate(routes.newHelpDeskRequest);
    }} onLogout={() => navigate(routes.home)} onSearchRequest={searchRequest} />;
  }

  if (route.startsWith('/requests/') && route !== routes.newRequest) {
    const requestId = decodeURIComponent(route.slice('/requests/'.length));
    const request = requests.find((item) => item.id === requestId);
    if (request) {
      return <RequestPage
        key={request.id}
        requestCount={requests.length}
        countFlash={countFlash}
        requests={requests}
        isDark={isDark}
        onToggleTheme={toggleTheme}
        onCreated={handleRequestCreated}
        onUpdated={async (form, id) => { await updateRequest(id, form); navigate(routes.dashboard); }}
        onCancel={() => navigate(routes.dashboard)}
        onOpenHelpDesk={() => navigate(routes.newHelpDeskRequest)}
        onOpenMasters={() => navigate(routes.masters)}
        onLogout={() => navigate(routes.home)}
        onSearchRequest={searchRequest}
        selectedRequest={request}
      />;
    }
  }

  return <>
    <DashboardPage requests={requests} dataError={loadError} requestCount={requests.length} countFlash={countFlash} isDark={isDark} onToggleTheme={toggleTheme} onExitWorkspace={() => navigate(routes.home)} onNewRequest={() => navigate(routes.newRequest)} onNewHelpDeskRequest={() => navigate(routes.newHelpDeskRequest)} onOpenMasters={() => navigate(routes.masters)} onSelectRequest={(id) => navigate(routes.requestDetails(id))} onSearchRequest={searchRequest} />
    {createdId && <div role="status" className={`fixed bottom-6 left-1/2 z-50 -translate-x-1/2 rounded-[10px] bg-qm-text px-4 py-3 text-sm text-qm-card shadow-lg ${countFlash ? 'animate-pulse motion-reduce:animate-none' : ''}`}>Request {createdId} created</div>}
  </>;
}

export default function AppRoutes() {
  return <MasterOptionsProvider><AppRouteContent /></MasterOptionsProvider>;
}
