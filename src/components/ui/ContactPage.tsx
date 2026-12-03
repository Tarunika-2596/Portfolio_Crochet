import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { CONNECT_CHANNELS } from '../../data/portfolio';
import { fetchContactStatus, submitContactMessage } from '../../services/api';
import type { InnerPageRoute } from './SiteHeader';

interface ContactPageProps {
  backendConnected: boolean;
  reducedMotion: boolean;
  onNavigate: (route: InnerPageRoute) => void;
}

/**
 * Dedicated Contact Page (no doors, no TV/gallery bezels):
 * Clean crochet-linen contact cards and direct backend-connected message form.
 */
export const ContactPage: React.FC<ContactPageProps> = ({
  backendConnected,
  reducedMotion,
  onNavigate,
}) => {
  const pageRef = useRef<HTMLDivElement | null>(null);

  const [contactName, setContactName] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [contactSubject, setContactSubject] = useState('');
  const [contactMessage, setContactMessage] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [savedCount, setSavedCount] = useState<number | null>(null);
  const [liveConnected, setLiveConnected] = useState(backendConnected);
  const [status, setStatus] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  useEffect(() => {
    let cancelled = false;
    fetchContactStatus()
      .then((count) => {
        if (cancelled) return;
        setLiveConnected(true);
        setSavedCount(count);
      })
      .catch(() => {
        if (!cancelled) setLiveConnected(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  useLayoutEffect(() => {
    if (reducedMotion || !pageRef.current) return;

    const ctx = gsap.context(() => {
      gsap.from('.contact-reveal', {
        opacity: 0,
        y: 18,
        duration: 0.52,
        stagger: 0.08,
        delay: 0.08,
        ease: 'power2.out',
        clearProps: 'transform',
      });
    }, pageRef);

    return () => ctx.revert();
  }, [reducedMotion]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus(null);

    if (!liveConnected && !backendConnected) {
      setStatus({
        type: 'error',
        text: 'Backend server is offline. Start it with npm run dev or npm run server.',
      });
      return;
    }

    setIsSending(true);
    try {
      await submitContactMessage({
        name: contactName,
        email: contactEmail,
        subject: contactSubject,
        message: contactMessage,
      });
      setLiveConnected(true);
      setSavedCount((prev) => (prev ?? 0) + 1);
      setContactName('');
      setContactEmail('');
      setContactSubject('');
      setContactMessage('');
      setStatus({
        type: 'success',
        text: 'Message received and saved to the studio backend!',
      });
    } catch (err) {
      setStatus({
        type: 'error',
        text: err instanceof Error ? err.message : 'Could not send message.',
      });
    } finally {
      setIsSending(false);
    }
  };

  return (
    <main ref={pageRef} className="home-main contact-page-main">
      <div className="subpage-topbar contact-reveal">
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
          <span>Back to Home</span>
        </button>
      </div>

      <section className="avatar-room-header contact-reveal">
        <span className="home-section-kicker">Get in Touch</span>
        <h1 className="home-heading">Contact Tarunika B</h1>
        <p className="home-bio">
          Reach out directly via email, phone, GitHub, LinkedIn, or watch my
          Self-Intro video—or send a quick note below.
        </p>
      </section>

      <section className="contact-channels-grid contact-reveal" aria-label="Contact channels">
        {CONNECT_CHANNELS.map((item) => {
          const isExternal = item.href?.startsWith('http');
          return (
            <div key={item.id} className="contact-channel-card">
              <span className="contact-channel-kicker">{item.kicker}</span>
              <h2 className="contact-channel-title">{item.label}</h2>
              <p className="contact-channel-desc">{item.description}</p>
              {item.href ? (
                <a
                  className="contact-channel-link"
                  href={item.href}
                  target={isExternal ? '_blank' : undefined}
                  rel={isExternal ? 'noreferrer' : undefined}
                >
                  <span>{item.value}</span>
                  <span aria-hidden="true">&rarr;</span>
                </a>
              ) : (
                <span className="contact-channel-value">{item.value}</span>
              )}
            </div>
          );
        })}
      </section>

      <section className="connect-note-panel contact-reveal" aria-label="Send a message">
        <div className="studio-form-head">
          <div>
            <span className="home-section-kicker">Direct Note</span>
            <h2 className="studio-form-title">Send a Message to Tarunika</h2>
          </div>
          <span className="studio-backend-tag">
            {liveConnected || backendConnected
              ? savedCount !== null
                ? `Backend Connected (${savedCount} saved)`
                : 'Backend Connected'
              : 'Backend Offline'}
          </span>
        </div>

        <form className="connect-note-form" onSubmit={handleSubmit}>
          <div className="studio-form-grid">
            <label className="studio-field">
              <span>Your Name *</span>
              <input
                type="text"
                required
                value={contactName}
                onChange={(e) => setContactName(e.target.value)}
                placeholder="Alex"
              />
            </label>
            <label className="studio-field">
              <span>Your Email *</span>
              <input
                type="email"
                required
                value={contactEmail}
                onChange={(e) => setContactEmail(e.target.value)}
                placeholder="alex@example.com"
              />
            </label>
          </div>

          <label className="studio-field">
            <span>Subject</span>
            <input
              type="text"
              value={contactSubject}
              onChange={(e) => setContactSubject(e.target.value)}
              placeholder="Internship opportunity, collaboration, or hello"
            />
          </label>

          <label className="studio-field">
            <span>Message *</span>
            <textarea
              rows={4}
              required
              value={contactMessage}
              onChange={(e) => setContactMessage(e.target.value)}
              placeholder="Write your message here..."
            />
          </label>

          {status && (
            <p
              className={`studio-form-feedback ${
                status.type === 'error' ? 'is-error' : 'is-success'
              }`}
              role="status"
            >
              {status.text}
            </p>
          )}

          <div className="studio-form-actions">
            <button
              type="submit"
              className="studio-submit-btn"
              disabled={isSending}
            >
              {isSending ? 'Sending...' : 'Send Message'}
            </button>
          </div>
        </form>
      </section>
    </main>
  );
};
