# StayFinder – Smart PG & Mess Discovery Platform

StayFinder helps students and working professionals discover PG accommodations, mess facilities, and hostels, while giving landlords a clean dashboard to publish properties and manage booking enquiries.

## Tech Stack
- **Frontend:** HTML5, CSS3, Vanilla JavaScript (ES6+ Modules), Bootstrap 5, Bootstrap Icons
- **Backend & Database (Phase 2+):** Supabase (PostgreSQL, Auth, Storage, JS Client)
- **Deployment:** Vercel

## Local Setup (VS Code)
1. Open the `PG Finder` folder in Visual Studio Code.
2. Install the **Live Server** extension (`ritwickdey.LiveServer`).
3. Right-click `index.html` and select **Open with Live Server**.
   > **Note:** Do not open `.html` files directly via `file://`, because ES6 JavaScript modules (`type="module"`) require a local HTTP server.

## Project Structure
- `index.html` – Public landing page
- `css/` – Design tokens (`variables.css`) and shared component styles (`style.css`)
- `js/utils/` – Shared UI, formatting, and validation helpers
- `js/pages/` – Page-specific DOM logic
- `js/services/` – Supabase database operations (Phase 2+)
- `js/auth/` – Authentication & route guards (Phase 2+)
- `sql/` – PostgreSQL schema, RLS policies, and seed data (Phase 2+)

- contributer name - MEGHNA PAUL
