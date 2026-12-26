# Release verification
Node 24, temporary MongoDB 7, local Express API and Chromium. No external deployment or connection to your configured database.

- Frontend production build passed. Browserslist warned about stale browser data.
- Backend npm test passed 10 of 10. The tests cover status restrictions, tenant boundaries and amounts, private receipts, employee submission and approval, three report endpoints, independent review, manager visibility and pagination. Export checks verify HTTP success only. Review rendered files and currency formatting separately.
- Browser smoke check with sample data covered sign-in, desktop and mobile dashboard, dark mode, expense list and new expense form, users, approvals and category analysis. Screenshots are in previews. These checks did not exercise every action.
- PDF generation failed on the original plugin invocation. The new implementation calls the imported table function. Client retries are restricted to reads. New claims calculate converted amounts on the server. Existing historical conversions are not rewritten.

## Before release
Verify external currency services, multilingual OCR, notification delivery across two sessions, complex approval rules, concurrent approvals and legacy attachments in staging. Verify independent review fits your organization. Run a dependency and security review, add file content inspection and malware scanning, review browser token storage and session revocation, and configure backups, retention, monitoring and error alerts. The existing approval history is not a comprehensive audit log. No subscription billing, new settings center or full audit system is included. No load test or production certification was performed.

The archive excludes private environment values, user receipts, database records, demo seed, obsolete guides, installed dependencies and generated builds. Keep the original ZIP in secure storage.
