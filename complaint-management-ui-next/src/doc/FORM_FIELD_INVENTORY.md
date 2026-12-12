# Request form field inventory

> **Historical reference only.** The source of truth for the fields the form renders is now `src/config/forms`; this inventory describes an older, larger field set and is kept for context.

This document records the fields rendered by the current `RequestForm` and the rules that control them. It is intended as a porting reference for another branch. Check the source files before copying because options and rules can change independently.

## Form modes and field conventions

The UI has two modes: **Service** (`formType === 'service'`) and **Complaint/request** (`formType === 'complaint'`). Required status is determined by `getRequiredFields()` in `src/lib/requestForm.ts`, not just by whether a field has a `required` prop in JSX. `*` means mandatory at submission for the stated condition. All other fields are optional unless marked read-only/system populated. Optional alternate numbers still validate if entered.

`TextField` uses a text input unless a `type` is specified. `AreaField` is a multiline text area. `SelectField` is a single-choice dropdown. The category and request path controls are button groups (single selected choice), not dropdowns. Required strings are checked after trimming. The primary and alternate phone fields normalize to up to 10 digits, display `+91`, and validate as Indian phone numbers; blank alternate number is accepted.

## Service form

| Section | Field / key | Control and options | Required / behavior |
|---|---|---|---|
| Location details | State `state` | Dropdown; Indian states/UTs from `indiaLocations.ts` | * |
| Location details | District `district` | Dependent dropdown; districts depend on state | *; disabled until state selected |
| Location details | City `city` | Dependent dropdown; cities depend on state and district | *; disabled until district selected; includes `Other` |
| Location details | City name `cityOther` | Text; shown when city is `Other` | * when shown |
| Customer & job information | Job No. `jobNo` | Text | * |
| Customer & job information | Serial No. / IMEI `serialNumber` | Text | * |
| Customer & job information | Model `model` | Text | * |
| Customer & job information | Title `title` | Dropdown: `Mr`, `Miss`, `Mrs` | * |
| Customer & job information | Customer Name `callerName` | Text | * |
| Customer & job information | Contact No. `contactNumber` | Indian phone input with `+91` prefix | *; valid 10-digit Indian number |
| Customer & job information | Open Date `openDate` | `datetime-local` input | Read-only; initialized to current local date/time |
| Customer & job information | Address `address` | Multiline text | * |
| Customer & job information | Residence number `residenceNumber` | Text | Optional |
| Customer & job information | Landmark `landmark` | Text | Optional |
| Customer & job information | Area `area` | Text | Optional |
| Customer & job information | PNA 1 `pna1` | Text | * |
| Complaint & purchase details | Complaint Category `complaintCategory` | Dropdown: `Defective Item` | Optional in service mode |
| Complaint & purchase details | Purchase Date `purchaseDate` | Date | Optional in service mode |
| Complaint & purchase details | Order Ref `orderRef` | Text | Optional |
| Complaint & purchase details | Product `product` | Text | * |
| Complaint & purchase details | Channel `channel` | Dropdown: `Email`, `Phone` | Optional |
| Complaint & purchase details | Created By `createdBy` | Text | Read-only; default `Support` |
| Complaint & purchase details | Job Status `jobStatus` | Dropdown: `Open`, `Pending`, `Closed` | * |
| Follow-up & contact preferences | Follow-up Date `followUpDate` | `datetime-local` | Read-only; 48 hours after open date |
| Follow-up & contact preferences | Preferred Contact `preferredContact` | Dropdown: `Phone`, `Email`, `WhatsApp`, `SMS`, `Other` | Optional |
| Follow-up & contact preferences | Email ID `emailId` | Email input | Optional |
| Follow-up & contact preferences | Defect Reported `defectReported` | Multiline text | * |
| Follow-up & contact preferences | Description `description` | Multiline text | Optional; extra details |
| Additional information | Remark `remark` | Multiline text | Optional; internal note |

The service submission payload also sets category to `Service Team`, routes to `FMEG Head / Service Team`, and combines `defectReported` plus `description` into the submitted description. These are submission behaviors rather than visible fields.

## Complaint/request form: common fields

The request form starts with category `FMEG` selected and its default route. Category-specific and shared sections below are shown only after a category is selected.

| Section | Field / key | Control and options | Required / behavior |
|---|---|---|---|
| Request type | Category `category` | Button group: `FMEG`, `Verticals`, `Enquiry`, `Coupon`, `Marcomm`, `Credit Note`, `Other` | *; selecting it sets the default route and clears request subtype |
| Caller details | Caller number `contactNumber` | Indian phone input with `+91` prefix | *; valid 10-digit Indian number; may show count of earlier requests for that number |
| Caller details | Title `title` | Dropdown: `Mr`, `Miss`, `Mrs` | * |
| Caller details | Caller name `callerName` | Text | * |
| Caller details | Alternate number `altContactNumber` | Indian phone input with `+91` prefix | Optional; if entered it must be a valid 10-digit Indian number |
| Caller details | Caller type `callerType` | Dropdown: `Customer`, `Dealer/Retailer`, `Distributor`, `Electrician/Contractor`, `Project buyer/Consultant`, `Company sales person`, `Employee`, `Other` | * |
| Caller details | Specify caller type `callerTypeOther` | Text; shown for caller type `Other` | * when shown |
| Caller details | Business name `firmName` / Dealer or shop name | Text; label is `Dealer or shop name` for Marcomm, otherwise `Business name` | * for caller types `Dealer/Retailer`, `Distributor`, `Project buyer/Consultant`; also required for Marcomm category |
| Caller details | Customer code `partyCode` | Text | * for Credit Note; optional elsewhere |
| Caller details | GST No. `gstNo` | Text | Optional |
| Caller details | Email `emailId` | Email input | Optional |
| Caller details | Preferred contact `preferredContact` | Dropdown: `Phone`, `WhatsApp`, `Email`, `SMS` | Optional |
| Location | Address `address` | Multiline text | Optional generally; * for FMEG/Verticals repair/replacement |
| Location | Residence number `residenceNumber` | Text | Optional |
| Location | Landmark `landmark` | Text | Optional |
| Location | Area `area` | Text | Optional |
| Location | Pincode `pincode` | Text, digits only, max 6 | Optional generally; * for FMEG/Verticals repair/replacement |
| Location | State `state` | Dependent dropdown; Indian states/UTs | * |
| Location | District `district` | Dependent dropdown; based on selected state | *; disabled until state selected |
| Location | City `city` | Dependent dropdown; based on selected district; includes `Other` | *; disabled until district selected |
| Location | City name `cityOther` | Text; shown when city is `Other` | * when shown |
| Classification | Channel of contact `channel` | Dropdown: `Toll-free call`, `WhatsApp`, `Email`, `Walk-in`, `Other` | * |
| Classification | Nature `nature` | Dropdown: `Complaint`, `Query`, `Request`, `Lead` | * |
| Classification | Priority `priority` | Dropdown: `Normal`, `High`, `Urgent` | *; defaults to `Normal` |
| Classification | Purchase requirement `productRequirement` | Dropdown: `Yes`, `No` | * |
| Classification | Initial remarks / notes `initialNotes` | Multiline text | Optional |

## Complaint/request: FMEG and Verticals

Shown when category is `FMEG` or `Verticals`. Request path is a button group with `Repair/Replacement` and `Other Query`; it is required for either category.

| Field / key | Control and options | Required / behavior |
|---|---|---|
| Vertical `vertical` | Dropdown: `MVCC`, `GEM`, `B2C`, `EXPORT`, `DATA CENTER`, `OEM SALES` | * for Verticals only |
| Request path `requestSubType` | Button group: `Repair/Replacement`, `Other Query` | * for FMEG/Verticals; repair path sets route to Service Team |
| Brand `brand` | Text | Read-only; default `V-Marc`; repair/replacement path |
| Product group `productGroup` | Dropdown: `Fan`, `Geyser`, `Switchgear`, `Other` | * for repair/replacement; optional for FMEG Other Query |
| Call type `callType` | Dropdown: `Repair`, `Install`, `Re-Install` | * for repair/replacement |
| Call source `callSource` | Dropdown: `Customer Helpline`, `Dealer`, `Distributor`, `Direct Walkin`, `HO Escalation` | * for repair/replacement |
| Job No. `jobNo` | Text | * for repair/replacement |
| Serial No. / IMEI `serialNumber` | Text | * for repair/replacement |
| Model `model` | Dropdown: `VM-BLDC-1200`, `VM-CF-1200`, `VM-GH-15L`, `VM-GH-25L` | * for repair/replacement; optional text field in FMEG Other Query |
| Product `product` | Dropdown: `BLDC Fan`, `Ceiling Fan`, `Geyser` | * for repair/replacement; selecting a fan also sets product group to Fan; free-text optional field in Verticals Other Query |
| Exact address `address` | Multiline text | * for repair/replacement |
| Pincode `pincode` | Text, digits only, max 6 | * for repair/replacement |
| PNA 1 `pna1` | Text | * for repair/replacement |
| Purchase date `purchaseDate` | Date | * for repair/replacement |
| Proof of purchase `invoiceNo` | Dropdown: `Invoice copy`, `Warranty card`, `Dealer bill`, `Payment receipt`, `Other` | * when warranty status is `Unknown`; managed in Complaint Master |
| Warranty end date `warrantyEndDate` | Date | * for repair/replacement |
| Warranty status `warrantyStatus` | Text | Read-only; default `Unknown` |
| Invoice number `invoiceNo` | Text | * when warranty status is `Unknown` |
| Purchase from `purchasedFrom` | Dropdown: `Amazon`, `Flipkart`, `Limeroad`, `Local Dealer`, `Offline`, `Online`, `SnapUp`, `V-Mart`, `Zepto`, `Others` | * for repair/replacement |
| Dealer name `dealerName` | Text | Optional |
| Installation date `installationDate` | Date | Optional |
| Order ref `orderRef` | Text | Optional |
| Complaint category `complaintCategory` | Dropdown: `Not working or not starting`, `Noise or vibration`, `Heating or overheating`, `Leakage`, `Physical damage`, `Missing parts`, `Installation problem`, `Dead on arrival`, `Other` | * for repair/replacement |
| Defect reported `defectReported` | Multiline text | * for repair/replacement |
| Needed action `serviceAction` | Dropdown: `Repair`, `Replacement` | * for repair/replacement |
| Preferred visit time `preferredVisitSlot` | Dropdown: `Morning`, `Afternoon`, `Evening`, `Any` | Optional |
| Service partner `servicePartner` | Dropdown: `Partner A`, `Partner B` | * for repair/replacement |
| Partner portal ticket number `partnerRefNo` | Text | Optional |
| Sent to partner on `sentToPartnerAt` | `datetime-local` | * for repair/replacement; updates follow-up time to 48 hours later |
| Partner response `partnerResponse` | Dropdown: `Awaiting`, `Acknowledged`, `Visit scheduled`, `Repaired`, `Replaced`, `Part awaited`, `Rejected (out of warranty)`, `No response` | Optional; defaults to `Awaiting` |
| Replacement unit serial `replacementSerial` | Text | * when partner response is `Replaced` |
| Visit or resolution date `partnerVisitDate` | Date | Optional |
| Vendor claim needed `vendorClaim` | Dropdown: `Yes`, `No` | Optional |
| Remark `remark` | Multiline text | Optional; internal note |
| Query type `queryType` | FMEG Other Query dropdown: `Product information`, `Where to buy`, `Dealership`, `Warranty policy`, `Installation guidance`, `Feedback or suggestion`, `Complaint about service`, `Other`; Verticals Other Query dropdown: `Order status`, `Dispatch or delivery delay`, `Short supply or packing damage`, `Technical specification or test certificate`, `Product quality concern (not asking for replacement)`, `Rate or price`, `GEM or tender related`, `Other` | * for Other Query |
| Product group `productGroup` (Other Query) | Dropdown: `Fan`, `Geyser`, `Switchgear`, `Other` | Optional for FMEG Other Query |
| Model `model` (Other Query) | Text | Optional for FMEG Other Query |
| Product `product` (Other Query) | Text | Optional for Verticals Other Query |
| Size `cableSize` | Text | Optional for Verticals Other Query; placeholder `e.g. 2.5 sq mm` |
| Order ref `orderRef` (Other Query) | Text field is currently commented out in the UI | `getRequiredFields()` nevertheless lists it as required for Verticals Other Query when query type is `Order status` or `Dispatch or delivery delay`; check this mismatch when porting |

## Complaint/request: Enquiry

| Field / key | Control and options | Required / behavior |
|---|---|---|
| Enquiry type `enquiryType` | Dropdown: `New dealership`, `Price or quote`, `Bulk or project requirement`, `Product information`, `Catalogue or sample`, `Follow-up on earlier lead` | * |
| Product of interest `productInterest` | Text | * |
| Approximate quantity `quantity` | Number, min 0 | Optional |
| Business type `businessType` | Dropdown: `Retailer`, `Contractor`, `Project or institution`, `Individual` | * |
| Requirement timeline `timeline` | Dropdown: `Immediate`, `Within a month`, `Later` | Optional |
| Lead source `leadSource` | Dropdown: `Hoarding or banner`, `Advertisement`, `Dealer or word of mouth`, `WhatsApp`, `Website`, `Other` | * |
| Best time to call back `callbackTime` | Dropdown: `Morning`, `Afternoon`, `Evening`, `Any` | Optional |
| Consent to be contacted over Whatsapp `contactConsent` | Dropdown: `Yes`, `No` | * |

## Complaint/request: Marcomm

| Field / key | Control and options | Required / behavior |
|---|---|---|
| Dealer or shop name `firmName` | Text (label differs from other categories) | * |
| Item `marcommItem` | Dropdown: `Banner`, `Hoarding`, `Wall painting`, `Branding or POP material`, `Catalogue`, `Other` | * |
| Issue `marcommIssue` | Dropdown: `Damaged`, `Not installed`, `Wrong content`, `New request`, `Removal`, `Payment or claim` | * |
| Size `marcommSize` | Text | Optional |
| Date installed or ordered `marcommDate` | Date | Optional |
| Address `address` | Multiline text (common location field) | Required by the validation helper for Marcomm |

## Complaint/request: Credit Note

| Field / key | Control and options | Required / behavior |
|---|---|---|
| Party type `partyType` | Dropdown: `Customer`, `Dealer` | * |
| Customer code `partyCode` | Text (common caller field) | * |
| Issue with the credit note `cnIssue` | Dropdown: `Not received`, `Delayed`, `Amount wrong`, `Not showing in account`, `New credit note request`, `Other` | * |
| Reason `cnReason` | Dropdown: `Return`, `Rate difference`, `Scheme or discount`, `Damaged or short supply`, `Other` | * |
| Invoice number `invoiceNo` | Text | * |
| Invoice date `invoiceDate` | Date | * |
| Credit note number `cnNumber` | Text; label says “(if already issued)” | * only for issue `Delayed`, `Amount wrong`, or `Not showing in account` |
| Credit note amount `cnAmount` | Number, min 0, step 0.01 | * |
| Sales representative `salesRep` | Text | Optional |

## Complaint/request: Coupon

| Field / key | Control and options | Required / behavior |
|---|---|---|
| Issue type `couponIssueType` | Dropdown: `Non-functioning`, `Pending KYC`, `Not received`, `Code already used`, `Points not credited`, `KYC rejected`, `Redemption or payout delay`, `Other` | * |
| Coupon code(s) `couponCode` | Multiline text | * for `Non-functioning`, `Code already used`, `Points not credited`, `Redemption or payout delay`; otherwise optional |
| Registered mobile in loyalty app `registeredMobile` | Tel input; digits only, max 10 | * for all Coupon requests; presence/length is checked, but no Indian phone validity validation |
| Programme name `programme` | Text | Optional |
| Scan date `scanDate` | Date | Optional |
| Points claimed `pointsClaimed` | Number, min 0 | Optional |
| KYC status shown in app `kycStatus` | Dropdown: `Pending`, `Rejected`, `Approved` | Optional |

## Complaint/request: Other category

| Field / key | Control and options | Required / behavior |
|---|---|---|
| Topic `otherTopic` | Text | * |

## Complaint/request: routing, summary, system information

| Section | Field / key | Control and options | Required / behavior |
|---|---|---|---|
| Routing & follow-up | Redirect to `redirectTo` | Dropdown; category routing choices below plus `Service Team` | *; defaults from category, and repair/replacement path routes to Service Team |
| Routing & follow-up | Follow-up date `complaintFollowUpDate` | `datetime-local` | Optional/editable generally; initialized to 48 hours after creation and read-only for FMEG/Verticals repair/replacement; updated when partner dispatch time changes |
| Routing & follow-up | Ticket status `ticketStatus` | Dropdown: `Open`, `Pending At`, `Closed` | Optional; defaults `Open` |
| Routing & follow-up | Pending at `pendingAssignee` | Text; shown for `Pending At` status | * when shown in complaint mode |
| Summary | One-line summary `summary` | Text | * |
| Summary | Expected outcome `expectedOutcome` | Dropdown: `Repair`, `Replacement`, `Refund/Credit`, `Callback`, `Information`, `Other` | * |
| Summary | Detailed description `description` | Multiline text | * |
| Summary | Attachment `attachments` | File input, multiple files | Optional; current form stores selected file names in a string |
| Request information | Request ID `requestId` | Text | Read-only; generated when the form initializes |
| Request information | Open date and time `openDate` | `datetime-local` | Read-only; initialized to current local date/time |
| Request information | Created by `createdBy` | Text | Read-only; default `Support` |
| Request information | Initial status | Read-only text value `Open` | System display; mirrors default ticket status |

Category routing defaults (`categoryRouting`): `FMEG` → `FMEG Head`; `Verticals` → `Vertical/State Head`; `Enquiry` → `Handled at HR Desk`; `Coupon` → `Handled at HR Desk`; `Marcomm` → `Marketing Head`; `Credit Note` → `SAP Team Head / Sales Rep`; `Other` → `Handled at HR Desk`. The dropdown also contains `Service Team`.

## Required-field rules summary

- **Both modes:** Contact number is required and phone-validated.
- **Service:** Title, caller name, state, district, city, job number, serial/IMEI, model, address, defect reported, PNA 1, job status, and product are required. City name is also required when city is Other.
- **Complaint/request, all categories:** Title, caller name, state, district, city, category, redirect-to, caller type, channel, nature, priority, purchase requirement, summary, detailed description, and expected outcome are required. Caller type Other requires its specification. Dealer/Retailer, Distributor, and Project buyer/Consultant require business name. City Other requires city name.
- **FMEG / Verticals:** Request path is required. Verticals requires vertical selection.
- **Repair/Replacement:** Job number, serial/IMEI, model, product, purchase date, complaint category, defect, service action, address, pincode, PNA 1, service partner, sent-to-partner time, call type/source, warranty end date, and purchase source are required. Invoice number is additionally required while warranty status is Unknown. Replacement serial is required when partner response is Replaced.
- **FMEG / Verticals Other Query:** Query type is required. FMEG's product group and model remain optional. Verticals order-reference conditional validation currently has no active visible input (see mismatch above).
- **Enquiry:** Enquiry type, product interest, business type, lead source, and contact consent are required.
- **Coupon:** Issue type and registered mobile are required. Coupon code is required for Non-functioning, Code already used, Points not credited, and Redemption or payout delay.
- **Marcomm:** Item, issue, address, and business/dealer name are required.
- **Credit Note:** Party type, party code, issue, reason, invoice number/date, and amount are required. Credit note number is conditionally required for Delayed, Amount wrong, or Not showing in account.
- **Other:** Topic is required.
- **Pending At status:** Pending assignee becomes required in complaint/request mode.

## Shared dropdown data and implementation notes

- State choices, district lists, and starter city lists are defined in `src/components/forms/indiaLocations.ts`. District choices depend on state; city choices depend on state and district. Unlisted district city lists fall back to district name; city lists include `Other`.
- Phone normalization and validation are in `normalizeIndianNumber()` and `getPhoneError()` in `src/lib/requestForm.ts`.
- `initialForm` contains defaults for all form data keys, including hidden/internal fields. Defaults include `brand: V-Marc`, `createdBy: Support`, `ticketStatus: Open`, `priority: Normal`, `warrantyStatus: Unknown`, and `partnerResponse: Awaiting`.
- Some declared data keys have no active input in this form, or are used only in payload/other flows. Examples include `sourceRef`, `followUpDate` (computed for service submission), `dealerCustomerDetails`, `installationDate`, and the loyalty fields when a non-Coupon category is selected. Use the active JSX as the source for visible controls.
- Related source files: `src/components/forms/RequestForm.tsx`, `src/components/forms/requestFormFields.tsx`, `src/components/forms/indiaLocations.ts`, `src/lib/requestForm.ts`, and `src/lib/constants.ts`.
