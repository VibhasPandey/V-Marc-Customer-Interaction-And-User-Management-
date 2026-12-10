import type { Requester } from '@/types/helpDesk';

export const helpDeskDepartments = ['IT', 'HR', 'Admin', 'Accounts', 'Sales', 'Quality', 'Marketing', 'Asset Management', 'Query Management', 'Other'];

export const helpDeskPriorities = ['Normal', 'High', 'Urgent'];

 export const helpDeskAssignees = [
  { name: 'Aarav Sharma', department: 'IT' },
  { name: 'Ananya Verma', department: 'HR' },
  { name: 'Rohan Gupta', department: 'Admin' },
  { name: 'Priya Nair', department: 'Accounts' },
  { name: 'Vikram Singh', department: 'Sales' },
];

 export const mockRequester: Requester = {
  employeeId: 'EMP-1042',
  name: 'Your Name',
  email: 'you@company.com',
  phone: '9999999999',
  department: 'Operations',
  branch: 'Lucknow',
};
