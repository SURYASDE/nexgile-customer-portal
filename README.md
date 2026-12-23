# Nexgile Customer Portal (Starter Project)

A beginner-friendly demonstration portal based on the visible requirements in sections 4–7 of the supplied brief.

## Features
- Portfolio dashboard and sample KPIs
- Programs, projects, work orders, milestones, shipments, suppliers, inventory, NCRs, BOMs and documents
- Search and filters
- Add records
- CSV export
- Alerts and mark-as-read
- Integration/data-source catalogue for ERP, MES, PLM, QMS and WMS
- Demo role switch (Admin / Customer) with basic customer record segregation

## Requirements
- Python 3.10+
- Node.js 18+

## Run on Windows

### 1. Backend
Open PowerShell:
```powershell
cd backend
python -m venv .venv
.venv\Scripts\Activate.ps1
pip install -r requirements.txt
uvicorn main:app --reload
```
Backend: http://localhost:8000  
API docs: http://localhost:8000/docs

### 2. Frontend
Open a SECOND PowerShell window:
```powershell
cd frontend
npm install
npm run dev
```
Open the URL printed by Vite, usually http://localhost:5173.

## Notes / limitations
- This is a working demo with sample SQLite data, not a production system.
- ERP/MES/PLM/QMS/WMS entries are catalogue placeholders, not live external integrations.
- Role switching is a demonstration only; it is not secure authentication. Do not use real customer data or deploy publicly without proper login, authorization, validation, HTTPS, secrets management and database configuration.
- Sections 1–3 of the brief were not supplied, so this starter implements the visible requirements from sections 4–7 only.


## Publish online
See [DEPLOYMENT_GUIDE.md](DEPLOYMENT_GUIDE.md) for beginner-friendly Windows, GitHub, Render and Vercel steps.
