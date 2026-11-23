import { initializeApp,getApps,getApp }from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig ={
    apiKey:"AIzaSyD0gNgmbMOD_turCRaIL6Gagsby66Lp49Y",
    authDomain:"flimdefteri.firebaseapp.com",
    projectId:"flimdefteri",
    storageBucket:"flimdefteri.firebasestorage.app",
    messagingSenderId:"955662295765",
    appId:"1:955662295765:web:dbf5571449a58ae5c5b85c"
};

const app = getApps().length === 0 ? initializeApp(firebaseConfig):getApp();

export const auth =getAuth(app);
export const db   =getFirestore(app);