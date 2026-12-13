# My Super Star: central database setup (Firebase, free)

Your data is kept in ONE online database (Google Firebase "Firestore"). Every family phone reads and writes the same scores. It also works offline and syncs when the internet returns.

You do this setup once. No coding needed. Use a Google account.

## Part 1: Create the database (about 10 minutes)

1. Go to https://console.firebase.google.com and sign in with Google.
2. Click **Create a project**. Name it `my-super-star`. Turn **off** Google Analytics. Click **Create project**, then **Continue**.
3. **Turn on sign-in:** left menu **Build > Authentication > Get started > Sign-in method > Anonymous > Enable > Save**.
4. **Create the database:** left menu **Build > Firestore Database > Create database**. Choose a location near you (for India: `asia-south1 (Mumbai)`). Choose **Start in production mode**. Click **Create**.
5. **Set the rules:** open the **Rules** tab, delete everything, paste the text below, click **Publish**:

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /families/{code} {
      allow get, create, update: if request.auth != null;
      allow list, delete: if false;
    }
  }
}
```

6. **Allow your website:** **Authentication > Settings > Authorized domains > Add domain**, type `YOUR-USERNAME.github.io`, click **Add**.
7. **Get your settings:** click the gear icon (top left) > **Project settings** > scroll to **Your apps** > click the web icon `</>` > App nickname `my-super-star` > **Register app**. Copy the block that starts with `const firebaseConfig = {` and ends with `};`.

## Part 2: Put the settings in the app (GitHub)

8. In your GitHub repository (the `my-super-star` one), click **Add file > Upload files** and upload ALL the files from this folder again (they replace the old ones): `index.html`, `cloud.js`, `firebase-config.js`, `sw.js`, `manifest.webmanifest`, icons. Click **Commit changes**.
9. Click `firebase-config.js` > pencil icon (Edit). Delete everything and paste the block you copied in step 7. Click **Commit changes**.
10. Wait 1 to 2 minutes for GitHub Pages to update.

## Part 3: Connect the family phones

11. On the **parent's phone**: open the app link, tap the **☁️** badge at the top, tap **Create family space**. A **family code** appears (like `FAM-ABCD-EFGH-JKLM-NPQR`). Tap **Copy code**. Your existing scores on that phone are uploaded.
12. On every other phone: open the app link, tap **☁️**, paste the code, tap **Join family**. That phone now shows the family data.
13. The badge shows **Synced** when everything is saved. After this, the kid posts an entry on his phone and it shows up for approval on yours.

## Good to know

- The family code works like a password. Share it only with family. The parent can see it again under the ☁️ badge.
- Parent and Kid PINs are shared by all phones. Change them in Settings (default Parent 1234, Kid 1111).
- Backup still works (Settings). Download a backup file once a month as a second copy.
- Free plan limits (Firebase Spark) are far above what a family uses.
- To reset everything for ALL phones, use Settings > Reset (it asks twice).
