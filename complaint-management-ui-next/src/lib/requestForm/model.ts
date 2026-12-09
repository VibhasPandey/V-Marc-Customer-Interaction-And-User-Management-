export const initialForm = {
  requestId: '', sourceRef: '', callerName: '', contactNumber: '', altContactNumber: '', callerType: '', callerTypeOther: '', firmName: '', partyCode: '', state: '', district: '', city: '', cityOther: '', language: '', notifyConsent: 'Yes',
  category: '', vertical: '', redirectTo: '', description: '', jobNo: '', serialNumber: '', model: '', address: '', openDate: '',
  followUpDate: '', complaintCategory: '', preferredContact: '', emailId: '', purchaseDate: '', orderRef: '', channel: '',
  complaintDate: '', productRequirement: '', complaintFollowUpDate: '', query: '', defectReported: '', pna1: '', jobStatus: '',
  product: '', createdBy: 'HR Team', remark: '', initialNotes: '', requestSubType: '', pincode: '', couponCode: '', couponIssueType: '',
  ticketStatus: 'Open', pendingAssignee: '', dealerCustomerDetails: '', nature: '', priority: 'Normal', safetyFlag: 'No', parentRequestId: '', summary: '', expectedOutcome: '', attachments: '',
  productGroup: '', invoiceNo: '', warrantyStatus: 'Unknown', purchasedFrom: '', installationDate: '', serviceAction: '', preferredVisitSlot: '',
  servicePartner: '', partnerRefNo: '', sentToPartnerAt: '', partnerResponse: 'Awaiting', partnerVisitDate: '', replacementSerial: '', vendorClaim: '', queryType: '', cableSize: '', coreCount: '', voltageGrade: '', colour: '', batchNo: '', qtyAffected: '', siteName: '', siteTestNote: '', availableForInspection: '',
  enquiryType: '', productInterest: '', quantity: '', businessType: '', timeline: '', leadSource: '', callbackTime: '', contactConsent: '',
  gemQuantity: '', gemQuantityUnit: '',
  registeredMobile: '', programme: '', relevantSolution: '', scanDate: '', pointsClaimed: '', kycStatus: '',
  marcommItem: '', marcommIssue: '', marcommRequirement: '', marcommSize: '', marcommDate: '',
  partyType: '', cnIssue: '', cnReason: '', invoiceDate: '', cnNumber: '', cnAmount: '', salesRep: '',
  otherTopic: '',
};

export type RequestFormData = typeof initialForm;
export type FormType = 'complaint';
