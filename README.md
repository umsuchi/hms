# Hotel Management System (HMS)

A small **Hotel Management** app built to practice **REST APIs**. The backend is [FastAPI](https://fastapi.tiangolo.com/); the frontend is plain HTML/CSS/JS that calls the API.

## What it does

Manage basic hotel data:

| Resource    | Purpose                                      |
|------------|-----------------------------------------------|
| Users      | Staff (admin / receptionist) + login          |
| Guests     | People who stay at the hotel                  |
| Room types | e.g. Single, Double — price and capacity      |
| Rooms      | Physical rooms linked to a room type          |
| Bookings   | Guest + room + dates                          |
| Payments   | Payment linked to a booking                   |

## Tech stack

- **API:** FastAPI + Uvicorn  
- **Database:** PostgreSQL (via SQLAlchemy)  
- **Validation:** Pydantic (`schemas.py`)  
- **Auth:** JWT login (`/api/login`) — helper in `auth.py` for protecting routes later  
- **UI:** Static files in `static/` (no React/Vue)

## Project structure

```
hms/
├── main.py           # App entry, CORS, mounts routers + static UI
├── database.py       # DB connection + get_db() dependency
├── models.py         # SQLAlchemy tables
├── schemas.py        # Request/response shapes (Pydantic)
├── auth.py           # JWT create/verify helpers
├── routers/          # One file per resource (REST routes)
│   ├── users.py
│   ├── guests.py
│   ├── room_types.py
│   ├── rooms.py
│   ├── bookings.py
│   └── payments.py
├── static/           # Frontend (HTML, CSS, JS)
└── requirements.txt
```

### How a request flows

```
Browser / Postman
    → FastAPI router (routers/*.py)
    → Pydantic schema validates body (schemas.py)
    → SQLAlchemy model reads/writes DB (models.py)
    → JSON response
```

Tables are created on startup with `Base.metadata.create_all()` in `main.py` (fine for learning; use migrations like Alembic in real projects).

## Prerequisites

- Python 3.10+  
- PostgreSQL (local install, Docker, or a hosted DB like Neon)

## Setup

1. **Clone and enter the project**

   ```bash
   cd hms
   ```

2. **Create a virtual environment and install dependencies**

   ```bash
   python -m venv venv
   # Windows
   venv\Scripts\activate
   # macOS/Linux
   source venv/bin/activate

   pip install -r requirements.txt
   ```

3. **Create a PostgreSQL database**  
   Example database name: `hotel_db`

4. **Set your database URL**  
   Edit `database.py` and set `DATABASE_URL`:

   ```
   postgresql://username:password@localhost:5432/hotel_db
   ```

   Do not commit real passwords to git. For production you would use environment variables instead of hardcoding.

5. **(Optional) Create a staff user**  
   After the server runs once (tables exist), register via API or UI, or `POST /api/users` with JSON:

   ```json
   {
     "full_name": "Admin",
     "email": "admin@hotel.com",
     "password": "yourpassword",
     "role": "admin"
   }
   ```

   Then log in with `POST /api/login`:

   ```json
   {
     "email": "admin@hotel.com",
     "password": "yourpassword"
   }
   ```

## How to run

```bash
uvicorn main:app --reload
```

| URL | What |
|-----|------|
| http://localhost:8000 | Web UI |
| http://localhost:8000/docs | Swagger UI (try endpoints) |
| http://localhost:8000/redoc | Alternative API docs |

The frontend uses `http://localhost:8000/api` (see `static/js/config.js`).

## API overview

All routes are under `/api`.

| Method | Path | Notes |
|--------|------|--------|
| POST | `/login` | Returns JWT `access_token` |
| GET/POST/DELETE | `/users`, `/users/{id}` | Staff CRUD |
| GET/POST/DELETE | `/guests`, `/guests/{id}` | |
| GET/POST/DELETE | `/room-types`, `/room-types/{id}` | |
| GET/POST/DELETE | `/rooms`, `/rooms/{id}` | |
| GET/POST/DELETE | `/bookings`, `/bookings/{id}` | |
| GET/POST/DELETE | `/payments`, `/payments/{id}` | |

For authenticated calls, send the header:

```
Authorization: Bearer <your_token>
```

Most CRUD routes are open in this learning project; `get_current_user` in `auth.py` is ready when you want to protect specific endpoints.

## Learning goals

This repo is intentionally small so can be focused on:

- REST verbs: GET, POST, DELETE  
- Request/response models with Pydantic  
- SQLAlchemy models and relationships (foreign keys)  
- Router organization in FastAPI  
- JWT login flow  
- Calling an API from a simple frontend  

## Notes

- **CORS** is set to allow all origins — only for local development.  
- **Secrets** (`SECRET_KEY` in `auth.py`, DB password) should be changed before any real deployment.  
- **Migrations:** tables are auto-created on start; for a bigger app, use Alembic instead of `create_all`.


