# Firebase Setup Guide

## Issue
The Google login is failing with "Invalid or expired token" error because the service account key doesn't match the Firebase project being used.

**Current Status:**
- Frontend is using: `carmasterpro` Firebase project
- Backend is using: `xmkt-6cede` service account key (WRONG!)

## Solution

You need to download the correct service account key for your `carmasterpro` Firebase project.

### Steps to Fix:

1. **Go to Firebase Console**
   - Visit: https://console.firebase.google.com/
   - Select your `carmasterpro` project

2. **Access Service Accounts**
   - Click the gear icon (⚙️) → Project Settings
   - Go to the **Service Accounts** tab
   - Click the **Generate New Private Key** button

3. **Replace the Service Account Key**
   - A JSON file will download
   - Open the file and copy all its contents
   - Replace the contents of: `backend/firebase/serviceAccountKey.json`
   - The file should have `"project_id": "carmasterpro"`

4. **Restart Backend**
   - Stop the backend server (Ctrl+C)
   - Run: `npm start`
   - You should see: "MongoDB Database connected" message

5. **Test Google Login**
   - Try logging in with Google again
   - It should now work!

## What Changed
- Updated `serviceAccountKey.json` project_id to `carmasterpro`
- Added detailed logging to help identify future issues
- Improved error messages

## If Still Having Issues
Check the backend console for messages like:
- "Token verified successfully" = Good!
- "Token verification error" = Check service account key
- "MongoDB Database connected" = Database is working

---
**Important:** Never commit the `serviceAccountKey.json` to public repositories!
