import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { FabricBackground } from './components/ui/FabricBackground';
import { CrochetCornerMotifs } from './components/ui/CrochetCornerMotifs';
import { EmbroideryName } from './components/ui/EmbroideryName';
import { IntroductionContent } from './components/ui/IntroductionContent';
import { CinematicIntroOverlay } from './components/ui/CinematicIntroOverlay';
import { FabricTearTransition } from './components/ui/FabricTearTransition';
import {
  DoorOpenTransition,
  type DoorOriginRect,
} from './components/ui/DoorOpenTransition';
import { PortfolioHomePage } from './components/ui/PortfolioHomePage';
import { DoorSubPage } from './components/ui/DoorSubPages';
import { ContactPage } from './components/ui/ContactPage';
import { SiteHeader, type InnerPageRoute } from './components/ui/SiteHeader';
import { SiteFooter } from './components/ui/SiteFooter';
import {
  DOOR_JOURNEYS,
  PORTFOLIO_DATA,
  PORTFOLIO_DOORS,
} from './data/portfolio';
import {
  fetchJourneyRoom,
  fetchPortfolio,
  type PortfolioApiPayload,
} from './services/api';
import type {
  DoorPageId,
  PortfolioDoorItem,
  PortfolioProfile,
} from './types/portfolio';
import { buildCrochetStitches } from './utils/crochetStitchBuilder';
import { useReducedMotion } from './hooks/useReducedMotion';
import { useCrochetTimeline } from './hooks/useCrochetTimeline';

type PageRoute = 'landing' | InnerPageRoute;

const ROUTE_PATHS: Record<PageRoute, string> = {
  landing: '/',
  home: '/home',
  projects: '/projects',
  achievements: '/achievements',
  internships: '/internships',
  certifications: '/certifications',
  contact: '/contact',
};

const ROUTE_TITLES: Record<PageRoute, string> = {
  landing: 'Tarunika.B — Handcrafted 3D Crochet Portfolio',
  home: 'Tarunika.B — Portfolio Home',
  projects: 'Tarunika.B — Projects',
  achievements: 'Tarunika.B — Achievements',
  internships: 'Tarunika.B — Internships',
  certifications: 'Tarunika.B — Certifications',
  contact: 'Tarunika.B — Contact',
};

function getRouteFromPath(pathname: string): PageRoute {
  const clean = pathname.toLowerCase().replace(/\/+$/, '') || '/';
  const match = (Object.entries(ROUTE_PATHS) as [PageRoute, string][]).find(
    ([, path]) => path === clean
  );
  return match ? match[0] : 'landing';
}

function isDoorRoute(route: PageRoute): route is DoorPageId {
  return (
    route === 'projects' ||
    route === 'achievements' ||
    route === 'internships' ||
    route === 'certifications'
  );
}

interface LandingViewProps {
  profile: PortfolioProfile;
  reducedMotion: boolean;
  onExplore: () => void;
}

const LandingView: React.FC<LandingViewProps> = ({
  profile,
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
            name={profile.stitchedName}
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
            profile={profile}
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
  const [activePage, setActivePage] = useState<PageRoute>(() =>
    typeof window !== 'undefined'
      ? getRouteFromPath(window.location.pathname)
      : 'landing'
  );
  const [tearTarget, setTearTarget] = useState<PageRoute | null>(null);
  const [openingDoor, setOpeningDoor] = useState<{
    door: PortfolioDoorItem;
    rect: DoorOriginRect | null;
  } | null>(null);

  const [portfolio, setPortfolio] = useState<PortfolioApiPayload>(() => ({
    profile: PORTFOLIO_DATA,
    doors: PORTFOLIO_DOORS,
    journeys: DOOR_JOURNEYS,
  }));
  const [backendConnected, setBackendConnected] = useState(false);

  const applyRoute = useCallback((nextRoute: PageRoute, pushHistory = true) => {
    setActivePage(nextRoute);
    if (typeof window !== 'undefined') {
      const targetPath = ROUTE_PATHS[nextRoute];
      if (pushHistory && window.location.pathname !== targetPath) {
        window.history.pushState({ route: nextRoute }, '', targetPath);
      }
      document.title = ROUTE_TITLES[nextRoute];
      window.scrollTo({ top: 0 });
    }
  }, []);

  // Keep Browser Back/Forward synchronized with React route state
  useEffect(() => {
    document.title = ROUTE_TITLES[activePage];
    const onPopState = () => {
      const next = getRouteFromPath(window.location.pathname);
      setTearTarget(null);
      setOpeningDoor(null);
      applyRoute(next, false);
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, [activePage, applyRoute]);

  // Trigger matching API call whenever user moves between pages / doors
  useEffect(() => {
    let cancelled = false;

    if (isDoorRoute(activePage)) {
      fetchJourneyRoom(activePage)
        .then((journey) => {
          if (cancelled || !journey) return;
          setPortfolio((prev) => ({
            ...prev,
            journeys: {
              ...prev.journeys,
              [activePage]: journey,
            },
          }));
          setBackendConnected(true);
        })
        .catch(() => {
          if (!cancelled) setBackendConnected(false);
        });
    } else {
      fetchPortfolio()
        .then((data) => {
          if (cancelled) return;
          const hasValidDoors =
            Boolean(data.journeys?.internships) &&
            Boolean(data.journeys?.certifications) &&
            Array.isArray(data.doors) &&
            data.doors.length === 4;
          if (hasValidDoors) {
            setPortfolio(data);
          }
          setBackendConnected(true);
        })
        .catch(() => {
          if (!cancelled) setBackendConnected(false);
        });
    }

    return () => {
      cancelled = true;
    };
  }, [activePage]);

  const handleStopImageUpdated = useCallback(
    (pageId: DoorPageId, stopId: string, imageUrl: string) => {
      setPortfolio((prev) => ({
        ...prev,
        journeys: {
          ...prev.journeys,
          [pageId]: {
            ...prev.journeys[pageId],
            stops: prev.journeys[pageId].stops.map((stop) =>
              stop.id === stopId ? { ...stop, imageUrl } : stop
            ),
          },
        },
      }));
    },
    []
  );

  const handleExplorePortfolio = useCallback(() => {
    setTearTarget((prev) => prev ?? 'home');
  }, []);

  const handleBackToIntro = useCallback(() => {
    setTearTarget((prev) => prev ?? 'landing');
  }, []);

  const handleMidTear = useCallback(() => {
    const next = tearTarget ?? (activePage === 'landing' ? 'home' : 'landing');
    applyRoute(next, true);
  }, [activePage, applyRoute, tearTarget]);

  const handleTearComplete = useCallback(() => {
    setTearTarget(null);
  }, []);

  const handleOpenDoor = useCallback(
    (door: PortfolioDoorItem, rect?: DoorOriginRect) => {
      setOpeningDoor((prev) => prev ?? { door, rect: rect ?? null });
    },
    []
  );

  const handleInnerNavigate = useCallback(
    (route: InnerPageRoute) => {
      if (route === activePage) return;
      if (route === 'home' || route === 'contact') {
        applyRoute(route, true);
        return;
      }
      const matched = portfolio.doors.find((d) => d.id === route);
      if (matched) {
        handleOpenDoor(matched);
      }
    },
    [activePage, applyRoute, handleOpenDoor, portfolio.doors]
  );

  const handleMidDoor = useCallback(() => {
    if (openingDoor) {
      applyRoute(openingDoor.door.id, true);
    }
  }, [applyRoute, openingDoor]);

  const handleDoorComplete = useCallback(() => {
    setOpeningDoor(null);
  }, []);

  return (
    <>
      <FabricBackground />

      {activePage === 'landing' ? (
        <LandingView
          profile={portfolio.profile}
          reducedMotion={reducedMotion}
          onExplore={handleExplorePortfolio}
        />
      ) : (
        <div className="home-shell">
          <SiteHeader
            activeRoute={activePage}
            doors={portfolio.doors}
            onNavigate={handleInnerNavigate}
            onBackToIntro={handleBackToIntro}
          />

          {activePage === 'home' ? (
            <PortfolioHomePage
              profile={portfolio.profile}
              doors={portfolio.doors}
              reducedMotion={reducedMotion}
              openingDoorId={openingDoor?.door.id ?? null}
              onOpenDoor={handleOpenDoor}
              onNavigate={handleInnerNavigate}
            />
          ) : activePage === 'contact' ? (
            <ContactPage
              backendConnected={backendConnected}
              reducedMotion={reducedMotion}
              onNavigate={handleInnerNavigate}
            />
          ) : (
            <DoorSubPage
              pageId={activePage}
              journey={portfolio.journeys[activePage]}
              backendConnected={backendConnected}
              onStopImageUpdated={handleStopImageUpdated}
              reducedMotion={reducedMotion}
              onNavigate={handleInnerNavigate}
            />
          )}

          <SiteFooter
            activeRoute={activePage}
            doors={portfolio.doors}
            onNavigate={handleInnerNavigate}
            onBackToIntro={handleBackToIntro}
          />
        </div>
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
          door={openingDoor.door}
          originRect={openingDoor.rect}
          reducedMotion={reducedMotion}
          onMidOpen={handleMidDoor}
          onComplete={handleDoorComplete}
        />
      )}
    </>
  );
};

export default App;
