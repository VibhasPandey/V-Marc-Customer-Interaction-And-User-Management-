import { useState, type ReactNode } from 'react';
import { Bell, Moon, Search, Sun, User, UsersCollaboration } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import vMarcLogo from '@/assets/v-marc-mark.png';
import type { Request } from '@/types/requests';
import { matchesRequestSearch } from '@/lib/requestSearch';

type WorkspaceHeaderProps = {
  isDark: boolean;
  onToggleTheme: () => void;
  backButton: ReactNode;
  centerContent?: ReactNode;
  requests: Request[];
  onSearchRequest: (query: string) => boolean;
};

export default function WorkspaceHeader({ isDark, onToggleTheme, backButton, centerContent, requests, onSearchRequest }: WorkspaceHeaderProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [searchMessage, setSearchMessage] = useState('');
  const [suggestionsOpen, setSuggestionsOpen] = useState(false);
  const [selectedSuggestion, setSelectedSuggestion] = useState(-1);
  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';
  const suggestions = searchTerm.trim()
    ? requests.filter((request) => matchesRequestSearch(request, searchTerm)).slice(0, 6)
    : [];

  const chooseSuggestion = (request: Request) => {
    setSearchTerm('');
    setSearchMessage('');
    setSuggestionsOpen(false);
    setSelectedSuggestion(-1);
    onSearchRequest(request.id);
  };

  return (
    <>
      <header className="fixed inset-x-0 top-0 z-40 h-16 border-b border-qm-border bg-qm-card">
        <div className="relative flex h-full items-center gap-3 px-4 min-[720px]:px-6">
          {/* {backButton} */}
          <div className="flex min-w-0 shrink-0 items-center gap-3">
            <img src={vMarcLogo} alt="V-Marc" className="size-10 shrink-0 object-contain min-[1200px]:hidden" />
            <div className="flex min-w-0 items-center gap-3">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-[13px] bg-qm-blue text-white shadow-[0_4px_12px_rgba(40,100,232,0.24)]">
                <UsersCollaboration aria-hidden className="size-5.5" />
              </span>
              <div className="qm-title-shine min-w-0">
                <p className="text-[18px] font-black leading-none tracking-[0.06em]">Customer Interaction and </p>
                <p className="text-[18px] font-black leading-none tracking-[0.06em]">Service Management System </p>
                {/* <p className="mt-1.5 hidden truncate text-[10px] font-semibold leading-none tracking-[0.035em] text-qm-muted min-[900px]:block">Customer Interaction &amp; Service Management</p> */}
              </div>
            </div>
          </div>
          {centerContent ?? <form className="relative mx-auto w-full min-w-0 max-w-105 min-[720px]:absolute min-[720px]:left-1/2 min-[720px]:w-[min(420px,38vw)] min-[720px]:-translate-x-1/2" onSubmit={(event) => {
            event.preventDefault();
            if (suggestionsOpen && selectedSuggestion >= 0 && suggestions[selectedSuggestion]) {
              chooseSuggestion(suggestions[selectedSuggestion]);
              return;
            }
            const query = searchTerm.trim();
            if (query && onSearchRequest(query)) setSearchMessage('');
            else {
              setSearchMessage(query ? 'No matching request found.' : 'Enter a request ID or keyword.');
              setSuggestionsOpen(Boolean(query));
            }
          }}>
            <div className="relative"><Search aria-hidden className="absolute left-4 top-3 size-4 text-qm-placeholder" /><Input aria-label="Search requests" role="combobox" aria-autocomplete="list" aria-expanded={suggestionsOpen && Boolean(searchTerm.trim())} aria-controls="workspace-search-suggestions" aria-activedescendant={selectedSuggestion >= 0 ? `workspace-search-option-${selectedSuggestion}` : undefined} placeholder="Search requests" value={searchTerm} onFocus={() => { if (searchTerm.trim()) setSuggestionsOpen(true); }} onBlur={() => setSuggestionsOpen(false)} onKeyDown={(event) => {
              if (!suggestionsOpen || !searchTerm.trim()) return;
              if (event.key === 'ArrowDown' && suggestions.length) {
                event.preventDefault();
                setSelectedSuggestion((current) => (current + 1) % suggestions.length);
              } else if (event.key === 'ArrowUp' && suggestions.length) {
                event.preventDefault();
                setSelectedSuggestion((current) => current <= 0 ? suggestions.length - 1 : current - 1);
              } else if (event.key === 'Escape') {
                setSuggestionsOpen(false);
                setSelectedSuggestion(-1);
              }
            }} onChange={(event) => { setSearchTerm(event.target.value); setSearchMessage(''); setSuggestionsOpen(true); setSelectedSuggestion(-1); }} className="h-10 rounded-full border-qm-input bg-qm-page pl-10 focus-visible:border-qm-blue/60 focus-visible:ring-[3px] focus-visible:ring-qm-blue/20 focus-visible:bg-qm-card" /></div>
            {suggestionsOpen && searchTerm.trim() && <div id="workspace-search-suggestions" role="listbox" aria-label="Matching requests" className="absolute left-0 right-0 top-full z-50 mt-2 overflow-hidden rounded-xl border border-qm-border bg-qm-card py-1 shadow-xl">
              {suggestions.length ? suggestions.map((request, index) => (
                <button key={request.id} id={`workspace-search-option-${index}`} type="button" role="option" aria-selected={selectedSuggestion === index} onMouseDown={(event) => event.preventDefault()} onClick={() => chooseSuggestion(request)} className={`flex w-full items-start gap-3 px-4 py-3 text-left transition-colors ${selectedSuggestion === index ? 'bg-qm-blue-tint' : 'hover:bg-qm-page'}`}>
                  <Search aria-hidden className="mt-0.5 size-4 shrink-0 text-qm-muted" />
                  <span className="min-w-0 flex-1"><span className="flex items-center justify-between gap-3"><span className="truncate text-sm font-semibold text-qm-text">{request.callerName || 'Unnamed caller'}</span><span className="shrink-0 text-xs font-semibold text-qm-blue">{request.id}</span></span><span className="mt-1 block truncate text-xs text-qm-muted">{request.contactNumber} · {request.category} · {request.status}</span></span>
                </button>
              )) : <p className="px-4 py-3 text-sm text-qm-muted">No matching requests</p>}
            </div>}
            {searchMessage && !suggestionsOpen && <p role="status" className="absolute left-3 right-3 top-full z-50 mt-1 rounded-lg border border-qm-border bg-qm-card px-3 py-2 text-xs font-medium text-qm-muted shadow-lg">{searchMessage}</p>}
          </form>}
          <div className="ml-auto flex shrink-0 items-center gap-2">
            <div className="hidden min-w-0 max-w-64 text-right min-[1024px]:block">
              <p className="truncate text-[15px] font-bold leading-tight tracking-tight text-qm-text">{greeting}, Support</p>
              <p className="truncate text-[11.5px] leading-tight text-qm-muted">See what's happening with your requests today.</p>
            </div>
            <span aria-hidden className="hidden h-5 w-px bg-qm-border min-[1024px]:block" />
            <Button variant="ghost" size="icon" aria-label="Notifications" className="size-9 rounded-lg text-qm-muted hover:bg-qm-blue-tint hover:text-qm-blue"><Bell className="size-4" /></Button>
            <Button variant="ghost" size="icon" aria-label="User profile" className="size-9 rounded-full border border-qm-border bg-qm-page text-qm-text hover:bg-qm-blue-tint hover:text-qm-blue"><User className="size-4" /></Button>
            <Button variant="outline" size="icon" onClick={onToggleTheme} aria-label={isDark ? 'Switch to light theme' : 'Switch to dark theme'} className="hidden size-9 rounded-lg border-qm-border bg-qm-card text-qm-text hover:bg-qm-blue-tint">{isDark ? <Sun /> : <Moon />}</Button>
          </div>
        </div>
      </header>
      <div aria-hidden className="h-16" />
    </>
  );
}

