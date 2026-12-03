import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import { uploadStopImage } from '../../services/api';
import type {
  DoorJourneyConfig,
  DoorPageId,
  JourneyStopItem,
} from '../../types/portfolio';
import type { InnerPageRoute } from './SiteHeader';

interface DoorSubPageProps {
  pageId: DoorPageId;
  journey: DoorJourneyConfig;
  backendConnected: boolean;
  onStopImageUpdated: (pageId: DoorPageId, stopId: string, imageUrl: string) => void;
  reducedMotion: boolean;
  onNavigate: (route: InnerPageRoute) => void;
}

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result);
      } else {
        reject(new Error('Could not read selected image.'));
      }
    };
    reader.onerror = () => reject(new Error('Could not read selected image.'));
    reader.readAsDataURL(file);
  });
}

/**
 * Generates an organic pinking-shear / zigzag fabric-swatch SVG clip-path
 * polygon around all 4 edges (matching the zigzag-cut swatch card aesthetic).
 */
function buildZigzagPolygon(): string {
  const pts: string[] = [];
  const teethX = 18;
  const teethY = 22;

  // Top edge (left -> right)
  for (let i = 0; i <= teethX; i++) {
    const x = (i / teethX) * 100;
    const y = i % 2 === 0 ? 0 : 1.7;
    pts.push(`${x.toFixed(2)}% ${y.toFixed(2)}%`);
  }
  // Right edge (top -> bottom)
  for (let i = 1; i <= teethY; i++) {
    const x = i % 2 === 0 ? 100 : 98.1;
    const y = (i / teethY) * 100;
    pts.push(`${x.toFixed(2)}% ${y.toFixed(2)}%`);
  }
  // Bottom edge (right -> left)
  for (let i = teethX - 1; i >= 0; i--) {
    const x = (i / teethX) * 100;
    const y = i % 2 === 0 ? 100 : 98.3;
    pts.push(`${x.toFixed(2)}% ${y.toFixed(2)}%`);
  }
  // Left edge (bottom -> top)
  for (let i = teethY - 1; i >= 1; i--) {
    const x = i % 2 === 0 ? 0 : 1.9;
    const y = (i / teethY) * 100;
    pts.push(`${x.toFixed(2)}% ${y.toFixed(2)}%`);
  }

  return `polygon(${pts.join(', ')})`;
}

/**
 * Interactive Studio Gallery inside each door room:
 * Displays multiple floating 3D woven/wooden showcase frames with gentle depth
 * parallax. Clicking any frame spotlights it inside a soft circular beam on
 * the left while popping open a zigzag-cut linen swatch detail card on the right.
 */
export const DoorSubPage: React.FC<DoorSubPageProps> = ({
  pageId,
  journey,
  backendConnected,
  onStopImageUpdated,
  reducedMotion,
  onNavigate,
}) => {
  const pageRef = useRef<HTMLDivElement | null>(null);
  const galleryRef = useRef<HTMLDivElement | null>(null);
  const inspectorRef = useRef<HTMLDivElement | null>(null);
  const swatchCardRef = useRef<HTMLDivElement | null>(null);
  const internUploadRef = useRef<HTMLInputElement | null>(null);
  const [internUploadStopId, setInternUploadStopId] = useState<string | null>(null);

  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);

  // Per-item working photo upload state (Internships)
  const [isUploadingCertImage, setIsUploadingCertImage] = useState(false);
  const [certUploadFeedback, setCertUploadFeedback] = useState<string | null>(null);

  const [zoomedCertStop, setZoomedCertStop] = useState<JourneyStopItem | null>(null);

  const zigzagClip = useMemo(() => buildZigzagPolygon(), []);

  useEffect(() => {
    setSelectedIndex(null);
    setCertUploadFeedback(null);
    setZoomedCertStop(null);
  }, [pageId]);

  useEffect(() => {
    setCertUploadFeedback(null);
  }, [selectedIndex]);

  const handleInspectorCertUpload = async (
    e: React.ChangeEvent<HTMLInputElement>,
    stopId: string
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    e.target.value = '';
    setCertUploadFeedback(null);

    if (!backendConnected) {
      setCertUploadFeedback('Backend offline — run npm run dev to upload certificates.');
      return;
    }

    setIsUploadingCertImage(true);
    try {
      const dataUrl = await readFileAsDataUrl(file);
      const savedUrl = await uploadStopImage(pageId, stopId, dataUrl);
      onStopImageUpdated(pageId, stopId, savedUrl);
      setCertUploadFeedback('Certificate image saved!');
    } catch (err) {
      setCertUploadFeedback(
        err instanceof Error ? err.message : 'Upload failed.'
      );
    } finally {
      setIsUploadingCertImage(false);
    }
  };

  // Subtle 3D tilt parallax on the floating gallery stage
  useEffect(() => {
    if (reducedMotion || selectedIndex !== null) return;

    const handleMove = (e: PointerEvent) => {
      const el = galleryRef.current;
      if (!el) return;
      const nx = (e.clientX / window.innerWidth - 0.5) * 2;
      const ny = (e.clientY / window.innerHeight - 0.5) * 2;
      el.style.setProperty('--tilt-x', `${(-ny * 5).toFixed(2)}deg`);
      el.style.setProperty('--tilt-y', `${(nx * 7).toFixed(2)}deg`);
    };

    window.addEventListener('pointermove', handleMove, { passive: true });
    return () => window.removeEventListener('pointermove', handleMove);
  }, [reducedMotion, selectedIndex]);

  // Keyboard support inside spotlight inspector and certificate lightbox
  useEffect(() => {
    if (selectedIndex === null && zoomedCertStop === null) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSelectedIndex(null);
        setZoomedCertStop(null);
      } else if (e.key === 'ArrowRight' && selectedIndex !== null) {
        setSelectedIndex((prev) =>
          prev === null ? 0 : Math.min(journey.stops.length - 1, prev + 1)
        );
      } else if (e.key === 'ArrowLeft' && selectedIndex !== null) {
        setSelectedIndex((prev) =>
          prev === null ? 0 : Math.max(0, prev - 1)
        );
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedIndex, zoomedCertStop, journey.stops.length]);

  // Initial room entrance animation
  useLayoutEffect(() => {
    if (reducedMotion || !pageRef.current) return;

    const ctx = gsap.context(() => {
      gsap.from('.gallery-reveal', {
        opacity: 0,
        y: 20,
        scale: 0.94,
        duration: 0.55,
        stagger: 0.08,
        delay: 0.1,
        ease: 'back.out(1.3)',
        clearProps: 'transform',
      });
    }, pageRef);

    return () => ctx.revert();
  }, [pageId, reducedMotion]);

  // Spotlight & Zigzag swatch entrance when an item is clicked
  useLayoutEffect(() => {
    if (reducedMotion || selectedIndex === null || !inspectorRef.current) {
      return;
    }

    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.spotlight-focus-frame',
        { opacity: 0, scale: 0.86, x: -24 },
        {
          opacity: 1,
          scale: 1,
          x: 0,
          duration: 0.44,
          ease: 'power3.out',
          clearProps: 'transform',
        }
      );

      gsap.fromTo(
        swatchCardRef.current,
        { opacity: 0, scale: 0.9, x: 32, rotate: 1.8 },
        {
          opacity: 1,
          scale: 1,
          x: 0,
          rotate: 0,
          duration: 0.48,
          ease: 'back.out(1.35)',
          clearProps: 'transform',
        }
      );
    }, inspectorRef);

    return () => ctx.revert();
  }, [selectedIndex, reducedMotion]);

  const selectedStop =
    selectedIndex !== null ? journey.stops[selectedIndex] ?? null : null;

  return (
    <main ref={pageRef} className={`home-main roadmap-accent-${journey.accent}`}>
      <div className="subpage-topbar gallery-reveal">
        <button
          type="button"
          className="home-back-btn"
          onClick={() => onNavigate('home')}
        >
          <svg
            width="14"
            height="14"
            viewBox="0 0 16 16"
            fill="none"
            aria-hidden="true"
          >
            <path
              d="M 10 3.5 L 5.5 8 L 10 12.5"
              stroke="currentColor"
              strokeWidth="1.7"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          <span>Back to Doors</span>
        </button>

        <span className="avatar-reactive-pill">
          <span className="cinema-pulse-dot" aria-hidden="true" />
          <span>
            {pageId === 'internships'
              ? 'Internship experience & campus photo'
              : pageId === 'certifications'
                ? 'Verified certifications & credentials'
                : 'Click any floating frame to inspect details'}
          </span>
        </span>
      </div>

      {/* Room Heading */}
      <section className="avatar-room-header gallery-reveal">
        <span className="home-section-kicker">{journey.kicker}</span>
        <h1 className="home-heading">{journey.heading}</h1>
        <p className="home-bio">{journey.intro}</p>
      </section>

      {/* Dedicated Editorial View for Internships (NO TV/Dial Frames) */}
      {pageId === 'internships' ? (
        <section
          className="internships-showcase"
          aria-label={journey.heading}
        >
          <input
            ref={internUploadRef}
            type="file"
            accept="image/*"
            className="sr-only"
            onChange={(e) => {
              if (internUploadStopId) {
                void handleInspectorCertUpload(e, internUploadStopId);
              }
            }}
          />

          {journey.stops.map((stop) => {
            const hasPhoto = Boolean(stop.imageUrl);
            return (
              <article
                key={stop.id}
                className={`internship-editorial-card gallery-reveal ${
                  hasPhoto ? 'has-photo' : ''
                }`}
              >
                {hasPhoto && stop.imageUrl && (
                  <div className="internship-photo-col">
                    <div className="internship-photo-frame">
                      <img
                        src={stop.imageUrl}
                        alt={stop.title}
                        className="internship-photo-img"
                      />
                    </div>
                    <button
                      type="button"
                      className="internship-photo-btn"
                      disabled={isUploadingCertImage && internUploadStopId === stop.id}
                      onClick={() => {
                        setInternUploadStopId(stop.id);
                        internUploadRef.current?.click();
                      }}
                    >
                      {isUploadingCertImage && internUploadStopId === stop.id
                        ? 'Saving Photo...'
                        : 'Update Working Photo'}
                    </button>
                    {certUploadFeedback && internUploadStopId === stop.id && (
                      <span className="cert-upload-status" role="status">
                        {certUploadFeedback}
                      </span>
                    )}
                  </div>
                )}

                <div className="internship-copy-col">
                  <div className="internship-meta-top">
                    <span className="internship-step-badge">{stop.step}</span>
                    <span className="display-kicker">{stop.kind}</span>
                  </div>

                  <h2 className="internship-title">{stop.title}</h2>
                  <p className="internship-summary">{stop.summary}</p>
                  <p className="internship-details">{stop.details}</p>

                  <div className="internship-tags">
                    {stop.tags.map((tag) => (
                      <span key={tag} className="display-mini-pill">
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              </article>
            );
          })}
        </section>
      ) : pageId === 'certifications' ? (
        /* Individual Certificate Cards Grid (NO TV/Dial Frames, No Upload Option) */
        <section
          className="cert-cards-grid"
          aria-label={journey.heading}
        >
          {journey.stops.map((stop) => (
            <article key={stop.id} className="cert-single-card gallery-reveal">
              {stop.imageUrl && (
                <div className="cert-card-media">
                  <button
                    type="button"
                    className="cert-photo-zoom-btn"
                    onClick={() => setZoomedCertStop(stop)}
                    title="View full certificate photo"
                  >
                    <img
                      src={stop.imageUrl}
                      alt={stop.title}
                      className="cert-card-img"
                    />
                  </button>
                </div>
              )}

              <div className="cert-card-body">
                <div className="internship-meta-top">
                  <span className="internship-step-badge">{stop.step}</span>
                  <span className="display-kicker">{stop.kind}</span>
                </div>

                <h2 className="cert-card-title">{stop.title}</h2>
                <p className="cert-card-summary">{stop.summary}</p>
                <p className="internship-details">{stop.details}</p>

                <div className="internship-tags">
                  {stop.tags.map((tag) => (
                    <span key={tag} className="display-mini-pill">
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            </article>
          ))}
        </section>
      ) : (
        /* 3D Floating Studio Gallery Grid (Projects & Achievements) */
        <section
          ref={galleryRef}
          className={`gallery-3d-stage ${selectedStop ? 'is-blurred' : ''}`}
          aria-label={journey.heading}
        >
          <div className="gallery-3d-grid">
            {journey.stops.map((stop, idx) => (
              <button
                key={stop.id}
                type="button"
                className={`studio-display-frame gallery-reveal float-slot-${
                  idx % 4
                }`}
                onClick={() => setSelectedIndex(idx)}
              >
                {/* Wooden / woven studio frame rim with retro stitched dials */}
                <div className="display-frame-bezel">
                  <div className="display-screen-area">
                    <div className="display-screen-chrome" aria-hidden="true">
                      <span className="chrome-dot" />
                      <span className="chrome-dot" />
                      <span className="chrome-dot" />
                    </div>

                    <span className="display-kicker">{stop.kind}</span>
                    <h2 className="display-title">{stop.title}</h2>
                    {stop.imageUrl ? (
                      <div className="display-cert-thumb">
                        <img src={stop.imageUrl} alt={stop.title} />
                      </div>
                    ) : (
                      <p className="display-mini-desc">{stop.summary}</p>
                    )}

                    <div className="display-mini-pills">
                      {stop.tags.slice(0, 2).map((tag) => (
                        <span key={tag} className="display-mini-pill">
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Decorative craft dials on the right edge of the frame */}
                  <div className="display-side-dials" aria-hidden="true">
                    <span className="display-step-num">{stop.step}</span>
                    <span className="display-dial" />
                    <span className="display-dial" />
                    <div className="display-vents">
                      <span />
                      <span />
                      <span />
                    </div>
                  </div>
                </div>

                <span className="display-hover-cue">Click to inspect &rarr;</span>
              </button>
            ))}
          </div>
        </section>
      )}

      {/* Clean Certificate Photo Lightbox (when clicking an uploaded cert image) */}
      {zoomedCertStop && zoomedCertStop.imageUrl && (
        <div
          className="cert-lightbox-overlay"
          role="dialog"
          aria-modal="true"
          aria-label={zoomedCertStop.title}
          onClick={() => setZoomedCertStop(null)}
        >
          <div
            className="cert-lightbox-card"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="cert-lightbox-top">
              <div>
                <span className="display-kicker">{zoomedCertStop.kind}</span>
                <h2 className="cert-lightbox-title">{zoomedCertStop.title}</h2>
              </div>
              <button
                type="button"
                className="zigzag-close-btn"
                onClick={() => setZoomedCertStop(null)}
                aria-label="Close certificate preview"
              >
                &times;
              </button>
            </div>
            <img
              src={zoomedCertStop.imageUrl}
              alt={zoomedCertStop.title}
              className="cert-lightbox-img"
            />
          </div>
        </div>
      )}

      {/* Spotlight Focus + Zigzag Swatch Card Overlay (Projects & Achievements) */}
      {selectedStop && selectedIndex !== null && (
        <div
          ref={inspectorRef}
          className={`spotlight-inspector-overlay roadmap-accent-${journey.accent}`}
          role="dialog"
          aria-modal="true"
          aria-labelledby="swatch-detail-title"
          onClick={() => setSelectedIndex(null)}
        >
          {/* Floating faint background silhouettes for depth */}
          <div className="spotlight-bg-silhouettes" aria-hidden="true">
            <span className="bg-silhouette sil-1" />
            <span className="bg-silhouette sil-2" />
            <span className="bg-silhouette sil-3" />
          </div>

          <div
            className="spotlight-inspector-inner"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Left Circular Warm Spotlight illuminating the Selected Frame */}
            <div className="spotlight-left-stage">
              <div className="spotlight-beam-circle" aria-hidden="true" />

              <div className="spotlight-focus-frame">
                <span className="spotlight-frame-header">
                  {selectedStop.kind}
                </span>

                <div className="display-frame-bezel spotlight-bezel">
                  <div className="display-screen-area spotlight-screen">
                    <div className="display-screen-chrome" aria-hidden="true">
                      <span className="chrome-dot" />
                      <span className="chrome-dot" />
                      <span className="chrome-dot" />
                    </div>

                    {selectedStop.imageUrl ? (
                      <div className="spotlight-cert-stage">
                        <img
                          className="spotlight-cert-img"
                          src={selectedStop.imageUrl}
                          alt={selectedStop.title}
                        />
                      </div>
                    ) : (
                      <div className="spotlight-screen-card">
                        <h3 className="spotlight-screen-title">
                          {selectedStop.title}
                        </h3>
                        <p className="spotlight-screen-sub">
                          {journey.kicker} &bull; Stop {selectedStop.step}
                        </p>

                        <div className="spotlight-screen-btns">
                          {selectedStop.tags.slice(0, 2).map((tag) => (
                            <span key={tag} className="spotlight-screen-btn">
                              {tag}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="display-side-dials" aria-hidden="true">
                    <span className="display-step-num">{selectedStop.step}</span>
                    <span className="display-dial" />
                    <span className="display-dial" />
                    <div className="display-vents">
                      <span />
                      <span />
                      <span />
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Pinking-Shear Zigzag-Cut Detail Swatch Card */}
            <div className="zigzag-swatch-wrap">
              <div
                ref={swatchCardRef}
                className="zigzag-swatch-card"
                style={{ clipPath: zigzagClip }}
              >
                <div className="zigzag-swatch-top">
                  <span className="zigzag-kicker">{selectedStop.kind}</span>
                  <button
                    type="button"
                    className="zigzag-close-btn"
                    onClick={() => setSelectedIndex(null)}
                    aria-label="Close project details"
                  >
                    &times;
                  </button>
                </div>

                <h2 id="swatch-detail-title" className="zigzag-title">
                  {selectedStop.title}
                </h2>

                <div className="zigzag-meta-row">
                  <span>Stop {selectedStop.step}</span>
                  <span>&bull;</span>
                  <span>{selectedStop.tags.join(' · ')}</span>
                </div>

                <p className="zigzag-details">{selectedStop.details}</p>

                {selectedStop.href ? (
                  <a
                    className="zigzag-action-btn"
                    href={selectedStop.href}
                    target="_blank"
                    rel="noreferrer"
                  >
                    <span>OPEN LINK</span>
                    <span aria-hidden="true">&#8599;</span>
                  </a>
                ) : (
                  <button
                    type="button"
                    className="zigzag-action-btn"
                    onClick={() =>
                      setSelectedIndex((i) =>
                        i === null
                          ? 0
                          : (i + 1) % journey.stops.length
                      )
                    }
                  >
                    <span>
                      {selectedIndex < journey.stops.length - 1
                        ? 'NEXT ITEM'
                        : 'BACK TO FIRST'}
                    </span>
                    <span aria-hidden="true">&#8599;</span>
                  </button>
                )}

                <div className="zigzag-pager">
                  <button
                    type="button"
                    className="zigzag-pager-btn"
                    onClick={() =>
                      setSelectedIndex((i) =>
                        i === null
                          ? 0
                          : (i - 1 + journey.stops.length) %
                            journey.stops.length
                      )
                    }
                  >
                    &larr; Prev
                  </button>
                  <span className="zigzag-pager-count">
                    {selectedIndex + 1} / {journey.stops.length}
                  </span>
                  <button
                    type="button"
                    className="zigzag-pager-btn"
                    onClick={() =>
                      setSelectedIndex((i) =>
                        i === null ? 0 : (i + 1) % journey.stops.length
                      )
                    }
                  >
                    Next &rarr;
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </main>
  );
};
