
import { auth } from "./firebase.js";

import {
  GoogleAuthProvider,
  signInWithPopup,
  signOut,
  onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/13.5.1/firebase-auth.js";

const provider = new GoogleAuthProvider();

provider.setCustomParameters({
  prompt: "select_account"
});

// Google Sign-in
export function signInWithGoogle() {
  return signInWithPopup(auth, provider);
}

// Google Sign-out
export function logOut() {
  return signOut(auth);
}

// Listen for login/logout changes
export function watchAuthState(callback) {
  return onAuthStateChanged(auth, callback);
}
