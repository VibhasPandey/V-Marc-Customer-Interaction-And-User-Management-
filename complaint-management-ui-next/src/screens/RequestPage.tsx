import { useEffect, useState } from 'react';
import { Search } from 'lucide-react';
import { Input } from '@/components/ui/input';
import BackButton from '@/components/BackButton';
import WorkspaceHeader from '@/components/WorkspaceHeader';
import RequestForm from '@/components/forms/RequestForm';
import WorkspaceSidebar, { type WorkspacePage } from '@/components/WorkspaceSidebar';
import { useWorkspaceSidebar } from '@/hooks/useWorkspaceSidebar';
import { initialForm, type RequestFormData } from '@/lib/requestForm';
import type { Request } from '@/types/requests';

type RequestPageProps = {
  requestCount: number; countFlash: boolean; isDark: boolean;
  requests: Request[];
  onToggleTheme: () => void; onCreated: (form: RequestFormData, id: string) => void | Promise<void>; onUpdated?: (form: RequestFormData, id: string) => void | Promise<void>; onCancel: () => void; onOpenHelpDesk: () => void; onOpenMasters: () => void; onLogout: () => void;
  selectedRequest?: Request;
};

function makeInitialValues(request: Request): RequestFormData {
  if (request.formData) return { ...request.formData, requestId: request.id };
  return {
    ...initialForm,
    requestId: request.id,
    callerName: request.callerName,
    callerType: request.callerType,
    contactNumber: request.contactNumber,
    city: request.city,
    category: request.category === 'Coupons' ? 'Coupon' : request.category,
    redirectTo: request.redirectTo,
    description: request.description,
    ticketStatus: request.status === 'Pending at' ? 'Pending At' : request.status,
  };
}

export default function RequestPage({ requestCount, countFlash, isDark, requests, onToggleTheme, onCreated, onUpdated, onCancel, onOpenHelpDesk, onOpenMasters, onLogout, selectedRequest }: RequestPageProps) {
  const { wide, expanded, drawerOpen, setExpanded, setDrawerOpen, menuWidth } = useWorkspaceSidebar();
  const [message, setMessage] = useState('');
  const [messageTimer, setMessageTimer] = useState<ReturnType<typeof setTimeout>>();
  const showMessage = (text: string) => {
    setMessage(text);
    if (messageTimer) clearTimeout(messageTimer);
    setMessageTimer(setTimeout(() => setMessage(''), 2600));
  };
  useEffect(() => () => { if (messageTimer) clearTimeout(messageTimer); }, [messageTimer]);

  const handleSidebarNavigate = (page: WorkspacePage) => {
    if (page === 'dashboard' || page === 'requests') onCancel();
    else if (page === 'helpDesk') onOpenHelpDesk();
    else if (page === 'masters') onOpenMasters();
    else showMessage(selectedRequest ? 'You are already viewing this request.' : 'You are already on the new request form.');
  };
  const handleSubmit = (form: RequestFormData, id: string) => {
    if (selectedRequest) return onUpdated?.(form, id);
    return onCreated(form, id);
  };
  const editing = !!selectedRequest;

  return (
    <div className="min-h-screen bg-qm-page text-qm-text">
      <WorkspaceHeader
        isDark={isDark}
        onToggleTheme={onToggleTheme}
        backButton={<BackButton onClick={onCancel} label="Back to requests" />}
        centerContent={<form className="mx-auto w-full min-w-0 max-w-[420px] min-[720px]:absolute min-[720px]:left-1/2 min-[720px]:w-[min(420px,38vw)] min-[720px]:-translate-x-1/2" onSubmit={(event) => { event.preventDefault(); showMessage('Search is a placeholder in this preview.'); }}>
          <div className="relative"><Search aria-hidden className="absolute left-4 top-3 size-4 text-qm-placeholder" /><Input aria-label="Search" placeholder="Search" className="h-10 rounded-full border-qm-input bg-qm-page pl-[42px] focus-visible:border-qm-blue/60 focus-visible:ring-[3px] focus-visible:ring-qm-blue/20 focus-visible:bg-qm-card" /></div>
        </form>}
      />

      <WorkspaceSidebar wide={wide} expanded={expanded} drawerOpen={drawerOpen} setExpanded={setExpanded} setDrawerOpen={setDrawerOpen} menuWidth={menuWidth} requestCount={requestCount} countFlash={countFlash} activePage="request" onNavigate={handleSidebarNavigate} onLogout={onLogout} />

      <main className="min-h-screen transition-[margin] duration-300 motion-reduce:transition-none" style={{ marginLeft: wide ? menuWidth : 0 }}>
        <RequestForm
          formType="complaint"
          requests={requests}
          onCreated={handleSubmit}
          onCancel={onCancel}
          initialValues={selectedRequest ? makeInitialValues(selectedRequest) : undefined}
          editMode={editing}
          heading={<>
            <nav aria-label="Breadcrumb" className="mb-1 text-[11px] text-qm-muted">HR workspace <span className="mx-1">/</span> Requests <span className="mx-1">/</span> <span className="font-semibold text-qm-text" aria-current="page">{selectedRequest?.id ?? 'New request'}</span></nav>
            <h1 className="text-[22px] font-bold leading-tight tracking-tight">{editing ? `Update ${selectedRequest.id}` : 'Create request'}</h1>
          </>}
        />
      </main>
      {message && <div role="status" className="fixed bottom-20 left-1/2 z-[60] -translate-x-1/2 rounded-[10px] bg-qm-text px-4 py-3 text-sm text-qm-card shadow-lg">{message}</div>}
    </div>
  );
}
