# Supabase setup

Five steps, about ten minutes, once. Free plan, no card. Nothing here touches the live website.

1. **Create the project.** Go to [supabase.com/dashboard](https://supabase.com/dashboard), sign in, and choose **New project**. Name it `faris-ielts`. Region: **Frankfurt (eu-central-1)**, the closest free region to Egypt. Plan: **Free**. Save the database password in your password manager; the encrypted backup needs it later.

2. **Copy two values.** Open **Project Settings → API** and copy the **Project URL** and the **publishable** key (it starts `sb_publishable_`). Put them in the website's `.env.local` as:
   ```
   NEXT_PUBLIC_SUPABASE_URL=https://xxxx.supabase.co
   NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_...
   ```
   Never put the `service_role` or secret key in the website. Send me the two values and I will set the same two names where the site is hosted.

3. **Create the tables.** Open **SQL Editor → New query**, paste all of `supabase/migrations/202612170001_ielts_portal.sql`, and press **Run**. Then do the same with `202612190001_ielts_marking.sql`. Both must finish with no error. Order matters.

4. **Close public sign-up.** Open **Authentication → Sign In / Providers → Email** and turn off **Allow new users to sign up**. You add students yourself; nobody can join the portal on their own.

5. **Make your account the tutor.** Open **Authentication → Users → Add user**, enter your email and a password, and tick **Auto Confirm User**. Then in **SQL Editor** run, with your own email:
   ```sql
   insert into ielts_private.tutors (account_id)
   select id from auth.users where email = 'you@example.com';
   ```
   That account signs in at `/ielts/login` and opens the marking desk.

**Check:** with the portal running, sign in at `/ielts/login` with that account. You should land on the marking queue, not the student page.

**Not included:** this does not deploy the portal to the live site, and it creates no student accounts and sends no email. Those come after the pilot checks: an invite and reset mail test through Brevo, and one encrypted backup and restore on a private runner.
