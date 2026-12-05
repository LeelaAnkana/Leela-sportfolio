import {
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  where,
} from 'firebase/firestore';
import {
  PORTFOLIO_PROJECTS,
  PortfolioProject,
  ProjectCategory,
  STUDIO_CONFIG,
} from '../data/portfolio';
import { auth, db, handleFirestoreError, OperationType } from '../lib/firebase';

export const OWNER_EMAIL = 'leelaankana789@gmail.com';

export interface LiveContactConfig {
  publicContactEmail: string;
  instagramHandle: string;
  instagramUrl: string;
  linkedinHandle: string;
  linkedinUrl: string;
  coverScript: string;
  coverMainWord: string;
}

export const DEFAULT_CONTACT_CONFIG: LiveContactConfig = {
  publicContactEmail: STUDIO_CONFIG.contact.email,
  instagramHandle: STUDIO_CONFIG.contact.instagramHandle,
  instagramUrl: STUDIO_CONFIG.contact.instagramUrl,
  linkedinHandle: STUDIO_CONFIG.contact.linkedinHandle,
  linkedinUrl: STUDIO_CONFIG.contact.linkedinUrl,
  coverScript: STUDIO_CONFIG.scriptAccent,
  coverMainWord: STUDIO_CONFIG.coverWord,
};

const VALID_CATEGORIES: ProjectCategory[] = [
  'Short-form',
  'Talking-head',
  'Podcast',
  'Promotional',
  'Motion graphics',
];

const VALID_ACCENTS: Array<'navy' | 'lavender' | 'cream'> = ['navy', 'lavender', 'cream'];

export function subscribeSiteConfig(
  onUpdate: (config: LiveContactConfig) => void
): () => void {
  const path = 'site_config/main';
  return onSnapshot(
    doc(db, 'site_config', 'main'),
    (snap) => {
      if (!snap.exists()) {
        onUpdate(DEFAULT_CONTACT_CONFIG);
        return;
      }
      const data = snap.data();
      const rawHandle =
        typeof data.instagramHandle === 'string' ? data.instagramHandle.trim() : '';
      const cleanHandle =
        !rawHandle || rawHandle === 'Add your Instagram URL'
          ? DEFAULT_CONTACT_CONFIG.instagramHandle
          : rawHandle;
      const rawInstaUrl =
        typeof data.instagramUrl === 'string' ? data.instagramUrl.trim() : '';
      const resolvedInstaUrl =
        rawInstaUrl ||
        `https://www.instagram.com/${cleanHandle.replace(/^@/, '')}/`;

      onUpdate({
        publicContactEmail:
          typeof data.publicContactEmail === 'string' && data.publicContactEmail.trim()
            ? data.publicContactEmail
            : DEFAULT_CONTACT_CONFIG.publicContactEmail,
        instagramHandle: cleanHandle,
        instagramUrl: resolvedInstaUrl,
        linkedinHandle:
          typeof data.linkedinHandle === 'string'
            ? data.linkedinHandle
            : DEFAULT_CONTACT_CONFIG.linkedinHandle,
        linkedinUrl:
          typeof data.linkedinUrl === 'string'
            ? data.linkedinUrl
            : DEFAULT_CONTACT_CONFIG.linkedinUrl,
        coverScript:
          typeof data.coverScript === 'string'
            ? data.coverScript
            : DEFAULT_CONTACT_CONFIG.coverScript,
        coverMainWord:
          typeof data.coverMainWord === 'string' && data.coverMainWord.trim()
            ? data.coverMainWord
            : DEFAULT_CONTACT_CONFIG.coverMainWord,
      });
    },
    (error) => {
      handleFirestoreError(error, OperationType.GET, path);
    }
  );
}

export function subscribePortraitMedia(onUpdate: (imageSource: string) => void): () => void {
  const path = 'site_media/portrait';
  return onSnapshot(
    doc(db, 'site_media', 'portrait'),
    (snap) => {
      if (!snap.exists()) {
        onUpdate(STUDIO_CONFIG.portraitUrl);
        return;
      }
      const data = snap.data();
      onUpdate(typeof data.imageSource === 'string' ? data.imageSource : '');
    },
    (error) => {
      handleFirestoreError(error, OperationType.GET, path);
    }
  );
}

export function subscribePublishedProjects(
  onUpdate: (projects: PortfolioProject[]) => void
): () => void {
  const path = 'projects';
  const q = query(collection(db, 'projects'), where('isPublished', '==', true));

  return onSnapshot(
    q,
    (snapshot) => {
      if (snapshot.empty) {
        onUpdate(PORTFOLIO_PROJECTS);
        return;
      }

      const docsById = new Map<string, PortfolioProject & { order: number }>();
      snapshot.forEach((docSnap) => {
        const d = docSnap.data();
        const category = VALID_CATEGORIES.includes(d.category)
          ? (d.category as ProjectCategory)
          : 'Short-form';
        const accentTone = VALID_ACCENTS.includes(d.accentTone)
          ? (d.accentTone as 'navy' | 'lavender' | 'cream')
          : 'navy';

        docsById.set(docSnap.id, {
          id: docSnap.id,
          order: typeof d.order === 'number' ? d.order : 99,
          title: typeof d.title === 'string' ? d.title : docSnap.id,
          category,
          format: typeof d.format === 'string' ? d.format : '9:16 Vertical',
          aspectRatio: '9:16',
          driveFileIdOrUrl: typeof d.driveFileIdOrUrl === 'string' ? d.driveFileIdOrUrl : '',
          thumbnailUrl: typeof d.thumbnailUrl === 'string' ? d.thumbnailUrl : '',
          accentTone,
        });
      });

      // Merge any missing default slots so all 6 slots remain visible and editable
      const merged: Array<PortfolioProject & { order: number }> = PORTFOLIO_PROJECTS.map(
        (fallback, idx) => docsById.get(fallback.id) ?? { ...fallback, order: idx + 1 }
      );

      // Include any extra custom projects created beyond the initial 6
      docsById.forEach((proj, id) => {
        if (!PORTFOLIO_PROJECTS.some((p) => p.id === id)) {
          merged.push(proj);
        }
      });

      merged.sort((a, b) => a.order - b.order);
      onUpdate(merged);
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, path);
    }
  );
}

export async function saveSiteConfig(config: LiveContactConfig): Promise<void> {
  const uid = auth.currentUser?.uid;
  if (!uid) throw new Error('You must sign in with Google to save changes.');

  const payload = {
    publicContactEmail: config.publicContactEmail.trim().slice(0, 160),
    instagramHandle: config.instagramHandle.trim().slice(0, 80),
    instagramUrl: config.instagramUrl.trim().slice(0, 300),
    linkedinHandle: config.linkedinHandle.trim().slice(0, 100),
    linkedinUrl: config.linkedinUrl.trim().slice(0, 300),
    coverScript: config.coverScript.trim().slice(0, 40),
    coverMainWord: (config.coverMainWord.trim() || STUDIO_CONFIG.coverWord).slice(0, 24),
    updatedBy: uid,
    updatedAt: serverTimestamp(),
  };

  try {
    await setDoc(doc(db, 'site_config', 'main'), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'site_config/main');
  }
}

export async function savePortraitMedia(imageSource: string): Promise<void> {
  const uid = auth.currentUser?.uid;
  if (!uid) throw new Error('You must sign in with Google to save your portrait.');

  const trimmed = imageSource.trim();
  if (!trimmed) {
    try {
      await deleteDoc(doc(db, 'site_media', 'portrait'));
      return;
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, 'site_media/portrait');
    }
  }

  if (trimmed.length > 750000) {
    throw new Error('Portrait image exceeds the 750KB limit. Please use a smaller image or URL.');
  }

  try {
    await setDoc(doc(db, 'site_media', 'portrait'), {
      imageSource: trimmed,
      updatedBy: uid,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'site_media/portrait');
  }
}

export async function saveProjectItem(
  project: PortfolioProject,
  order: number
): Promise<void> {
  const uid = auth.currentUser?.uid;
  if (!uid) throw new Error('You must sign in with Google to save projects.');

  if (project.thumbnailUrl.trim().length > 350000) {
    throw new Error('Thumbnail image is too large. Please choose a smaller image or URL.');
  }

  const payload = {
    order: Math.min(50, Math.max(1, order)),
    title: (project.title.trim() || project.id).slice(0, 80),
    category: VALID_CATEGORIES.includes(project.category) ? project.category : 'Short-form',
    format: (project.format.trim() || '9:16 Vertical').slice(0, 40),
    aspectRatio: '9:16',
    driveFileIdOrUrl: project.driveFileIdOrUrl.trim().slice(0, 500),
    thumbnailUrl: project.thumbnailUrl.trim().slice(0, 350000),
    accentTone: VALID_ACCENTS.includes(project.accentTone) ? project.accentTone : 'navy',
    isPublished: true,
    updatedBy: uid,
    updatedAt: serverTimestamp(),
  };

  try {
    await setDoc(doc(db, 'projects', project.id), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `projects/${project.id}`);
  }
}
