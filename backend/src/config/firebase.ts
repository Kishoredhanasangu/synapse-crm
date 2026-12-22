import admin from 'firebase-admin';
import { env } from './env';
import { logger } from '../utils/logger';

let firebaseApp: admin.app.App | null = null;

/**
 * Lazily initializes the Firebase Admin SDK using environment variables.
 * Never hardcodes credentials. When credentials are not yet configured,
 * initialization is skipped cleanly so Phase 1 development can proceed.
 */
export function getFirebaseAdmin(): admin.app.App | null {
  if (firebaseApp) {
    return firebaseApp;
  }

  if (admin.apps.length > 0) {
    firebaseApp = admin.apps[0] ?? null;
    return firebaseApp;
  }

  if (!env.isFirebaseConfigured) {
    logger.warn(
      'Firebase Admin SDK credentials are not configured. Set FIREBASE_PROJECT_ID, FIREBASE_CLIENT_EMAIL, and FIREBASE_PRIVATE_KEY to enable Auth and Firestore.'
    );
    return null;
  }

  try {
    firebaseApp = admin.initializeApp({
      credential: admin.credential.cert({
        projectId: env.FIREBASE_PROJECT_ID,
        clientEmail: env.FIREBASE_CLIENT_EMAIL,
        privateKey: env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, '\n'),
      }),
    });

    logger.info('Firebase Admin SDK initialized successfully.');
    return firebaseApp;
  } catch (error) {
    logger.error('Failed to initialize Firebase Admin SDK:', error);
    return null;
  }
}

export function getFirestoreDb(): admin.firestore.Firestore | null {
  const app = getFirebaseAdmin();
  return app ? admin.firestore(app) : null;
}

export function getFirebaseAuth(): admin.auth.Auth | null {
  const app = getFirebaseAdmin();
  return app ? admin.auth(app) : null;
}
