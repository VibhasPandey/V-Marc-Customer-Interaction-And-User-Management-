import type { Request, Status } from '@/types/requests';

export const demoRequests: Request[] = [
  { id: 'QMS-2401', callerName: 'Ananya Sharma', callerType: 'Dealer', contactNumber: '98765 43210', city: 'Pune, Maharashtra', category: 'FMEG', redirectTo: 'FMEG Head / Service Team', description: 'Mixer grinder replacement is still pending after the service visit.', status: 'Open', ageHours: 57, createdLabel: '2 days ago' },
  { id: 'QMS-2398', callerName: 'Rohit Mehta', callerType: 'Customer', contactNumber: '98220 11442', city: 'Jaipur, Rajasthan', category: 'Credit Note', redirectTo: 'Dispatch / Finance', description: 'Credit note not received for the returned order.', status: 'Open', ageHours: 49, createdLabel: '2 days ago' },
  { id: 'QMS-2396', callerName: 'Priya Nair', callerType: 'Vendor', contactNumber: '98470 22119', city: 'Kochi, Kerala', category: 'Marcomm', redirectTo: 'Marketing Head', description: 'Request for the updated product catalogue and campaign assets.', status: 'Open', ageHours: 8, createdLabel: 'Today, 9:42 AM' },
  { id: 'QMS-2393', callerName: 'Sandeep Kumar', callerType: 'Dealer', contactNumber: '98100 55771', city: 'Noida, Uttar Pradesh', category: 'FMEG', redirectTo: 'FMEG Head / Service Team', description: 'Service partner is checking availability of the replacement unit.', status: 'Pending at', ageHours: 61, createdLabel: '3 days ago' },
  { id: 'QMS-2390', callerName: 'Meera Iyer', callerType: 'Customer', contactNumber: '98401 90332', city: 'Chennai, Tamil Nadu', category: 'Enquiry', redirectTo: 'Handled at Call Desk', description: 'Asked for the nearest authorised service centre.', status: 'Pending at', ageHours: 21, createdLabel: 'Yesterday, 1:15 PM' },
  { id: 'QMS-2387', callerName: 'Arjun Patel', callerType: 'Dealer', contactNumber: '98980 33104', city: 'Ahmedabad, Gujarat', category: 'Credit Note', redirectTo: 'Dispatch / Finance', description: 'Invoice copy shared with finance for credit note processing.', status: 'Pending at', ageHours: 46, createdLabel: '2 days ago' },
  { id: 'QMS-2384', callerName: 'Kavita Rao', callerType: 'Customer', contactNumber: '98450 67122', city: 'Bengaluru, Karnataka', category: 'FMEG', redirectTo: 'FMEG Head / Service Team', description: 'Service request completed and customer confirmed resolution.', status: 'Closed', ageHours: 30, createdLabel: 'Yesterday, 10:20 AM' },
  { id: 'QMS-2379', callerName: 'Dev Malhotra', callerType: 'Vendor', contactNumber: '98111 78021', city: 'Gurugram, Haryana', category: 'Coupons', redirectTo: 'Handled at Call Desk', description: 'Coupon redemption details explained over the phone.', status: 'Closed', ageHours: 12, createdLabel: 'Yesterday, 4:05 PM' },
];

export const columns: { status: Status; hint: string; color: string }[] = [
  { status: 'Open', hint: 'Needs attention', color: 'bg-qm-amber' },
  { status: 'Pending at', hint: 'With another team', color: 'bg-qm-blue' },
  { status: 'Closed', hint: 'Resolved requests', color: 'bg-qm-green' },
];
