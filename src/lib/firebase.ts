import { initializeApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signOut,
  onAuthStateChanged,
  type User,
} from 'firebase/auth';
import {
  getFirestore,
  doc,
  getDocFromServer,
  collection,
  query,
  where,
  limit,
  getDocs,
  setDoc,
  serverTimestamp,
} from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';
import { DEFAULT_RESORT_CONTENT } from '../data/defaultContent';
import type { ResortContent, SectionKey } from '../types/resort';

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();

export const STORAGE_KEY = 'prasarika_resort_content_v1';
export const ADMIN_EMAIL = 'prasarikakumari@gmail.com';

export const ALL_SECTION_KEYS: SectionKey[] = [
  'topbar',
  'hero',
  'retreat',
  'rooms',
  'experiences',
  'dining',
  'celebrations',
  'gallery',
  'video',
  'reviews',
  'contact',
  'legal',
];

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

export async function testConnection(): Promise<boolean> {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
    return true;
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
      return false;
    }
    return true;
  }
}

export function loadLocalContent(): ResortContent {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_RESORT_CONTENT;
    const parsed = JSON.parse(raw) as Partial<ResortContent>;
    return mergeWithDefaults(parsed);
  } catch {
    return DEFAULT_RESORT_CONTENT;
  }
}

export function saveLocalContent(content: ResortContent): boolean {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(content));
    return true;
  } catch {
    return false;
  }
}

export function mergeWithDefaults(partial: Partial<ResortContent>): ResortContent {
  return {
    topbar: { ...DEFAULT_RESORT_CONTENT.topbar, ...(partial.topbar || {}) },
    hero: { ...DEFAULT_RESORT_CONTENT.hero, ...(partial.hero || {}) },
    retreat: { ...DEFAULT_RESORT_CONTENT.retreat, ...(partial.retreat || {}) },
    rooms: {
      ...DEFAULT_RESORT_CONTENT.rooms,
      ...(partial.rooms || {}),
      items:
        partial.rooms?.items && partial.rooms.items.length > 0
          ? partial.rooms.items
          : DEFAULT_RESORT_CONTENT.rooms.items,
    },
    experiences: {
      ...DEFAULT_RESORT_CONTENT.experiences,
      ...(partial.experiences || {}),
      items:
        partial.experiences?.items && partial.experiences.items.length > 0
          ? partial.experiences.items
          : DEFAULT_RESORT_CONTENT.experiences.items,
    },
    dining: {
      ...DEFAULT_RESORT_CONTENT.dining,
      ...(partial.dining || {}),
      dishes:
        partial.dining?.dishes && partial.dining.dishes.length > 0
          ? partial.dining.dishes
          : DEFAULT_RESORT_CONTENT.dining.dishes,
    },
    celebrations: {
      ...DEFAULT_RESORT_CONTENT.celebrations,
      ...(partial.celebrations || {}),
    },
    gallery: {
      ...DEFAULT_RESORT_CONTENT.gallery,
      ...(partial.gallery || {}),
      items: Array.isArray(partial.gallery?.items)
        ? partial.gallery.items
        : DEFAULT_RESORT_CONTENT.gallery.items,
    },
    video: { ...DEFAULT_RESORT_CONTENT.video, ...(partial.video || {}) },
    reviews: {
      ...DEFAULT_RESORT_CONTENT.reviews,
      ...(partial.reviews || {}),
      items: Array.isArray(partial.reviews?.items)
        ? partial.reviews.items
        : DEFAULT_RESORT_CONTENT.reviews.items,
    },
    contact: { ...DEFAULT_RESORT_CONTENT.contact, ...(partial.contact || {}) },
    legal: { ...DEFAULT_RESORT_CONTENT.legal, ...(partial.legal || {}) },
  };
}

export async function loadResortContentFromCloud(): Promise<Partial<ResortContent> | null> {
  const path = 'siteSections';
  try {
    const q = query(
      collection(db, path),
      where('isPublic', '==', true),
      limit(20)
    );
    const snapshot = await getDocs(q);
    if (snapshot.empty) return null;
    const partial: Partial<ResortContent> = {};
    snapshot.forEach((docSnap) => {
      const data = docSnap.data();
      const key = docSnap.id as SectionKey;
      if (ALL_SECTION_KEYS.includes(key) && data.payload && typeof data.payload === 'object') {
        (partial as Record<string, unknown>)[key] = data.payload;
      }
    });
    return partial;
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function saveSectionToCloud<K extends SectionKey>(
  sectionId: K,
  payload: ResortContent[K]
): Promise<void> {
  const user = auth.currentUser;
  if (!user || !user.emailVerified) {
    throw new Error('Sign in with verified admin Google account to sync to Firebase Cloud.');
  }
  const path = `siteSections/${sectionId}`;
  try {
    await setDoc(doc(db, 'siteSections', sectionId), {
      sectionId,
      isPublic: true,
      payload,
      updatedBy: user.uid,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function saveChangedSectionsToCloud(
  next: ResortContent,
  prev: ResortContent | null
): Promise<number> {
  const keysToSave = ALL_SECTION_KEYS.filter((key) => {
    if (!prev) return true;
    return JSON.stringify(next[key]) !== JSON.stringify(prev[key]);
  });
  let count = 0;
  for (const key of keysToSave) {
    await saveSectionToCloud(key, next[key]);
    count += 1;
  }
  return count;
}

export async function signInAdminWithGoogle(): Promise<User> {
  const result = await signInWithPopup(auth, googleProvider);
  return result.user;
}

export async function signOutAdmin(): Promise<void> {
  await signOut(auth);
}

export function subscribeAuthState(callback: (user: User | null) => void): () => void {
  return onAuthStateChanged(auth, callback);
}

export function getYoutubeEmbedUrl(url: string): string {
  const trimmed = (url || '').trim();
  if (!trimmed) return '';
  try {
    const parsed = new URL(trimmed);
    const host = parsed.hostname.replace(/^www\./, '');
    if (host === 'youtu.be') {
      const id = parsed.pathname.slice(1).split('/')[0];
      return id ? `https://www.youtube.com/embed/${id}?rel=0` : '';
    }
    if (host === 'youtube.com' || host === 'm.youtube.com') {
      if (parsed.pathname.startsWith('/embed/')) {
        const id = parsed.pathname.split('/embed/')[1]?.split('/')[0];
        return id ? `https://www.youtube.com/embed/${id}?rel=0` : '';
      }
      if (parsed.pathname.startsWith('/shorts/')) {
        const id = parsed.pathname.split('/shorts/')[1]?.split('/')[0];
        return id ? `https://www.youtube.com/embed/${id}?rel=0` : '';
      }
      const v = parsed.searchParams.get('v');
      return v ? `https://www.youtube.com/embed/${v}?rel=0` : '';
    }
  } catch {
    const match = trimmed.match(/(?:v=|youtu\.be\/|embed\/|shorts\/)([a-zA-Z0-9_-]{6,15})/);
    if (match?.[1]) {
      return `https://www.youtube.com/embed/${match[1]}?rel=0`;
    }
  }
  return '';
}

export function formatWhatsAppNumber(raw: string): string {
  const digits = (raw || '').replace(/\D/g, '');
  if (!digits) return '917209308551';
  if (digits.length === 10) return `91${digits}`;
  return digits;
}

export function buildWhatsAppUrl(phoneRaw: string, message: string): string {
  const phone = formatWhatsAppNumber(phoneRaw);
  return `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
}
