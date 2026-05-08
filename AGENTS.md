# JussT Agent Instructions

AI coding agents working on this full-stack construction equipment tracking system should follow these conventions.

## Quick Start

**Backend** (C#/.NET 8):
```bash
cd backend
dotnet run --project backend
# Runs on https://localhost:7129, Swagger at /swagger/index.html
```

**Frontend** (React 19 + Vite):
```bash
cd frontend
npm install  # First time only
npm run dev  # Dev server on localhost:5173
npm run build
npm run lint
```

**Database**: MySQL at `127.0.0.1:3306`, database `JussT`. Migrations in `backend/backend/Migrations/`.

---

## Architecture Overview

**Backend** uses Repository + Service pattern:
- Controllers → Services → Repositories → DbContext → MySQL
- Custom exception middleware maps domain exceptions to HTTP status codes
- DTO layer for all requests/responses
- All CORS configured for `localhost:5173`

**Frontend** uses React Router + Context API:
- Pages in `src/pages/`
- Shared components in `src/components/`
- API calls via `src/services/api.js` (Axios wrapper)
- Authentication context in `src/context/AuthContext.jsx`

**Authentication**: Google OAuth only (no password auth). Users created as Pending, approved by Admin via `/pending-approval` page.

---

## Backend Conventions

### Models & Status Enums
- Use **status enums** instead of soft-delete flags (see `Equipment.Status`, `ConstructionSite.Status`)
- JSON column for geo-boundaries (GeoJsonBoundary in `ConstructionSite`)
- UTC timestamps via Entity Framework Core `ValueGenerated.OnAdd`

### Key Files & Patterns
- [Program.cs](backend/backend/Program.cs) – Dependency injection, middleware registration, CORS setup
- [ExceptionMiddleware.cs](backend/backend/Middleware/ExceptionMiddleware.cs) – Global error handling, maps domain exceptions to HTTP 400/403/404/500
- [AppDbContext.cs](backend/backend/Data/AppDbContext.cs) – Entity configuration, unique constraints (GoogleId, Email, EquipmentCode, SerialNumber)
- [Controllers/](backend/backend/Controllers/) – Standard REST endpoints; auth verified via `[Authorize]` attribute
- [DTOs/](backend/backend/DTOs/) – Separate transfer objects per entity to avoid exposing internal model structure

### Unique Constraints to Preserve
When creating/updating models, ensure these remain enforced:
- User.GoogleId (unique)
- User.Email (unique)
- Equipment.EquipmentCode (unique)
- Equipment.SerialNumber (unique)
- Employee.EmployeeCode (unique)

### Migrations
Run migrations with: `dotnet ef database update` (in backend/backend/ directory)  
Create new migration: `dotnet ef migrations add MigrationName`

---

## Frontend Conventions

### Tailwind CSS v4 & Vite
- Uses `@tailwindcss/vite` plugin (NOT the old init method)
- Global styles in [src/index.css](frontend/src/index.css) with `@import "tailwindcss"` directive
- Flat ESLint config in [eslint.config.js](frontend/eslint.config.js) – avoid `/* eslint-env */` comments; configure globals via config

### API Integration
- [src/services/api.js](frontend/src/services/api.js) – Axios instance with base URL pointing to `https://localhost:7129`
- All API calls should use this instance for consistent error handling and auth headers
- Requests automatically include JWT token from AuthContext

### Authentication Flow
1. User clicks "Login with Google"
2. Google OAuth redirects to `POST /api/auth/login` with ID token
3. Backend returns JWT token
4. [AuthContext.jsx](frontend/src/context/AuthContext.jsx) stores token and user info
5. Subsequent requests include `Authorization: Bearer <token>` header

### Form Handling
- Use React Hook Form for forms (see [LoginPage.jsx](frontend/src/pages/LoginPage.jsx))
- Validation errors should map to field-level errors for better UX

### Navigation
- React Router v7 with nested routes defined in [App.jsx](frontend/src/App.jsx)
- Protected routes check auth status via `useAuth()` hook

---

## Development Workflows

### Adding a New Feature (Backend)
1. Add Entity to Models/
2. Add DbSet to AppDbContext + configure in OnModelCreating
3. Create migration: `dotnet ef migrations add FeatureName`
4. Create DTOs in DTOs/
5. Create Repository in Repositories/Implementations/
6. Create Service in Services/Implementations/
7. Register in Program.cs DI container
8. Add Controller in Controllers/
9. Test via Swagger

### Adding a New Page (Frontend)
1. Create component in src/pages/
2. Import data/services from src/services/api.js
3. Use `useAuth()` hook to check auth if needed
4. Add route to App.jsx
5. Add navigation link in layout
6. Test with `npm run dev`

### Running Migrations
```bash
cd backend/backend
dotnet ef database update              # Apply all pending
dotnet ef database update --migration InitialCreate  # Revert to specific
```

---

## Common Pitfalls & Known Issues

🔴 **Tailwind CSS**: v4 doesn't use `npx tailwindcss init -p`. Use `@tailwindcss/vite` plugin instead.

🔴 **ESLint**: Flat config doesn't support `/* eslint-env node */` comments. Configure globals in eslint.config.js or avoid Node globals.

🔴 **CORS**: Backend CORS only allows `localhost:5173`. Change in Program.cs if frontend runs elsewhere.

🔴 **Google OAuth**: Requires valid redirect URI configured in Google Cloud Console. Local testing uses `localhost:3000` callback.

🔴 **JWT Expiry**: Tokens expire in 8 hours. Frontend should handle 401 responses and redirect to login.

🔴 **Database**: Uses UTC timestamps. Be careful with DateTime comparisons in queries.

---

## Key Files by Role

**Backend Architecture**:
- [Program.cs](backend/backend/Program.cs) – DI & middleware setup
- [Models/](backend/backend/Models/) – Domain entities (9 entities: User, ConstructionSite, Equipment, Employee, InventoryItem, KeyCheckout, SalesTransaction, SiteAssignment, AuditLog)
- [Controllers/](backend/backend/Controllers/) – REST endpoints
- [Services/](backend/backend/Services/) – Business logic
- [Repositories/](backend/backend/Repositories/) – Data access

**Frontend Structure**:
- [src/App.jsx](frontend/src/App.jsx) – Route definitions & app shell
- [src/pages/](frontend/src/pages/) – Page components (Dashboard, Audit, Equipment, HR, Inventory, KeyCheckout, Sales, etc.)
- [src/context/AuthContext.jsx](frontend/src/context/AuthContext.jsx) – Global auth state
- [src/services/api.js](frontend/src/services/api.js) – API client

---

## References
- Backend: ASP.NET Core 8, Entity Framework Core 8, MySQL (Pomelo driver)
- Frontend: React 19, Vite 8, React Router 7, Tailwind CSS 4, Axios, React Hook Form, Leaflet
- Auth: Google OAuth 2.0, JWT tokens
