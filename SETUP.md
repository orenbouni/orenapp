# FitTrack — Firebase + Netlify Setup Guide

## Step 1: Add Your Firebase Config

Copy `.env.example` to `.env.local` and fill in your Firebase values:

```bash
cp .env.example .env.local
```

Then edit `.env.local` with your Firebase project values:
```
VITE_FIREBASE_API_KEY=AIzaSy...
VITE_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your-project-id
VITE_FIREBASE_STORAGE_BUCKET=your-project.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=123456789
VITE_FIREBASE_APP_ID=1:123456789:web:abc123
```

### Where to find these values:
1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Select your project → ⚙️ Project Settings → General
3. Under "Your apps" → Web app → SDK setup and configuration → Config

---

## Step 2: Enable Firebase Authentication
1. Firebase Console → Authentication → Sign-in method
2. Enable **Email/Password**

---

## Step 3: Set Up Firestore Database
1. Firebase Console → Firestore Database → Create database
2. Start in **production mode**
3. Choose a region (e.g., `europe-west1` for Israel)
4. Add these **Security Rules**:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Users can only access their own data
    match /users/{userId} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }
    match /workoutLogs/{docId} {
      allow read, write: if request.auth != null && request.auth.uid == resource.data.uid;
      allow create: if request.auth != null && request.auth.uid == request.resource.data.uid;
    }
    match /mealLogs/{docId} {
      allow read, write: if request.auth != null && request.auth.uid == resource.data.uid;
      allow create: if request.auth != null && request.auth.uid == request.resource.data.uid;
    }
    match /supplementLogs/{docId} {
      allow read, write: if request.auth != null && request.auth.uid == resource.data.uid;
      allow create: if request.auth != null && request.auth.uid == request.resource.data.uid;
    }
  }
}
```

---

## Step 4: Run Locally

```bash
npm run dev
```

Open [http://localhost:5173](http://localhost:5173)

---

## Step 5: Deploy to Netlify

### Option A — Netlify CLI
```bash
npm install -g netlify-cli
npm run build
netlify deploy --prod --dir=dist
```

### Option B — Netlify Dashboard (drag & drop)
1. Run `npm run build` — creates `dist/` folder
2. Go to [app.netlify.com](https://app.netlify.com) → "Add new site" → "Deploy manually"
3. Drag the `dist/` folder into Netlify
4. **Add environment variables**: Site settings → Environment variables
   - Add all `VITE_FIREBASE_*` variables from your `.env.local`

### Option C — Connect Git repo
1. Push this repo to GitHub/GitLab
2. Netlify → "Import an existing project" → Select your repo
3. Build command: `npm run build`
4. Publish directory: `dist`
5. Add environment variables in Netlify dashboard

---

## Features

| Screen | Description |
|--------|-------------|
| 🔐 Login | Email/password auth, register new account |
| 🏋️ Training | Workout A & B, set tracking, weight input, rest timer, auto-save |
| 🥗 Meals | 4-meal daily plan, food selection, progress tracking |
| 💊 Supplements | 9 supplements with timing, dosage, iHerb links |
| 📊 History | Charts, workout logs, 14-day activity calendar, cross-device sync |
