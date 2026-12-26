# Exe$Man • Expense management

This release updates the original React/Vite, Express and MongoDB application. Screenshots in previews use a local company with sample claims. See VERIFICATION.md for release limits.

## Local setup on Windows PowerShell
Use Node.js 24 with npm and a running MongoDB instance. Open two terminals at the extracted project root.

### API
```powershell
cd backend
npm ci
Copy-Item .env.example .env
node -e "console.log(require('node:crypto').randomBytes(48).toString('hex'))"
```
On first setup paste the generated value into JWT_SECRET in backend/.env. Keep this value private. The default local database is exesman. Change MONGODB_URI if needed. For an existing installation keep your own .env files and compare their keys with both examples. Never overwrite an existing configuration with the examples. Start with a staging database copy and back up MongoDB and backend/uploads before upgrading. Copy legacy receipts separately into the same relative upload directory. Unlinked files are inaccessible.

```powershell
npm test
npm run dev
```
Tests start temporary MongoDB and can download a MongoDB binary. They create test images under backend/uploads/test.

### Web
```powershell
cd frontend
npm ci
Copy-Item .env.example .env
npm run dev
```
Open http://localhost:5173 and create a company. Select your reporting currency. The first user is an administrator. In Users, add a manager and an employee assigned to that manager. Sign in as the employee to create a draft, attach a receipt and submit it. Review under Approvals as the manager. An administrator submitting their own claim needs a different active reviewer. Dashboard totals include all statuses, including drafts and rejected claims.

## Deployment
1. Set NODE_ENV=production, a unique JWT_SECRET, the private MongoDB URI and CLIENT_URL to the exact HTTPS frontend origin. Provide a persistent private volume at backend/uploads/receipts. Run npm ci --omit=dev and npm start from backend. GET /api/health checks the running process.
2. Set VITE_API_BASE_URL to the HTTPS API origin plus /api and VITE_API_URL to its origin without /api. Run npm ci and npm run build from frontend. Serve dist with a fallback to index.html for browser routes.
3. Configure TLS, WebSocket forwarding, proxy client IP handling and access logs without tokens at the hosting layer. Check rate limits behind your actual proxy. Keep a single API instance until shared storage, socket coordination and a shared rate limiter are in place.
4. Test a restore and role-specific workflows in staging. Review VERIFICATION.md before handling live financial data.
