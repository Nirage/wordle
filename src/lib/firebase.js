import { initializeApp } from "firebase/app";

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyCb5WIWF6e7HVKJO5d7RdN2WXYwRCzdsvM",
  authDomain: "wordle-3cf73.firebaseapp.com",
  projectId: "wordle-3cf73",
  storageBucket: "wordle-3cf73.firebasestorage.app",
  messagingSenderId: "604518497815",
  appId: "1:604518497815:web:c5df18adda7d34bd62e652",
  measurementId: "G-Q4RWTT90GL"
};

// Initialize Firebase
export const app = initializeApp(firebaseConfig);