# NOOLAM Saree E-Commerce — REST API Documentation

Base URL (Local Development): `http://127.0.0.1:8000`

## Authentication
The API supports **DRF Token Authentication** (recommended for React/Next.js frontends) and **Django Session Authentication** (with CSRF protection).

Include the token in protected requests:
```http
Authorization: Token <your_token_here>
```

---

## 1. Health & Store Info
- `GET /api/health/` — Verify server status (`200 OK`).
- `GET /api/store-info/` — Get live store name, address (`Yerraguntla, Vempalli Road, Andhra Pradesh 516309`), phone (`9182972908`), and email (`konetivasu064@gmail.com`) for the frontend footer/contact/navbar.

---

## 2. Authentication & Customer Profile (`/api/auth/`)
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| `GET` | `/api/auth/csrf/` | Public | Fetch CSRF token cookie for session auth |
| `POST` | `/api/auth/register/` | Public | Register customer account, profile & return token |
| `POST` | `/api/auth/login/` | Public | Login with `username` or `email` + `password` |
| `POST` | `/api/auth/logout/` | Authenticated | Revoke token & end session |
| `GET` / `PUT` / `PATCH` | `/api/auth/profile/` | Authenticated | Get or update customer profile & default address |

**Register Example (`POST /api/auth/register/`):**
```json
{
  "username": "ananya_s",
  "email": "ananya@example.com",
  "password": "StrongPassword!2026",
  "first_name": "Ananya",
  "last_name": "Sundaram",
  "phone": "+91 98400 12345",
  "address_line": "14 Temple Street, Mylapore",
  "city": "Chennai",
  "state": "Tamil Nadu",
  "pincode": "600004"
}
```

---

## 3. Products & Categories (`/api/products/`)
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| `GET` | `/api/products/categories/` | Public | List active categories with saree counts |
| `GET` | `/api/products/categories/<slug>/` | Public | Get category details and its available sarees |
| `GET` | `/api/products/sarees/` | Public | List, search, and filter available sarees |
| `GET` | `/api/products/sarees/prices/` | Public | Lightweight latest prices & stock (`?ids=1,2,3`) |
| `GET` | `/api/products/sarees/<id_or_slug>/` | Public | Get single saree detail by ID or slug |

**Query Parameters on `/api/products/sarees/`:**
- `search` — Search across `name`, `sku`, `description`, `fabric_type`, `pallu_note`, `color_name`, `category__name`
- `category` — Filter by category slug (e.g., `bridal-collection`)
- `category_id` — Filter by category ID
- `featured` — `true` or `false`
- `section` — Filter by `section_tag` (e.g., `Pick a Silk`, `Bridal`, `Blouses`)
- `min_price` / `max_price` — Filter by `effective_price`
- `in_stock` — `true` or `false`
- `ordering` — `price`, `-price`, `created_at`, `-created_at`, `name`
- `page` & `page_size` — Optional pagination

---

## 4. Shopping Cart (`/api/cart/`)
All cart endpoints require authentication. Prices (`unit_price`, `line_total`, `subtotal`) are always computed live from the database.

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/cart/` | View customer's cart |
| `POST` | `/api/cart/add/` | Add saree (`{"saree_id": 1, "quantity": 1, "selected_size": "Free Size"}`) |
| `PATCH` / `PUT` | `/api/cart/items/<item_id>/` | Update quantity (`0` removes item) or `selected_size` |
| `DELETE` | `/api/cart/items/<item_id>/remove/` | Remove item from cart |
| `DELETE` | `/api/cart/clear/` | Clear all items from cart |

---

## 5. Bookings (`/api/bookings/`)
All booking endpoints require authentication. Customers can only access their own bookings.
Total amounts are **always calculated server-side** inside an atomic database transaction with row-level stock locking.

| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/api/bookings/create/` | Create booking from cart, or direct Book Now via `items` |
| `GET` | `/api/bookings/` | List customer's previous bookings |
| `GET` | `/api/bookings/<booking_id>/` | View booking confirmation & items |
| `GET` | `/api/bookings/<booking_id>/track/` | Track booking status & timeline steps |
| `POST` | `/api/bookings/<booking_id>/cancel/` | Cancel booking (when `PENDING` or `CONFIRMED`) & restore stock |

**Direct Book Now Example (`POST /api/bookings/create/`):**
```json
{
  "customer_name": "Ananya Sundaram",
  "customer_email": "ananya@example.com",
  "customer_phone": "+91 98400 12345",
  "delivery_address": "14 Temple Street, Mylapore",
  "city": "Chennai",
  "state": "Tamil Nadu",
  "pincode": "600004",
  "payment_method": "COD",
  "items": [
    { "saree_id": 1, "quantity": 1, "selected_size": "Free Size" }
  ]
}
```
*(Omit `items` to checkout the customer's current shopping cart.)*

---

## 6. Admin REST APIs (`/api/admin/`)
Strictly restricted to authenticated staff/admin users (`is_staff=True`).

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/admin/dashboard/` | Store KPIs, recent bookings, low-stock alerts |
| `GET` / `POST` | `/api/admin/categories/` | List or create categories |
| `GET` / `PUT` / `PATCH` / `DELETE` | `/api/admin/categories/<id>/` | Retrieve, update, or delete category |
| `GET` / `POST` | `/api/admin/sarees/` | List or add sarees (supports `multipart/form-data` image upload) |
| `GET` / `PUT` / `PATCH` / `DELETE` | `/api/admin/sarees/<id>/` | Retrieve, edit, or delete saree |
| `PATCH` | `/api/admin/sarees/<id>/price/` | Update `price` and `discounted_price` |
| `PATCH` | `/api/admin/sarees/<id>/stock/` | Update `stock_quantity` and `is_available` |
| `GET` | `/api/admin/bookings/` | Search & filter all bookings (`?search=`, `?status=`, `?date=`, `?date_from=`, `?date_to=`) |
| `GET` | `/api/admin/bookings/<booking_id>/` | View individual booking details |
| `PATCH` | `/api/admin/bookings/<booking_id>/status/` | Update `booking_status` (`PENDING`, `CONFIRMED`, `PROCESSING`, `SHIPPED`, `DELIVERED`, `CANCELLED`) & `payment_status` |
| `GET` | `/api/admin/customers/` | List all registered customers with booking counts & completed spend |
| `GET` | `/api/admin/customers/<customer_id>/` | View customer details & full booking history |
