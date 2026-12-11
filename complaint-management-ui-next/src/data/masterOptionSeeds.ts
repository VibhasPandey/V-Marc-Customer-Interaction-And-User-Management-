/** Initial option values for the browser-side master-data prototype. */
export const masterOptionSeeds: Record<string, Record<string, string[]>> = {
  'product.productGroup': {
    '*': ['Fan', 'Geyser', 'Switchgear', 'Other'],
  },
  'product.model': {
    Fan: ['Fan Model A', 'Fan Model B', 'Fan Model C'],
    Geyser: ['Geyser Model A', 'Geyser Model B', 'Geyser Model C'],
    Switchgear: ['Switchgear Model A', 'Switchgear Model B', 'Switchgear Model C'],
    Other: ['Other / Not listed'],
  },
  'complaint.proofOfPurchase': {
    '*': ['Invoice copy', 'Warranty card', 'Dealer bill', 'Payment receipt', 'Other'],
  },
  'product.marcomm.item': {
    '*': ['Banner', 'Hoarding', 'Wall painting', 'Branding or POP material', 'Catalogue', 'Other'],
  },
  'complaint.fmeg.complaintCategory': {
    '*': ['Not working or not starting', 'Noise or vibration', 'Heating or overheating', 'Leakage', 'Physical damage', 'Missing parts', 'Installation problem', 'Dead on arrival', 'Other'],
  },
  'complaint.partnerResponse': {
    '*': ['Awaiting', 'Acknowledged', 'Visit scheduled', 'Repaired', 'Replaced', 'Part awaited', 'Rejected (out of warranty)', 'No response'],
  },
  'complaint.marcomm.issueType': {
    '*': ['Damaged', 'Not installed', 'Wrong content', 'New request', 'Removal', 'Payment or claim'],
  },
  'complaint.coupon.issueType': {
    '*': ['Non-functioning', 'Pending KYC', 'Not received', 'Code already used', 'Points not credited', 'KYC rejected', 'Redemption or payout delay', 'Other'],
  },
  'complaint.coupon.relevantSolution': {
    'Non-functioning': ['Retry scanning the code', 'Check app and network connection', 'Verify the code is valid', 'Escalate for technical support'],
    'Pending KYC': ['Complete KYC in the app', 'Upload the requested documents', 'Check KYC status later', 'Escalate for KYC support'],
    'Not received': ['Check the registered mobile number', 'Verify eligibility', 'Request the coupon to be resent', 'Escalate for support'],
    'Code already used': ['Check redemption history', 'Verify the coupon code', 'Escalate for code verification'],
    'Points not credited': ['Refresh the points balance', 'Verify scan status', 'Allow processing time', 'Escalate for points review'],
    'KYC rejected': ['Review the rejection reason', 'Correct details and resubmit KYC', 'Escalate for KYC review'],
    'Redemption or payout delay': ['Check redemption status', 'Verify payout details', 'Allow processing time', 'Escalate for payout support'],
    Other: ['Provide guidance', 'Arrange a follow-up', 'Escalate for support'],
  },
  'complaint.coupon.kycStatus': {
    '*': ['Pending', 'Rejected', 'Approved'],
  },
  'enquiry.fmeg.queryType': {
    '*': ['Product information', 'Where to buy', 'Dealership', 'Warranty policy', 'Installation guidance', 'Feedback or suggestion', 'Complaint about service', 'Other'],
  },
  'enquiry.verticals.queryType': {
    '*': ['Order status', 'Dispatch or delivery delay', 'Short supply or packing damage', 'Technical specification or test certificate', 'Product quality concern (not asking for replacement)', 'Rate or price', 'GEM or tender related', 'Other'],
  },
  'enquiry.mvcc.queryType': {
    '*': ['Product information', 'Technical specification or test certificate', 'Order status', 'Dispatch or delivery delay', 'Short supply or packing damage', 'Rate or price', 'Product quality concern', 'Other'],
  },
  'enquiry.gem.queryType': {
    '*': ['Bid or tender clarification', 'Product or specification information', 'Rate or price', 'Order status', 'Dispatch or delivery delay', 'Short supply or packing damage', 'Contract or payment query', 'Other'],
  },
  'enquiry.enquiry.enquiryType': {
    '*': ['New dealership', 'Price or quote', 'Bulk or project requirement', 'Product information', 'Catalogue or sample', 'Follow-up on earlier lead'],
  },
  'enquiry.enquiry.leadSource': {
    '*': ['Hoarding or banner', 'Advertisement', 'Dealer or word of mouth', 'WhatsApp', 'Website', 'Other'],
  },
  'enquiry.marcomm.requirement': {
    '*': ['Damaged', 'Not installed', 'Wrong content', 'New request', 'Removal', 'Payment or claim'],
  },
};
