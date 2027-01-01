
import { initializeApp } from "https://www.gstatic.com/firebasejs/13.5.1/firebase-app.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/13.5.1/firebase-auth.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/13.5.1/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyCSrYIvbw6tvcuC6GdTp9lOcbct98ZUxY8",
  authDomain: "dtu-attendance.firebaseapp.com",
  projectId: "dtu-attendance",
  storageBucket: "dtu-attendance.firebasestorage.app",
  messagingSenderId: "371551257315",
  appId: "1:371551257315:web:727630451dd35631ba7bd6"
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);
