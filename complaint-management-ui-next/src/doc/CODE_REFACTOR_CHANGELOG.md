# Code Refactor Record

This document records the 20 completed code refactor steps. The objective throughout was to make the existing code easier to locate, read, and change while preserving the current UI and behavior. The work reorganized responsibilities; it did not add product features or change visual design intentionally.

## Summary

The work established clearer boundaries for request form data and validation, form state, field groups, navigation, request mapping, and in-memory request storage. Large form components now compose smaller components and hooks. Existing import paths and hook APIs were retained where practical to reduce migration risk.

The main form component files contain **340 fewer lines combined** than at the start of the refactor:

| Component | Before | After | Fewer lines in component |
| --- | ---: | ---: | ---: |
| `src/components/forms/RequestForm.tsx` | 399 | 117 | 282 |
| `src/components/forms/HelpDeskForm.tsx` | 178 | 120 | 58 |
| **Combined** | **577** | **237** | **340 (about 59%)** |

These figures count lines in the two original component files, using the initial project inventory and the current files. **They do not mean the whole project has 340 fewer lines.** Much of the removed JSX and logic now lives in dedicated modules; extracting code adds module boundaries, types, and interfaces. The measurable result is that the two orchestration components are shorter and the code is grouped by responsibility.

## The 20 steps

### 1. Split request form model, validation, and helpers

Added `src/lib/requestForm/model.ts`, `validation.ts`, `helpers.ts`, and `index.ts`. Initial values and form types, conditional required-field rules, and date/phone/ID helpers now have separate homes. `src/lib/requestForm.ts` remains as a compatibility re-export, so callers can keep using the old import path.

**Why it helps:** a maintainer can find a rule or helper by its responsibility without scanning one mixed module. The compatibility entry point makes the reorganization incremental and reduces import churn.

### 2. Extract request form state and submission behavior

Added `src/hooks/useRequestFormState.ts` for request-form initialization, field updates, validation state, reset confirmation, and submit transformation.

**Why it helps:** the component no longer owns all state transitions alongside its page markup. The hook is a single place to inspect how the request form behaves.

### 3. Extract Help Desk form state and submission behavior

Added `src/hooks/useHelpDeskFormState.ts` for Help Desk form initialization, required-field checks, error messages, reset, and submission.

**Why it helps:** the Help Desk page can focus on composition and presentation, while its state transitions are grouped together and can be inspected independently.

### 4. Move Help Desk option lists into configuration

Added department, priority, and assignee lists to `src/config/helpDesk.ts`; `HelpDeskForm.tsx` consumes those values.

**Why it helps:** operational lists are no longer embedded among page structure, making them easier to review and maintain without searching JSX.

### 5. Centralize route path constants

Added `src/config/routes.ts` for the home, dashboard, new-request, and new Help Desk paths. `src/routes/index.tsx` uses the constants for route comparisons and navigation.

**Why it helps:** route strings have one source of truth, reducing spelling drift when a path is referenced in several places.

### 6. Separate form-to-request conversion

Added `src/domain/requests/createRequest.ts` for converting form values into a dashboard request and mapping the form status to the request status.

**Why it helps:** data transformation is separate from React state management, so the hook no longer mixes list updates with field mapping rules.

### 7. Extract pathname and browser-history handling

Added `src/hooks/usePathNavigation.ts` to track `window.location.pathname`, listen for `popstate`, and push history entries. Route selection and navigation behavior remain in place in `src/routes/index.tsx`.

**Why it helps:** the browser-history mechanics are isolated from which page is rendered. This gives navigation behavior one focused implementation.

### 8. Extract service location fields

Added `src/components/forms/LocationFields.tsx` for the service form’s state, district, city, and “Other city” fields.

**Why it helps:** a coherent field group is encapsulated in one component, keeping the main form’s service branch easier to scan.

### 9. Extract metadata-driven input rendering

Added `src/components/forms/ConfiguredInputs.tsx` for rendering field definitions and the existing contact-history notice.

**Why it helps:** the caller and request-information areas can reuse one renderer, and field-type rendering decisions are no longer mixed into the top-level form component.

### 10. Extract request form progress derivation

Added `src/hooks/useRequestFormProgress.ts` for required-field completion counts, checklist state, and the existing form-specific helper text.

**Why it helps:** derived progress logic is separated from its display. This makes the rules easier to locate and reduces calculation code in the form component.

### 11. Extract the created-request notice state

Added `src/hooks/useCreatedRequestNotice.ts` for the created count, temporary request ID notice, flash state, and existing timers.

**Why it helps:** temporary notice behavior is kept together instead of being interleaved with route rendering and request creation.

### 12. Extract the request information band

Added `src/components/forms/RequestInformationBand.tsx` for the information band, static-value formatting, configured inputs, and progress display.

**Why it helps:** the top information region is now a named component with a clear purpose, making the main form layout easier to read.

### 13. Extract the service customer and job card

Added `src/components/forms/ServiceCustomerJobCard.tsx` for customer identity, contact, job, product, and address fields.

**Why it helps:** the group of related service fields can be reviewed as a unit without navigating through the full request form.

### 14. Extract the service complaint and purchase card

Added `src/components/forms/ServiceComplaintPurchaseCard.tsx` for service complaint classification, purchase, product, channel, and job-status fields.

**Why it helps:** this distinct service section has a clear component boundary and leaves the parent component with a concise composition point.

### 15. Extract service follow-up and additional information cards

Added `src/components/forms/ServiceFollowUpCards.tsx` with separate `ServiceFollowUpCard` and `ServiceAdditionalInfoCard` components.

**Why it helps:** follow-up preferences and optional internal remarks are distinct responsibilities, yet remain grouped in a focused module for the service form.

### 16. Extract complaint caller and location cards

Added `src/components/forms/ComplaintCallerLocationCards.tsx` for configured caller fields and complaint location fields.

**Why it helps:** the complaint branch is easier to navigate because its first two cards are composed through one named module rather than expanded inline.

### 17. Extract complaint common cards

Added `src/components/forms/ComplaintCommonCards.tsx` for classification, category selection, routing/follow-up, and summary cards. The component receives the existing scroll callback so category selection still scrolls to the category detail area.

**Why it helps:** common complaint fields and their interactions are grouped separately from category-specific detail fields. The parent can show the structure of the form at a glance.

### 18. Extract conditional category details

Added `src/components/forms/ComplaintCategoryDetails.tsx` for the conditional FMEG, Verticals, Enquiry, Marcomm, Credit Note, Coupon, and Other detail fields. The component receives the existing form state, update/error callbacks, details ref, and scroll helper.

**Why it helps:** the largest conditional JSX block is no longer embedded in the main request form. Category rules and their fields can be inspected together without obscuring the overall page structure.

### 19. Move the Help Desk requester type and mock data

Added `src/types/helpDesk.ts` for the `Requester` type and moved the current mock requester into `src/config/helpDesk.ts`. The Help Desk form still uses it as its default, and its public type exports remain available.

**Why it helps:** shared data shape is defined in the types area and the placeholder record is kept with Help Desk configuration rather than page rendering.

### 20. Add an in-memory request repository

Added `src/data/inMemoryRequestRepository.ts`, which initializes from the existing demo requests and owns newest-first request insertion. `src/hooks/useRequests.ts` keeps its existing `requests` and `addRequest` interface while using the repository.

**Why it helps:** request collection behavior is separated from the React hook. This creates a clear seam for changing the data source later without coupling storage details to UI components.

## Readability, maintainability, and reproducibility effects

- **Readability:** large components now express page composition, while hooks, domain functions, configuration, and field-group components hold the details for their own responsibilities.
- **Maintainability:** changes to validation, routing paths, field rendering, status mapping, or data collection can be made in a more localized module. Compatibility exports and retained hook APIs limit unnecessary changes to existing callers.
- **Consistency:** category paths, Help Desk option lists, and form-to-request conversion each have an explicit home rather than being scattered through page code.
- **Reproducibility of behavior:** initialization and transformations are now visible as focused functions, and the current demo source and ordering are explicit in the repository. This makes it easier to understand and repeat the current in-memory behavior during development.
- **Limits:** this refactor does not add durable storage, environment pinning, CI, formatting rules, or new automated coverage. The request collection is still in memory and resets on reload, as before. No product intent was inferred beyond preserving the behavior already present in the code.

## Verification and UI preservation

TypeScript project compilation (`tsc -b`) passed after the refactor steps. A full Vite build could not complete in this environment because Tailwind’s native binding failed to load and Vite encountered a process-spawn `EPERM` error. No visual screenshot comparison was performed, so UI preservation reflects the scope of the edits and the retained JSX/classes/values, not a browser-based visual regression result. Automated tests were not added or run as part of these code-organization steps.

## Corrections

A follow-up audit of the state described above found several problems. They were fixed on
the `v_refactor` branch; `FIX_REPORT.md` records the work and the verification.

1. **Test suite was not running.** The re-export chain in `src/lib/requestForm.ts`,
   `src/lib/requestForm/index.ts` and `validation.ts` used extensionless ESM imports, which
   `node --experimental-strip-types` rejects (`ERR_MODULE_NOT_FOUND`). The imports now carry
   explicit `.ts` extensions. Tests load again.
2. **Mojibake in three files.** `RequestInformationBand.tsx` held a mis-decoded em dash, and
   `DashboardPage.tsx` (twice) plus `EntryPage.tsx` (once) held the mis-decoded two-character
   form of the middle dot. They are now written as `\u2014` / `\u00B7` escapes. The two broken
   separators therefore render as a single `\u00B7` character; that is a deliberate UI fix, not
   a behaviour change.
3. **`registeredMobile` sanitizer never stripped letters.** The pattern was `/\D/g`, which
   removes a literal backslash-D, instead of `/\D/g`. A sweep of the other `replace(/...)`
   calls found the pincode and phone sanitisers already correct.
4. **Marcomm address was required but showed no error.** Validation required `address` for
   Marcomm callers while the field rendered without a required star or error slot. It is now
   bound to the same required/error source as every other field. `cableSize` and
   `replacementSerial` had the same mismatch and were fixed the same way.
5. **Duplicate DOM ids.** `address` and `pincode` were rendered twice in the complaint form
   (once in the Location card, once in the Repair / Replacement block). The Repair /
   Replacement copies were removed. Both fields stay visible and required in the Location
   card, so the required-field set is unchanged; this block no longer shows them.
6. **Scope of the line-count claim.** The "340 fewer lines" figure above covers only the two
   component files it tabulates. `src/` as a whole grew from 3,862 to 4,280 lines at the time
   of that refactor: extracting code adds module boundaries, types and interfaces. A later
   config-driven pass moved the field definitions into `src/config/forms` and brought `src/`
   down again (see `FIX_REPORT.md` for the current count).
7. **Build failure did not reproduce.** The Vite build completes in the current environment;
   the Tailwind native-binding / `spawn EPERM` failure described in the last section was not
   observed and needed no source workaround. Automated tests now exist (golden-master,
   DOM-id uniqueness, required-marker) and run in CI.
