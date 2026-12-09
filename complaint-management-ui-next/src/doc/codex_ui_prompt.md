# Prompt for Query Management System Form Update

**Role:** Expert React, TypeScript, and Tailwind CSS Developer.
**Task:** Build/Update a progressive disclosure request form for an HR Call Desk. The form must use a single state object to retain data when the user switches categories. Do NOT clear universal fields when toggling options.

## 1. State Management & Architecture
- Use a single React state object (e.g., `formData`) for the entire form.
- **Rule of Thumb:** If a user types their Name and Phone, then selects "Enquiry", and later changes the category to "FMEG", the Name and Phone MUST NOT be wiped out.
- Use smooth transitions (e.g., `animate-in fade-in slide-in-from-top-2`) for dynamically rendered sections.

## 2. Form Layout & Flow

### Stage 1: Universal Fields (Always Visible at Top)
These fields are filled immediately as the call connects:
- **Caller Name** (Text input)
- **Contact Number** (Phone input with +91 prefix validation)
- **Location Details:** State (Dropdown), District (Dropdown), City (Dropdown).
- **Initial Remarks / Notes:** (Textarea for rough notes).

### Stage 2: Category Selector (The Pivot)
Render a clean inline radio group, toggle buttons, or styled cards for the `Request Type`.
- **Options:** FMEG, Verticals, Enquiry, Coupon, Marcomm, Credit Note, Other.

### Stage 3: Conditional Rendering (Based on Category)

**A. If `FMEG` or `Verticals` is selected:**
Immediately show a sub-toggle: "Repair/Replacement" OR "Other Query".
- **If Repair/Replacement:**
  - *Set State:* `redirectTo` = "Service Team"
  - *Render Fields:* Job No, Serial No/IMEI, Model, Product, **Exact Address**, **Pincode**, **PNA 1**, Purchase Date, Order Ref, Defect Reported, Customer Email, Preferred Contact (Phone/WhatsApp/Email).
- **If Other Query:**
  - *Set State:* `redirectTo` = "FMEG Head" (if FMEG) OR "Vertical/State Head" (if Verticals).
  - *Render Fields:* Caller Type (Dropdown: Architect, Electrician, etc.), Product Requirement (Radio: Yes/No), Query Description.

**B. If `Enquiry` or `Other` is selected:**
- *Set State:* `redirectTo` = "Handled at HR Desk"
- *Render Fields:* Caller Type, Product Requirement (Yes/No), Detailed Query.

**C. If `Coupon` is selected:**
- *Set State:* `redirectTo` = "Handled at HR Desk"
- *Render Fields:* Coupon Code, Issue Type (Dropdown: Non-functioning, Pending KYC, etc.), Issue Description.

**D. If `Marcomm` is selected:**
- *Set State:* `redirectTo` = "Marketing Head"
- *Render Fields:* Issue Description (Textarea).

**E. If `Credit Note` is selected:**
- *Set State:* `redirectTo` = "SAP Team Head / Sales Rep"
- *Render Fields:* Dealer/Customer Details (Text), Issue Description (Textarea).

### Stage 4: Action & Wrap-up (Always Visible at Bottom)
This section sticks to the bottom of the form for closing the call.
- **Redirect To (Dropdown):** This should automatically update based on the logic in Stage 3, BUT remain editable so the HR can manually override it if necessary.
- **Follow-up Date:** (Datetime-local picker, default to current time + 48 hours).
- **Ticket Status (Dropdown):** Open, Pending At, Closed.
  - *Conditional:* If "Pending At" is selected, show a small text field to specify the assignee.
- **Submit Button:** "Create Request"

## 3. Implementation Notes
- Rely on existing `requestFormFields.tsx` components (TextField, AreaField, SelectField, PhoneField) if available.
- Ensure the `Redirect To` auto-selection behaves like a smart default. When the category changes, update `redirectTo`. If the user manually changes `redirectTo`, respect the user's choice.