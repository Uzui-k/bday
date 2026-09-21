import { initializeApp } from "https://www.gstatic.com/firebasejs/12.1.0/firebase-app.js";

import {
    getFirestore
} from "https://www.gstatic.com/firebasejs/12.1.0/firebase-firestore.js";


// Your Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyDUl0HDky7XpSsscC2dwkdfYKMHlg-G5JM",
  authDomain: "bday-bba73.firebaseapp.com",
  projectId: "bday-bba73",
  storageBucket: "bday-bba73.firebasestorage.app",
  messagingSenderId: "23874932900",
  appId: "1:23874932900:web:b494964ec6a8355b779631",
  measurementId: "G-GWHJ2CD9TF"
};


// Initialize Firebase
const app = initializeApp(firebaseConfig);


// Initialize Firestore
const db = getFirestore(app);


// Export database
export { db };