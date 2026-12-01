# Warehouse Management System

A full-stack Warehouse Management System built with React, TypeScript, and Django REST Framework. The application provides role-based access for administrators, technicians, and auditors to manage warehouse pallets, monitor storage occupancy, and view shuttle information.

## Features

### Authentication and Role-Based Access
- Secure token-based authentication.
- Three application roles: Admin, Technician, and Auditor.
- Protected frontend routes.
- Backend-enforced role permissions.
- User management for administrators.
- Create, update, activate, deactivate, and reset passwords for users.

### Dashboard
- Warehouse occupancy overview.
- Occupied and available storage counts.
- Shuttle status and battery information.
- Seven-day warehouse occupancy history.

### Warehouse Management
- Interactive 5 × 5 warehouse grid.
- 25 total locations, including A1 as the transfer point.
- 24 storage locations.
- Visual identification of occupied and available locations.
- Location details and associated pallet information.

### Pallet Management
- Load pallets into available storage locations.
- Unload existing pallets.
- Store pallet number, barcode, product name, and quantity.
- Search and filter pallet inventory.
- Responsive desktop and mobile layouts.

### Role Permissions

| Feature | Admin | Technician | Auditor |
|---|---|---|---|
| View dashboard | Yes | Yes | Yes |
| View warehouse | Yes | Yes | Yes |
| View pallets | Yes | Yes | Yes |
| Load pallets | Yes | Yes | No |
| Unload pallets | Yes | Yes | No |
| Manage users | Yes | No | No |
| View warehouse history | Yes | No | Yes |

## Technology Stack

### Frontend
- React
- TypeScript
- Vite
- Tailwind CSS
- React Router
- Axios
- Recharts
- Lucide React

### Testing
- Playwright
- TypeScript

### Backend
- Django
- Django REST Framework
- Token Authentication
- SQLite / MySQL

**Backend repository:**  
https://github.com/Vishnu-VR21/warehouse-management-api

## Project Structure

```text
warehouse-management-ui/
├── public/
├── src/
│   ├── components/
│   ├── context/
│   ├── pages/
│   ├── services/
│   ├── types/
│   ├── App.tsx
│   ├── main.tsx
│   └── index.css
├── tests/
│   ├── auth.spec.ts
│   └── pallets.spec.ts
├── .env.example
├── index.html
├── package.json
├── playwright.config.ts
└── vite.config.ts
```

## Getting Started

### Prerequisites

Install the following:

- Node.js and npm
- Python
- Git

The Django backend must be running before using the frontend.

### 1. Clone the Repository

```bash
git clone <FRONTEND_REPOSITORY_URL>
cd warehouse-management-ui
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Configure Environment Variables

Create a `.env` file in the project root using `.env.example` as a reference.

```env
VITE_API_BASE_URL=http://127.0.0.1:8000/api
```

Update the URL if your backend runs on a different address.

### 4. Start the Backend

Clone and configure the backend repository separately.

Follow its README instructions to install Python dependencies, configure the database, apply migrations, and initialize demo data.

Start the Django development server:

```bash
python manage.py runserver
```

### 5. Start the Frontend

In the frontend project directory:

```bash
npm run dev
```

Open the local development URL displayed by Vite, usually:

```text
http://localhost:5173
```

## Demo Accounts

The backend provides a demo-data initialization command:

```bash
python manage.py seed_demo
```

Configure the demo account credentials using the backend environment variables:

- `EVAL_ADMIN_USERNAME`
- `EVAL_ADMIN_PASSWORD`
- `EVAL_AUDITOR_USERNAME`
- `EVAL_AUDITOR_PASSWORD`
- `EVAL_TECHNICIAN_USERNAME`
- `EVAL_TECHNICIAN_PASSWORD`

Use the credentials configured in your backend when logging into the frontend.

For security, demo passwords are not published in this repository.

## Running Tests

Playwright is used for browser-based end-to-end testing.

### Run All E2E Tests

```bash
npx playwright test
```

### Run Authentication Tests

```bash
npx playwright test tests/auth.spec.ts
```

### Run Pallet Management Tests

```bash
npx playwright test tests/pallets.spec.ts
```

### View the HTML Test Report

```bash
npx playwright show-report
```

Before running authenticated tests, configure the corresponding demo account credentials in your terminal.

For PowerShell:

```powershell
$env:EVAL_ADMIN_USERNAME="demo_admin"
$env:EVAL_ADMIN_PASSWORD="your_admin_password"

$env:EVAL_AUDITOR_USERNAME="demo_auditor"
$env:EVAL_AUDITOR_PASSWORD="your_auditor_password"

$env:EVAL_TECHNICIAN_USERNAME="demo_technician"
$env:EVAL_TECHNICIAN_PASSWORD="your_technician_password"
```

The current E2E test suite covers authentication, role-based navigation, pallet loading, pallet unloading, and auditor read-only access.

## Production Build

To generate a production build:

```bash
npm run build
```

The production files are generated in the `dist/` directory.

## Security Notes

- Environment files containing local configuration or credentials must not be committed.
- Authentication tokens are attached to protected API requests.
- Role permissions are enforced by the backend, not just by frontend navigation.
- Demo credentials should be unique and used only for evaluation.

## License

This project was developed as a Warehouse Management System application project.