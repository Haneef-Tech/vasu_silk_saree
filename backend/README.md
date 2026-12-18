# NOOLAM Saree E-Commerce — Django Backend & Admin Dashboard

Complete Django + Django REST Framework + SQLite backend ready to connect to your Next.js / React frontend without altering your existing UI/UX.

## Quick Start (Windows PowerShell)

### 1. Navigate to `backend`
```powershell
cd backend
```

### 2. Install Dependencies
*(Skip if already installed in your Python environment, or create a virtualenv first.)*
```powershell
pip install -r requirements.txt
```

### 3. Apply Migrations
```powershell
python manage.py migrate
```

### 4. Seed Sample Sarees & Demo Accounts (Optional)
```powershell
python manage.py seed_noolam --with-demo-users
```
Or create your own Admin superuser manually:
```powershell
python manage.py createsuperuser
```

### 5. Start the Development Server
```powershell
python manage.py runserver
```

- **Admin Dashboard:** `http://127.0.0.1:8000/admin/`
- **API Health Check:** `http://127.0.0.1:8000/api/health/`
- **Full API Reference:** See `API_DOCUMENTATION.md`

## Demo Credentials (when seeded with `--with-demo-users`)
- **Admin:** username `admin` / password `Admin@12345`
- **Customer:** username `ananya` (or `ananya@example.com`) / password `Customer@12345`

## Connecting Supabase PostgreSQL Database
By default, Django runs on local SQLite (`db.sqlite3`). To switch to **Supabase PostgreSQL**:
1. Copy `.env.example` to `.env` inside `backend/`.
2. Set `DATABASE_URL` from your Supabase Dashboard (**Project Settings → Database → Connection string**), e.g.:
   ```env
   DATABASE_URL=postgresql://postgres.<project-ref>:<password>@aws-0-<region>.pooler.supabase.com:5432/postgres
   ```
3. Run migrations and seed data on Supabase:
   ```powershell
   python manage.py migrate
   python manage.py seed_noolam --with-demo-users
   ```

## Running Automated Tests
```powershell
python manage.py test -v 2
```
