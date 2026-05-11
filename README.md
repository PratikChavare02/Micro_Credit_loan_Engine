# Enterprise Micro-Credit Approval Engine (Express.js POC)

This is a robust, enterprise-grade Proof of Concept for a Micro-Credit Underwriting Engine. Built strictly for local demonstration and execution using React, Node.js/Express, and MySQL.

## Architecture Highlights
- **Layered MVC Backend**: Clear separation of Controllers, Services, and Models.
- **Rule Engine**: Dynamic evaluation of risk, score, and decision bounds.
- **Explainability & Decision Trace System**: Audit logs persist trace execution, exposing transparent reasons.
- **Role-Based JWT Auth**: Secure APIs segregated for Admin and Loan Officers.
- **Global Error Handlers**: Standardized JSON responses for exceptions.
- **Glassmorphism UI**: Beautiful, premium interface tailored for FinTech applications.

## Technologies Used
- **Frontend**: React, Vite, Tailwind CSS, React Router, Recharts, React Hook Form
- **Backend**: Node.js, Express.js, Sequelize ORM, JSON Web Token (JWT)
- **Database**: MySQL

## Quick Start (Local System Execution)

### 1. Database Setup
1. Ensure MySQL is running on your machine on port `3306`.
2. Create the database: `CREATE DATABASE micro_credit_engine;`
3. If your credentials differ, update `backend/.env`:
   - `spring.datasource.username=root` -> Wait, it's Express, it uses Sequelize in `database.js` currently hardcoded to `root`/`root`.
   - Ensure the user `root` with password `root` exists, or modify `backend/src/config/database.js` manually if needed.

### 2. Run Backend
```bash
cd backend
npm install
npm run dev
```
*(The backend runs on `http://localhost:8080`. Sequelize will auto-sync the database tables).*

### 3. Run Frontend
```bash
cd frontend
npm install
npm run dev
```
*(The frontend runs on `http://localhost:3000`)*

## Walkthrough
1. **Login**: Go to `http://localhost:3000/login`. Enter any username/password. The system will auto-register an `ADMIN` account for POC purposes.
2. **Apply for a Loan**: Submit an application. Notice the real-time scoring, calculated DTI, risk levels, and Explainability report.
3. **Admin Dashboard**: View total applications, approval rates, and the pie-chart breakdown (coming soon based on routing).

---
*Note: This architecture is deliberately stripped of CI/CD and Cloud configurations as per explicit POC requirements.*
