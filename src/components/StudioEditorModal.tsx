import React, { useEffect, useRef, useState } from 'react';
import { User } from 'firebase/auth';
import { Check, Film, ImagePlus, Instagram, LogOut, Save, Trash2, X } from 'lucide-react';
import {
  getGoogleDrivePreviewUrl,
  PortfolioProject,
  ProjectCategory,
} from '../data/portfolio';
import { signInWithGoogle, signOutAccount } from '../lib/firebase';
import {
  LiveContactConfig,
  OWNER_EMAIL,
  savePortraitMedia,
  saveProjectItem,
  saveSiteConfig,
} from '../services/portfolioService';
import { compressImageToDataUrl, normalizeImageUrl } from '../utils/imageProcessor';

export type StudioTab = 'portrait' | 'videos' | 'contact';

interface StudioEditorModalProps {
  open: boolean;
  initialTab: StudioTab;
  user: User | null;
  authReady: boolean;
  portraitSrc: string;
  contactConfig: LiveContactConfig;
  projects: PortfolioProject[];
  onClose: () => void;
}

const CATEGORIES: ProjectCategory[] = [
  'Short-form',
  'Talking-head',
  'Podcast',
  'Promotional',
  'Motion graphics',
];

export const StudioEditorModal: React.FC<StudioEditorModalProps> = ({
  open,
  initialTab,
  user,
  authReady,
  portraitSrc,
  contactConfig,
  projects,
  onClose,
}) => {
  const [activeTab, setActiveTab] = useState<StudioTab>(initialTab);
  const [draftPortrait, setDraftPortrait] = useState(portraitSrc);
  const [draftContact, setDraftContact] = useState<LiveContactConfig>(contactConfig);
  const [draftProjects, setDraftProjects] = useState<PortfolioProject[]>(projects);

  const [busyMessage, setBusyMessage] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const portraitFileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) {
      setActiveTab(initialTab);
      setDraftPortrait(portraitSrc);
      setDraftContact(contactConfig);
      setDraftProjects(projects);
      setStatusMessage(null);
      setErrorMessage(null);
    }
  }, [open, initialTab, portraitSrc, contactConfig, projects]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const isVerifiedOwner =
    Boolean(user?.emailVerified) &&
    user?.email?.toLowerCase() === OWNER_EMAIL.toLowerCase();

  const handleGoogleSignIn = async () => {
    setErrorMessage(null);
    setBusyMessage('Signing in with Google...');
    try {
      await signInWithGoogle();
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : 'Google sign-in failed. Please try again.'
      );
    } finally {
      setBusyMessage(null);
    }
  };

  const handlePortraitFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setErrorMessage(null);
    setStatusMessage(null);
    setBusyMessage('Optimizing portrait image...');
    try {
      const dataUrl = await compressImageToDataUrl(file, 700000, 960);
      setDraftPortrait(dataUrl);
      setStatusMessage('Portrait ready. Click "Save Profile Photo" to publish.');
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Could not process image.');
    } finally {
      setBusyMessage(null);
      e.target.value = '';
    }
  };

  const handleSavePortrait = async () => {
    setErrorMessage(null);
    setStatusMessage(null);
    setBusyMessage('Publishing profile photo...');
    try {
      await savePortraitMedia(draftPortrait);
      setStatusMessage('Profile photo published live for all visitors.');
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Failed to save portrait.');
    } finally {
      setBusyMessage(null);
    }
  };

  const handleClearPortrait = async () => {
    setErrorMessage(null);
    setStatusMessage(null);
    setBusyMessage('Removing profile photo...');
    try {
      await savePortraitMedia('');
      setDraftPortrait('');
      setStatusMessage('Profile photo removed.');
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Failed to remove portrait.');
    } finally {
      setBusyMessage(null);
    }
  };

  const handleSaveContact = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setStatusMessage(null);
    setBusyMessage('Saving Instagram & contact details...');
    try {
      await saveSiteConfig(draftContact);
      setStatusMessage('Contact & Instagram details published live.');
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Failed to save contact details.');
    } finally {
      setBusyMessage(null);
    }
  };

  const handleProjectFieldChange = (
    index: number,
    field: keyof PortfolioProject,
    value: string
  ) => {
    setDraftProjects((prev) =>
      prev.map((item, idx) => (idx === index ? { ...item, [field]: value } : item))
    );
  };

  const handleProjectThumbnailUpload = async (
    index: number,
    file: File | undefined
  ) => {
    if (!file) return;
    setErrorMessage(null);
    setStatusMessage(null);
    setBusyMessage(`Optimizing thumbnail for Project 0${index + 1}...`);
    try {
      const dataUrl = await compressImageToDataUrl(file, 300000, 720);
      handleProjectFieldChange(index, 'thumbnailUrl', dataUrl);
      setStatusMessage(`Thumbnail ready for Project 0${index + 1}. Save to publish.`);
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Could not process thumbnail.');
    } finally {
      setBusyMessage(null);
    }
  };

  const handleSaveSingleProject = async (index: number) => {
    setErrorMessage(null);
    setStatusMessage(null);
    setBusyMessage(`Publishing ${draftProjects[index].title}...`);
    try {
      await saveProjectItem(draftProjects[index], index + 1);
      setStatusMessage(`${draftProjects[index].title} published live.`);
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Failed to save project.');
    } finally {
      setBusyMessage(null);
    }
  };

  const handleSaveAllProjects = async () => {
    setErrorMessage(null);
    setStatusMessage(null);
    setBusyMessage('Publishing all 6 video projects...');
    try {
      await Promise.all(
        draftProjects.map((project, idx) => saveProjectItem(project, idx + 1))
      );
      setStatusMessage('All 6 video projects published live.');
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Failed to publish projects.');
    } finally {
      setBusyMessage(null);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="studio-editor-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-[#202B4C]/80 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-4xl max-h-[90vh] flex flex-col bg-[#F5EFE5] border border-[#DAD2C5] shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between gap-4 px-6 py-4 border-b border-[#DAD2C5] bg-[#FAF6EE]">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#62598C]">
              Owner Publishing Studio
            </p>
            <h2
              id="studio-editor-title"
              className="font-display text-2xl sm:text-3xl font-bold uppercase tracking-tight text-[#202B4C]"
            >
              Manage Portfolio Content
            </h2>
          </div>

          <div className="flex items-center gap-3">
            {user && (
              <button
                type="button"
                onClick={() => void signOutAccount()}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#505975] hover:text-[#202B4C] border border-[#DAD2C5] cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Sign Out</span>
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close studio editor"
              className="inline-flex items-center justify-center w-9 h-9 text-[#202B4C] hover:bg-[#E5E0F2] cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-6">
          {!authReady ? (
            <p className="text-sm text-[#505975] py-10 text-center">
              Checking studio authentication...
            </p>
          ) : !user ? (
            <div className="max-w-md mx-auto py-10 text-center space-y-5">
              <p className="text-base text-[#202B4C] font-medium">
                Sign in with your Google account ({OWNER_EMAIL}) to upload your profile
                photo, add your 6 Google Drive video links, and update your Instagram URL.
              </p>
              <p className="text-sm text-[#505975]">
                Changes saved here are stored in the cloud database and appear immediately for
                every visitor after deployment.
              </p>
              <button
                type="button"
                onClick={handleGoogleSignIn}
                disabled={Boolean(busyMessage)}
                className="inline-flex items-center justify-center gap-2 px-6 py-3 text-xs font-semibold uppercase tracking-wider bg-[#202B4C] text-[#F5EFE5] hover:bg-[#2E3C66] disabled:opacity-60 cursor-pointer"
              >
                <span>{busyMessage ?? 'Sign in with Google'}</span>
              </button>
              {errorMessage && (
                <p className="text-xs text-red-700 bg-red-50 border border-red-200 p-3">
                  {errorMessage}
                </p>
              )}
            </div>
          ) : !isVerifiedOwner ? (
            <div className="max-w-md mx-auto py-10 text-center space-y-4">
              <p className="text-base font-semibold text-[#202B4C]">
                Access Restricted
              </p>
              <p className="text-sm text-[#505975]">
                Signed in as <span className="font-medium text-[#202B4C]">{user.email}</span>.
                Only the portfolio owner ({OWNER_EMAIL}) can publish updates.
              </p>
              <button
                type="button"
                onClick={() => void signOutAccount()}
                className="px-5 py-2.5 text-xs font-semibold uppercase tracking-wider bg-[#202B4C] text-[#F5EFE5] cursor-pointer"
              >
                Switch Google Account
              </button>
            </div>
          ) : (
            <div className="space-y-6">
              {/* Tabs */}
              <div className="flex flex-wrap items-center gap-2 border-b border-[#DAD2C5] pb-4">
                <button
                  type="button"
                  onClick={() => setActiveTab('portrait')}
                  className={`inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold uppercase tracking-wider cursor-pointer ${
                    activeTab === 'portrait'
                      ? 'bg-[#202B4C] text-[#F5EFE5]'
                      : 'bg-[#FAF6EE] text-[#505975] border border-[#DAD2C5] hover:text-[#202B4C]'
                  }`}
                >
                  <ImagePlus className="w-3.5 h-3.5" />
                  <span>Profile Photo</span>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('videos')}
                  className={`inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold uppercase tracking-wider cursor-pointer ${
                    activeTab === 'videos'
                      ? 'bg-[#202B4C] text-[#F5EFE5]'
                      : 'bg-[#FAF6EE] text-[#505975] border border-[#DAD2C5] hover:text-[#202B4C]'
                  }`}
                >
                  <Film className="w-3.5 h-3.5" />
                  <span>6 Video Works</span>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('contact')}
                  className={`inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold uppercase tracking-wider cursor-pointer ${
                    activeTab === 'contact'
                      ? 'bg-[#202B4C] text-[#F5EFE5]'
                      : 'bg-[#FAF6EE] text-[#505975] border border-[#DAD2C5] hover:text-[#202B4C]'
                  }`}
                >
                  <Instagram className="w-3.5 h-3.5" />
                  <span>Instagram &amp; Contact</span>
                </button>
              </div>

              {/* Feedback Banner */}
              {(busyMessage || statusMessage || errorMessage) && (
                <div
                  className={`p-3.5 text-xs font-medium border ${
                    errorMessage
                      ? 'bg-red-50 text-red-800 border-red-200'
                      : 'bg-[#E5E0F2] text-[#202B4C] border-[#C3BBE0]'
                  }`}
                >
                  {busyMessage || errorMessage || statusMessage}
                </div>
              )}

              {/* TAB 1: PROFILE PHOTO */}
              {activeTab === 'portrait' && (
                <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
                  <div className="md:col-span-5 bg-[#F5EFE5] border border-[#DAD2C5] aspect-[4/5] flex items-end justify-center overflow-hidden p-4">
                    {draftPortrait ? (
                      <img
                        src={normalizeImageUrl(draftPortrait)}
                        alt="Portrait preview"
                        referrerPolicy="no-referrer"
                        className="max-h-full w-auto object-contain"
                      />
                    ) : (
                      <p className="my-auto text-xs text-[#505975] text-center">
                        No portrait photo set yet.
                      </p>
                    )}
                  </div>

                  <div className="md:col-span-7 space-y-5">
                    <div>
                      <h3 className="text-base font-semibold text-[#202B4C]">
                        Upload Cutout Portrait (PNG / WebP / JPG)
                      </h3>
                      <p className="mt-1 text-xs text-[#505975] leading-relaxed">
                        Transparent PNG cutouts work best for the Page 1 layered PORTFOLIO
                        cover effect. Uploaded photos are compressed automatically for instant
                        loading.
                      </p>
                      <input
                        ref={portraitFileRef}
                        type="file"
                        accept="image/*"
                        onChange={handlePortraitFileSelect}
                        className="hidden"
                      />
                      <button
                        type="button"
                        onClick={() => portraitFileRef.current?.click()}
                        className="mt-3 inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold uppercase tracking-wider border border-[#202B4C] text-[#202B4C] hover:bg-[#E5E0F2] cursor-pointer"
                      >
                        <ImagePlus className="w-4 h-4" />
                        <span>Choose Photo File</span>
                      </button>
                    </div>

                    <div>
                      <label
                        htmlFor="portrait-url-input"
                        className="block text-xs font-semibold uppercase tracking-wider text-[#505975]"
                      >
                        Or Paste Image / Google Drive Image URL
                      </label>
                      <input
                        id="portrait-url-input"
                        type="text"
                        value={draftPortrait.startsWith('data:') ? '' : draftPortrait}
                        onChange={(e) => setDraftPortrait(e.target.value)}
                        placeholder="https://drive.google.com/file/d/.../view"
                        className="mt-2 w-full px-3.5 py-2.5 text-sm bg-[#FAF6EE] border border-[#DAD2C5] text-[#202B4C] focus:outline-none focus:border-[#202B4C]"
                      />
                    </div>

                    <div className="flex flex-wrap items-center gap-3 pt-2">
                      <button
                        type="button"
                        onClick={handleSavePortrait}
                        disabled={Boolean(busyMessage)}
                        className="inline-flex items-center gap-2 px-5 py-3 text-xs font-semibold uppercase tracking-wider bg-[#202B4C] text-[#F5EFE5] hover:bg-[#2E3C66] disabled:opacity-60 cursor-pointer"
                      >
                        <Save className="w-4 h-4" />
                        <span>Save Profile Photo</span>
                      </button>

                      {draftPortrait && (
                        <button
                          type="button"
                          onClick={handleClearPortrait}
                          disabled={Boolean(busyMessage)}
                          className="inline-flex items-center gap-2 px-4 py-3 text-xs font-semibold uppercase tracking-wider border border-[#DAD2C5] text-[#505975] hover:text-red-700 hover:border-red-300 cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                          <span>Remove</span>
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 2: 6 VIDEO PROJECTS */}
              {activeTab === 'videos' && (
                <div className="space-y-6">
                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <p className="text-xs text-[#505975]">
                      Paste a Google Drive share URL (<code>/view</code> or <code>/preview</code>)
                      or Drive File ID for each 9:16 vertical video.
                    </p>
                    <button
                      type="button"
                      onClick={handleSaveAllProjects}
                      disabled={Boolean(busyMessage)}
                      className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-semibold uppercase tracking-wider bg-[#202B4C] text-[#F5EFE5] hover:bg-[#2E3C66] disabled:opacity-60 cursor-pointer"
                    >
                      <Save className="w-3.5 h-3.5" />
                      <span>Save All 6 Videos</span>
                    </button>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    {draftProjects.map((project, index) => {
                      const validDriveUrl = getGoogleDrivePreviewUrl(
                        project.driveFileIdOrUrl
                      );

                      return (
                        <div
                          key={project.id}
                          className="border border-[#DAD2C5] bg-[#FAF6EE] p-4 space-y-3"
                        >
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-semibold uppercase tracking-wider text-[#62598C] tabular-nums">
                              Slot 0{index + 1} · 9:16
                            </span>
                            {validDriveUrl ? (
                              <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[#202B4C]">
                                <Check className="w-3.5 h-3.5 text-[#62598C]" />
                                Drive Link Ready
                              </span>
                            ) : (
                              <span className="text-[11px] text-[#505975]">
                                No Drive link yet
                              </span>
                            )}
                          </div>

                          <div className="grid grid-cols-2 gap-2.5">
                            <div>
                              <label className="block text-[11px] font-semibold text-[#505975] mb-1">
                                Title
                              </label>
                              <input
                                type="text"
                                value={project.title}
                                onChange={(e) =>
                                  handleProjectFieldChange(index, 'title', e.target.value)
                                }
                                className="w-full px-2.5 py-2 text-xs bg-[#F5EFE5] border border-[#DAD2C5] text-[#202B4C] focus:outline-none focus:border-[#202B4C]"
                              />
                            </div>
                            <div>
                              <label className="block text-[11px] font-semibold text-[#505975] mb-1">
                                Category
                              </label>
                              <select
                                value={project.category}
                                onChange={(e) =>
                                  handleProjectFieldChange(index, 'category', e.target.value)
                                }
                                className="w-full px-2.5 py-2 text-xs bg-[#F5EFE5] border border-[#DAD2C5] text-[#202B4C] focus:outline-none focus:border-[#202B4C]"
                              >
                                {CATEGORIES.map((cat) => (
                                  <option key={cat} value={cat}>
                                    {cat}
                                  </option>
                                ))}
                              </select>
                            </div>
                          </div>

                          <div>
                            <label className="block text-[11px] font-semibold text-[#505975] mb-1">
                              Google Drive Video Link or File ID
                            </label>
                            <input
                              type="text"
                              value={project.driveFileIdOrUrl}
                              onChange={(e) =>
                                handleProjectFieldChange(
                                  index,
                                  'driveFileIdOrUrl',
                                  e.target.value
                                )
                              }
                              placeholder="https://drive.google.com/file/d/FILE_ID/view"
                              className="w-full px-2.5 py-2 text-xs bg-[#F5EFE5] border border-[#DAD2C5] text-[#202B4C] focus:outline-none focus:border-[#202B4C]"
                            />
                          </div>

                          <div>
                            <label className="block text-[11px] font-semibold text-[#505975] mb-1">
                              Custom Thumbnail (auto-captured from Drive video if blank)
                            </label>
                            <div className="flex items-center gap-2">
                              <input
                                type="text"
                                value={
                                  project.thumbnailUrl.startsWith('data:')
                                    ? 'Custom uploaded thumbnail'
                                    : project.thumbnailUrl
                                }
                                onChange={(e) =>
                                  handleProjectFieldChange(
                                    index,
                                    'thumbnailUrl',
                                    e.target.value
                                  )
                                }
                                placeholder="Auto from Drive video (or paste URL)"
                                className="flex-1 min-w-0 px-2.5 py-2 text-xs bg-[#F5EFE5] border border-[#DAD2C5] text-[#202B4C] focus:outline-none focus:border-[#202B4C]"
                              />
                              <label className="px-2.5 py-2 text-[11px] font-semibold border border-[#202B4C]/30 text-[#202B4C] hover:bg-[#E5E0F2] cursor-pointer shrink-0">
                                Upload
                                <input
                                  type="file"
                                  accept="image/*"
                                  onChange={(e) =>
                                    void handleProjectThumbnailUpload(
                                      index,
                                      e.target.files?.[0]
                                    )
                                  }
                                  className="hidden"
                                />
                              </label>
                            </div>
                          </div>

                          <div className="pt-1 flex justify-end">
                            <button
                              type="button"
                              onClick={() => void handleSaveSingleProject(index)}
                              disabled={Boolean(busyMessage)}
                              className="px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-wider bg-[#202B4C] text-[#F5EFE5] hover:bg-[#2E3C66] disabled:opacity-60 cursor-pointer"
                            >
                              Save Project 0{index + 1}
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* TAB 3: INSTAGRAM & CONTACT */}
              {activeTab === 'contact' && (
                <form onSubmit={handleSaveContact} className="max-w-xl space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label
                        htmlFor="insta-handle"
                        className="block text-xs font-semibold uppercase tracking-wider text-[#505975]"
                      >
                        Instagram Handle
                      </label>
                      <input
                        id="insta-handle"
                        type="text"
                        value={draftContact.instagramHandle}
                        onChange={(e) =>
                          setDraftContact((prev) => ({
                            ...prev,
                            instagramHandle: e.target.value,
                          }))
                        }
                        placeholder="@leedixs"
                        className="mt-1.5 w-full px-3.5 py-2.5 text-sm bg-[#FAF6EE] border border-[#DAD2C5] text-[#202B4C] focus:outline-none focus:border-[#202B4C]"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="insta-url"
                        className="block text-xs font-semibold uppercase tracking-wider text-[#505975]"
                      >
                        Instagram Profile URL
                      </label>
                      <input
                        id="insta-url"
                        type="url"
                        value={draftContact.instagramUrl}
                        onChange={(e) =>
                          setDraftContact((prev) => ({
                            ...prev,
                            instagramUrl: e.target.value,
                          }))
                        }
                        placeholder="https://instagram.com/leedixs"
                        className="mt-1.5 w-full px-3.5 py-2.5 text-sm bg-[#FAF6EE] border border-[#DAD2C5] text-[#202B4C] focus:outline-none focus:border-[#202B4C]"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label
                        htmlFor="linkedin-handle"
                        className="block text-xs font-semibold uppercase tracking-wider text-[#505975]"
                      >
                        LinkedIn Display Name
                      </label>
                      <input
                        id="linkedin-handle"
                        type="text"
                        value={draftContact.linkedinHandle}
                        onChange={(e) =>
                          setDraftContact((prev) => ({
                            ...prev,
                            linkedinHandle: e.target.value,
                          }))
                        }
                        className="mt-1.5 w-full px-3.5 py-2.5 text-sm bg-[#FAF6EE] border border-[#DAD2C5] text-[#202B4C] focus:outline-none focus:border-[#202B4C]"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="linkedin-url"
                        className="block text-xs font-semibold uppercase tracking-wider text-[#505975]"
                      >
                        LinkedIn Profile URL
                      </label>
                      <input
                        id="linkedin-url"
                        type="url"
                        value={draftContact.linkedinUrl}
                        onChange={(e) =>
                          setDraftContact((prev) => ({
                            ...prev,
                            linkedinUrl: e.target.value,
                          }))
                        }
                        className="mt-1.5 w-full px-3.5 py-2.5 text-sm bg-[#FAF6EE] border border-[#DAD2C5] text-[#202B4C] focus:outline-none focus:border-[#202B4C]"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="contact-email"
                      className="block text-xs font-semibold uppercase tracking-wider text-[#505975]"
                    >
                      Public Inquiry Email
                    </label>
                    <input
                      id="contact-email"
                      type="email"
                      value={draftContact.publicContactEmail}
                      onChange={(e) =>
                        setDraftContact((prev) => ({
                          ...prev,
                          publicContactEmail: e.target.value,
                        }))
                      }
                      className="mt-1.5 w-full px-3.5 py-2.5 text-sm bg-[#FAF6EE] border border-[#DAD2C5] text-[#202B4C] focus:outline-none focus:border-[#202B4C]"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-[#DAD2C5]">
                    <div>
                      <label
                        htmlFor="cover-script-input"
                        className="block text-xs font-semibold uppercase tracking-wider text-[#505975]"
                      >
                        Cover Script Text
                      </label>
                      <input
                        id="cover-script-input"
                        type="text"
                        value={draftContact.coverScript}
                        onChange={(e) =>
                          setDraftContact((prev) => ({
                            ...prev,
                            coverScript: e.target.value,
                          }))
                        }
                        placeholder="My"
                        className="mt-1.5 w-full px-3.5 py-2.5 text-sm bg-[#FAF6EE] border border-[#DAD2C5] text-[#202B4C] focus:outline-none focus:border-[#202B4C]"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="cover-main-input"
                        className="block text-xs font-semibold uppercase tracking-wider text-[#505975]"
                      >
                        Cover Display Word
                      </label>
                      <input
                        id="cover-main-input"
                        type="text"
                        value={draftContact.coverMainWord}
                        onChange={(e) =>
                          setDraftContact((prev) => ({
                            ...prev,
                            coverMainWord: e.target.value,
                          }))
                        }
                        placeholder="PORTFOLIO"
                        className="mt-1.5 w-full px-3.5 py-2.5 text-sm bg-[#FAF6EE] border border-[#DAD2C5] text-[#202B4C] focus:outline-none focus:border-[#202B4C]"
                      />
                    </div>
                  </div>

                  <div className="pt-2">
                    <button
                      type="submit"
                      disabled={Boolean(busyMessage)}
                      className="inline-flex items-center gap-2 px-6 py-3 text-xs font-semibold uppercase tracking-wider bg-[#202B4C] text-[#F5EFE5] hover:bg-[#2E3C66] disabled:opacity-60 cursor-pointer"
                    >
                      <Save className="w-4 h-4" />
                      <span>Save Settings</span>
                    </button>
                  </div>
                </form>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
