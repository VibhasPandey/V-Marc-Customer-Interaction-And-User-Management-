import { useState, type FormEvent } from 'react';
import { ChevronRight, ClipboardList, Info, Link2, ListFilter, MessageSquareText, Package, Plus, Search, Trash2, X } from 'lucide-react';
import WorkspaceHeader from '@/components/WorkspaceHeader';
import WorkspaceSidebar, { type WorkspacePage } from '@/components/WorkspaceSidebar';
import BackButton from '@/components/BackButton';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useWorkspaceSidebar } from '@/hooks/useWorkspaceSidebar';
import { useMasterOptions } from '@/hooks/useMasterOptions';
import type { Request } from '@/types/requests';

type MastersPageProps = {
  requestCount: number;
  countFlash: boolean;
  isDark: boolean;
  requests: Request[];
  onToggleTheme: () => void;
  onNavigate: (page: WorkspacePage) => void;
  onLogout: () => void;
  onSearchRequest: (query: string) => boolean;
};

const masterCatalog = [
  {
    key: 'product',
    name: 'Product Master',
    description: 'Products, groups, models, and items used in requests.',
    icon: Package,
    accent: 'bg-qm-blue-tint text-qm-blue',
    groups: [
      { context: 'FMEG', detail: 'Repair / Replacement', fields: [{ name: 'Product Group', optionKey: 'product.productGroup' }, { name: 'Model', optionKey: 'product.model', dependsOn: 'Product Group', parentKey: 'product.productGroup' }] },
      { context: 'Marcomm', detail: 'All request types', fields: [{ name: 'Item', optionKey: 'product.marcomm.item' }] },
    ],
  },
  {
    key: 'complaint',
    name: 'Complaint Master',
    description: 'Complaint categories, issue types, partner responses, and related options.',
    icon: ClipboardList,
    accent: 'bg-qm-amber-tint text-qm-amber',
    groups: [
      { context: 'FMEG', detail: 'Repair / Replacement', fields: [{ name: 'Complaint Category', optionKey: 'complaint.fmeg.complaintCategory' }, { name: 'Partner Response', optionKey: 'complaint.partnerResponse' }, { name: 'Proof of Purchase', optionKey: 'complaint.proofOfPurchase' }] },
      { context: 'Marcomm', detail: 'Complaint', fields: [{ name: 'Issue Type', optionKey: 'complaint.marcomm.issueType', dependsOn: 'Item', parentKey: 'product.marcomm.item' }] },
      { context: 'Coupon', detail: 'All request types', fields: [{ name: 'Issue Type', optionKey: 'complaint.coupon.issueType' }, { name: 'Relevant Solutions', optionKey: 'complaint.coupon.relevantSolution', dependsOn: 'Issue Type', parentKey: 'complaint.coupon.issueType' }, { name: 'KYC status shown in app', optionKey: 'complaint.coupon.kycStatus' }] },
    ],
  },
  {
    key: 'enquiry',
    name: 'Enquiry Master',
    description: 'Query types, enquiry types, lead sources, and requirements.',
    icon: MessageSquareText,
    accent: 'bg-qm-violet-tint text-qm-violet',
    groups: [
      { context: 'FMEG', detail: 'Other Query', fields: [{ name: 'Query Type', optionKey: 'enquiry.fmeg.queryType' }] },
      { context: 'MVCC', detail: 'Request details', fields: [{ name: 'Query Type', optionKey: 'enquiry.mvcc.queryType' }] },
      { context: 'GEM', detail: 'Request details', fields: [{ name: 'Query Type', optionKey: 'enquiry.gem.queryType' }] },
      { context: 'Enquiry', detail: 'All enquiry requests', fields: [{ name: 'Enquiry Type', optionKey: 'enquiry.enquiry.enquiryType' }, { name: 'Lead source', optionKey: 'enquiry.enquiry.leadSource' }] },
      { context: 'Marcomm', detail: 'Enquiry', fields: [{ name: 'Requirement', optionKey: 'enquiry.marcomm.requirement', dependsOn: 'Item', parentKey: 'product.marcomm.item' }] },
    ],
  },
] as const;

export default function MastersPage({ requestCount, countFlash, isDark, requests, onToggleTheme, onNavigate, onLogout, onSearchRequest }: MastersPageProps) {
  const { wide, expanded, drawerOpen, setExpanded, setDrawerOpen, menuWidth } = useWorkspaceSidebar();
  const { getOptions, setOptions } = useMasterOptions();
  const [selectedKey, setSelectedKey] = useState<(typeof masterCatalog)[number]['key']>('product');
  const selectedMaster = masterCatalog.find((master) => master.key === selectedKey) ?? masterCatalog[0];
  const [activeField, setActiveField] = useState<{ name: string; key: string; context: string; parentKey?: string } | null>(null);
  const [activeParent, setActiveParent] = useState('');
  const [search, setSearch] = useState('');
  const [newOption, setNewOption] = useState('');
  const [feedback, setFeedback] = useState('');
  const SelectedMasterIcon = selectedMaster.icon;
  const parentOptions = activeField?.parentKey ? getOptions(activeField.parentKey) : [];
  const optionList = activeField
    ? getOptions(activeField.key, activeField.parentKey ? activeParent : undefined)
    : [];
  const visibleOptions = optionList.filter((option) => option.toLowerCase().includes(search.trim().toLowerCase()));

  const openField = (field: { name: string; optionKey: string; parentKey?: string }, context: string) => {
    setActiveField({ name: field.name, key: field.optionKey, context, parentKey: field.parentKey });
    setActiveParent(field.parentKey ? getOptions(field.parentKey)[0] ?? '' : '');
    setSearch('');
    setNewOption('');
    setFeedback('');
  };

  const addOption = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!activeField) return;
    const value = newOption.trim();
    if (!value) return;
    if (optionList.some((option) => option.toLocaleLowerCase() === value.toLocaleLowerCase())) {
      setFeedback('That option already exists.');
      return;
    }
    try {
      await setOptions(activeField.key, [...optionList, value], activeField.parentKey ? activeParent : undefined);
    } catch (error) {
      setFeedback(error instanceof Error ? error.message : 'Could not save this option.');
      return;
    }
    setNewOption('');
    setFeedback(`Added “${value}”.`);
  };

  const removeOption = async (value: string) => {
    if (!activeField) return;
    try {
      await setOptions(activeField.key, optionList.filter((option) => option !== value), activeField.parentKey ? activeParent : undefined);
    } catch (error) {
      setFeedback(error instanceof Error ? error.message : 'Could not save this change.');
      return;
    }
    setFeedback(`Removed “${value}”.`);
  };

  return (
    <div className="min-h-screen bg-qm-page text-qm-text">
      <WorkspaceHeader
        isDark={isDark}
        onToggleTheme={onToggleTheme}
        backButton={<BackButton onClick={() => onNavigate('dashboard')} label="Back to dashboard" />}
        requests={requests}
        onSearchRequest={onSearchRequest}
      />

      <WorkspaceSidebar
        wide={wide}
        expanded={expanded}
        drawerOpen={drawerOpen}
        setExpanded={setExpanded}
        setDrawerOpen={setDrawerOpen}
        menuWidth={menuWidth}
        requestCount={requestCount}
        countFlash={countFlash}
        activePage="masters"
        onNavigate={onNavigate}
        onLogout={onLogout}
      />

      <main className="min-h-screen transition-[margin] duration-300 motion-reduce:transition-none" style={{ marginLeft: wide ? menuWidth : 0 }}>
        <div className="mx-auto max-w-[1600px] px-5 pb-14 pt-9 sm:px-7 sm:pt-10 lg:px-9">
          <div className="mb-8 flex flex-col justify-between gap-5 border-b border-qm-border pb-6 sm:flex-row sm:items-end">
            <div>
              <p className="mb-2.5 text-xs font-semibold uppercase tracking-[0.12em] text-qm-muted">Workspace <span className="mx-1 text-qm-border">/</span> Administration</p>
              <h1 className="text-[32px] font-bold tracking-tight sm:text-[36px]">Masters</h1>
              <p className="mt-2 max-w-2xl text-base leading-6 text-qm-muted">Manage the dropdown options used across request categories.</p>
            </div>
            <span className="inline-flex w-fit items-center gap-2 rounded-full border border-qm-border bg-qm-card px-4 py-2.5 text-sm font-semibold text-qm-muted"><ListFilter aria-hidden className="size-4 text-qm-blue" /> 3 master lists</span>
          </div>

          <section aria-label="Master areas" className="mb-9 grid items-stretch gap-4 md:grid-cols-2 xl:grid-cols-3">
            {masterCatalog.map(({ key, name, description, icon: Icon, accent }) => {
              const active = key === selectedKey;
              return (
                <button
                  key={key}
                  type="button"
                  aria-pressed={active}
                  onClick={() => { setSelectedKey(key); setActiveField(null); }}
                  className={`flex min-h-[168px] flex-col rounded-[20px] border p-5 text-left text-qm-text transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-qm-blue sm:p-6 ${active ? 'border-qm-blue/40 bg-qm-blue-tint/35 shadow-sm' : 'border-qm-border bg-qm-card hover:border-qm-blue/30 hover:bg-qm-blue-tint/15'}`}
                >
                  <span className="mb-4 flex items-center justify-between gap-3">
                    <span className={`flex size-12 items-center justify-center rounded-2xl ${accent}`}><Icon aria-hidden className="size-5" /></span>
                    <ChevronRight aria-hidden className={`size-5 transition-transform ${active ? 'translate-x-0.5 text-qm-blue' : 'text-qm-muted'}`} />
                  </span>
                  <span className="text-base font-bold">{name}</span>
                  <span className="mt-1.5 text-sm leading-5 text-qm-muted">{description}</span>
                </button>
              );
            })}
          </section>

          <div className={`grid items-start gap-5 ${activeField ? 'xl:grid-cols-[minmax(0,1fr)_minmax(360px,0.92fr)]' : ''}`}>
          <section aria-labelledby="selected-master-title" className="min-w-0">
            <div className="mb-5 flex flex-wrap items-end justify-between gap-4 border-b border-qm-border pb-4">
              <div>
                <div className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.12em] text-qm-muted"><span className={`flex size-8 items-center justify-center rounded-xl ${selectedMaster.accent}`}><SelectedMasterIcon aria-hidden className="size-4" /></span>Master fields</div>
                <h2 id="selected-master-title" className="text-xl font-bold tracking-tight">{selectedMaster.name}</h2>
                <p className="mt-1.5 text-sm text-qm-muted">Fields are grouped by the request context where they appear.</p>
              </div>
              <span className="rounded-lg bg-qm-page px-3 py-2 text-sm font-semibold text-qm-muted">{selectedMaster.groups.length} contexts</span>
            </div>

            <div className={`grid items-start gap-4 ${activeField ? 'xl:grid-cols-2' : 'md:grid-cols-2 xl:grid-cols-3'}`}>
              {selectedMaster.groups.map((group) => (
                <Card key={`${group.context}-${group.detail}`} className="gap-0 rounded-[20px] border border-qm-border bg-qm-card p-0 text-qm-text ring-qm-border">
                  <div className="border-b border-qm-border px-5 py-4">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="text-base font-bold">{group.context}</h3>
                      <span className="rounded-lg bg-qm-page px-2.5 py-1.5 text-xs font-semibold text-qm-muted">{group.detail}</span>
                    </div>
                  </div>
                  <ul className="divide-y divide-qm-border px-5">
                    {group.fields.map((field) => {
                      const parent = 'parentKey' in field ? field.parentKey : undefined;
                      const count = getOptions(field.optionKey, parent ? getOptions(parent)[0] : undefined).length;
                      const selected = activeField?.key === field.optionKey && activeField.context === `${group.context} · ${group.detail}`;
                      return (
                        <li key={field.name}>
                          <button
                            type="button"
                            aria-pressed={selected}
                            onClick={() => openField(field, `${group.context} · ${group.detail}`)}
                            className={`group/field flex min-h-[68px] w-full items-center justify-between gap-4 py-3 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-qm-blue ${selected ? 'text-qm-blue' : 'text-qm-text'}`}
                          >
                            <span className="min-w-0">
                              <span className="block truncate text-[15px] font-semibold">{field.name}</span>
                              {'dependsOn' in field && field.dependsOn && (
                                <span className="mt-1 inline-flex items-center gap-1.5 text-xs text-qm-muted">
                                  <Link2 aria-hidden className="size-3.5 text-qm-blue" /> Depends on {field.dependsOn}
                                </span>
                              )}
                            </span>
                            <span className="flex shrink-0 items-center gap-2 text-xs font-semibold text-qm-muted"><span>{count} options</span><span className="text-qm-blue opacity-0 transition-opacity group-hover/field:opacity-100 group-focus-visible/field:opacity-100">Manage</span><ChevronRight aria-hidden className="size-4 text-qm-blue" /></span>
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                </Card>
              ))}
            </div>
          </section>

          {activeField && (
            <aside aria-label={`${activeField.name} option manager`} className="min-w-0 xl:sticky xl:top-20">
            <Card className="gap-0 rounded-[20px] border border-qm-border bg-qm-card p-0 text-qm-text ring-qm-border">
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-qm-border px-5 py-5 sm:px-6">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.12em] text-qm-blue">{activeField.context}</p>
                  <h3 className="mt-1.5 text-xl font-bold">{activeField.name}</h3>
                  <p className="mt-1.5 text-sm text-qm-muted">Add, find, or remove options for this request field.</p>
                </div>
                <Button type="button" variant="ghost" size="icon" aria-label="Close option manager" onClick={() => { setActiveField(null); setFeedback(''); }} className="size-11 rounded-xl text-qm-muted hover:bg-qm-blue-tint hover:text-qm-text"><X className="size-5" /></Button>
              </div>

              <div className="grid gap-6 p-5 sm:p-6">
                <div className="space-y-5">
                  {activeField.parentKey && (
                    <label className="block">
                      <span className="mb-2 block text-sm font-semibold">{activeField.parentKey === 'product.productGroup' ? 'Product Group' : activeField.parentKey === 'product.marcomm.item' ? 'Item' : 'Issue Type'}</span>
                      <select value={activeParent} onChange={(event) => { setActiveParent(event.target.value); setFeedback(''); }} className="h-12 w-full rounded-xl border border-qm-input bg-qm-page px-3.5 text-sm text-qm-text outline-none focus-visible:border-qm-blue/60 focus-visible:ring-2 focus-visible:ring-qm-blue/20">
                        <option value="" disabled>Select a parent option</option>
                        {parentOptions.map((option) => <option key={option} value={option}>{option}</option>)}
                      </select>
                    </label>
                  )}

                  <form onSubmit={addOption} className="space-y-2.5">
                    <label htmlFor="new-master-option" className="block text-sm font-semibold">Add an option</label>
                    <div className="flex flex-col gap-2 sm:flex-row">
                      <Input id="new-master-option" value={newOption} onChange={(event) => setNewOption(event.target.value)} placeholder="Enter option name" className="h-12 rounded-xl border-qm-input bg-qm-page px-3.5 text-sm text-qm-text placeholder:text-qm-placeholder" />
                      <Button type="submit" disabled={!newOption.trim() || (!!activeField.parentKey && !activeParent)} className="h-12 gap-2 rounded-xl bg-qm-blue px-5 text-sm font-semibold text-white hover:bg-qm-blue/90"><Plus className="size-4" /> Add option</Button>
                    </div>
                  </form>
                  <div className="flex items-start gap-2.5 rounded-xl bg-qm-blue-tint/60 px-4 py-3 text-xs leading-5 text-qm-muted">
                    <Info aria-hidden className="mt-0.5 size-4 shrink-0 text-qm-blue" />
                    <p>Updates here are reflected in the matching dropdown in New Request.</p>
                  </div>
                </div>

                <div className="min-w-0">
                  <div className="mb-3.5 flex flex-col justify-between gap-2.5 sm:flex-row sm:items-center">
                    <div><h4 className="text-base font-bold">Current options</h4><p className="mt-1 text-xs text-qm-muted">{optionList.length} {optionList.length === 1 ? 'option' : 'options'}</p></div>
                    <div className="relative w-full sm:max-w-[260px]">
                      <Search aria-hidden className="absolute left-3.5 top-3.5 size-4 text-qm-muted" />
                      <Input aria-label={`Search ${activeField.name} options`} value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search options" className="h-11 rounded-xl border-qm-input bg-qm-page pl-10 text-sm text-qm-text placeholder:text-qm-placeholder" />
                    </div>
                  </div>
                  <ul className="max-h-[360px] divide-y divide-qm-border overflow-y-auto rounded-xl border border-qm-border">
                    {visibleOptions.map((option) => (
                      <li key={option} className="flex min-h-14 items-center justify-between gap-3 px-4 py-3">
                        <span className="min-w-0 break-words text-sm font-medium">{option}</span>
                        <Button type="button" variant="ghost" size="icon" aria-label={`Remove ${option}`} onClick={() => removeOption(option)} className="size-10 shrink-0 rounded-lg text-qm-muted hover:bg-rose-50 hover:text-rose-700 dark:hover:bg-rose-950/40 dark:hover:text-rose-300"><Trash2 className="size-4" /></Button>
                      </li>
                    ))}
                    {visibleOptions.length === 0 && <li className="px-4 py-10 text-center text-sm text-qm-muted">{optionList.length ? 'No matching options.' : 'No options for this selection yet. Add one to get started.'}</li>}
                  </ul>
                </div>
              </div>
              {feedback && <p role="status" className="border-t border-qm-border px-5 py-4 text-sm font-semibold text-qm-blue sm:px-6">{feedback}</p>}
            </Card>
            </aside>
          )}
          </div>
        </div>
      </main>
    </div>
  );
}
