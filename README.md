# CueClub

## Update an existing installation

Extract this archive and upload its contents to the same folder that serves CueClub. Include the entire `assets` directory. The app now loads its fonts and the Supabase client locally. No build step or database migration is needed.

Use the same HTTPS address as before so the browser keeps access to the existing local cache. Allow any pending changes to sync before updating. Open CueClub online and reload it once so the updated service worker can cache the app for offline use.

To preview locally, run `python -m http.server 8000` in the extracted folder and open `http://localhost:8000`. Sign in with an existing account. The app uses the same Supabase project as the supplied source.

## Appearance

Go to **Settings → This device**. Pick **Automatic**, **Light** or **Dark** and select a color theme. Automatic follows your device. The color applies immediately and stays in this browser. Emerald is the default. Table availability and billing alerts keep their familiar status colors.
