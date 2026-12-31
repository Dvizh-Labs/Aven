# Aven ID · optional deployment

Disabled until an Aven project is configured. Apply aven.sql in its SQL editor.
Enable email OTP with a template containing {{ .Token }} for sign-up and login.
Test that anonymous clients cannot read or write and that two test users cannot
read, overwrite or delete each other's entries. Test sign-in, upsert and deletion.
In docs/hub.js set avenCloud to {url:'https://PROJECT.supabase.co',key:'sb_publishable_…'}.
Never commit a service role key, database credentials or user tokens.
Sessions stay in page memory. Backups may contain site names and are not end-to-end
encrypted. Each account has a single replaceable entry per product plus one preset list.
This is manual cloud transfer. Optional browser sync uses chrome.storage.sync separately.
