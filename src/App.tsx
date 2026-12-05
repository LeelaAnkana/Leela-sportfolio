/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useState } from 'react';
import { onAuthStateChanged, User } from 'firebase/auth';
import { MotionConfig } from 'motion/react';
import { About } from './components/About';
import { Contact } from './components/Contact';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Footer } from './components/Footer';
import { Hero } from './components/Hero';
import { Navbar } from './components/Navbar';
import { Portfolio } from './components/Portfolio';
import { Reveal } from './components/Reveal';
import { StudioEditorModal, StudioTab } from './components/StudioEditorModal';
import { PORTFOLIO_PROJECTS, PortfolioProject, STUDIO_CONFIG } from './data/portfolio';
import { auth } from './lib/firebase';
import {
  DEFAULT_CONTACT_CONFIG,
  LiveContactConfig,
  subscribePortraitMedia,
  subscribePublishedProjects,
  subscribeSiteConfig,
} from './services/portfolioService';

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);

  const [portraitSrc, setPortraitSrc] = useState<string>(STUDIO_CONFIG.portraitUrl);
  const [contactConfig, setContactConfig] = useState<LiveContactConfig>(
    DEFAULT_CONTACT_CONFIG
  );
  const [projects, setProjects] = useState<PortfolioProject[]>(PORTFOLIO_PROJECTS);

  const [editorOpen, setEditorOpen] = useState(false);
  const [editorTab, setEditorTab] = useState<StudioTab>('videos');

  useEffect(() => {
    const unsubscribeAuth = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setAuthReady(true);
    });

    const unsubscribeConfig = subscribeSiteConfig(setContactConfig);
    const unsubscribePortrait = subscribePortraitMedia(setPortraitSrc);
    const unsubscribeProjects = subscribePublishedProjects(setProjects);

    return () => {
      unsubscribeAuth();
      unsubscribeConfig();
      unsubscribePortrait();
      unsubscribeProjects();
    };
  }, []);

  const openEditor = (tab: StudioTab) => {
    setEditorTab(tab);
    setEditorOpen(true);
  };

  return (
    <ErrorBoundary>
      <MotionConfig reducedMotion="user">
        <div className="min-h-screen flex flex-col bg-[#F5EFE5] text-[#202B4C]">
          <Navbar onOpenStudioEditor={() => openEditor('videos')} />
          <main className="flex-1">
            <Hero
              portraitSrc={portraitSrc}
              contactEmail={contactConfig.publicContactEmail}
              coverScript={contactConfig.coverScript}
              coverMainWord={contactConfig.coverMainWord}
              onOpenPortraitEditor={() => openEditor('portrait')}
            />
            <Reveal>
              <About portraitSrc={portraitSrc} />
            </Reveal>
            <Reveal>
              <Portfolio
                projects={projects}
                onOpenVideosEditor={() => openEditor('videos')}
              />
            </Reveal>
            <Reveal>
              <Contact contactConfig={contactConfig} />
            </Reveal>
          </main>
          <Footer onOpenStudioEditor={() => openEditor('portrait')} />

          <StudioEditorModal
            open={editorOpen}
            initialTab={editorTab}
            user={user}
            authReady={authReady}
            portraitSrc={portraitSrc}
            contactConfig={contactConfig}
            projects={projects}
            onClose={() => setEditorOpen(false)}
          />
        </div>
      </MotionConfig>
    </ErrorBoundary>
  );
}
