# Publish Nexgile Customer Portal

This starter is a demo built from the visible requirements in sections 4–7 of the brief. It is not a production-secure customer system.

## A. Run it on your Windows laptop first

Install Python 3.10+ and Node.js 18+.

1. Extract `nexgile_customer_portal_starter.zip` to a simple folder such as `C:\\Projects\\nexgile_customer_portal`.
2. Open that folder in VS Code.
3. Open Terminal > New Terminal (PowerShell).

### Backend terminal
```powershell
cd backend
python -m venv .venv
.venv\\Scripts\\Activate.ps1
pip install -r requirements.txt
uvicorn main:app --reload
```
Keep this terminal running. Check `http://127.0.0.1:8000/docs`.

### Frontend terminal
Open a second terminal in VS Code:
```powershell
cd frontend
npm install
npm run dev
```
Open the localhost URL printed by Vite (normally `http://localhost:5173`).

If PowerShell blocks activation, run this once in that terminal:
```powershell
Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass
```
Then activate the environment again.

## B. Upload the project to GitHub

1. Create a NEW GitHub repository named `nexgile-customer-portal` (Public if the reviewer must open it without an invitation).
2. Extracted project root is the folder containing `backend`, `frontend`, `README.md`.
3. Open PowerShell in that root folder and run:
```powershell
git init
git add .
git commit -m "Build Nexgile customer portal demo"
git branch -M main
git remote add origin https://github.com/YOUR-GITHUB-USERNAME/nexgile-customer-portal.git
git push -u origin main
```
Replace `YOUR-GITHUB-USERNAME` with your GitHub username. If Git says remote origin already exists, use `git remote set-url origin https://github.com/YOUR-GITHUB-USERNAME/nexgile-customer-portal.git`.

Never put a GitHub token in a command, source file, screenshot or chat. Use Git Credential Manager/browser sign-in.

## C. Deploy backend to Render

1. Sign in at https://render.com/ and connect GitHub.
2. Choose **New > Web Service** and select `nexgile-customer-portal`.
3. Set **Root Directory** to `backend`.
4. Runtime: Python.
5. Build Command:
```bash
pip install -r requirements.txt
```
6. Start Command:
```bash
uvicorn main:app --host 0.0.0.0 --port $PORT
```
7. Create the service and wait until it says Live.
8. Copy its service URL, for example `https://nexgile-api.onrender.com`.
9. Test `https://YOUR-RENDER-SERVICE-URL/` and `/docs`.

## D. Deploy frontend to Vercel

1. Sign in at https://vercel.com/ and import the same GitHub repository.
2. Set **Root Directory** to `frontend`.
3. Framework preset should be Vite.
4. In Environment Variables, add:
   - Name: `VITE_API_URL`
   - Value: the Render backend URL from step C, without a trailing slash.
5. Deploy.
6. Open the Vercel URL and test dashboard, records, add record, filters, CSV export and alerts.

If you later change `VITE_API_URL`, redeploy the Vercel project.

## E. Submit to NextWave

- GitHub link: `https://github.com/YOUR-GITHUB-USERNAME/nexgile-customer-portal`
- Published link: your Vercel production URL, e.g. `https://nexgile-customer-portal.vercel.app`

Do not submit the example URL. Submit the real URL displayed by Vercel after deployment.

## Important demo limitations

- SQLite on a free cloud service may be ephemeral; data entered in the deployed demo can reset after a restart or redeploy. The preloaded sample data is recreated at backend startup.
- The role selector is only a UI demonstration. It is not real authentication or secure authorization.
- ERP, MES, PLM, QMS and WMS are represented as integration catalogue entries, not live connections.
- Do not enter real customer/company confidential data.
- Before any production use, add real authentication, server-side role/tenant authorization, persistent managed database, audit logging, validation, secure CORS, HTTPS and secrets management.
- The visible pages 1–3 of the brief have not been supplied, so this starter does not claim to cover them.
