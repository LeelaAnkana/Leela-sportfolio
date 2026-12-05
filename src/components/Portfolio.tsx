import React, { useEffect, useRef, useState } from 'react';
import { Film, Play, SlidersHorizontal, Volume2, VolumeX, X } from 'lucide-react';
import {
  getGoogleDriveDirectVideoUrl,
  getGoogleDrivePreviewUrl,
  getGoogleDriveVideoThumbnailUrl,
  PortfolioProject,
  STUDIO_CONFIG,
} from '../data/portfolio';
import { normalizeImageUrl } from '../utils/imageProcessor';
import { ThumbnailArtwork } from './ThumbnailArtwork';

interface PortfolioProps {
  projects: PortfolioProject[];
  onOpenVideosEditor: () => void;
}

export const Portfolio: React.FC<PortfolioProps> = ({
  projects,
  onOpenVideosEditor,
}) => {
  const [activeProjectId, setActiveProjectId] = useState<string | null>(null);
  const [iframeFallbackById, setIframeFallbackById] = useState<Record<string, boolean>>({});
  const [mutedFallbackId, setMutedFallbackId] = useState<string | null>(null);
  const [bufferingId, setBufferingId] = useState<string | null>(null);
  const [loadedIframeId, setLoadedIframeId] = useState<string | null>(null);
  const [shouldPreloadMedia, setShouldPreloadMedia] = useState(false);

  const sectionRef = useRef<HTMLElement | null>(null);
  const videoRefs = useRef<Record<string, HTMLVideoElement | null>>({});
  const activeProjectIdRef = useRef<string | null>(null);
  const pendingRetryRef = useRef<Record<string, boolean>>({});

  activeProjectIdRef.current = activeProjectId;

  // Preload lightweight MP4 metadata (and detect if Drive requires iframe embed) once #works nears view
  useEffect(() => {
    const el = sectionRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setShouldPreloadMedia(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setShouldPreloadMedia(true);
          observer.disconnect();
        }
      },
      { rootMargin: '450px 0px' }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Reset per-project fallback state if a Drive link is edited in Studio
  useEffect(() => {
    setIframeFallbackById({});
  }, [projects]);

  const pauseAllVideos = (exceptId?: string) => {
    Object.entries(videoRefs.current).forEach(([id, el]) => {
      if (id !== exceptId && el && !el.paused) {
        el.pause();
      }
    });
  };

  const attemptVideoPlay = (projectId: string, el: HTMLVideoElement) => {
    pendingRetryRef.current[projectId] = false;
    el.muted = false;
    setMutedFallbackId(null);

    if (el.readyState < 3) {
      setBufferingId(projectId);
    }

    const playPromise = el.play();
    if (playPromise && typeof playPromise.catch === 'function') {
      playPromise.catch((err: unknown) => {
        if (activeProjectIdRef.current !== projectId) return;

        if (err instanceof DOMException && err.name === 'NotAllowedError') {
          el.muted = true;
          setMutedFallbackId(projectId);
          void el.play().catch(() => {
            setBufferingId(null);
          });
          return;
        }

        if (err instanceof DOMException && err.name === 'AbortError') {
          pendingRetryRef.current[projectId] = true;
          return;
        }

        setBufferingId(null);
      });
    }
  };

  const handleTogglePlay = (projectId: string) => {
    if (activeProjectId === projectId) {
      const currentEl = videoRefs.current[projectId];
      if (currentEl) {
        currentEl.pause();
      }
      pendingRetryRef.current[projectId] = false;
      setActiveProjectId(null);
      setBufferingId(null);
      setMutedFallbackId(null);
      setLoadedIframeId(null);
      return;
    }

    pauseAllVideos(projectId);
    setLoadedIframeId(null);
    setActiveProjectId(projectId);

    const isIframe = Boolean(iframeFallbackById[projectId]);
    if (!isIframe) {
      const videoEl = videoRefs.current[projectId];
      if (videoEl) {
        // Called synchronously inside click/tap event so browser plays on the 1st click
        attemptVideoPlay(projectId, videoEl);
      }
    }
  };

  const handleVideoError = (projectId: string) => {
    pendingRetryRef.current[projectId] = false;
    setBufferingId((prev) => (prev === projectId ? null : prev));
    setIframeFallbackById((prev) => (prev[projectId] ? prev : { ...prev, [projectId]: true }));
  };

  const handleUnmute = (projectId: string) => {
    const el = videoRefs.current[projectId];
    if (!el) return;
    el.muted = false;
    setMutedFallbackId(null);
  };

  return (
    <section
      id="works"
      ref={sectionRef}
      className="min-h-screen py-20 lg:py-28 bg-[#F5EFE5] border-b border-[#DAD2C5]"
    >
      <div className="max-w-7xl mx-auto px-6 lg:px-10">
        {/* Editorial Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-10 border-b border-[#DAD2C5]">
          <div>
            <p className="font-script text-4xl sm:text-5xl text-[#62598C] leading-none mb-2">
              Selected Works
            </p>
            <h2 className="font-display text-5xl sm:text-6xl lg:text-7xl font-bold uppercase tracking-tight text-[#202B4C] leading-[0.92]">
              {STUDIO_CONFIG.worksHeading}
            </h2>
          </div>

          <div className="flex flex-col sm:items-end gap-3">
            <p className="text-base sm:text-lg text-[#505975] md:text-right max-w-sm">
              {STUDIO_CONFIG.worksSubheading}
            </p>
            <button
              type="button"
              onClick={onOpenVideosEditor}
              className="inline-flex items-center gap-2 self-start sm:self-end px-3.5 py-2 text-xs font-semibold uppercase tracking-wider border border-[#202B4C]/30 text-[#202B4C] hover:border-[#202B4C] hover:bg-[#E5E0F2]/50 transition-colors cursor-pointer"
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              <span>Manage Drive Videos</span>
            </button>
          </div>
        </div>

        {/* Staggered 9:16 Vertical Editorial Video Gallery — Guaranteed 1-Click Inline Playback */}
        <div className="mt-12 pb-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8 lg:gap-10 items-start">
          {projects.map((project, index) => {
            const directVideoUrl = getGoogleDriveDirectVideoUrl(project.driveFileIdOrUrl);
            const previewUrl = getGoogleDrivePreviewUrl(project.driveFileIdOrUrl);
            const hasVideo = Boolean(previewUrl);
            const isPlaying = activeProjectId === project.id;
            const isIframeMode = Boolean(iframeFallbackById[project.id]);
            const isBuffering = bufferingId === project.id;
            const isMutedFallback = mutedFallbackId === project.id;
            const isIframeLoaded = loadedIframeId === project.id;

            const posterUrl =
              normalizeImageUrl(project.thumbnailUrl) ||
              getGoogleDriveVideoThumbnailUrl(project.driveFileIdOrUrl) ||
              undefined;
            const staggerClass = index % 3 === 1 ? 'lg:translate-y-10' : '';

            return (
              <article
                key={project.id}
                className={`group flex flex-col border border-[#DAD2C5] bg-[#FAF6EE] overflow-hidden transition-colors duration-200 hover:border-[#202B4C] ${staggerClass}`}
              >
                <div className="relative aspect-[9/16] w-full overflow-hidden bg-[#202B4C]">
                  {/* Native HTML5 Video Player (metadata preloaded near viewport for instant 1-click play) */}
                  {directVideoUrl && !isIframeMode && (
                    <video
                      key={`${project.id}-${directVideoUrl}`}
                      ref={(el) => {
                        videoRefs.current[project.id] = el;
                      }}
                      src={directVideoUrl}
                      poster={posterUrl}
                      controls={isPlaying}
                      playsInline
                      preload={shouldPreloadMedia ? 'metadata' : 'none'}
                      onLoadedData={() => setBufferingId((prev) => (prev === project.id ? null : prev))}
                      onCanPlay={() => {
                        setBufferingId((prev) => (prev === project.id ? null : prev));
                        if (
                          pendingRetryRef.current[project.id] &&
                          activeProjectIdRef.current === project.id
                        ) {
                          const el = videoRefs.current[project.id];
                          if (el) attemptVideoPlay(project.id, el);
                        }
                      }}
                      onPlaying={() => {
                        pendingRetryRef.current[project.id] = false;
                        setBufferingId((prev) => (prev === project.id ? null : prev));
                      }}
                      onError={() => handleVideoError(project.id)}
                      className={`w-full h-full object-cover bg-[#11172B] ${
                        isPlaying ? 'opacity-100' : 'opacity-0 pointer-events-none'
                      }`}
                    />
                  )}

                  {/* 1-Click Thumbnail Overlay (only rendered when direct HTML5 video is active & idle) */}
                  {!isPlaying && !isIframeMode && (
                    <button
                      type="button"
                      onClick={() => handleTogglePlay(project.id)}
                      aria-label={`Play ${project.title} inline (${project.category})`}
                      className="absolute inset-0 z-10 w-full h-full text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-[#202B4C]"
                    >
                      <ThumbnailArtwork
                        title={project.title}
                        category={project.category}
                        format={project.format}
                        thumbnailUrl={project.thumbnailUrl}
                        driveFileIdOrUrl={project.driveFileIdOrUrl}
                        accentTone={project.accentTone}
                      />

                      <div className="absolute inset-0 bg-[#202B4C]/0 group-hover:bg-[#202B4C]/22 transition-colors duration-200 flex items-center justify-center">
                        <span className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#F5EFE5]/95 text-[#202B4C] text-xs font-semibold uppercase tracking-wider shadow-md group-hover:scale-105 transition-transform duration-150">
                          <Play className="w-3.5 h-3.5 fill-[#202B4C]" />
                          <span>{hasVideo ? 'Play Video' : 'Preview'}</span>
                        </span>
                      </div>
                    </button>
                  )}

                  {/* Active Native Video Controls (Buffering, Sound Toggle, Close) */}
                  {isPlaying && directVideoUrl && !isIframeMode && (
                    <>
                      {isBuffering && (
                        <div className="absolute inset-0 flex items-center justify-center bg-[#11172B]/45 text-[#F5EFE5] text-xs font-semibold tracking-wider uppercase pointer-events-none">
                          <span>Starting video...</span>
                        </div>
                      )}

                      {isMutedFallback ? (
                        <button
                          type="button"
                          onClick={() => handleUnmute(project.id)}
                          aria-label="Unmute video"
                          className="absolute top-3 left-3 z-20 inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#F5EFE5]/95 text-[#202B4C] text-[11px] font-semibold uppercase tracking-wider shadow-sm hover:bg-[#E5E0F2] cursor-pointer"
                        >
                          <VolumeX className="w-3.5 h-3.5" />
                          <span>Tap for Sound</span>
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => {
                            const el = videoRefs.current[project.id];
                            if (el) {
                              el.muted = true;
                              setMutedFallbackId(project.id);
                            }
                          }}
                          aria-label="Mute video"
                          className="absolute top-3 left-3 z-20 inline-flex items-center justify-center w-8 h-8 bg-[#F5EFE5]/90 text-[#202B4C] hover:bg-[#E5E0F2] shadow-sm transition-colors cursor-pointer"
                        >
                          <Volume2 className="w-4 h-4" />
                        </button>
                      )}

                      <button
                        type="button"
                        onClick={() => handleTogglePlay(project.id)}
                        aria-label={`Close ${project.title} player`}
                        className="absolute top-3 right-3 z-20 inline-flex items-center justify-center w-8 h-8 bg-[#F5EFE5]/95 text-[#202B4C] hover:bg-[#E5E0F2] shadow-sm transition-colors cursor-pointer"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </>
                  )}

                  {/* Direct Drive /preview Iframe Player (when direct MP4 stream is blocked — zero double-click overlay!) */}
                  {previewUrl && isIframeMode && (
                    <div className="absolute inset-0 z-10 w-full h-full bg-[#202B4C]">
                      {!isIframeLoaded && (
                        <div className="absolute inset-0 pointer-events-none">
                          <ThumbnailArtwork
                            title={project.title}
                            category={project.category}
                            format={project.format}
                            thumbnailUrl={project.thumbnailUrl}
                            driveFileIdOrUrl={project.driveFileIdOrUrl}
                            accentTone={project.accentTone}
                          />
                        </div>
                      )}
                      <iframe
                        src={isPlaying ? `${previewUrl}?autoplay=1` : previewUrl}
                        title={`${project.title} video player`}
                        loading="lazy"
                        allow="autoplay; fullscreen; encrypted-media"
                        allowFullScreen
                        onLoad={() => setLoadedIframeId(project.id)}
                        className="relative z-10 w-full h-full border-0"
                      />
                      {isPlaying && (
                        <button
                          type="button"
                          onClick={() => handleTogglePlay(project.id)}
                          aria-label={`Reset ${project.title} player`}
                          className="absolute top-3 right-3 z-20 inline-flex items-center justify-center w-8 h-8 bg-[#F5EFE5]/95 text-[#202B4C] hover:bg-[#E5E0F2] shadow-sm transition-colors cursor-pointer"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  )}

                  {/* Clean inline placeholder card when Drive link is missing */}
                  {isPlaying && !previewUrl && (
                    <div className="absolute inset-0 z-10 w-full h-full bg-[#ECE5D8] text-[#202B4C] p-6 flex flex-col justify-between">
                      <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-[0.14em] text-[#62598C]">
                        <span className="inline-flex items-center gap-1.5">
                          <Film className="w-4 h-4" />
                          <span>9:16 Slot</span>
                        </span>
                        <button
                          type="button"
                          onClick={() => handleTogglePlay(project.id)}
                          aria-label={`Close ${project.title} placeholder`}
                          className="inline-flex items-center justify-center w-8 h-8 text-[#202B4C] hover:bg-[#E5E0F2] transition-colors cursor-pointer"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>

                      <div className="my-auto py-4">
                        <p className="font-display text-3xl font-bold uppercase tracking-tight text-[#202B4C]">
                          {project.title}
                        </p>
                        <p className="mt-2 text-xs sm:text-sm text-[#505975] leading-relaxed">
                          Add a Google Drive link in Manage Drive Videos to play this 9:16
                          reel right here.
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={onOpenVideosEditor}
                        className="self-start px-4 py-2 text-xs font-semibold uppercase tracking-wider bg-[#202B4C] text-[#F5EFE5] hover:bg-[#2E3C66] transition-colors cursor-pointer"
                      >
                        Add Drive Link
                      </button>
                    </div>
                  )}
                </div>

                {/* Crisp Editorial Caption Bar */}
                <div className="px-5 py-4 border-t border-[#DAD2C5] bg-[#FAF6EE] flex items-center justify-between gap-4">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#62598C]">
                      <span className="tabular-nums">0{index + 1}</span>
                      <span aria-hidden="true">·</span>
                      <span>{project.category}</span>
                    </div>
                    <h3 className="mt-0.5 text-base sm:text-lg font-semibold text-[#202B4C] truncate">
                      <button
                        type="button"
                        onClick={() => handleTogglePlay(project.id)}
                        className="hover:text-[#62598C] transition-colors cursor-pointer text-left"
                      >
                        {project.title}
                      </button>
                    </h3>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleTogglePlay(project.id)}
                    aria-label={isPlaying ? `Stop ${project.title}` : `Play ${project.title}`}
                    className="inline-flex items-center justify-center w-9 h-9 border border-[#DAD2C5] text-[#202B4C] group-hover:bg-[#202B4C] group-hover:text-[#F5EFE5] group-hover:border-[#202B4C] transition-colors shrink-0 cursor-pointer"
                  >
                    {isPlaying ? (
                      <X className="w-3.5 h-3.5" />
                    ) : (
                      <Play className="w-3.5 h-3.5 fill-current ml-0.5" />
                    )}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
};
