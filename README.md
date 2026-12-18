# SkillForge Onboarding

The app is split into `frontend/` (React + Vite) and `backend/` (Express + Supabase).

## Setup

1. Install the Supabase CLI, authenticate, link the project, and push the migration:

   ```sh
   supabase login
   supabase link --project-ref yubraqvnxmjtckklvalw
   npm run db:push
   ```

   The migration is in `supabase/migrations/202612080001_create_registrations.sql`. You can also run `backend/schema.sql` manually in the Supabase SQL editor.
2. Copy `backend/.env.example` to `backend/.env` and add the Supabase URL, secret key, JWT secret, admin email, and bcrypt password hash.
3. Add `RESEND_API_KEY` and a verified `RESEND_FROM_EMAIL` sender. Optionally set `WHATSAPP_COMMUNITY_URL` to a group invite link; until configured, the welcome email opens a WhatsApp draft requesting an invite.
4. Start both services with `npm run dev:all`.

The frontend runs on the Vite port (8443 in this project) and the API runs on `http://localhost:8787`. If you use another frontend origin, set it in `FRONTEND_URLS` as a comma-separated list.

Generate an admin password hash with:

```sh
node -e "console.log(require('bcryptjs').hashSync('change-me', 12))"
```

The Supabase service-role key is server-only and must never be added to `frontend/.env` or exposed to the browser. Public registration is available at `POST /api/registrations`; the admin dashboard uses JWT-protected `GET /api/registrations` after `POST /api/auth/login`.

After a registration is stored, the API sends a confirmation email through Resend. The sender address must use a verified Resend domain. If Resend is not configured or temporarily fails, the registration remains saved and the response reports that email delivery is pending.
