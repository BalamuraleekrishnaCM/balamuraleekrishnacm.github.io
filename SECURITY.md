# Security policy

Report suspected vulnerabilities privately via GitHub private vulnerability reporting if enabled, or via the contact link at https://balamuraleekrishna.in/contact.html. Do not open a public issue containing credentials or personal data.

Do not include hospital, patient, family or confidential employer data in source, screenshots, commits, logs or issue reports. Static hosting is public even when source is private. GitHub Pages cannot directly configure arbitrary response headers; verify them at the production endpoint. Rotate exposed secrets before attempting history cleanup. Revert an offending commit and redeploy from a known-good revision; history cleanup requires owner approval. No destructive or active production testing without authorization.
