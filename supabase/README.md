# Dvizh Labs · Aven ID

One project for the Aven Hub, Pulse and Glide. Minigames remains separate.
For a fresh database run aven.sql followed by dvizh.sql once.
Run tests/isolation.sql as a rollback-only integration check.

Set Site URL to https://dvizh-labs.github.io/Aven/ and use the
confirmation and Magic Link templates with the confirmation URL. Open the
latest link in the requesting browser. Test registration and returning login.
Configure SMTP before opening email delivery to the public.

Hub keeps the session in memory. Each account can manually replace one backup
per extension and one preset list. Backups may include site names and are
not end-to-end encrypted. Browser sync remains independent.

Profiles and feedback are private. Only administrators grant beta invitations.
The beta table does not restrict existing public ZIP downloads.

## Aven ID email

[Preview the 13 email designs](https://dvizh-labs.github.io/Aven/mail/).
The preview contains sample data and cannot send email. In the live project
the built-in sender still uses the original Supabase templates.

After verifying a sender domain, configure custom SMTP in Authentication → Emails.
Use Aven ID as the sender name. Keep SMTP credentials in Supabase only.
Disable link tracking so sign-in URLs stay intact. Resend setup guide
https://resend.com/docs/send-with-supabase-smtp

Start with Confirm signup (confirmation.html) and Magic link (magic_link.html).
Use the corresponding subject from emails/subjects.json. Templates use the
aven_lang metadata sent at registration. English uses en, otherwise Russian.
Returning accounts keep their registered language. Verify a new signup and
returning login from the same browser before inviting users.

The other templates are for future account actions. Installing the designs
does not enable recovery, invitations, phone changes or security notifications.
Run python tests/mail.py from the repository root to compare the templates
and their preview. Test actual delivery separately.
