## INES Connect

A social web app for INES‑Ruhengeri students to connect, share ideas, collaborate, and discover campus events. Built with React, Tailwind CSS, and Firebase. Host on Netlify or Vercel.

### Features
- Profiles with name, photo, faculty, year of study
- Feed with text/image/event posts, likes, comments, and replies
- Explore to find students and start chats
- Private chat (real‑time via Firestore)
- Event board for clubs/departments
- Notifications for likes, comments, and messages
- Dark/light theme toggle

### Tech
- React + Vite + TypeScript
- Tailwind CSS
- Firebase (Auth, Firestore, Storage)

### Setup
1) Install
```bash
npm install
```

2) Create `.env` using `.env.example` and fill your Firebase project values:
```bash
VITE_FIREBASE_API_KEY=...
VITE_FIREBASE_AUTH_DOMAIN=...
VITE_FIREBASE_PROJECT_ID=...
VITE_FIREBASE_STORAGE_BUCKET=...
VITE_FIREBASE_MESSAGING_SENDER_ID=...
VITE_FIREBASE_APP_ID=...
VITE_FIREBASE_MEASUREMENT_ID=...
```

3) Run
```bash
npm run dev
```

### Deploy
- Netlify: auto‑detects build. `_redirects` and `netlify.toml` included.
- Vercel: `vercel.json` included. Set env vars and deploy.

### Firestore sample rules (tighten before production)
```js
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /users/{userId} {
      allow read: if request.auth != null;
      allow write: if request.auth != null && request.auth.uid == userId;
    }
    match /posts/{postId} {
      allow read: if true;
      allow write: if request.auth != null;
      match /comments/{commentId} {
        allow read, write: if request.auth != null;
      }
      match /likes/{uid} {
        allow read, write: if request.auth != null && request.auth.uid == uid;
      }
    }
    match /conversations/{id} {
      allow read, write: if request.auth != null && request.resource.data.members.hasAny([request.auth.uid]);
      match /messages/{msg} {
        allow read, write: if request.auth != null;
      }
    }
    match /events/{id} {
      allow read, write: if request.auth != null;
    }
    match /notifications/{id} {
      allow read, write: if request.auth != null && request.auth.uid == resource.data.userId;
    }
    match /groups/{id} {
      allow read: if true;
      allow write: if request.auth != null;
      match /members/{uid} {
        allow read: if true;
        allow write: if request.auth != null && request.auth.uid == uid;
      }
    }
  }
}
```
