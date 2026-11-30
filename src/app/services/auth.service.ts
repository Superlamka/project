import { Injectable } from '@angular/core';
import {
  createUserWithEmailAndPassword,
  deleteUser,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
  User,
} from 'firebase/auth';
import {
  doc,
  getDoc,
  serverTimestamp,
  setDoc,
} from 'firebase/firestore';
import { Observable, from, map, of, shareReplay, switchMap } from 'rxjs';
import { UserProfile, UserRole } from '../models/user-profile.model';
import { firebaseAuth, firestore } from '../firebase';

@Injectable({ providedIn: 'root' })
export class AuthService {
  readonly profile$: Observable<UserProfile | null> = new Observable<User | null>(
    (subscriber) => onAuthStateChanged(firebaseAuth, subscriber),
  ).pipe(
    switchMap((user) => {
      if (!user) {
        return of(null);
      }

      return from(getDoc(doc(firestore, 'users', user.uid))).pipe(
        map((profileSnapshot) => {
          if (!profileSnapshot.exists()) {
            return null;
          }

          const profile = profileSnapshot.data();
          if (profile['role'] !== 'customer' && profile['role'] !== 'artisan') {
            return null;
          }

          return {
            uid: user.uid,
            email: user.email ?? '',
            role: profile['role'] as UserRole,
          };
        }),
      );
    }),
    shareReplay({ bufferSize: 1, refCount: true }),
  );

  async register(email: string, password: string, role: UserRole): Promise<void> {
    const credential = await createUserWithEmailAndPassword(
      firebaseAuth,
      email.trim(),
      password,
    );

    try {
      await setDoc(doc(firestore, 'users', credential.user.uid), {
        uid: credential.user.uid,
        email: credential.user.email ?? email.trim(),
        role,
        createdAt: serverTimestamp(),
      });
    } catch (error) {
      await deleteUser(credential.user);
      throw error;
    }
  }

  async logIn(email: string, password: string): Promise<void> {
    await signInWithEmailAndPassword(firebaseAuth, email.trim(), password);
  }

  async logOut(): Promise<void> {
    await signOut(firebaseAuth);
  }
}