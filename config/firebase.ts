import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';

const firebaseConfig = {
  apiKey: "AIzaSyB7oGvqsGL3LK1C4nLGLStpmPgPM2k22b8",
  authDomain: "barronsbarbershop.firebaseapp.com",
  projectId: "barronsbarbershop",
  storageBucket: "barronsbarbershop.firebasestorage.app",
  messagingSenderId: "781701744378",
  appId: "1:781701744378:web:223ea0625405b23c832b43",
  measurementId: "G-ER60CECL7D"
};

const app = initializeApp(firebaseConfig);

const auth = getAuth(app);
const db = getFirestore(app);
const storage = getStorage(app);

export { auth, db, storage };

