import { FirebaseOptions, initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { environment } from '../environments/environment';

const firebaseOptions = (environment as typeof environment & {
	firebase: FirebaseOptions;
}).firebase;
const app = initializeApp(firebaseOptions);

export const firebaseAuth = getAuth(app);
export const firestore = getFirestore(app);