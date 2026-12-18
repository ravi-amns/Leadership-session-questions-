# EQ × IQ Reflection — GitHub Pages + Supabase

A mobile-friendly 20-question Yes/No assessment. Participants do **not** sign up or log in. Only the organiser uses a Supabase-authenticated admin account.

## 1. Create the free database
1. Create a free project at https://supabase.com/.
2. Open **SQL Editor**, paste all of `supabase-setup.sql`, and run it.
3. In **Project Settings → API**, copy the Project URL and the publishable/anon key.
4. Open `app.js` and replace:
   - `YOUR_SUPABASE_URL`
   - `YOUR_SUPABASE_ANON_KEY`
   These are public browser credentials; security comes from Row Level Security. **Never use the service_role key in the website.**

## 2. Create your private admin login
1. In Supabase **Authentication → Users**, add your own user with an email and strong password.
2. Copy that user's UUID.
3. In SQL Editor run:
   `insert into public.admin_users(user_id) values ('YOUR-AUTH-USER-UUID');`
4. Admin dashboard is at `https://YOUR-GITHUB-USERNAME.github.io/YOUR-REPO/?admin=1`.
5. Do not share the admin password. Only UUIDs explicitly inserted into `admin_users` are admins.

## 3. Publish on GitHub Pages
1. Create a GitHub repository (for example `eq-iq-assessment`).
2. Upload `index.html`, `styles.css`, `app.js`, and `supabase-setup.sql` to the repository root.
3. In repository **Settings → Pages**, select **Deploy from a branch**, choose `main` and `/ (root)`, then Save.
4. Wait for GitHub Pages to publish. Share the resulting `https://USERNAME.github.io/REPOSITORY/` URL.

## Participant experience
- No account, email, password, or participant login.
- Enter a name, consent, answer 20 questions, submit.
- Result is displayed immediately after the insert succeeds.
- Participants cannot read submissions or access the admin dashboard's data.

## Admin features
- Authenticated login, participant response table, search by name, individual answer details, average scores, EQ/IQ dominant counts, CSV export, and question/scoring editor.
- Editing questions affects future submissions. Each submission stores its question/scoring snapshot.

## Important limitations and safety
- GitHub Pages serves static files; Supabase provides persistence and admin authentication.
- Free tiers have quotas and can change. A public anonymous form can receive spam; consider adding a CAPTCHA/rate-limiting layer before widely publicising.
- This is an informal reflection activity, not a validated IQ test.
- The included browser-side calculation is suitable for a lightweight quiz, not a high-stakes assessment. For a production or high-stakes deployment, move score calculation to a trusted server-side function and validate every submitted answer against the current question/scoring records.
