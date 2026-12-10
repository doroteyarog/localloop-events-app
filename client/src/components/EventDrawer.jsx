import React, { useState, useEffect } from 'react';
import { X, Calendar, MapPin, Users, CheckCircle2, Trash2, Send, Bookmark } from 'lucide-react';

export default function EventDrawer({
  event,
  isSaved,
  onToggleSave,
  onClose,
  onRsvp,
  onAskQuestion,
  onDelete
}) {
  const [rsvpName, setRsvpName] = useState(() => localStorage.getItem('localloop-user') || '');
  const [rsvpStatus, setRsvpStatus] = useState('');
  const [rsvpError, setRsvpError] = useState('');
  const [qAuthor, setQAuthor] = useState(() => localStorage.getItem('localloop-user') || '');
  const [qMessage, setQMessage] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const onEsc = (e) => {
      if (e.key === 'Escape') onClose();
    };
    if (event) window.addEventListener('keydown', onEsc);
    return () => window.removeEventListener('keydown', onEsc);
  }, [event, onClose]);

  useEffect(() => {
    setRsvpStatus('');
    setRsvpError('');
  }, [event?.id]);

  if (!event) return null;

  const isAttending =
    rsvpName.trim().length > 0 &&
    event.attendees.some((a) => a.toLowerCase() === rsvpName.trim().toLowerCase());

  const spotsLeft = Math.max(event.capacity - event.attendees.length, 0);

  const handleRsvpSubmit = async (e) => {
    e.preventDefault();
    setRsvpError('');
    setRsvpStatus('');
    setBusy(true);
    try {
      localStorage.setItem('localloop-user', rsvpName.trim());
      const res = await onRsvp(event.id, rsvpName.trim());
      setRsvpStatus(
        res.action === 'joined'
          ? `Seat confirmed for ${rsvpName.trim()}!`
          : `RSVP cancelled for ${rsvpName.trim()}.`
      );
    } catch (err) {
      setRsvpError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const handleQuestionSubmit = async (e) => {
    e.preventDefault();
    if (!qMessage.trim()) return;
    setBusy(true);
    try {
      await onAskQuestion(event.id, { author: qAuthor, message: qMessage });
      setQMessage('');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="drawer-overlay" onClick={onClose} role="dialog" aria-modal="true" aria-labelledby="drawer-event-title">
      <aside className="detail-drawer" onClick={(e) => e.stopPropagation()}>
        <div className={`drawer-hero theme-${event.bannerTheme || 'emerald'}`}>
          <div className="drawer-hero-bar">
            <span className="banner-tag">{event.category} &middot; {event.mode}</span>
            <div className="drawer-hero-actions">
              <button
                type="button"
                className={`save-btn ${isSaved ? 'saved' : ''}`}
                onClick={() => onToggleSave(event.id)}
                aria-label="Toggle bookmark"
              >
                <Bookmark size={16} fill={isSaved ? 'currentColor' : 'none'} />
              </button>
              <button type="button" className="save-btn" onClick={onClose} aria-label="Close drawer">
                <X size={18} />
              </button>
            </div>
          </div>
          <h2 id="drawer-event-title">{event.title}</h2>
          <p className="drawer-host">Hosted by {event.host}</p>
        </div>

        <div className="drawer-content">
          <div className="info-chips">
            <div className="info-chip">
              <Calendar size={15} />
              <span>{event.date} at {event.time}</span>
            </div>
            <div className="info-chip">
              <MapPin size={15} />
              <span>{event.location}</span>
            </div>
            <div className="info-chip">
              <Users size={15} />
              <span>{event.attendees.length} / {event.capacity} attending ({spotsLeft} left)</span>
            </div>
          </div>

          <p className="drawer-summary">{event.summary}</p>

          <section className="rsvp-box" aria-label="RSVP registration">
            <h3>Reserve Your Spot</h3>
            {rsvpStatus && (
              <div className="success-alert" role="status">
                <CheckCircle2 size={15} /> {rsvpStatus}
              </div>
            )}
            {rsvpError && <div className="error-alert" role="alert">{rsvpError}</div>}

            <form onSubmit={handleRsvpSubmit} className="rsvp-form">
              <input
                type="text"
                required
                minLength={2}
                value={rsvpName}
                onChange={(e) => setRsvpName(e.target.value)}
                placeholder="Enter your full name..."
                aria-label="Your name for RSVP"
              />
              <button
                type="submit"
                className={isAttending ? 'btn-outline' : 'btn-accent'}
                disabled={busy || (!isAttending && spotsLeft === 0)}
              >
                {isAttending ? 'Cancel RSVP' : spotsLeft === 0 ? 'Event Full' : 'Confirm RSVP'}
              </button>
            </form>

            {event.attendees.length > 0 && (
              <div className="attendee-pills">
                {event.attendees.map((person) => (
                  <span key={person} className="attendee-tag">{person}</span>
                ))}
              </div>
            )}
          </section>

          <section className="qa-section" aria-label="Event Q&A">
            <h3>Event Q&amp;A ({event.questions.length})</h3>
            {event.questions.length === 0 ? (
              <p className="muted-note">No questions yet. Ask the host anything below!</p>
            ) : (
              <ul className="qa-list">
                {event.questions.map((q) => (
                  <li key={q.id} className="qa-item">
                    <div className="qa-meta">
                      <strong>{q.author}</strong>
                      <span>
                        {new Date(q.createdAt).toLocaleDateString('en-GB', {
                          day: 'numeric',
                          month: 'short'
                        })}
                      </span>
                    </div>
                    <p>{q.message}</p>
                  </li>
                ))}
              </ul>
            )}

            <form onSubmit={handleQuestionSubmit} className="qa-form">
              <input
                type="text"
                value={qAuthor}
                onChange={(e) => setQAuthor(e.target.value)}
                placeholder="Your name (optional)"
                aria-label="Your name"
              />
              <div className="qa-row">
                <input
                  type="text"
                  required
                  minLength={3}
                  value={qMessage}
                  onChange={(e) => setQMessage(e.target.value)}
                  placeholder="Ask a question about this event..."
                  aria-label="Question text"
                />
                <button type="submit" className="btn-accent" disabled={busy}>
                  <Send size={14} />
                  <span>Ask</span>
                </button>
              </div>
            </form>
          </section>

          <div className="drawer-danger-zone">
            <button
              type="button"
              className="btn-danger-ghost"
              onClick={() => {
                onDelete(event.id);
                onClose();
              }}
            >
              <Trash2 size={15} /> Remove Event
            </button>
          </div>
        </div>
      </aside>
    </div>
  );
}
