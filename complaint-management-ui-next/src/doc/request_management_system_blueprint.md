# Request Management System (RMS) - Blueprint

## 1. Context & Objectives
To replace the manual Excel-based tracking managed by the HR department. The system will act as a unified portal to log incoming calls (dealers, vendors, customers), automatically route them to the correct department (Marketing, SAP/Finance, FMEG Service), and track the lifecycle of the request (Open -> Pending At -> Closed), including complex 48-hour follow-up loops for third-party services.

## 2. Technical Stack Recommendation
To keep this easy to build, highly maintainable, and easy to integrate later (either as an iframe, a submodule, or a standalone app), I recommend a **Full-Stack JavaScript approach**:

*   **Framework:** **Next.js (React)** using the App Router. It allows you to write both the frontend UI and the backend API routes in a single repository.
*   **Styling:** **Tailwind CSS**. It is utility-first, meaning you can style components rapidly without managing separate CSS files.
*   **Form Management:** **React Hook Form + Zod**. Crucial for this app. It will handle the complex conditional routing and validation (e.g., ensuring credit note details are filled if SAP is selected).
*   **Database ORM:** **Prisma**. It makes interacting with the database incredibly intuitive using JavaScript/TypeScript objects.
*   **Database:** **SQLite** (for initial rapid development) which can be swapped to **PostgreSQL** in production with zero code changes.

## 3. Basic Architecture (Low-Level)
The architecture is designed to be a simple Client-Server model.

1.  **Client Layer (Browser):**
    *   **Intake Form:** Captures details (Caller Name, Category, Description).
    *   **Dashboard (Kanban/Table):** Displays tracking lists filtered by status (`Open`, `Pending At 3rd Party`, `Closed`).
    *   **Detail View:** Allows HR to add "Remarks" (e.g., "Customer called back, changing to Replacement").
2.  **API Layer (Next.js Route Handlers):**
    *   `POST /api/complaints` - Generates unique ID, applies routing logic based on Category.
    *   `PATCH /api/complaints/:id` - Updates status or appends remarks.
3.  **Data Layer (Prisma/DB):**
    *   **Table `Complaint`**: id, callerName, phone, category, subCategory, description, status, assignee, createdAt, updatedAt.
    *   **Table `Remark`**: id, complaintId, text, timestamp (to track the history of follow-ups).

## 4. Module Outline
*   **Module 1: Request Intake (The Form)** - Handles step 1-3 of the flowchart. Captures data and auto-assigns the owner.
*   **Module 2: The Action Board (Dashboard)** - A view for HR to see all tickets. Sortable by age (to catch the 48-hour FMEG violations).
*   **Module 3: Third-Party Sync (Future)** - API webhooks to automatically update status when the 3rd party portal changes to "Replacement". (For now, HR will update this manually via the Detail View).

## 5. Proposed Folder Structure
```text
rms-system/
├── prisma/
│   └── schema.prisma        # Database schema definitions
├── src/
│   ├── app/
│   │   ├── api/             # Backend API Routes
│   │   │   └── complaints/
│   │   │       └── route.ts # POST/GET endpoints
│   │   ├── page.tsx         # Dashboard View
│   │   ├── layout.tsx       # Global layout & Nav
│   │   └── new/
│   │       └── page.tsx     # The Intake Form Page
│   ├── components/
│   │   ├── ui/              # Reusable buttons, inputs, cards
│   │   └── RequestForm.tsx  # The main form component (generated below)
│   └── lib/
│       └── utils.ts         # Helper functions (e.g., ID generation)
├── package.json
└── tailwind.config.js
```