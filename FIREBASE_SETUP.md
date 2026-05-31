# 🍊 Orange Youth Festival (OYF) 2026 Firebase Setup Guidelines

We have completely refactored the OYF 2026 application to use serverless **Firebase Authentication** and **Cloud Firestore** directly from the frontend. This completely removes the dependency on custom Express backends (`server.ts`) and guarantees a flawless, lightning-fast deployment on serverless static hostings like **Vercel** or **Netlify**.

Follow these straightforward configuration steps to connect your OYF 2026 application instance to your own private production Firebase project.

---

## 🛠️ Step 1: Create a Project in Firebase Console

1. Navigate to the [Firebase Console](https://console.firebase.google.com/).
2. Click **Add project** (or **Create project**) and assign it a name (e.g., `orange-youth-festival-2026`).
3. (Optional) Choose whether to enable Google Analytics, then proceed to click **Create project**. Let the workspace initialize.

---

## 🔑 Step 2: Enable Authentication Methods

To support user registrations, logins, and password recovery:

1. In the left navigation sidebar under the **Build** category, click on **Authentication**.
2. Click the **Get Started** button.
3. Under the **Sign-in method** tab, click **Email/Password**.
4. Set the **Email/Password** switch to **Enabled** (leave *Email link (passwordless sign-in)* disabled) and click **Save**.

---

## 🗄️ Step 3: Set Up Cloud Firestore Database

To record user profiles, connections, discussions, polls, ratings, and digital badges:

1. In the sidebar under **Build**, select **Firestore Database**.
2. Click on the **Create database** button.
3. Select your preferred closer multi-region or regional location for maximum latency reduction (e.g., `nam5 (us-central)`), then click **Next**.
4. Choose **Start in production mode** (or test mode) and select **Create** to initialize your security rules structure.

---

## 🛡️ Step 4: Sync Firestore Security Rules

We have pre-configured a secure, modular `firestore.rules` file in your root folder. To deploy it:

* Copy the contents of the `firestore.rules` file from this project workspace.
* Paste it inside your Firebase Console **Firestore Database -> Rules** tab, then click **Publish**.

---

## ⚙️ Step 5: Copy Config into the Application

To connect the frontend view with your new Firebase services:

1. In your Firebase Console, click the **Gear Icon (Project Settings)** at the top of the left sidebar.
2. In the **General** tab, scroll down to the **Your apps** section and click the **Web application wrapper icon (`</>`)** to register a new Web App.
3. Assign a name (e.g., `oyf-2026-web`) and click **Register app**.
4. Look for the `firebaseConfig` block in the generated setup script. It looks similar to this:

```json
{
  "apiKey": "AIzaSyA1...",
  "authDomain": "orange-youth-festival-2026.firebaseapp.com",
  "projectId": "orange-youth-festival-2026",
  "storageBucket": "orange-youth-festival-2026.appspot.com",
  "messagingSenderId": "1234567890",
  "appId": "1:12345:web:abcd..."
}
```

5. Enter these values into your environment variables file (`.env` or on your **Vercel Dashboard Deployment Screen**) using these corresponding keys:

```env
VITE_FIREBASE_API_KEY=AIzaSyA1...
VITE_FIREBASE_AUTH_DOMAIN=orange-youth-festival-2026.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=orange-youth-festival-2026
VITE_FIREBASE_STORAGE_BUCKET=orange-youth-festival-2026.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=1234567890
VITE_FIREBASE_APP_ID=1:12345:web:abcd...

# (Optional) To activate the Gemini Smart Match & Concierge Helper
VITE_GEMINI_API_KEY=your_gemini_api_key_goes_here
```

Your system is fully integrated! The client will automatically seed the initial schedule, startups list, and priority boards upon the first active user registration or sign-in on your live platform!
