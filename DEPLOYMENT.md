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

## 2. Deploy Frontend (`frontend/`) on Netlify (Manual Drag & Drop OR Git)

### Option A: Netlify Manual Drag & Drop (Instant)
1. The pre-built static folder **`frontend/out/`** is already generated and ready to deploy!
2. *(Optional — only if you deploy the Django backend to a live URL first)*:
   Update `NEXT_PUBLIC_API_URL=https://your-backend-domain.onrender.com` in `frontend/.env.local`, then run:
   ```powershell
   cd frontend
   npm run build
   ```
3. Open **Netlify Drop** (`https://app.netlify.com/drop`) and **drag and drop the `frontend/out` folder** directly into the browser window.

### Option B: Netlify Git Deploy
- Config is pre-saved in `netlify.toml` (`base = "frontend"`, `publish = "out"`, `command = "npm run build"`).
- Add environment variables (`NEXT_PUBLIC_API_URL`, `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`) in Netlify Site Settings.
