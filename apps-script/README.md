# BROTHER STUDIO Google Drive Upload (Apps Script)

This is a separate, owner-authenticated upload portal for the existing Restricted Drive folder.

## Security model
- Deploy the web app to **execute as: User accessing the web app**.
- Access setting: **Anyone with Google account** (not anonymous).
- Server code checks the active Google account against the two exact owner emails.
- Each owner must be an Editor on the shared Drive folder and authorize Drive access individually.
- Files are created in the existing folder. The script does not change folder or file sharing.
- Never deploy as "execute as me" and never add a shared secret to the public website.

## Setup
1. Sign in to script.google.com using one of the owner accounts.
2. Create a new standalone Apps Script project named BROTHER STUDIO Media Upload.
3. Replace Code.gs with the contents of Code.gs from this folder.
4. Add an HTML file named Index and paste the contents of Index.html.
5. In Project Settings, enable "Show appsscript.json manifest file in editor", then replace it with appsscript.json from this folder.
6. Save. Run getUploadStatus once from the editor and authorize the requested Drive and email permissions.
7. Deploy > New deployment > Web app:
   - Execute as: User accessing the web app
   - Who has access: Anyone with Google account
8. Deploy and copy the /exec URL. Repeat the web-app authorization/check while signed in as the second owner.
9. Confirm the shared Drive folder is still Restricted and both owner accounts have Editor access.

## Limits
- This first portal accepts image/video files up to 15 MB each.
- Larger videos should be uploaded directly in Google Drive until a resumable Drive API integration is configured.
- This portal is separate from the Firebase dashboard. The website button can be connected after the /exec URL is supplied and both owner tests pass.

Do not use an anonymous deployment or a public shared secret. If Apps Script does not return the active owner's email, stop; do not weaken the owner check.
