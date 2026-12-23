import { initializeApp } from 'firebase/app';
import { getAnalytics, isSupported } from 'firebase/analytics';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: 'AIzaSyCKuLoTH9qhi-1u-VhadOiMDhGv_lkHREs',
  authDomain: 'hack-426c5.firebaseapp.com',
  projectId: 'hack-426c5',
  storageBucket: 'hack-426c5.firebasestorage.app',
  messagingSenderId: '930692812598',
  appId: '1:930692812598:web:0f2b4be52dd74ba5ceed97',
  measurementId: 'G-Q6BZ4NB260',
};

export const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);

export let analytics = null;
isSupported()
  .then((yes) => {
    if (yes) analytics = getAnalytics(app);
  })
  .catch(() => {});
