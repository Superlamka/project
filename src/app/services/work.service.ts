
import { Injectable } from '@angular/core';
import {
  Timestamp,
  addDoc,
  collection,
  collectionGroup,
  doc,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import { Observable, combineLatest, defer, map, of, switchMap } from 'rxjs';
import { firestore, firebaseAuth } from '../firebase';
import { AuthService } from './auth.service';
import { Work, WorkCategory, WorkResponse, WorkWithResponses } from '../models/work.model';

@Injectable({
  providedIn: 'root'
})
export class WorkService {
  readonly myPublishedWorks$ = defer(() => {
    const user = firebaseAuth.currentUser;
    return user
      ? this.watchWorks('ownerId', user.uid).pipe(map((works) => works.filter((work) => work.published)))
      : of([]);
  });

  readonly myPublishedWorksWithResponses$: Observable<WorkWithResponses[]> =
    this.myPublishedWorks$.pipe(
      switchMap((works) =>
        works.length === 0
          ? of([] as WorkWithResponses[])
          : combineLatest(
              works.map((work) =>
                this.watchWorkResponses(work.id).pipe(
                  map((responses): WorkWithResponses => ({ ...work, responses })),
                ),
              ),
            ),
      ),
    );

  readonly publishedWorks$ = defer(() => this.watchWorks('published', true));

  readonly myResponses$ = this.authService.profile$.pipe(
    switchMap((profile) =>
      profile?.role === 'artisan' ? this.watchMyResponses(profile.uid) : of([]),
    ),
  );

  constructor(private readonly authService: AuthService) {}

  async addWork(description: string, category: WorkCategory): Promise<void> {
    const user = firebaseAuth.currentUser;
    if (!user) {
      throw new Error('Pro zveřejnění zakázky se musíte přihlásit.');
    }

    await addDoc(collection(firestore, 'works'), {
      ownerId: user.uid,
      description,
      category,
      published: true,
      createdAt: serverTimestamp(),
    });
  }

  async addResponse(workId: string, message: string, contactInfo: string): Promise<void> {
    const user = firebaseAuth.currentUser;
    if (!user) {
      throw new Error('Pro odeslání odpovědi se musíte přihlásit.');
    }

    // One response document per artisan/work also prevents duplicate submissions.
    await setDoc(doc(firestore, 'works', workId, 'responses', user.uid), {
      artisanId: user.uid,
      message,
      contactInfo,
      createdAt: serverTimestamp(),
    });
  }

  async updateWork(workId: string, description: string): Promise<void> {
    await updateDoc(doc(firestore, 'works', workId), { description });
  }

  async deleteWork(workId: string): Promise<void> {
    // Archive instead of deleting the parent document, preserving its response subcollection.
    await updateDoc(doc(firestore, 'works', workId), { published: false });
  }

  private watchWorks(field: string, value: string | boolean): Observable<Work[]> {
    const worksQuery = query(collection(firestore, 'works'), where(field, '==', value));

    return new Observable<Work[]>((subscriber) =>
      onSnapshot(
        worksQuery,
        (snapshot) => {
          const works = snapshot.docs
            .map((workSnapshot) => this.toWork(workSnapshot.id, workSnapshot.data()))
            .sort((left, right) => right.createdAt.getTime() - left.createdAt.getTime());
          subscriber.next(works);
        },
        (error) => subscriber.error(error),
      ),
    );
  }

  private watchMyResponses(uid: string): Observable<WorkResponse[]> {
    const responsesQuery = query(
      collectionGroup(firestore, 'responses'),
      where('artisanId', '==', uid),
    );

    return new Observable<WorkResponse[]>((subscriber) =>
      onSnapshot(
        responsesQuery,
        (snapshot) => {
          const responses = snapshot.docs.map((responseSnapshot) => {
            const response = responseSnapshot.data();
            return {
              id: responseSnapshot.id,
              workId: responseSnapshot.ref.parent.parent?.id ?? '',
              artisanId: response['artisanId'] as string,
              message: response['message'] as string,
              contactInfo: response['contactInfo'] as string,
              createdAt: this.toDate(response['createdAt']),
            };
          });
          subscriber.next(responses);
        },
        (error) => subscriber.error(error),
      ),
    );
  }

  private watchWorkResponses(workId: string): Observable<WorkResponse[]> {
    const responsesCollection = collection(firestore, 'works', workId, 'responses');

    return new Observable<WorkResponse[]>((subscriber) =>
      onSnapshot(
        responsesCollection,
        (snapshot) => {
          const responses = snapshot.docs
            .map((responseSnapshot) => {
              const response = responseSnapshot.data();
              return {
                id: responseSnapshot.id,
                workId,
                artisanId: response['artisanId'] as string,
                message: response['message'] as string,
                contactInfo: response['contactInfo'] as string,
                createdAt: this.toDate(response['createdAt']),
              };
            })
            .sort((left, right) => right.createdAt.getTime() - left.createdAt.getTime());
          subscriber.next(responses);
        },
        (error) => subscriber.error(error),
      ),
    );
  }

  private toWork(id: string, data: Record<string, unknown>): Work {
    return {
      id,
      ownerId: data['ownerId'] as string,
      description: data['description'] as string,
      category: data['category'] as WorkCategory,
      published: data['published'] === true,
      createdAt: this.toDate(data['createdAt']),
    };
  }

  private toDate(value: unknown): Date {
    if (value instanceof Timestamp) {
      return value.toDate();
    }
    if (value instanceof Date) {
      return value;
    }
    return new Date();
  }
}
