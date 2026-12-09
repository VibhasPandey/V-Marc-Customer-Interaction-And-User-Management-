# Design Pattern: Enterprise Request Form

**Tech Stack:** HTML5, Tailwind CSS (via CDN), Google Fonts (Inter).
**Pattern Overview:** This document serves as a reference pattern for building clean, enterprise-grade data entry forms. 

## Key Structural Patterns

1.  **Application Shell:**
    *   `min-h-screen flex flex-col` on the `body` to ensure the footer/bottom content pushes down.
    *   **Sticky Header:** `sticky top-0 z-10` with a clean white background, bottom border, and flexbox for alignment.
2.  **Navigation Context:**
    *   **Breadcrumbs:** Clear hierarchical navigation using subtle slate colors (`text-slate-500`) and highlights for the current page.
3.  **Page Headers & Actions:**
    *   Flexbox container (`flex-col md:flex-row md:justify-between`) for the page title and primary/secondary page-level actions (e.g., "Back to requests").
4.  **Form Container (Card Pattern):**
    *   Forms are encapsulated in a distinct card container (`bg-white shadow-xl rounded-xl border border-slate-200 overflow-hidden`).
    *   **Thematic Sections:** The form is broken into logical sections using background colors (`bg-brand-50/50`, `bg-white`, `bg-slate-50/50`) and bottom borders to separate concerns (Service Details, Location, Job & Customer).
5.  **Responsive Grid Layouts:**
    *   Uses CSS Grid (`grid-cols-1 md:grid-cols-3` or `grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6`) to responsively align form inputs based on available screen width.
6.  **Input Styling & Accessibility:**
    *   Consistent spacing, borders (`border-slate-300`), and typography (`font-medium`).
    *   **Focus States:** Clear focus rings on inputs (`focus:border-brand-500 focus:ring-2 focus:ring-brand-200`) for accessibility.
    *   **Custom Select Wrappers:** Uses a custom chevron down (`▼`) via pseudo-elements to override default browser styles for a unified look.
    *   **Input Groups:** Flexbox used for combined inputs (e.g., country code `+91` attached to the phone number input).

## Source Code Reference

```html
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Log a new request - Query Management System</title>
    <script src="https://cdn.tailwindcss.com"></script>
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap" rel="stylesheet">
    <script>
        tailwind.config = {
            theme: {
                extend: {
                    fontFamily: {
                        sans: ['Inter', 'sans-serif'],
                    },
                    colors: {
                        brand: {
                            50: '#ecfdf5',
                            100: '#d1fae5',
                            500: '#10b981',
                            600: '#059669',
                            700: '#047857',
                            800: '#065f46',
                            900: '#064e3b',
                        }
                    }
                }
            }
        }
    </script>
    <style>
        body { font-family: 'Inter', sans-serif; background-color: #f8fafc; }
        /* Ensuring select boxes have consistent styling across browsers */
        select { -webkit-appearance: none; -moz-appearance: none; appearance: none; }
        .select-wrapper { position: relative; }
        .select-wrapper::after {
            content: "▼";
            font-size: 0.8rem;
            color: #6b7280;
            position: absolute;
            right: 1rem;
            top: 50%;
            transform: translateY(-50%);
            pointer-events: none;
        }
    </style>
</head>
<body class="min-h-screen flex flex-col text-slate-900">

    <!-- Navbar -->
    <header class="bg-white border-b border-slate-200 shadow-sm sticky top-0 z-10">
        <div class="w-full px-6 lg:px-10 py-3 flex items-center justify-between">
            <div class="flex items-center gap-4">
                <div class="bg-brand-500 text-white font-bold text-xl h-10 w-10 flex items-center justify-center rounded-full shadow-sm">
                    ⌘
                </div>
                <div class="flex flex-col">
                    <span class="text-base font-bold text-slate-900 leading-tight">Query Management System</span>
                    <span class="text-xs font-semibold text-slate-500 uppercase tracking-wide">HR workspace</span>
                </div>
            </div>
            <!-- Placeholder for user avatar -->
            <div class="h-9 w-9 bg-slate-200 rounded-full border border-slate-300"></div>
        </div>
    </header>

    <!-- Main Content -->
    <main class="flex-grow w-full px-6 lg:px-10 py-8 md:py-10">
        
        <!-- Breadcrumbs -->
        <nav class="text-sm font-medium text-slate-500 mb-6 flex items-center gap-2">
            <a href="#" class="hover:text-brand-700 transition-colors">HR workspace</a>
            <span class="text-slate-300">/</span>
            <a href="#" class="hover:text-brand-700 transition-colors">Requests</a>
            <span class="text-slate-300">/</span>
            <span class="text-slate-900 font-semibold">New request</span>
        </nav>
        
        <!-- Header area -->
        <div class="flex flex-col md:flex-row md:justify-between md:items-center gap-4 mb-8">
            <h1 class="text-3xl md:text-4xl font-extrabold text-slate-900 tracking-tight">Log a new request</h1>
            
            <button class="bg-white text-slate-700 font-semibold border border-slate-300 py-2.5 px-5 rounded-lg shadow-sm hover:bg-slate-50 transition-colors flex items-center gap-2 focus:ring-2 focus:ring-offset-2 focus:ring-slate-200">
                Back to requests
            </button>
        </div>

        <!-- Pills / Tabs -->
        <div class="flex flex-wrap gap-3 mb-8">
            <button class="bg-brand-50 text-brand-700 font-semibold text-base py-2.5 px-6 rounded-full border border-brand-200 shadow-sm ring-1 ring-brand-500 focus:outline-none">
                Redirect to Service Team
            </button>
            <button class="bg-white text-slate-600 font-medium text-base py-2.5 px-6 rounded-full border border-slate-200 shadow-sm hover:bg-slate-50 hover:text-slate-900 transition-colors focus:outline-none">
                Other complaint types
            </button>
        </div>

        <!-- Main Form Card Container -->
        <form action="#" method="POST" class="bg-white shadow-xl rounded-xl border border-slate-200 overflow-hidden mb-12">
            
            <!-- Section 1: Service Request Details -->
            <div class="bg-brand-50/50 p-6 md:p-8 border-b border-brand-100 flex flex-col items-start">
                <span class="bg-brand-100 text-brand-800 text-xs font-bold px-3 py-1 rounded-md uppercase tracking-wider mb-4 border border-brand-200">
                    Service Team
                </span>
                <h2 class="text-2xl font-bold text-slate-900 mb-1">Service request details</h2>
                <p class="text-slate-600 text-base">Enter the job and customer details for the service team.</p>
            </div>

            <!-- Section 2: Location -->
            <div class="p-6 md:p-8 border-b border-slate-100 bg-white">
                <div class="mb-6">
                    <h3 class="text-xl font-bold text-slate-900">Location</h3>
                    <p class="text-slate-500 text-sm mt-1">Where the customer and service request are based.</p>
                </div>

                <div class="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-8">
                    <!-- State -->
                    <div>
                        <label for="state" class="block font-semibold text-slate-800 text-sm mb-2">State</label>
                        <div class="select-wrapper">
                            <select id="state" name="state" class="w-full bg-white border border-slate-300 rounded-lg p-3 text-base text-slate-900 shadow-sm focus:border-brand-500 focus:ring-2 focus:ring-brand-200 outline-none transition-all cursor-pointer">
                                <option value="" disabled selected>Select state</option>
                                <option value="maharashtra">Maharashtra</option>
                                <option value="karnataka">Karnataka</option>
                                <option value="delhi">Delhi</option>
                            </select>
                        </div>
                    </div>
                    <!-- District -->
                    <div>
                        <label for="district" class="block font-semibold text-slate-800 text-sm mb-2">District</label>
                        <div class="select-wrapper">
                            <select id="district" name="district" class="w-full bg-white border border-slate-300 rounded-lg p-3 text-base text-slate-900 shadow-sm focus:border-brand-500 focus:ring-2 focus:ring-brand-200 outline-none transition-all cursor-pointer">
                                <option value="" disabled selected>Select district</option>
                                <option value="mumbai">Mumbai</option>
                                <option value="pune">Pune</option>
                                <option value="thane">Thane</option>
                            </select>
                        </div>
                    </div>
                    <!-- City -->
                    <div>
                        <label for="city" class="block font-semibold text-slate-800 text-sm mb-2">City</label>
                        <div class="select-wrapper">
                            <select id="city" name="city" class="w-full bg-white border border-slate-300 rounded-lg p-3 text-base text-slate-900 shadow-sm focus:border-brand-500 focus:ring-2 focus:ring-brand-200 outline-none transition-all cursor-pointer">
                                <option value="" disabled selected>Select city</option>
                                <option value="mumbai-city">Mumbai City</option>
                                <option value="navi-mumbai">Navi Mumbai</option>
                            </select>
                        </div>
                    </div>
                </div>
            </div>

            <!-- Section 3: Job and customer -->
            <div class="p-6 md:p-8 bg-slate-50/50">
                <div class="mb-6">
                    <h3 class="text-xl font-bold text-slate-900">Job and customer</h3>
                    <p class="text-slate-500 text-sm mt-1">Reference, product, and contact details for this service request.</p>
                </div>

                <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-6 md:gap-8">
                    <!-- Job No -->
                    <div>
                        <label for="jobNo" class="block font-semibold text-slate-800 text-sm mb-2">Job No.</label>
                        <input type="text" id="jobNo" name="jobNo" placeholder="Enter job number" class="w-full bg-white border border-slate-300 rounded-lg p-3 text-base text-slate-900 shadow-sm focus:border-brand-500 focus:ring-2 focus:ring-brand-200 outline-none transition-all placeholder-slate-400 placeholder:font-normal font-medium">
                    </div>
                    
                    <!-- Serial No / IMEI -->
                    <div>
                        <label for="serialNo" class="block font-semibold text-slate-800 text-sm mb-2">Serial No. / IMEI</label>
                        <input type="text" id="serialNo" name="serialNo" placeholder="Enter serial number or IMEI" class="w-full bg-white border border-slate-300 rounded-lg p-3 text-base text-slate-900 shadow-sm focus:border-brand-500 focus:ring-2 focus:ring-brand-200 outline-none transition-all placeholder-slate-400 placeholder:font-normal font-medium">
                    </div>
                    
                    <!-- Model -->
                    <div>
                        <label for="model" class="block font-semibold text-slate-800 text-sm mb-2">Model</label>
                        <input type="text" id="model" name="model" placeholder="Enter model" class="w-full bg-white border border-slate-300 rounded-lg p-3 text-base text-slate-900 shadow-sm focus:border-brand-500 focus:ring-2 focus:ring-brand-200 outline-none transition-all placeholder-slate-400 placeholder:font-normal font-medium">
                    </div>

                    <!-- Customer Name -->
                    <div>
                        <label for="customerName" class="block font-semibold text-slate-800 text-sm mb-2">Customer Name</label>
                        <input type="text" id="customerName" name="customerName" placeholder="Enter customer name" class="w-full bg-white border border-slate-300 rounded-lg p-3 text-base text-slate-900 shadow-sm focus:border-brand-500 focus:ring-2 focus:ring-brand-200 outline-none transition-all placeholder-slate-400 placeholder:font-normal font-medium">
                    </div>

                    <!-- Contact No -->
                    <div>
                        <label for="contactNo" class="block font-semibold text-slate-800 text-sm mb-2">Contact No.</label>
                        <div class="flex shadow-sm rounded-lg overflow-hidden border border-slate-300 focus-within:border-brand-500 focus-within:ring-2 focus-within:ring-brand-200 transition-all">
                            <span class="inline-flex items-center px-4 bg-slate-100 text-slate-600 font-medium text-base border-r border-slate-300">
                                +91
                            </span>
                            <input type="tel" id="contactNo" name="contactNo" placeholder="88765 43210" class="flex-1 w-full bg-white p-3 text-base text-slate-900 outline-none placeholder-slate-400 placeholder:font-normal font-medium">
                        </div>
                    </div>

                    <!-- Open Date -->
                    <div>
                        <label for="openDate" class="block font-semibold text-slate-800 text-sm mb-2">Open Date</label>
                        <input type="text" id="openDate" name="openDate" class="w-full bg-white border border-slate-300 rounded-lg p-3 text-base text-slate-900 shadow-sm focus:border-brand-500 focus:ring-2 focus:ring-brand-200 outline-none transition-all font-medium" value="14-11-2026 11:41" readonly>
                    </div>
                </div>
            </div>

            <!-- Submit Action -->
            <div class="p-6 md:p-8 border-t border-slate-200 bg-white flex justify-end">
                <button type="submit" class="w-full sm:w-auto bg-brand-600 text-white font-bold text-base py-3 px-10 rounded-lg shadow-md hover:bg-brand-700 focus:ring-4 focus:ring-brand-200 focus:outline-none transition-colors">
                    Submit Request
                </button>
            </div>
            
        </form>
    </main>

</body>
</html>
```