import { initializeApp, getApps, getApp } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyAtnPy_SjnXZSlPVx4pl7b9ffy5N4tRKqM",
  authDomain: "freshly-uqwuw.firebaseapp.com",
  projectId: "freshly-uqwuw",
  storageBucket: "freshly-uqwuw.firebasestorage.app",
  messagingSenderId: "1055124221010",
  appId: "1:1055124221010:web:e9a14799ac6e3f297cc38b",
};

// This app is used for client-side authentication.
const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();
const auth = getAuth(app);

const googleProvider = new GoogleAuthProvider();
googleProvider.addScope('profile');
googleProvider.addScope('email');

export { app, auth, googleProvider };
