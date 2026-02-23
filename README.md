# Secret

This repo now contains:

- `frontend/` - Next.js frontend
- `backedn/` - Django API backend

## Quick start

1. Start API:
   - `cd backedn`
   - `pip install -r requirements.txt`
   - `python manage.py migrate`
   - `python manage.py runserver`
2. Start frontend (new terminal):
   - `cd frontend`
   - `npm install`
   - `npm run dev`
3. Open `http://localhost:3000`

Set `frontend/.env.local` if needed:

```env
NEXT_PUBLIC_API_BASE_URL=http://127.0.0.1:8000/api
```
