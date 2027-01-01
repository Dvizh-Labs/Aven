# Dvizh Labs · Aven ID

One project for the Aven Hub, Pulse and Glide. Minigames remains separate.
For a fresh database run aven.sql followed by dvizh.sql once.
Run tests/isolation.sql as a rollback-only integration check.

Set Site URL to https://dvizh-labs.github.io/Aven/ and use the standard
confirmation and Magic Link templates with the confirmation URL. Open the
latest link in the requesting browser. Test registration and returning login.
Configure SMTP before opening email delivery to the public.

Hub keeps the session in memory. Each account can manually replace one backup
per extension and one preset list. Backups may include site names and are
not end-to-end encrypted. Browser sync remains independent.

Profiles and feedback are private. Only administrators grant beta invitations.
The beta table does not restrict existing public ZIP downloads.
