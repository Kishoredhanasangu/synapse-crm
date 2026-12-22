import { getFirestoreDb } from '../config/firebase';
import { AppError } from '../utils/AppError';

/**
 * Centralized Firestore service wrapper prepared for Phase 2+ persistence.
 * Throws a clear 503 error if accessed before Firebase credentials are configured.
 */
export function requireFirestore() {
  const db = getFirestoreDb();
  if (!db) {
    throw new AppError(
      'Database service is not configured yet. Provide Firebase Admin credentials in backend environment variables.',
      503
    );
  }
  return db;
}

export const FIRESTORE_COLLECTIONS = {
  USERS: 'users',
  EMAILS: 'emails',
  INVOICES: 'invoices',
  MEETINGS: 'meetings',
  AGENT_ACTIVITIES: 'agentActivities',
} as const;
