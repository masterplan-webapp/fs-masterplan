// Import compat libraries
// FIX: Using Firebase v9 compat libraries to fix initialization errors.
import firebase from 'firebase/compat/app';
import 'firebase/compat/auth';
import 'firebase/compat/firestore';

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyDJ-A3pRyeonwxTH_pQMojJ-WFcrRptuWY",
  authDomain: "masterplan-52e06.firebaseapp.com",
  projectId: "masterplan-52e06",
  storageBucket: "masterplan-52e06.firebasestorage.app",
  messagingSenderId: "329808307895",
  appId: "1:329808307895:web:330d7828bfbe85c74c8f32"
};


// Initialize Firebase if it hasn't been initialized yet
if (!firebase.apps.length) {
  firebase.initializeApp(firebaseConfig);
}

// Get Firebase services using compat syntax
const auth = firebase.auth();
const firestore = firebase.firestore();

export { auth, firestore };