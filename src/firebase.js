import { initializeApp } from "firebase/app";
import { getAnalytics, isSupported } from "firebase/analytics";
import { getAuth, GoogleAuthProvider, GithubAuthProvider } from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyDkmLxtrAwaDaNNYEKwCBIZVXmCWBE9a1A",
  authDomain: "project-7923422042001736798.firebaseapp.com",
  projectId: "project-7923422042001736798",
  storageBucket: "project-7923422042001736798.firebasestorage.app",
  messagingSenderId: "470423007162",
  appId: "1:470423007162:web:a045719bfa736def107783",
  measurementId: "G-LF2HC94P8J"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const googleProvider = new GoogleAuthProvider();
const githubProvider = new GithubAuthProvider();

let analytics;
isSupported().then((supported) => {
  if (supported) {
    analytics = getAnalytics(app);
  }
});

export { app, auth, googleProvider, githubProvider, analytics };