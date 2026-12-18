# Vasu Kanchipattu Sarees — Production Deployment Guide

This project is pre-configured for production deployment with **Supabase PostgreSQL**, **Django + WhiteNoise + Gunicorn**, and **Next.js**.

---

## 1. Deploy Backend (`backend/`) on Render or Railway

1. Create a new **Web Service** pointing to the `backend` root directory.
2. **Build Command:**
   ```bash
   ./build.sh
   ```
   *(Or `pip install -r requirements.txt && python manage.py collectstatic --noinput && python manage.py migrate --noinput && python manage.py seed_noolam`)*
3. **Start Command:**
   ```bash
   gunicorn config.wsgi:application --bind 0.0.0.0:$PORT --workers 2 --threads 4
   ```
4. **Environment Variables:**
   - `DJANGO_SECRET_KEY`: Strong random secret key
   - `DJANGO_DEBUG`: `False`
   - `DJANGO_ALLOWED_HOSTS`: your backend hostname (e.g. `vasu-sarees-api.onrender.com`)
   - `FRONTEND_URL`: your deployed Vercel frontend URL (e.g. `https://vasu-kanchipattu.vercel.app`)
   - `DATABASE_URL`: your Supabase PostgreSQL Session Pooler URI (`postgresql://postgres.quobzrapilfxwdyiflou:<PASSWORD>@aws-0-<region>.pooler.supabase.com:5432/postgres`)
   - `SUPABASE_URL`: `https://quobzrapilfxwdyiflou.supabase.co`
   - `SUPABASE_PUBLISHABLE_KEY`: `sb_publishable_8nhjs1ph5sNnnZAZfX3aqA_TLA4iXC_`
   - `GROQ_API_KEY`: your Groq API key (powers the Silk Saree AI Assistant)
   - `GROQ_MODEL`: `openai/gpt-oss-20b`
5. After deploy, create your production admin account (via Render/Railway Shell):
   ```bash
   python manage.py createsuperuser
   ```
   Or seed initial demo data:
   ```bash
   python manage.py seed_noolam --with-demo-users
   ```

---

## 2. Deploy Frontend (`frontend/`) on Vercel

1. Import the repository in **Vercel** and set the **Root Directory** to `frontend`.
2. **Environment Variables** (see `frontend/.env.example`):
   - `NEXT_PUBLIC_API_URL`: `https://your-backend-domain.onrender.com`
   - `NEXT_PUBLIC_SUPABASE_URL`: `https://quobzrapilfxwdyiflou.supabase.co`
   - `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`: `sb_publishable_8nhjs1ph5sNnnZAZfX3aqA_TLA4iXC_`
3. Deploy — Vercel automatically runs `npm run build` and serves the app.
   - Storefront: `https://your-frontend-domain.vercel.app/`
   - Admin redirect: `https://your-frontend-domain.vercel.app/admin` → opens your live Django `/admin/` dashboard.
