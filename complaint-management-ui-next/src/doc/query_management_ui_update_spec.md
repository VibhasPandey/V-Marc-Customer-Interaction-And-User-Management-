# Query Management System — Create Request Page: UI Update Specification

**Purpose:** Describe, in full, the visual and behavioural updates to be applied to the Create Request page of the Query Management System, so that the finished page looks and behaves identically to the approved HTML preview.

**Ground truth:** `query_management_preview.html` (the approved interactive preview). Open it in a browser next to the application while working and compare side by side at several window widths. Where this document and the preview ever disagree, the preview wins.

**Audience:** A coding agent (or developer) working in the *current* state of the project. This document is deliberately framework-agnostic and does not reference specific files, components or class names, because the codebase has changed since the design work began. Map every instruction below onto whatever components, styling approach and conventions the project uses today.

---

## 1. Ground rules

1. **Inspect first.** Before changing anything, study the current project: its structure, routing, styling system, shared form controls, the existing Create Request page, and how requests are stored and submitted.
2. **Change the look, not the logic.** All existing business logic must be preserved: field names and data keys, validation rules, the shape of submitted data, dependent dropdowns, default values, calculations, permissions and any API or state integration.
3. **Do not paste the preview in.** The preview is a visual and behavioural reference. Rebuild it with the project's own framework, components and conventions. Do not add a new UI library unless the project already uses one.
4. **Do not invent features.** No new backend fields, endpoints or business rules. Anything marked *dummy* below is deliberately a placeholder.
5. **Keep every existing field.** If the current form contains fields not listed here, keep them and place them in the most suitable section.
6. **Keep the project's established wording** for field labels unless this document names a label explicitly.
7. After implementing, run the project's lint and build commands, fix anything you introduced, and report anything that prevented full verification.

---

## 2. What changed, at a glance

| Area | Update |
|---|---|
| Page chrome | New full-width top bar; new collapsible left navigation sidebar |
| Top bar | Brand at the extreme left, a rounded search bar near the centre, theme toggle and "Support" at the extreme right (toggle first, team pill last) |
| Left sidebar | Collapsible; contains three dummy routes; request count badge updates when a request is created |
| Page heading | Breadcrumb, title, subtitle, form-type switch, status pill, "Back to requests" |
| Form | Numbered, colour-accented section cards in a responsive grid |
| Right sidebar | Request overview (live progress), "Before you submit" checklist, Helpful tip |
| Footer | Sticky action bar: Cancel, Reset form, Create request |
| Behaviour | On successful submit, the sidebar's request count increases by one (plain client-side update) |
| Theme | Light and dark themes, both using the token sets in section 3 |

Ideas that were tried during design and **superseded — do not implement:** a Dashboard card with Total/Open/Pending tiles and a "Recent requests" list inside the left sidebar; a left sidebar as a separate always-on column that squeezes the form; any card that centres the form in a narrow box.

---

## 3. Design tokens

Use these as the design tokens. If the project already has brand tokens, map to the closest equivalents but preserve the intended appearance. The page uses a **blue primary** (not green) for actions and focus; green appears only as the application mark and as one section accent.

### 3.1 Light theme

| Token | Value | Use |
|---|---|---|
| Text | `#17243B` | Titles, important text |
| Muted text | `#68758B` | Descriptions, helper text, inactive nav |
| Page background | `#F4F7FC` | Application canvas |
| Card background | `#FFFFFF` | Sections, sidebars, header, footer |
| Border | `#DCE5F1` | Cards, dividers |
| Input border | `#D8E0EB` | Form controls |
| Placeholder | `#9AA6B6` | Placeholder text, inactive checklist icons |
| Primary blue | `#2864E8` | Primary button, focus, progress, active nav |
| Blue tint | `#EDF4FF` | Location section header, hover and active backgrounds |
| Green | `#16A36A` / tint `#EAF8F1` | Customer/caller section; application mark |
| Violet | `#8055DC` / tint `#F3EFFF` | Complaint/category section |
| Amber | `#D88A1D` / tint `#FFF6E8` | Follow-up/query section |
| Slate | `#64748B` / tint `#F1F4F8` | Additional information section |
| Error | `#D93036` | Invalid fields, required asterisk, messages |
| Success | `#168557` | Completed checklist items |

### 3.2 Dark theme

| Token | Value |
|---|---|
| Text | `#E6ECF7` |
| Muted text | `#93A1B8` |
| Page background | `#0B1220` |
| Card background | `#111A2B` |
| Border | `#223049` |
| Input border | `#2B3A55` |
| Placeholder | `#5F6E86` |
| Blue / tint | `#5B8DF5` / `#15223D` |
| Green / tint | `#1FB87B` / `#0F2A22` |
| Violet / tint | `#A78BFA` / `#221A3D` |
| Amber / tint | `#F5B04C` / `#2B2112` |
| Slate / tint | `#94A3B8` / `#1A2231` |
| Error | `#F0686C` |
| Success | `#34D399` |

Cards have a very faint shadow in light mode and none in dark mode. The existing theme toggle must keep working and switch between these two sets.

### 3.3 Typography

- Use the application's existing font; otherwise a clean system sans-serif.
- Page title: 26px (28px from tablet width up), bold, slightly tight letter spacing.
- Section title: 14px bold. Section description: 12px regular, muted.
- Field label: 12px semibold. Input text: 14px. Helper and error text: 11px.
- Sidebar and nav labels: 13px semibold.
- Use sentence case everywhere. Avoid all-caps labels.

### 3.4 Shape and spacing

- Cards: 12px corner radius, 1px border, very subtle shadow.
- Inputs, selects, textareas: 8px radius. Buttons: 9px radius. Nav items: 9px radius.
- Icon tiles: 10px radius. Pills and the search bar: fully rounded.
- Field gaps: 16px horizontally and vertically. Section body padding: 20px. Gap between cards: 16px.

---

## 4. Overall page structure

From top to bottom, left to right:

1. **Top bar** — full width, fixed to the top.
2. **Left navigation sidebar** — fixed to the left, below the top bar, full remaining height.
3. **Content area** — to the right of the sidebar. It contains the breadcrumb and heading, then a two-column layout (form on the left, information sidebar on the right), then the sticky footer.

The content area is **centred in the space remaining after the left sidebar**, with a maximum width of about 1500px. Page side padding is 16px on mobile, 32px from tablet width, and 36px on large desktop. When the left sidebar expands or collapses, the content area shifts and re-centres smoothly (about 0.25 seconds).

---

## 5. Top bar

**Appearance:** white (card) background, 64px high, thin bottom border, stays at the top while scrolling. It spans the **full width of the window**, not just the centred content width. Side padding 16px on mobile, 24px from tablet up. Keep it visually quiet so the page title remains the main focus.

**Arrangement (left to right):**

1. **Brand — at the extreme left.**
   - A 40px rounded-square application mark (10px radius) in the **green** accent with a white "command" style icon.
   - Beside it, "Query Management System" in 14px bold, with a second line "HR workspace" in 11px muted.
   - Below 900px wide, hide the text and keep only the mark.
2. **Search bar — near the centre.**
   - A single-line search field, 40px high, **fully rounded (pill-shaped)**, maximum width about 420px.
   - It is centred within the free space between the brand and the right-hand controls, which places it a little left of the exact centre of the window on wide screens. It should look comfortably central, not tucked next to the brand.
   - Contents: a small magnifier icon inside the left edge (16px in from the edge), placeholder text "Search" in the placeholder colour, and 42px of left padding so text clears the icon.
   - Resting style: 1px input border, page-background fill. On focus: border turns a lighter blue, a soft 3px blue ring appears, and the fill becomes white.
   - Behaviour is **dummy**: pressing Enter only shows a brief message that search is a placeholder. Do not wire it to real search unless the project already has search.
   - Give it an accessible name ("Search").
3. **Right-hand controls — at the extreme right.** In this order, left to right:
   - **Theme toggle**: a 36px square button, 9px radius, 1px border, moon icon in light mode and sun icon in dark mode. Hover tints it with the blue tint. It needs an accessible label that states the action ("Switch to dark theme" / "Switch to light theme").
   - **"Support" pill**: 32px high, fully rounded, 1px border, page-background fill, small green dot followed by "Support" in 12px semibold. Below 600px wide, hide the text and keep the dot.

Note the order of the two right-hand items: **theme toggle first, "Support" last** (the team pill is the right-most item).

---

## 6. Left navigation sidebar (collapsible)

### 6.1 Purpose and content

The sidebar is a navigation menu with **three dummy routes**. It replaces any earlier dashboard-style content.

| Order | Label | Icon | Notes |
|---|---|---|---|
| 1 | Dashboard | four-tile grid | Dummy route |
| 2 | Requests | bulleted list | Dummy route; shows a count badge, starting at **128** |
| 3 | New request | plus sign | **The current page** — shown as active |

**Dummy route behaviour:** clicking Dashboard or Requests does not navigate. It shows a short toast message saying that the route is a dummy in this preview (for example, "“Requests” is a dummy route in this preview."). Clicking the active item does nothing. If the project already has real routes with these names, wiring them is acceptable, but the visual design must not change.

**Count badge behaviour (plain client-side update):** when a request is successfully created (see section 12), the Requests badge increases by one and flashes briefly (the badge fills blue with white text for under a second, then returns to normal). No backend call is needed for this. In production, make the number reflect the real stored request count if one is available; 128 is only dummy data.

### 6.2 Expanded state (300px wide)

- Card-coloured background, 1px border on its right edge, full height under the top bar.
- Header row: "Menu" in 14px bold on the left, and a **collapse button** on the right (36px square, 9px radius, 1px border, left-pointing chevron, label "Collapse sidebar").
- Below the header, the three nav items stacked with 4px gaps. Each item is 40px high with 12px side padding, a 12px gap between icon (18px) and label, 13px semibold text, 9px radius.
- Inactive item: muted text. Hover: blue-tint background and normal text colour.
- **Active item:** blue-tint background, blue text, and a 3px-wide blue indicator bar at the sidebar's left edge (full rounded on its right side), vertically inset about 8px.
- The badge sits at the right end of the Requests row: a small rounded pill with a 1px border, page-background fill, 11px bold number.

### 6.3 Collapsed state (56px wide rail)

- Same background and border; padding tightened to 7px.
- The header shows only the **expand button** (right-pointing chevron, label "Expand sidebar"), centred.
- Nav items show **icons only**, centred, same 40px height and the same hover and active styling. The active indicator bar sits just inside the left edge.
- The Requests count becomes a **tiny badge** (16px high, 9px text) pinned to the top-right corner of its icon.
- Each item has a tooltip showing its name, and keeps an accessible name even when the text is hidden.

### 6.4 Behaviour

- The collapse/expand button toggles between the two states. The sidebar width and the content area shift together with a smooth animation of about 0.25 seconds.
- **Initial state on load:** expanded when the window is at least 1500px wide; collapsed on narrower desktop windows. There must be **no animation on first load** (it should simply appear in its initial state).
- Expanding or collapsing must never cause horizontal scrolling.
- The button reports its state to assistive technology (expanded or collapsed) and updates its label.

### 6.5 Below 1200px wide: slide-out drawer

There is no room to dock the sidebar, so it becomes an off-canvas drawer:

- Hidden by default (fully off-screen and not focusable).
- A vertical blue tab labelled **"Menu"** (with a small chevron) is fixed to the left edge at mid-height. Rounded on its right corners, blue fill, white text, soft blue shadow.
- Activating the tab slides the sidebar in (300px wide, or the window width minus 48px, whichever is smaller) with a soft shadow. The tab slides along with the drawer's edge.
- In drawer mode the header button becomes a **close (✕) button**. The drawer also closes with the Escape key and automatically after any route is clicked. After closing, focus returns to the tab.
- When the window is resized across the 1200px boundary, the drawer closes and the docked sidebar takes over.

---

## 7. Page heading area

Sits at the top of the content area, above the form.

1. **Breadcrumb**, 12px muted: `HR workspace / Requests / New request`. The last item is bold, in the normal text colour, and marks the current page.
2. **Title and subtitle** (left):
   - Service form: "Create service request" — subtitle "Capture customer, product and complaint details to get the request moving."
   - Other form: "Create request" — subtitle "Record the caller’s query and route it to the right team."
3. **Actions** (right; they wrap below the title on narrow screens):
   - **Form-type switch**: a segmented control in a bordered, rounded container (10px radius, 4px padding) with two buttons, **Service** (wrench icon) and **Other** (speech-bubble icon). The selected option has a solid blue fill with white text; the unselected option is muted and tints blue on hover. Each button is 32px high with a 14px icon. It must report its pressed state to assistive technology. Each form type keeps its own entered data while you switch back and forth.
   - **Status pill**: "New request" — fully rounded, light blue tint, blue text, small blue dot.
   - **"Back to requests"** button: secondary (outlined) style, left-arrow icon, 36px high, 9px radius. It keeps the project's existing navigation behaviour (in the preview it only shows a message).

Spacing: about 24px above the breadcrumb, 12px between breadcrumb and title, 20px below the heading block before the form.

---

## 8. Main layout (below the heading)

- **From 1200px wide:** two columns — the form column takes all remaining width; the information sidebar on the right is **285px** wide; 20px gap between them. The right sidebar is sticky (stays in view while scrolling, 80px below the top of the window) and scrolls internally if it is taller than the window.
- **Below 1200px:** a single column. The form comes first; the three information cards follow below it. From 720px up, those three cards sit side by side in a row of three equal columns; below 720px they stack.

---

## 9. Form sections

### 9.1 Section card anatomy (identical for every section)

- White (card) background, 1px border, 12px radius, very subtle shadow, content clipped to the rounded corners.
- **Header** (padding about 14px top and bottom, 20px left, 16px right): a left-to-right gradient from the section's pale tint to the card colour; a **4px accent bar** along the full height of the header's left edge in the section's accent colour; a **36px icon tile** (white, 10px radius, thin accent-coloured ring) with a small line icon in the accent colour; the **section title** (14px bold) over a one-line **description** (12px muted); and at the far right a **28px circular number badge** ("01", "02", …) in the accent colour with a thin accent-coloured border.
- Header is separated from the body by a 1px border.
- **Body:** 20px padding, a grid with 16px gaps.

Each section uses exactly one accent colour (accent bar, icon, badge) and its matching pale tint on the header. Do not tint inputs.

### 9.2 Field grid (responsive to the form's own width)

The number of columns depends on the **width of the form area itself**, not on the window width, because the sidebars take space:

- Under about 520px: one column.
- From about 520px: two columns.
- From about 800px: three columns.

Fields flagged "full width" span the entire row; fields flagged "two columns" span two columns where two or more exist (and are full width in a two-column grid).

### 9.3 Service form — sections and fields

Keep the project's existing labels; those below are the ones used in the preview.

**Section 01 — Location details** (blue, map-pin icon)
*Where is the customer and service request based?*
State\*, District\*, City\* — plus **City name\*** (full width) that appears only when City is "Other".

**Section 02 — Customer & job information** (green, person icon)
*Reference, product and customer contact details.*
Job No.\*, Serial No. / IMEI\*, Model\*, Customer Name\*, Contact No.\* (with +91 prefix), Open Date (read-only date and time), **Address\*** (multi-line, two columns wide), PNA 1\*.

**Section 03 — Complaint & purchase details** (violet, clipboard icon)
*Classify the issue and capture relevant purchase information.*
Complaint Category (option: "Defective Item"), Purchase Date, Order Ref, Product\*, Channel (Email / Phone), Created By (read-only, "Support"), Job Status\* (Open / Pending / Closed).

**Section 04 — Follow-up & contact preferences** (amber, calendar icon)
*Set the follow-up window and preferred way to reach the customer.*
Follow-up Date (48 hours) (read-only, always 48 hours after the open date), Preferred Contact (Phone / Email / WhatsApp / SMS / Other), Email ID, then **Defect Reported\*** (full width, multi-line) and **Description** (full width, multi-line).

**Section 05 — Additional information** (slate, paperclip icon)
*Add internal notes if required.*
**Remark** (full width, multi-line, optional). No file attachment control — the current product has none, so do not invent one.

(\* = required, shown with a red asterisk.)

### 9.4 Other form — sections and fields

**Section 01 — Location details** (blue, map-pin) — *Where is the caller based?* — State\*, District\*, City\*, and "City name\*" when City is "Other".

**Section 02 — Caller details** (green, person) — *Who is calling and how can we reach them?* — Caller name\*, Caller type\* (Customer / Dealer / Vendor / Other), Contact number\* (+91 prefix), and "Specify caller type\*" (full width) only when Caller type is "Other".

**Section 03 — Query details** (amber, speech-bubble icon) — *When the query was received, any product requirement, and the next follow-up.* — Date (read-only), Product Requirement (Yes / No), Follow Up Date, **Query** (full width, multi-line).

**Section 04 — Category & routing** (violet, route icon) — *Choose the category and the team responsible for handling it.* —
- **Category\*** (full width): a row of pill-style choice buttons (Marcomm, FMEG, Credit Note, Enquiry, Verticals, Coupons). Each is 40px high, 8px radius, outlined; the selected one is solid violet with white text. They report their pressed state to assistive technology.
- **Redirect to\*** — a dropdown, disabled until a category is chosen. Choosing a category fills in its default routing. A small helper line beneath says either "Default for <category>. You can change it." or, if changed, "Changed from the default." with a "Reset to <default>" link.
- **Issue description\*** (two columns wide, multi-line).

All existing routing defaults and options must remain exactly as the project currently defines them.

### 9.5 Conditional fields

Fields that appear conditionally (City name, Specify caller type) fade and slide in gently (about 0.25 seconds) and are cleared when hidden. They are only validated while visible.

---

## 10. Controls and validation

### 10.1 Text inputs, selects, date and time inputs

- 40px high, 8px radius, 1px input-border colour, white fill, 12px side padding, 14px text, placeholder in the placeholder colour.
- **Focus:** border becomes a lighter blue (about 60% blue) with a soft 3px ring (about 20% blue). Focus must always be clearly visible.
- **Read-only fields** (open date, follow-up date, created by, the Other form's date): page-background fill and muted text; not editable but still readable and focusable.
- **Disabled fields** (District until a State is chosen; City until a District is chosen; Redirect to until a Category is chosen): reduced opacity and a not-allowed cursor.
- **Selects:** same height, border and radius; a consistent small chevron at the right with extra right padding. Keep native or otherwise fully keyboard-accessible behaviour. An unselected select shows its placeholder text in the placeholder colour.

### 10.2 Textarea

Same border, radius and focus treatment; 10px by 12px padding; **minimum height 85px**; vertical resizing allowed.

### 10.3 Phone field

The "+91" prefix and the number input form **one joined control**: the prefix is a light page-background block with a 1px border and rounded left corners; the input has rounded right corners. The error message sits directly below the whole control. Keep the existing behaviour: only digits are accepted, pasted values such as "+91 98765 43210" or "098765 43210" are cleaned to ten digits, and the number is validated as a valid ten-digit Indian mobile number using the project's existing rules.

### 10.4 Required fields and errors

- Required fields show a small red asterisk after the label (and a screen-reader-only "(required)").
- On a failed submit, every invalid visible field gets a **red border with a soft red ring**, and a short message beneath it in 11px semibold red ("This field is required", or the phone message). After the first failed submit, errors update live as the user corrects them. The first invalid field receives focus.
- The phone field also shows its message after the user leaves it (on blur), even before a submit attempt.
- Error messages must be linked to their fields for assistive technology, and must not cause overlapping or broken layout.
- Preserve the project's existing validation rules and messages wherever they already exist.

---

## 11. Right information sidebar (three cards)

All three cards share the section card styling (white, 1px border, 12px radius, 16px padding), except the tip, which is blue-tinted.

1. **Request overview**
   - Title "Request overview".
   - A row with "Required fields completed" (12px semibold muted) on the left and the percentage (bold) on the right.
   - An 8px-high fully rounded progress bar: a pale blue track with a blue fill that animates smoothly.
   - Beneath it, a line such as "7 of 13 required fields completed" (11px muted).
   - The numbers come from **real form state**: the count of required fields that are currently valid, over the count of required fields that are currently visible (including the phone number, and including conditional required fields only while they are shown). The bar must expose progress to assistive technology.

2. **Before you submit** — a checklist of four items, each with a small circular icon (empty circle in the placeholder colour when pending; check-circle in the success colour when done) and a 12px label. An item is marked done only when its underlying fields are genuinely complete. Do not rely on colour alone — the done/pending state must also be available as text for assistive technology.
   - Service form: *Confirm customer contact details* (customer name and a valid phone number); *Verify product and job reference* (job number, serial/IMEI, model and product); *Choose the correct complaint category*; *Review follow-up preference* (a preferred contact method chosen).
   - Other form: *Confirm caller contact details* (name, type, valid phone, and the specified type when "Other"); *Select the caller’s location* (state, district, city, and city name when "Other"); *Choose the category and routing*; *Describe the issue*.

3. **Helpful tip** — pale blue-tint card with a thin blue-tinted border, a small lightbulb icon and the title "Helpful tip" in bold blue, then 12px body text.
   - Service form: "Use the customer’s job number or IMEI to help the service team identify the correct product record."
   - Other form: "Pick the category first — the default routing is filled in for you, and you can still change it."

Progress, checklist and tip all switch to match whichever form type is selected.

---

## 12. Sticky footer action bar

- Fixed to the bottom of the window within the content area (it starts at the right edge of the left sidebar and extends to the right edge of the window). White, slightly translucent with a background blur, thin top border.
- Inner content is aligned to the same left and right edges as the page content.
- **Left:** "Fields marked \* are required. Review the details before creating the request." (12px muted; the asterisk is red). After a failed submit, a bold red line "Some required fields need attention." is added in front of it.
- **Right:** three buttons, each 40px high with 9px radius and 13px semibold text:
  1. **Cancel** — ghost style (no border, muted text). Uses the project's existing cancel behaviour.
  2. **Reset form** — outlined. Clears the active form back to its defaults (including re-computing the open date and follow-up date). If anything has been changed, ask for confirmation first ("Reset the form? All the details you entered will be cleared.") — use the project's own confirmation pattern if it has one.
  3. **Create request** — primary: solid blue, white text, 20px side padding, a soft blue drop shadow, slightly darker on hover, a tiny press-down effect on click.
- On mobile the footer stacks (text above buttons) and the three buttons share the width equally; nothing may overflow or hide the submit button. The footer must never cover form content — it takes its own space at the end of the page.

### 12.1 What happens on a successful submit

1. Validation runs. If anything is invalid, show errors as in section 10.4 and stop.
2. If valid, the request is created through the **project's existing submit logic and data shape** (unchanged). The reference preview generates an identifier of the form `CMP-YYYYMMDD-####`; keep whatever the project already does.
3. The **Requests count badge in the left sidebar increases by one** and flashes briefly (plain client-side update; no backend call needed for this effect).
4. A short confirmation toast appears at the bottom centre of the window, above the footer: "Request <ID> created". It dark-fills (text colour as background) with light text, 10px radius, and disappears after about three seconds. Use the project's existing success feedback instead if it has one.
5. The form returns to a clean state with fresh default dates.

---

## 13. Responsive behaviour summary

| Window width | Left sidebar | Page layout | Field grid |
|---|---|---|---|
| 1500px and above | Docked, expanded by default; can collapse to a 56px rail | Form + 285px right sidebar | 3 columns when the form area is ≥ 800px |
| 1200–1499px | Docked, collapsed by default; can expand | Form + 285px right sidebar | 2 or 3 columns by form width |
| 720–1199px | Slide-out drawer behind the "Menu" tab | Single column; three info cards in a row beneath | 2 columns |
| Below 720px | Slide-out drawer | Single column; cards stacked | 1 column |

Other rules: no horizontal scrolling at any width; brand text hides below 900px; "Support" text hides below 600px; heading actions wrap below the title; footer stacks on mobile.

---

## 14. Accessibility and motion

- Every control is keyboard accessible with a visible focus state. Every label is programmatically tied to its control.
- Errors are announced and linked to their fields. Completion and error are never conveyed by colour alone.
- Icon-only buttons (theme toggle, sidebar toggle) have accessible names that describe their current action.
- Current page in the breadcrumb and sidebar is marked as such for assistive technology.
- Motion is small and purposeful: sidebar shift (~0.25s), revealing conditional fields, progress bar fill, badge flash, toast fade. **Respect the user's reduced-motion setting** by disabling all of these.
- The theme must work in both light and dark modes with sufficient contrast.

---

## 15. Functional requirements — do not regress

Preserve exactly: field names and data keys; the submitted data shape; validation rules (including phone rules); dependent State → District → City behaviour and the "Other" city option; caller-type "Other" behaviour; category-to-routing defaults and the manual override; the 48-hour follow-up calculation and default dates; read-only and auto-populated fields; existing submit, cancel and navigation behaviour; permissions and user context; existing success and error feedback; existing loading and disabled states.

---

## 16. Acceptance checklist

**Chrome**
- [ ] Top bar is full width; brand is at the extreme left with the green mark and "HR workspace" subtitle.
- [ ] Search bar is a fully rounded pill, positioned near the centre of the bar, with an inner icon and placeholder "Search".
- [ ] Theme toggle then "Support" pill are at the extreme right, in that order.
- [ ] Left sidebar has exactly three routes — Dashboard, Requests (badge 128), New request (active).
- [ ] Sidebar collapses to a 56px icon rail and expands to 300px, with the content area shifting smoothly; the badge becomes a corner badge when collapsed.
- [ ] Initial state is expanded at ≥ 1500px, collapsed below; no animation on first load.
- [ ] Below 1200px the sidebar becomes a drawer behind a vertical "Menu" tab, closing via ✕, Escape or choosing a route.

**Page and form**
- [ ] Breadcrumb, title, subtitle, form-type switch, status pill and "Back to requests" match section 7.
- [ ] Sections are numbered cards with tinted gradient headers, 4px accent bars, icon tiles and number badges.
- [ ] Service form has five sections and Other form has four, with all existing fields retained and placed as described.
- [ ] Controls are 40px high, 8px radius, with the specified focus, read-only, disabled and error states; textarea minimum height is 85px; phone prefix is joined to its input.
- [ ] Field grid adapts to the form's own width (1 / 2 / 3 columns).

**Right sidebar and footer**
- [ ] Request overview progress reflects real required-field completion.
- [ ] "Before you submit" items tick only when their fields are genuinely complete; tip text changes with form type.
- [ ] Sticky footer shows the required-fields note, Cancel, Reset form (with confirmation when dirty) and a blue Create request button; it never covers content.

**Behaviour**
- [ ] A successful submit increments and flashes the Requests badge, shows a confirmation, and clears the form.
- [ ] A failed submit shows red errors, focuses the first invalid field and shows the footer warning.
- [ ] All existing business logic, data keys and submission behaviour still work unchanged.
- [ ] Light and dark themes both look correct; reduced-motion is respected.
- [ ] No horizontal overflow or overlap at 1920, 1600, 1280, 900 and 400px wide.
- [ ] The project's lint and production build pass.

---

## 17. Dummy content to be aware of

These exist only so the preview feels complete. Replace or retire them according to the real product:

- The three sidebar routes and their dummy-route messages (unless real routes exist).
- The starting Requests count of 128.
- The search bar (placeholder only).
- The sample state, district and city options in the preview (the real application must keep using its own location data).
- The "Cancel" and "Back to requests" messages in the preview (the real application keeps its own navigation).

---

## 18. Final instruction

Implement this as a visual and interaction update to the existing Create Request page, not as a new application. Use the HTML preview as the primary visual reference and this document for detail. Understand the current form and its data flow first, update the page in place, preserve all working behaviour, then run lint and build and report the files you changed and any issues that prevented full verification.
