# QMS Request Form: Field Specification (v1)

> **Design reference only.** The source of truth for the implemented fields and their requiredness is `src/config/forms`; this specification describes an intended field set, not the code as it stands.

This document says **which fields each request type should have**, why, and how the form, routing and HR dashboard fit together. It is written against the form code you shared (`RequestForm.tsx`, `requestFormFields.tsx`, `RequestPage.tsx`, `DashboardPage.tsx`, `EntryPage.tsx`). No code is included.

**What I could not see:** `lib/requestForm` (where `categoryRouting`, `redirectOptions`, `getRequiredFields` and `callerTypes` live) and `requestFormStyles`. So where this document says "Exists" for a field, I saw it in the form code; where it talks about which fields are *currently required*, I could not verify it. Please check those against this document.

**How to read the tables**

| Column | Meaning |
|---|---|
| Key | Suggested field name. I reused your existing names (`callerName`, `jobNo`, `couponCode`, and so on) where a field already exists. |
| Required | **Req** = must be filled before the form can be submitted. **Cond** = required only in the stated situation. **Opt** = optional. **Auto** = system fills it. |
| In your form today | **Exists** = already in the code. **Change** = exists but should be modified. **New** = not in the code yet. |

---

## 1. What I found in your current form

### What is already good
- One form with a **category button row** that reveals only the fields for that category. This is the right pattern for a person typing during a live call.
- **Repair/Replacement vs Other Query** for FMEG and Verticals, with automatic redirection to the Service Team for repair/replacement. This matches your workflow.
- A **48-hour follow-up date** that is calculated automatically.
- Indian phone validation (+91, 10 digits), State, District and City dropdowns, and a progress bar that counts required fields.
- Read-only **Open date** and **Created by**.

### Gaps and issues I noticed
1. **Caller type is missing in the Repair/Replacement path.** It exists in every other path, so repair callers (dealer, customer, electrician) are not being classified. It should be a common field.
2. **Channel only lists Email and Phone**, and only appears in the Repair/Replacement block. Your Call Desk also receives **WhatsApp** and toll-free calls. Channel should be a common field for all requests.
3. **"Product requirement (Yes/No)" appears on almost every category but has no follow-up behaviour.** It looks like a lead indicator. If a caller says "Yes", Marketing should be told, whatever the main category is. Please confirm what this field is meant to do (see section 11).
4. **Credit Note and Marcomm only have a description box.** Neither captures any detail an owner would need (invoice number, amount, site address, photo).
5. **Complaint category has only one option, "Defective Item".** This is too thin for analytics.
6. **Wire and cable defects have no batch or drum field.** Your Repair/Replacement block asks for Serial No./IMEI, which suits FMEG products but not cables. Cables are traced by batch, drum or coil number.
7. **The service-partner side is not captured.** You have two third-party partners who respond on their own portals. The form has a "Job No." but no field for *which partner*, *when it was sent*, or *what they replied*.
8. **Status has Open, Pending At and Closed in the form.** You told me status is now reduced to Open and Closed. The form still shows the three-option dropdown, and "Pending At" as free text. The form and dashboard should be aligned (section 8).
9. **Status is editable on the desk form.** A brand-new request should always start as Open. Let only the owner's action change it.
10. **The follow-up date defaults to 48 hours for every category.** That rule belongs to the service-partner path. Other categories need their own deadlines.
11. **"PNA 1" is unclear to me.** It appears as a field in the repair path. Please tell me what it means (see section 11) so I can label it properly.

---

## 2. Assumptions behind this specification

Please correct any that are wrong.

1. **Verticals** = your wire and cable business lines (B2C, MVCC, GEM).
2. **Service Team** = your **two third-party service partners**, who respond in their own portals. The Call Desk follows up after 48 hours.
3. **Credit Note** queries go to the **SAP Head and team**.
4. **Enquiries and leads** go to **Marketing** (the form's `categoryRouting` may say something different, so please check).
5. **HR** is the monitoring role. It watches that requests are handled by the right team, that no request sits idle, and that all leads got a response. HR does not solve the requests.
6. Escalation rules are **not decided yet**, so section 6 gives a suggested starting set for your higher-ups to approve or change.

---

## 3. Routing logic (final)

| Category | Path chosen by the Call Desk | Goes to | Escalates to |
|---|---|---|---|
| FMEG | Repair/Replacement | **Service Team** (partner A or B) | FMEG Head |
| FMEG | Other Query | **FMEG Head** | To be decided |
| Verticals | Repair/Replacement | **Service Team** (partner A or B) | Relevant State Head |
| Verticals | Other Query | **State Head** of the caller's state | To be decided |
| Enquiry | n/a | **Marketing team** | Marketing Head |
| Marcomm | n/a | **Marketing Head** | To be decided |
| Credit Note | n/a | **SAP Head and team** | To be decided |
| Coupon | n/a | Confirm owner (Call Desk or loyalty team) | To be decided |
| Other | n/a | Call Desk picks a department | HR |

**Rules**
- The Call Desk can change the "Redirect to" value, but **a reason is required** whenever she overrides the automatic choice. HR can then see how often routing is overridden.
- For State Head routing, the **State field selects the owner**. This needs an owner list (State to State Head) kept by an admin.
- A **purchase-requirement = Yes** answer on any category should **also notify Marketing** as a lead, without changing the main owner.

---

## 4. Common fields (shown for every request)

The form's first section is "Caller details". I suggest these common blocks, in this order, because it is the order a person naturally asks questions on a call.

### 4.1 Auto-filled (the Call Desk types nothing)

| Field | Key | Required | In your form today | Notes |
|---|---|---|---|---|
| Request ID | `id` | Auto | Exists | Generated on submit. |
| Open date and time | `openDate` | Auto | Exists | Read-only. Starts every timer. |
| Created by | `createdBy` | Auto | Exists | The logged-in desk user. |
| Initial status | `status` | Auto | Change | Always **Open** on creation. Remove the status dropdown from the creation form. |
| Call or chat reference | `sourceRef` | Auto | New | Phone-system call ID or WhatsApp message ID, if available. |
| Repeat-caller banner | n/a | Auto | New | After the mobile number is typed, show "This number has N earlier requests, M still open", with links. This prevents duplicates and shows chronic issues. |

### 4.2 Caller

| Field | Key | Input | Required | In your form today | Notes |
|---|---|---|---|---|---|
| Caller name | `callerName` | Text | Req | Exists | |
| Contact number | `contactNumber` | +91, 10 digits | Req | Exists | Keep the normalizer and validation. |
| Alternate number | `altContactNumber` | 10 digits | Opt | New | Useful for dealers and site contacts. |
| Caller type | `callerType` | Dropdown | Req | Change | Make it **common for every path**. Suggested options: Customer, Dealer/Retailer, Distributor, Electrician/Contractor, Project buyer/Consultant, Company sales person, Employee, Other (with `callerTypeOther`). |
| Firm or shop name | `firmName` | Text | Cond | New | Required when caller type is Dealer, Distributor or Project buyer. |
| Customer or dealer code | `partyCode` | Text | Cond | New | Required for Credit Note. Later this can be a SAP lookup. |
| Email | `emailId` | Email | Opt | Exists | Move out of the repair block so every request can use it. |
| Preferred contact | `preferredContact` | Dropdown | Opt | Exists | Phone, WhatsApp, Email, SMS. Move to common. |
| Preferred language | `language` | Dropdown | Opt | New | Hindi, English, Other. Helps owners call back correctly. |
| OK to send updates by WhatsApp or SMS | `notifyConsent` | Yes/No | Req | New | Your workflow notifies the requester at every update. Default Yes. |

### 4.3 Location

| Field | Key | Required | In your form today | Notes |
|---|---|---|---|---|
| State | `state` | Req | Exists | Decides the State Head owner. |
| District | `district` | Req | Exists | |
| City | `city` (+ `cityOther`) | Req | Exists | |
| Pincode | `pincode` | Cond | Exists (repair only) | Make it common and required for any path that needs a visit or dispatch. Used to pick the service partner. |
| Exact address with landmark | `address` | Cond | Exists (repair only) | Required for repair/replacement, Marcomm site issues and cable site complaints. |

### 4.4 Classification (what kind of call this is)

| Field | Key | Input | Required | In your form today | Notes |
|---|---|---|---|---|---|
| Channel | `channel` | Dropdown | Req | Change | Options: Toll-free call, WhatsApp, Email, Walk-in, Other. Make common. |
| Category | `category` | Button row | Req | Exists | FMEG, Verticals, Enquiry, Marcomm, Credit Note, Coupon, Other. |
| Request path | `requestSubType` | Buttons | Cond | Exists | For FMEG and Verticals only: Repair/Replacement or Other Query. |
| Nature | `nature` | Dropdown | Req | New | Complaint, Query, Request, Lead. Lets dashboards separate complaints from information calls. |
| Priority | `priority` | Dropdown | Req | New | Normal (default), High, Urgent. |
| **Safety concern** | `safetyFlag` | Yes/No | Req | New | "Any fire, shock, burn, injury or overheating reported?" **Yes** forces Urgent and alerts management and the quality owner. This is my suggestion for an electrical manufacturer. |
| Follow-up to an earlier request | `parentRequestId` | Text/lookup | Opt | New | Links repeat calls, so you can see which problems keep coming back. |
| Purchase requirement | `productRequirement` | Yes/No | Req | Exists | Keep, but give it behaviour: **Yes** raises a lead for Marketing (section 5.3). |

### 4.5 The story

| Field | Key | Required | In your form today | Notes |
|---|---|---|---|---|
| Initial remarks while on the call | `initialNotes` | Opt | Exists | Rough notes; keep. |
| One-line summary | `summary` | Req | New | A neutral sentence the owner can read in 3 seconds. This is what the dashboard cards show. |
| Detailed description | `description` | Req | Exists | Already present in every path. Keep one shared field. |
| What does the caller expect? | `expectedOutcome` | Req | New | Repair, Replacement, Refund/Credit, Callback, Information, Other. It tells the owner what "success" means. |
| Attachments | `attachments` | Opt | New | Photos, video, PDF. Very useful for cable damage, hoardings and product defects. |
| Internal remark | `remark` | Opt | Exists | Visible only to staff. |

### 4.6 What is compulsory while the caller is still on the line?

To keep the live call short, I suggest only these are mandatory at submit time:

`callerName`, `contactNumber`, `state`, `district`, `city`, `callerType`, `channel`, `category`, `summary`, `description`, plus the few **Req** fields of the chosen type below.

Anything that needs a document, a photo or a lookup should be **Opt** on the call and completed later. Also add **Save as draft**, so the desk can finish after the call (and HR can see forgotten drafts, section 9).

---

## 5. Type-specific fields

### 5.1 FMEG (outsourced products: fans, geysers, switchgear)

**Path A: Repair/Replacement. Goes to the Service Team.**

| Field | Key | Input | Required | In your form today | Notes |
|---|---|---|---|---|---|
| Product group | `productGroup` | Dropdown | Req | New | Fan, Geyser, Switchgear, Other. |
| Product | `product` | Text or list | Req | Exists | |
| Model | `model` | Text | Req | Exists | |
| Serial number | `serialNumber` | Text | Req | Exists | Printed on the product label. Lets you trace the contract manufacturer's batch. |
| Job No. | `jobNo` | Text | Req | Exists | Clarify if this is **your** job number or the **partner's**. See section 11. |
| Purchase date | `purchaseDate` | Date | Req | Exists (optional today) | Make required, because it drives warranty status. |
| Warranty status | `warrantyStatus` | Auto | Auto | New | In warranty, Out of warranty, Unknown. Calculated from the purchase date and product group. |
| Invoice number | `invoiceNo` | Text | Cond | New | Required when warranty is "Unknown" or the claim is disputed. |
| Purchased from (dealer or shop) | `purchasedFrom` | Text | Opt | New | |
| Order ref | `orderRef` | Text | Opt | Exists | |
| Installation date | `installationDate` | Date | Opt | New | |
| Complaint category | `complaintCategory` | Dropdown | Req | Change | Replace the single "Defective Item" with: Not working or not starting, Noise or vibration, Heating or overheating, Leakage, Physical damage, Missing parts, Installation problem, Dead on arrival, Other. |
| Defect reported | `defectReported` | Text area | Req | Exists | |
| Needed action | `serviceAction` | Dropdown | Req | New | Repair or Replacement. This keeps the two outcomes distinct for reports and for vendor claims. |
| Exact address | `address` | Text area | Req | Exists | |
| Pincode | `pincode` | 6 digits | Req | Exists | |
| PNA 1 | `pna1` | Text | Req | Exists | Meaning to confirm (section 11). |
| Preferred visit time | `preferredVisitSlot` | Dropdown | Opt | New | Morning, Afternoon, Evening, Any. |
| Photo or video | `attachments` | File | Opt | New | |

**Service-partner block** (appears after "Repair/Replacement" is chosen). This is the part your form is missing, and it carries your 48-hour rule.

| Field | Key | Input | Required | In your form today | Notes |
|---|---|---|---|---|---|
| Service partner | `servicePartner` | Dropdown | Req | New | Partner A or Partner B. Auto-suggest from state or pincode once you give me the coverage areas. |
| Partner portal ticket number | `partnerRefNo` | Text | Cond | New | Required once the partner's portal gives you a number. You need it to chase them. |
| Sent to partner on | `sentToPartnerAt` | Date-time | Req | New | Defaults to now. |
| Follow-up due | `followUpDate` | Date-time | Auto | Exists | 48 hours after `sentToPartnerAt`, not after open date. |
| Partner response | `partnerResponse` | Dropdown | Opt | New | Awaiting, Acknowledged, Visit scheduled, Repaired, Replaced, Part awaited, Rejected (out of warranty), No response. Filled by the desk at follow-up. |
| Visit or resolution date | `partnerVisitDate` | Date | Opt | New | |
| Replacement unit serial | `replacementSerial` | Text | Cond | New | Required if the outcome is Replaced. |
| Vendor claim needed | `vendorClaim` | Yes/No | Opt | New | Lets you recover cost from the contract manufacturer, which matters when you outsource manufacturing under your brand. |

**Path B: Other Query. Goes to the FMEG Head.**

| Field | Key | Required | In your form today | Notes |
|---|---|---|---|---|
| Query type | `queryType` | Req | New | Product information, Where to buy, Dealership, Warranty policy, Installation guidance, Feedback or suggestion, Complaint about service, Other. |
| Product group | `productGroup` | Opt | New | |
| Model | `model` | Opt | Exists | |
| Description | `description` | Req | Exists | |
| Caller type, Purchase requirement | n/a | Req | Exists | Common fields. |

### 5.2 Verticals (wire and cable business lines)

All Verticals requests start with the **Vertical** dropdown (`vertical`, Exists). Then the path.

**Path A: Repair/Replacement. Goes to the Service Team.**

For cables, "repair" is rare and "replacement" is common, so these fields change from the FMEG block.

| Field | Key | Input | Required | In your form today | Notes |
|---|---|---|---|---|---|
| Vertical | `vertical` | Dropdown | Req | Exists | B2C, MVCC, GEM, others from `verticalMaster`. |
| Product type | `product` | Text or list | Req | Exists | Wire, Flexible cable, Power cable, and so on. |
| Size (sq mm) and number of cores | `cableSize`, `coreCount` | Text/number | Req | New | Printed on the drum, coil or label. |
| Voltage grade | `voltageGrade` | Dropdown | Opt | New | |
| Colour | `colour` | Text | Opt | New | |
| **Batch, drum or coil number** | `batchNo` | Text | Req | New | The most important traceability field for a manufacturer. Replace "Serial No./IMEI" for this vertical. |
| Quantity affected | `qtyAffected` | Number + unit | Req | New | Metres or coils. |
| Invoice number and date | `invoiceNo`, `invoiceDate` | Text, date | Req | New | At least the invoice number, or the batch number if the invoice is not available. |
| Order, PO or GEM contract number | `orderRef` | Text | Cond | Exists | Required for GEM. |
| Dealer or supplier | `purchasedFrom` | Text | Opt | New | |
| Site or project name | `siteName` | Text | Opt | New | |
| Installation date | `installationDate` | Date | Opt | New | |
| Defect type | `complaintCategory` | Dropdown | Req | Change | Insulation damage, Conductor problem (breakage, uneven strands), Colour mismatch, Marking or print fault, Short length, Low insulation reading on site test, Overheating, Packaging or transit damage, Other. |
| Defect reported | `defectReported` | Text area | Req | Exists | |
| Site test reading or observation | `siteTestNote` | Text | Opt | New | e.g. a megger reading, if the caller has one. |
| Product available for inspection | `availableForInspection` | Yes/No | Req | New | A quality person may need to see it. |
| Exact address and pincode | `address`, `pincode` | n/a | Req | Exists | |
| Photo or video | `attachments` | File | Opt | New | Strongly recommended. |

Then the same **service-partner block** as FMEG (partner, ref no, sent date, 48-hour follow-up, response, outcome). If the cable replacement is handled by Dispatch instead of the partners, tell me and I will split this.

**Path B: Other Query. Goes to the State Head.**

| Field | Key | Required | In your form today | Notes |
|---|---|---|---|---|
| Query type | `queryType` | Req | New | Order status, Dispatch or delivery delay, Short supply or packing damage, Technical specification or test certificate, Product quality concern (not asking for replacement), Rate or price, GEM or tender related, Other. |
| Order, PO or GEM number | `orderRef` | Cond | Exists | Required for order or dispatch queries. |
| Product and size | `product` | Opt | Exists | |
| Description | `description` | Req | Exists | |

### 5.3 Enquiry (leads). Goes to Marketing.

This category is also the **lead pipeline**, so it needs a few more fields than your form has today, and it needs a "first response" clock.

| Field | Key | Input | Required | In your form today | Notes |
|---|---|---|---|---|---|
| Enquiry type | `enquiryType` | Dropdown | Req | New | New dealership, Price or quote, Bulk or project requirement, Product information, Catalogue or sample, Follow-up on earlier lead. |
| Product of interest | `productInterest` | Text or list | Req | New | |
| Approximate quantity | `quantity` | Number + unit | Opt | New | |
| Business type | `businessType` | Dropdown | Req | New | Retailer, Contractor, Project or institution, Individual. (Partly overlaps `callerType`; you can merge them.) |
| Location of requirement | n/a | n/a | Req | Exists | Use the common location fields. |
| Requirement timeline | `timeline` | Dropdown | Opt | New | Immediate, Within a month, Later. |
| **Lead source** | `leadSource` | Dropdown | Req | New | Hoarding or banner, Advertisement, Dealer or word of mouth, WhatsApp, Website, Other. Lets Marketing measure what works. |
| Best time to call back | `callbackTime` | Dropdown | Opt | New | |
| Consent to be contacted | `contactConsent` | Yes/No | Req | New | |
| Purchase requirement | `productRequirement` | Yes/No | Req | Exists | |
| Description | `description` | Req | Exists | | |

**Lead tracking (filled by Marketing, not by the desk):** `firstContactedAt`, `leadStatus` (New, Contacted, Qualified, Converted, Lost), `lostReason`, `assignedSalesPerson`. This is what lets HR check "all leads were answered", and lets management see conversion.

### 5.4 Marcomm (banners, hoardings, branding). Goes to Marketing Head.

| Field | Key | Required | In your form today | Notes |
|---|---|---|---|---|
| Item | `marcommItem` | Req | New | Banner, Hoarding, Wall painting, Branding or POP material, Catalogue, Other. |
| Issue | `marcommIssue` | Req | New | Damaged, Not installed, Wrong content, New request, Removal, Payment or claim. |
| Exact site address with landmark | `address` | Req | Exists | |
| Dealer or shop name | `firmName` | Req | New | Common field. |
| Size | `marcommSize` | Opt | New | |
| Date installed or ordered | `marcommDate` | Opt | New | |
| Photo of the site | `attachments` | Opt | New | Strongly recommended. |
| Issue description | `description` | Req | Exists | |

### 5.5 Credit Note. Goes to the SAP Head and team.

| Field | Key | Input | Required | In your form today | Notes |
|---|---|---|---|---|---|
| Party type | `partyType` | Dropdown | Req | New | Customer or Dealer. |
| Party code | `partyCode` | Text | Req | New | Common field. A SAP lookup later. |
| Issue with the credit note | `cnIssue` | Dropdown | Req | New | Not received, Delayed, Amount wrong, Not showing in account, New credit note request, Other. |
| Reason | `cnReason` | Dropdown | Req | New | Return, Rate difference, Scheme or discount, Damaged or short supply, Other. |
| Invoice number and date | `invoiceNo`, `invoiceDate` | Text, date | Req | New | |
| Credit note number | `cnNumber` | Text | Cond | New | Required if one was already issued. |
| Amount (₹) | `cnAmount` | Number | Req | New | |
| Sales representative | `salesRep` | Text | Opt | New | |
| Supporting documents | `attachments` | File | Opt | New | |
| Detailed description | `description` | Req | Exists | | |

**SAP team fills when handling:** `sapDocNo`, `cnStatus` (Not raised, Raised, Posted, Rejected), `expectedPostingDate`.

### 5.6 Coupon (electrician and dealer loyalty). Owner to be confirmed.

| Field | Key | Required | In your form today | Notes |
|---|---|---|---|---|
| Coupon code(s) | `couponCode` | Cond | Exists (required) | Required for code-specific issues. Allow several codes. |
| Issue type | `couponIssueType` | Req | Exists | Today: Non-functioning, Pending KYC, Not received, Other. Suggested additions: Code already used, Points not credited, KYC rejected, Redemption or payout delay. |
| Registered mobile in the loyalty app | `registeredMobile` | Req | New | May differ from the caller's number. |
| Programme name | `programme` | Opt | New | If you run more than one. |
| Scan date and points claimed | `scanDate`, `pointsClaimed` | Opt | New | |
| KYC status shown in the app | `kycStatus` | Opt | New | Pending, Rejected, Approved. |
| Screenshot | `attachments` | Opt | New | |
| Description | `description` | Req | Exists | |

> **Privacy.** Do not store Aadhaar numbers, bank account numbers or ID document images in this form. Record only the **KYC status**. Please have your legal team confirm this against India's data-protection law.

### 5.7 Other. Call Desk decides the department.

| Field | Key | Required | In your form today | Notes |
|---|---|---|---|---|
| Topic | `otherTopic` | Req | New | Short title. |
| Which department should handle this | `redirectTo` | Req | Exists | The Call Desk picks from the redirect options. |
| Purchase requirement | `productRequirement` | Req | Exists | |
| Description | `description` | Req | Exists | |

---

## 6. Routing, follow-up and escalation block

This is the part that delivers your second goal: **the owner must act, or it escalates.** Today the form only has `redirectTo` and a follow-up date. I suggest this block:

| Field | Key | Required | In your form today | Notes |
|---|---|---|---|---|
| Redirect to (team or head) | `redirectTo` | Req | Exists | Automatic by category and path. |
| Override reason | `redirectOverrideReason` | Cond | New | Required only if the desk changes the automatic route. |
| Named owner | `ownerId` | Auto | New | Taken from the owner list (state-wise or team-wise). The "team" alone is not enough; one named person is accountable. |
| Backup owner | `backupOwnerId` | Auto | New | Used when the owner is absent. |
| Acknowledge by | `ackDueAt` | Auto | New | Suggested: 4 working hours. |
| Action due by | `dueAt` | Auto | New | Based on priority. |
| Follow-up date | `followUpDate` | Auto/Edit | Exists | 48 hours for the service-partner path; equal to `dueAt` otherwise. |
| People to notify | n/a | Auto | New | Caller, owner, relevant head. |
| Resolved on the call | `resolvedOnCall` | Yes/No | New | If yes, the desk logs the answer and closes the request. This gives a first-call-resolution percentage. |

### Suggested starting deadlines (for your higher-ups to approve)

| Item | Suggested |
|---|---|
| Owner must acknowledge | within 4 working hours |
| Action due, Normal | 48 hours |
| Action due, High | 24 hours |
| Action due, Urgent or safety concern | 4 hours |
| Service partner follow-up | 48 hours (your current rule) |
| Lead first response | within 24 hours |
| Reminder to owner | at 75% of the time used |
| Escalation | when the due time passes |

### Escalation ladder: to decide

Escalation is not decided yet. Here is a template for you to fill in with names and roles.

| Category or path | Level 1: owner | Level 2: if overdue | Level 3: if still overdue |
|---|---|---|---|
| FMEG Repair/Replacement | Service partner (chased by Call Desk) | FMEG Head | Management |
| FMEG Other Query | FMEG Head | ? | ? |
| Verticals Repair/Replacement | Service partner (chased by Call Desk) | State Head | ? |
| Verticals Other Query | State Head | ? | ? |
| Enquiry | Marketing team | Marketing Head | ? |
| Marcomm | Marketing Head | ? | ? |
| Credit Note | SAP team | SAP Head | ? |
| Coupon | ? | ? | ? |
| Other | Chosen department | HR | ? |

HR should receive a copy at every escalation, since HR's job is to see what is stuck.

---

## 7. Owner and closure fields (filled when the owner works the request, not by the desk)

You said the owner must **take action and log it back**. These fields make that enforceable.

| Field | Key | Required | Notes |
|---|---|---|---|
| Acknowledged at | `acknowledgedAt` | Auto | Set when the owner first opens or accepts the request. |
| Action taken | `actionTaken` | Req | Dropdown plus remark, e.g. Called customer, Visit scheduled, Part ordered, Replacement dispatched, Credit note raised, Lead contacted, Information given, Forwarded to another team. |
| Action remark | `actionRemark` | Req | Free text. |
| Next follow-up date | `nextFollowUpAt` | Cond | Required if the request is staying open. |
| Waiting on | `waitingOn` | Cond | See section 8. |
| Re-routed to | `reroutedTo` | Cond | If the owner passes it on, a reason is required. Count this for HR. |
| Last activity at | `lastActionAt` | Auto | The idle-time clock for the dashboard. |
| Closure reason | `closureReason` | Req on close | Resolved, Information given, Duplicate, Invalid or rejected, Customer not reachable, Not in warranty, Converted (leads), Lost (leads). |
| Closing remark | `closingRemark` | Req on close | |
| Caller informed | `callerInformed` | Req on close | Yes or No. |
| Caller satisfied | `callerSatisfied` | Opt | Yes, No, Not confirmed. Useful for later reporting. |
| Closed by and at | `closedBy`, `closedAt` | Auto | |
| Reopened | `reopenedAt`, `reopenReason` | Cond | Allow reopening a closed request when the problem comes back, instead of making a new one. |

**Extra for cable quality complaints (filled by the quality team later; add when you have that role):** batch confirmed, root-cause category (material, process, handling or transit, installation, other), batch put on hold (yes or no), corrective action note.

**Extra for FMEG vendor claims:** claim raised, claim amount, claim recovered.

---

## 8. Status model with only Open and Closed

With only two statuses, a Kanban board has only two columns, and a request that waits on a service partner looks the same as one nobody has touched. I suggest:

- **Store only `status` = Open or Closed.** Keep it simple.
- Store a separate **`waitingOn`** field (empty, or the name of the partner, team or person). This replaces "Pending At" without adding a third status.
- **Calculate** a **health indicator** for each open request from the dates. Nobody sets it by hand:

| Health | Rule (suggested) |
|---|---|
| **New, not acknowledged** | Open, no `acknowledgedAt` yet |
| **In progress** | Acknowledged and the next follow-up is in the future |
| **Waiting on third party** | `waitingOn` is a service partner |
| **Due soon** | 75% of the time to `dueAt` has passed |
| **Overdue** | Past `dueAt` |
| **Idle** | No `lastActionAt` update for 24 hours (adjustable) |
| **Escalated** | An escalation level has fired |
| **Closed** | Status is Closed |

This is what lets the HR dashboard answer "which requests are idle?" and "is everything where it should be?" while the database keeps the simple Open and Closed you asked for.

**Form change:** remove the "Ticket status" and "Pending at" fields from the new-request form. A new request is always Open. Status and `waitingOn` change only through the owner's action log (section 7).

---

## 9. Dashboard suggestions (HR and centralised view)

### 9.1 What HR needs to see (from your requirement)

| HR question | What the dashboard shows | Fields used |
|---|---|---|
| Are requests handled by the right team? | Count of requests per team, and a **Re-routed** list with reasons | `redirectTo`, `reroutedTo`, `redirectOverrideReason` |
| Are there idle forms left? | An **Idle** counter and list; **Draft** forms never submitted | `lastActionAt`, `status`, draft flag |
| Were all leads answered? | **Leads with no first response**, and response time | `category`, `firstContactedAt`, `leadStatus` |
| What is overdue or escalated? | A strip of counts at the top, each clickable | `dueAt`, `escalationLevel` |
| Which team is slowest? | Average time to acknowledge and to close, by team | `acknowledgedAt`, `closedAt`, `redirectTo` |
| Are the service partners responding in 48 hours? | Partner A vs Partner B response time and the number past 48 hours | `servicePartner`, `sentToPartnerAt`, `partnerResponse` |

### 9.2 Layout

1. **"Needs attention" strip at the very top:** Not acknowledged, Due soon, Overdue, Idle, Escalated, Leads waiting, Drafts. Each number is clickable and filters the list below.
2. **Your existing four metric cards** (Total, Open, Pending, Closed). Replace "Pending" with **Waiting on third party**, which matches the two-status model.
3. **Two or three charts:** requests by category (and by day), ageing buckets (0-24h, 1-2 days, 2-5 days, 5+ days), and workload by team.
4. **Lead funnel:** New, Contacted, Qualified, Converted, Lost.
5. **The Kanban board or other list view** (below).

### 9.3 Options for the Kanban board

Because status is only Open or Closed, columns cannot be "Open | Pending | Closed" any more. Choose one of these.

| Option | Columns | Good for | Weakness |
|---|---|---|---|
| **A. By owner team** (recommended default) | Service Team, FMEG Head, State Heads, Marketing, SAP team, Call Desk, Closed (last 7 days) | HR's job of checking requests are with the right team; shows load per team | Columns can get uneven in size |
| **B. By health** | New, In progress, Waiting on partner, Due soon or Overdue, Closed | Quickly spotting trouble | Cards move automatically, so it feels less like a classic board |
| **C. By category** | FMEG, Verticals, Enquiry, Marcomm, Credit Note, Coupon, Other | Understanding volume by topic | Does not show who holds the problem |

**My recommendation:** build **Option A as the board**, with each card showing a small coloured **health badge** (from section 8) and age. Add a **toggle for Option B**. Provide a **Table view** with sortable columns for audits and exports. A board alone is not enough for HR monitoring; the table and the "needs attention" strip do most of the real work.

**Important design rule:** make the board **read-only for HR**. Do not let anyone drag cards to change status. Status should change only when the owner logs an action, otherwise the audit trail (and the "owner must log back" rule) can be bypassed.

### 9.4 Card content suggestions (building on your current `RequestCard`)

Request ID, caller name and type, one-line summary (not the full description), category badge, **owner name** (not just team), health badge, age, due time, and a small icon if the safety flag is on. Keep the 48-hour badge for service-partner requests.

### 9.5 Later improvements

Repeat callers, repeat problems by batch or defect type, source of leads (hoarding vs dealer vs WhatsApp), first-call resolution percentage, weekly report export to Excel or PDF, and a scheduled email of the "needs attention" counts to HR.

---

## 10. Making the form comfortable for one person on a live call

- Ask in this order: name, number, location, caller type, category, then the details.
- Use dropdowns and buttons instead of typing wherever possible.
- Show the repeat-caller banner as soon as the mobile number is entered.
- **Save as draft**, with HR visibility of old drafts.
- Keep the progress bar and "Before you submit" checklist (they are good). Add the checklist items "Safety concern asked" and "Caller told the request ID".
- At submit, show the **Request ID** clearly, so the Call Desk can read it to the caller. Your workflow already notifies the requester.
- Keep sections 1, 2 and 4 visible from the start, and reveal the type-specific section only after a category is chosen, as you do now.

---

## 11. Open questions for you

1. **What is "PNA 1"?** (It appears in the repair block and in the service form.) I want to label it properly.
2. **Is "Job No." your own number or the partner's portal number?** If it is yours, I recommend adding `partnerRefNo` for the partner's number.
3. **What does "Product requirement (Yes/No)" mean?** I assumed "the caller also wants to buy something." If so, "Yes" should alert Marketing.
4. **Who handles Coupon and KYC queries?** Call Desk, Marketing, or a loyalty team?
5. **How are the two service partners divided?** By state, by product (fans vs geysers vs cables), or both?
6. **Who handles cable replacement?** The Service Team (partners), or Dispatch?
7. **Is there a quality or QA person for wire complaints?** If yes, they should be informed of every cable quality complaint, and the quality fields in section 7 apply.
8. **Escalation ladder and deadlines:** please fill in the table in section 6.
9. **HR's role:** read-only monitoring, or can HR also reassign requests?
10. **Does `categoryRouting` in your code send Enquiry to Marketing, or to the HR desk as in your earlier diagram?**

---

## 12. Suggested order of work

1. Make the **common fields** common (caller type, channel, pincode, email, preferred contact) and add summary, priority, safety flag and expected outcome.
2. Add the **service-partner block** and move the 48-hour clock to "sent to partner".
3. Add the **type-specific fields** for Verticals (batch and drum), Credit Note, Marcomm and Enquiry.
4. Add the **owner action log and closure fields**, then the Open/Closed plus `waitingOn` plus health model.
5. Rebuild the dashboard with the "needs attention" strip, the team-based board and the table view.
6. Add attachments, drafts and the repeat-caller banner.
7. Add escalation timers once the ladder is decided, then the analytics and reports.
