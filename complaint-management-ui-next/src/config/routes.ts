export const routes = {
  home: '/',
  dashboard: '/dashboard',
  newRequest: '/requests/new',
  requestDetails: (id: string) => `/requests/${encodeURIComponent(id)}`,
  newHelpDeskRequest: '/help-desk/new',
} as const;
