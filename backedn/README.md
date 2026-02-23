# Backedn API (Django)

Django REST API replacing the legacy `mysql-php` endpoints.

## Endpoints

- `GET /api/health/`
- `GET /api/discover/`
- `GET /api/notifications/?username=<username>`
- `GET /api/comments/recent/?limit=25`
- `GET /api/posts/`
- `POST /api/posts/`
  - body: `{ "content": "...", "author_username": "<username>" }`
- `POST /api/posts/<post_id>/comments/`
  - body: `{ "content": "...", "author_username": "<username>" }`
- `POST /api/auth/register/`
  - body: `{ "username": "...", "email": "...", "password": "...", "pronouns": "..." }`
- `POST /api/auth/login/`
  - body: `{ "username": "...", "password": "..." }`
- `GET /api/users/?limit=20`
- `GET /api/users/<username>/`
- `PATCH /api/users/<username>/settings/`
  - body: `{ "email": "...", "password": "...", "pronouns": "...", "bio": "..." }`
- `GET /api/profiles/legacy/<handle>/`

## Run

```bash
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
python manage.py migrate
python manage.py runserver
```

API runs at `http://127.0.0.1:8000/api`.

## Data model

The API does not seed mock application data. Create users through `/api/auth/register/`
and the app will operate on real records only.
