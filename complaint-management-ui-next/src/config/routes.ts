export const routes = {
  home: '/',
  dashboard: '/dashboard',
  masters: '/masters',
  newRequest: '/requests/new',
  requestDetails: (id: string) => `/requests/${encodeURIComponent(id)}`,
  newHelpDeskRequest: '/help-desk/new',
} as const;
