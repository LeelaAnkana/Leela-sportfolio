export type ProjectCategory =
  | 'Short-form'
  | 'Talking-head'
  | 'Podcast'
  | 'Promotional'
  | 'Motion graphics';

export interface PortfolioProject {
  id: string;
  title: string;
  category: ProjectCategory;
  format: string;
  aspectRatio: '9:16';
  /**
   * Paste your Google Drive File ID (e.g. "1AbCdEfGhIjKlMnOpQrStUvWxYz")
   * OR full Google Drive /preview or /view link below.
   */
  driveFileIdOrUrl: string;
  /**
   * Optional hosted thumbnail image URL. Leave as "" for the clean editorial cover.
   */
  thumbnailUrl: string;
  accentTone: 'navy' | 'lavender' | 'cream';
}

/**
 * Extracts a Google Drive File ID from a bare ID or share URL (/view, /preview, ?id=...).
 * Rejects local computer file paths and YouTube links.
 */
export function extractGoogleDriveFileId(rawValue?: string): string | null {
  if (!rawValue) return null;
  const trimmed = rawValue.trim();
  if (!trimmed) return null;

  if (
    trimmed.startsWith('/') ||
    trimmed.startsWith('file://') ||
    /^[A-Za-z]:\\/.test(trimmed) ||
    /youtube\.com|youtu\.be/i.test(trimmed)
  ) {
    return null;
  }

  const filePathMatch = trimmed.match(
    /^https?:\/\/drive\.google\.com\/file\/(?:u\/\d+\/)?d\/([a-zA-Z0-9_-]+)/i
  );
  if (filePathMatch?.[1]) {
    return filePathMatch[1];
  }

  const queryMatch = trimmed.match(
    /^https?:\/\/drive\.google\.com\/(?:open|uc)\?.*id=([a-zA-Z0-9_-]+)/i
  );
  if (queryMatch?.[1]) {
    return queryMatch[1];
  }

  if (/^[a-zA-Z0-9_-]{15,}$/.test(trimmed)) {
    return trimmed;
  }

  return null;
}

/**
 * Normalizes a Google Drive File ID or share URL into an embeddable /preview URL.
 */
export function getGoogleDrivePreviewUrl(rawValue?: string): string | null {
  const fileId = extractGoogleDriveFileId(rawValue);
  return fileId ? `https://drive.google.com/file/d/${fileId}/preview` : null;
}

/**
 * Direct CDN HTML5 video stream URL for Google Drive files (bypasses redirect & scan prompt).
 */
export function getGoogleDriveDirectVideoUrl(rawValue?: string): string | null {
  const fileId = extractGoogleDriveFileId(rawValue);
  return fileId
    ? `https://drive.usercontent.google.com/download?id=${fileId}&export=download&confirm=t`
    : null;
}

/**
 * Secondary direct stream URL if drive.usercontent fails.
 */
export function getGoogleDriveLegacyDownloadUrl(rawValue?: string): string | null {
  const fileId = extractGoogleDriveFileId(rawValue);
  return fileId ? `https://drive.google.com/uc?export=download&id=${fileId}` : null;
}

/**
 * Automatically derives a frame thumbnail image URL from a Google Drive video File ID/URL.
 */
export function getGoogleDriveVideoThumbnailUrl(rawValue?: string): string | null {
  const fileId = extractGoogleDriveFileId(rawValue);
  return fileId ? `https://drive.google.com/thumbnail?id=${fileId}&sz=w1200` : null;
}

/**
 * ============================================================================
 * CENTRAL PORTFOLIO CONFIGURATION
 * Update your portrait path/URL, bio, 6 (9:16) projects, and links here.
 * ============================================================================
 */
export const STUDIO_CONFIG = {
  brandName: 'LEEDIXS',
  coverWord: 'PORTFOLIO',
  scriptAccent: 'My',
  founderName: 'Leela Ankana',
  roleTitle: 'Video Editor',
  coverEmail: 'leelaankana789@gmail.com',
  /**
   * Place your transparent cutout portrait PNG in /public/portrait.png
   * and set portraitUrl: '/portrait.png' (or paste a hosted image URL).
   */
  portraitUrl: '',
  aboutHeading: 'A LITTLE ABOUT ME',
  aboutParagraphs: [
    "I'm Leela Ankana, a freelance video editor and creative storyteller passionate about turning ideas into engaging visual experiences.",
    'I work with creators and brands to create impactful short-form videos, talking-head content, podcast edits, promotional videos and motion graphics.',
    "I'm constantly exploring new techniques, improving my creative skills and finding better ways to tell stories through video.",
  ],
  aboutCapabilities: [
    {
      name: 'Premiere Pro',
      note: 'Rhythmic assembly, pacing, and clean sound design',
    },
    {
      name: 'After Effects',
      note: 'Kinetic typography, visual polish, and motion graphics',
    },
    {
      name: 'Video storytelling',
      note: 'Narrative structure designed to hold audience attention',
    },
    {
      name: 'Creative editing',
      note: 'Editorial framing, visual flow, and distinct brand rhythm',
    },
  ],
  worksHeading: 'MY WORK',
  worksSubheading: "A collection of videos I've worked on.",
  connectEyebrow: 'HAVE A PROJECT IN MIND?',
  connectHeadline: "LET'S CREATE SOMETHING GREAT.",
  contact: {
    instagramLabel: 'Instagram',
    instagramHandle: '_.leeelaaaa._',
    instagramUrl: 'https://www.instagram.com/_.leeelaaaa._/',
    linkedinLabel: 'LinkedIn',
    linkedinHandle: 'Leela Ankana',
    linkedinUrl: 'https://linkedin.com/',
    emailLabel: 'Email',
    email: 'leelaankana789@gmail.com',
  },
  footerCopyright: 'LEEDIXS © 2026',
  footerCredit: 'Designed with creativity by Leela Ankana.',
};

/**
 * SIX 9:16 VERTICAL VIDEO PROJECTS
 * Replace titles, categories, thumbnails, and Google Drive file IDs/URLs below.
 */
export const PORTFOLIO_PROJECTS: PortfolioProject[] = [
  {
    id: 'project-01',
    title: 'Project 01',
    category: 'Short-form',
    format: '9:16 Vertical',
    aspectRatio: '9:16',
    driveFileIdOrUrl: '',
    thumbnailUrl: '',
    accentTone: 'navy',
  },
  {
    id: 'project-02',
    title: 'Project 02',
    category: 'Talking-head',
    format: '9:16 Vertical',
    aspectRatio: '9:16',
    driveFileIdOrUrl: '',
    thumbnailUrl: '',
    accentTone: 'lavender',
  },
  {
    id: 'project-03',
    title: 'Project 03',
    category: 'Podcast',
    format: '9:16 Vertical',
    aspectRatio: '9:16',
    driveFileIdOrUrl: '',
    thumbnailUrl: '',
    accentTone: 'cream',
  },
  {
    id: 'project-04',
    title: 'Project 04',
    category: 'Promotional',
    format: '9:16 Vertical',
    aspectRatio: '9:16',
    driveFileIdOrUrl: '',
    thumbnailUrl: '',
    accentTone: 'navy',
  },
  {
    id: 'project-05',
    title: 'Project 05',
    category: 'Motion graphics',
    format: '9:16 Vertical',
    aspectRatio: '9:16',
    driveFileIdOrUrl: '',
    thumbnailUrl: '',
    accentTone: 'lavender',
  },
  {
    id: 'project-06',
    title: 'Project 06',
    category: 'Short-form',
    format: '9:16 Vertical',
    aspectRatio: '9:16',
    driveFileIdOrUrl: '',
    thumbnailUrl: '',
    accentTone: 'cream',
  },
];
