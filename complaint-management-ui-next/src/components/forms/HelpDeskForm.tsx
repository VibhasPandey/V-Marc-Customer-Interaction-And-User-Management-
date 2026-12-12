import { ClipboardList, Paperclip, UserRound } from 'lucide-react';

import { AreaField, SelectField, TextField } from './requestFormFields';
import SectionRenderer from './SectionRenderer';
import { helpDeskRequestSection } from '@/config/forms/helpDesk';
import type { FieldApi } from '@/config/forms/types';
import { cx, enter, pageGutter, spanAll } from '@/config/requestFormStyles';
import { FormCard } from '@/components/FormCard';
import RequestSidebar, { type ChecklistItem } from './RequestSidebar';
import WorkspaceSidebar, { type WorkspacePage } from '@/components/WorkspaceSidebar';
import { useWorkspaceSidebar } from '@/hooks/useWorkspaceSidebar';
import BackButton from '@/components/BackButton';
import WorkspaceHeader from '@/components/WorkspaceHeader';
import { useHelpDeskFormState, type HelpDeskFormData, type Requester } from '@/hooks/useHelpDeskFormState';
import { helpDeskAssignees, mockRequester } from '@/config/helpDesk';
import FormActionBar from './FormActionBar';
import type { Request } from '@/types/requests';
import { useAutoScrollFormFocus } from '@/hooks/useAutoScrollFormFocus';

export type { HelpDeskFormData, Requester };

type HelpDeskFormProps = {
  isDark: boolean;
  requestCount: number;
  countFlash: boolean;
  onToggleTheme: () => void;
  onCreated: (form: HelpDeskFormData, id: string, requester: Requester) => void | Promise<void>;
  onCancel: () => void;
  onOpenRequest: () => void;
  onOpenMasters: () => void;
  onLogout: () => void;
  onSearchRequest: (query: string) => boolean;
  requester?: Requester; // later: comes from the login / SSO session
  requests: Request[];
};

export default function HelpDeskForm({ isDark, requestCount, countFlash, onToggleTheme, onCreated, onCancel, onOpenRequest, onOpenMasters, onLogout, onSearchRequest, requester = mockRequester, requests }: HelpDeskFormProps) {
  const { wide, expanded, drawerOpen, setExpanded, setDrawerOpen, menuWidth } = useWorkspaceSidebar();
  const { form: f, update, isMissing: missing, errorFor: err, isRequired, completed, requiredCount, submitError, submit: handleSubmit, reset: handleReset } =
    useHelpDeskFormState({ onCreated, requester });
  const requestApi: FieldApi<HelpDeskFormData> = { form: f, update, errorFor: err, isRequired };
  const handleFieldFocus = useAutoScrollFormFocus();

  const checklist: ChecklistItem[] = [
    { label: 'Choose the department', done: !missing('department') },
    { label: 'Write a clear summary', done: !missing('summary') },
    { label: 'Describe the issue', done: !missing('description') },
  ];

  const handleSidebarNavigate = (page: WorkspacePage) => {
    if (page === 'dashboard' || page === 'requests') onCancel();
    else if (page === 'request') onOpenRequest();
    else if (page === 'masters') onOpenMasters();
  };

  return (
    <div className="flex min-h-screen flex-col bg-qm-page text-qm-text">
      <WorkspaceHeader
        isDark={isDark}
        onToggleTheme={onToggleTheme}
        backButton={<BackButton onClick={onCancel} label="Back to dashboard" />}
        requests={requests}
        onSearchRequest={onSearchRequest}
      />

      <WorkspaceSidebar wide={wide} expanded={expanded} drawerOpen={drawerOpen} setExpanded={setExpanded} setDrawerOpen={setDrawerOpen} menuWidth={menuWidth} requestCount={requestCount} countFlash={countFlash} activePage="helpDesk" onNavigate={handleSidebarNavigate} onLogout={onLogout} />

      <main className="min-h-screen transition-[margin] duration-300 motion-reduce:transition-none" style={{ marginLeft: wide ? menuWidth : 0 }}>
      {/* Page title */}
      <div className={cx('mx-auto w-full max-w-[1600px] pb-5 pt-8', pageGutter)}>
        <p className="mb-4 text-xs font-medium text-qm-muted">Workspace <span className="mx-1">/</span> Help Desk <span className="mx-1">/</span> New request</p>
        <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">Log a Help Desk request</h1>
        <p className="mt-1.5 text-sm text-qm-muted">Choose a department and tell us what you need. It will be routed there automatically.</p>
      </div>

      <form onSubmit={handleSubmit} onFocusCapture={handleFieldFocus} onClickCapture={handleFieldFocus} noValidate className={cx('flex w-full flex-1 flex-col', enter)}>
        {submitError && <p role="alert" className="mx-auto w-full max-w-[1600px] px-4 pb-3 text-sm font-semibold text-red-700">{submitError}</p>}
        <div className={cx('mx-auto w-full max-w-[1600px] flex-1 pb-8', pageGutter)}>
          <div className="grid items-start gap-5 min-[1200px]:grid-cols-[minmax(0,1fr)_285px]">
            <div className="min-w-0 space-y-4">
              <FormCard n={1} accent="blue" icon={UserRound} title="Requester" description="Filled from your login.">
                <TextField id="employeeId" label="Employee ID" value={requester.employeeId} readOnly />
                <TextField id="requesterName" label="Name" value={requester.name} readOnly />
                <TextField id="requesterEmail" label="Official email" value={requester.email} readOnly />
                <TextField id="requesterPhone" label="Phone" value={requester.phone} readOnly />
                <TextField id="requesterDepartment" label="Your department" value={requester.department} readOnly />
                <TextField id="branch" label="Branch / location" value={requester.branch} readOnly />
              </FormCard>

              <SectionRenderer section={helpDeskRequestSection} api={requestApi} />

              <FormCard n={3} accent="amber" icon={ClipboardList} title="Assignment & follow-up" description="Set an expected due date and assign an owner.">
                <TextField id="expectedDueDate" label="Expected due date" type="date" value={f.expectedDueDate} onChange={(e) => update({ expectedDueDate: e.target.value })} />
                <SelectField id="assignee" label="Assign to" value={f.assignee} onChange={(name) => {
                  const selected = helpDeskAssignees.find((person) => person.name === name);
                  update({ assignee: name, assigneeDepartment: selected?.department ?? '' });
                }} options={helpDeskAssignees.map(({ name }) => name)} placeholder="Select assignee" />
                <SelectField id="assigneeDepartment" label="Assignee department" value={f.assigneeDepartment} onChange={() => undefined} options={f.assigneeDepartment ? [f.assigneeDepartment] : []} placeholder="Shown after selecting an assignee" disabled={!f.assignee} />
                <AreaField id="followUpMessage" label="Follow-up message" wrapperClass={spanAll} value={f.followUpMessage} disabled />
              </FormCard>

              <FormCard n={4} accent="slate" icon={Paperclip} title="Ticket information" description="System-filled details for this ticket.">
                <TextField id="ticketId" label="Ticket ID" value={f.ticketId} readOnly />
                <TextField id="ticketStatus" label="Status" value="Open" readOnly />
              </FormCard>
            </div>

            <RequestSidebar
              completed={completed}
              total={requiredCount}
              items={checklist}
              tip="Pick the department that should handle your request. It will be routed there automatically."
            />
          </div>
        </div>

        <FormActionBar
          onCancel={onCancel}
          onReset={handleReset}
          submitLabel="Create ticket"
          maxWidthClass="max-w-[1600px]"
        />
      </form>
      </main>
    </div>
  );
}
     
