import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyBxtj_fbXQPTrw5WCX5kfQlEBBELS_tmr0",
  authDomain: "kizunahub-official.firebaseapp.com",
  projectId: "kizunahub-official",
  storageBucket: "kizunahub-official.firebasestorage.app",
  messagingSenderId: "806591902319",
  appId: "1:806591902319:web:8402d2ecc348dd6a45939a",
  measurementId: "G-CE2CFTT2Y6"
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);