import React, { useCallback, useMemo, useRef, useState } from 'react';
import { FabricBackground } from './components/ui/FabricBackground';
import { CrochetCornerMotifs } from './components/ui/CrochetCornerMotifs';
import { EmbroideryName } from './components/ui/EmbroideryName';
import { IntroductionContent } from './components/ui/IntroductionContent';
import { CinematicIntroOverlay } from './components/ui/CinematicIntroOverlay';
import { FabricTearTransition } from './components/ui/FabricTearTransition';
import { DoorOpenTransition } from './components/ui/DoorOpenTransition';
import { PortfolioHomePage } from './components/ui/PortfolioHomePage';
import { DoorSubPage } from './components/ui/DoorSubPages';
import { SiteHeader, type InnerPageRoute } from './components/ui/SiteHeader';
import { SiteFooter } from './components/ui/SiteFooter';
import { HomeCraftScene3D } from './components/three/HomeCraftScene3D';
import { PORTFOLIO_DATA, PORTFOLIO_DOORS } from './data/portfolio';
import type { PortfolioDoorItem } from './types/portfolio';
import { buildCrochetStitches } from './utils/crochetStitchBuilder';
import { useReducedMotion } from './hooks/useReducedMotion';
import { useCrochetTimeline } from './hooks/useCrochetTimeline';

type PageRoute = 'landing' | InnerPageRoute;

interface LandingViewProps {
  reducedMotion: boolean;
  onExplore: () => void;
}

const LandingView: React.FC<LandingViewProps> = ({
  reducedMotion,
  onExplore,
}) => {
  const [sceneReady, setSceneReady] = useState(false);
  const stageAnchorRef = useRef<HTMLDivElement | null>(null);
  const stitches = useMemo(() => buildCrochetStitches(), []);

  const handleSceneReady = useCallback(() => {
    setSceneReady(true);
  }, []);

  const {
    stitchMeshRefs,
    hookGroupRef,
    throatMarkerRef,
    caughtLoopRef,
    ballGroupRef,
    ballFeedMarkerRef,
    isUnwindingRef,
    showBackgroundPropsRef,
    yarnStateRef,
    cameraRigRef,
    introRefs,
    telemetry,
    skipIntro,
    replayIntro,
  } = useCrochetTimeline({ stitches, reducedMotion, sceneReady });

  return (
    <>
      <CrochetCornerMotifs motifsRef={introRefs.cornerMotifs} />

      <main className="landing-stage">
        <div className="landing-inner">
          <EmbroideryName
            name={PORTFOLIO_DATA.stitchedName}
            stitches={stitches}
            stitchMeshRefs={stitchMeshRefs}
            hookGroupRef={hookGroupRef}
            throatMarkerRef={throatMarkerRef}
            caughtLoopRef={caughtLoopRef}
            ballGroupRef={ballGroupRef}
            ballFeedMarkerRef={ballFeedMarkerRef}
            isUnwindingRef={isUnwindingRef}
            showBackgroundPropsRef={showBackgroundPropsRef}
            yarnStateRef={yarnStateRef}
            cameraRigRef={cameraRigRef}
            stageAnchorRef={stageAnchorRef}
            onSceneReady={handleSceneReady}
          />
          <IntroductionContent
            profile={PORTFOLIO_DATA}
            introRefs={introRefs}
            onExplore={onExplore}
          />
        </div>
      </main>

      <CinematicIntroOverlay
        telemetry={telemetry}
        introRefs={introRefs}
        reducedMotion={reducedMotion}
        onSkip={skipIntro}
        onReplay={replayIntro}
      />
    </>
  );
};

export const App: React.FC = () => {
  const reducedMotion = useReducedMotion();
  const [activePage, setActivePage] = useState<PageRoute>('landing');
  const [tearTarget, setTearTarget] = useState<PageRoute | null>(null);
  const [openingDoor, setOpeningDoor] = useState<PortfolioDoorItem | null>(null);
  const innerCornerMotifsRef = useRef<HTMLDivElement | null>(null);

  const handleExplorePortfolio = useCallback(() => {
    setTearTarget((prev) => prev ?? 'home');
  }, []);

  const handleBackToIntro = useCallback(() => {
    setTearTarget((prev) => prev ?? 'landing');
  }, []);

  const handleMidTear = useCallback(() => {
    setActivePage((current) => {
      const next = tearTarget ?? (current === 'landing' ? 'home' : 'landing');
      return next;
    });
    window.scrollTo({ top: 0 });
  }, [tearTarget]);

  const handleTearComplete = useCallback(() => {
    setTearTarget(null);
  }, []);

  const handleOpenDoor = useCallback((door: PortfolioDoorItem) => {
    setOpeningDoor((prev) => prev ?? door);
  }, []);

  const handleInnerNavigate = useCallback(
    (route: InnerPageRoute) => {
      if (route === activePage) return;
      if (route === 'home') {
        setActivePage('home');
        window.scrollTo({ top: 0 });
        return;
      }
      const matched = PORTFOLIO_DOORS.find((d) => d.id === route);
      if (matched) {
        handleOpenDoor(matched);
      }
    },
    [activePage, handleOpenDoor]
  );

  const handleMidDoor = useCallback(() => {
    if (openingDoor) {
      setActivePage(openingDoor.id);
      window.scrollTo({ top: 0 });
    }
  }, [openingDoor]);

  const handleDoorComplete = useCallback(() => {
    setOpeningDoor(null);
  }, []);

  return (
    <>
      <FabricBackground />

      {activePage === 'landing' ? (
        <LandingView
          reducedMotion={reducedMotion}
          onExplore={handleExplorePortfolio}
        />
      ) : (
        <>
          <HomeCraftScene3D reducedMotion={reducedMotion} />
          <CrochetCornerMotifs motifsRef={innerCornerMotifsRef} />

          <div className="home-shell">
            <SiteHeader
              activeRoute={activePage}
              onNavigate={handleInnerNavigate}
              onBackToIntro={handleBackToIntro}
            />

            {activePage === 'home' ? (
              <PortfolioHomePage
                reducedMotion={reducedMotion}
                openingDoorId={openingDoor?.id ?? null}
                onOpenDoor={handleOpenDoor}
              />
            ) : (
              <DoorSubPage
                pageId={activePage}
                reducedMotion={reducedMotion}
                onNavigate={handleInnerNavigate}
              />
            )}

            <SiteFooter
              activeRoute={activePage}
              onNavigate={handleInnerNavigate}
              onBackToIntro={handleBackToIntro}
            />
          </div>
        </>
      )}

      {tearTarget && (
        <FabricTearTransition
          reducedMotion={reducedMotion}
          onMidTear={handleMidTear}
          onComplete={handleTearComplete}
        />
      )}

      {openingDoor && (
        <DoorOpenTransition
          door={openingDoor}
          reducedMotion={reducedMotion}
          onMidOpen={handleMidDoor}
          onComplete={handleDoorComplete}
        />
      )}
    </>
  );
};

export default App;
